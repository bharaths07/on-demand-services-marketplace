import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const createReview = mutation({
  args: {
    bookingId: v.id("bookings"),
    rating: v.number(),
    comment: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Must be logged in to create review");
    }

    // Check if booking exists and belongs to user
    const booking = await ctx.db.get(args.bookingId);
    if (!booking) {
      throw new Error("Booking not found");
    }

    if (booking.customerId !== userId) {
      throw new Error("Not authorized to review this booking");
    }

    if (booking.status !== "completed") {
      throw new Error("Can only review completed bookings");
    }

    // Check if review already exists
    const existingReview = await ctx.db.query("reviews")
      .withIndex("by_booking", (q) => q.eq("bookingId", args.bookingId))
      .first();

    if (existingReview) {
      throw new Error("Review already exists for this booking");
    }

    // Create review
    const reviewId = await ctx.db.insert("reviews", {
      bookingId: args.bookingId,
      customerId: userId,
      providerId: booking.providerId,
      rating: args.rating,
      comment: args.comment,
    });

    // Update provider rating
    const provider = await ctx.db.get(booking.providerId);
    if (provider) {
      const providerReviews = await ctx.db.query("reviews")
        .withIndex("by_provider", (q) => q.eq("providerId", booking.providerId))
        .collect();

      const totalRating = providerReviews.reduce((sum, review) => sum + review.rating, 0);
      const newAverageRating = totalRating / providerReviews.length;

      await ctx.db.patch(booking.providerId, {
        rating: Math.round(newAverageRating * 10) / 10, // Round to 1 decimal place
      });
    }

    return reviewId;
  },
});

export const getProviderReviews = query({
  args: {
    providerId: v.id("serviceProviders"),
  },
  handler: async (ctx, args) => {
    const reviews = await ctx.db.query("reviews")
      .withIndex("by_provider", (q) => q.eq("providerId", args.providerId))
      .collect();

    // Get customer details for each review
    const reviewsWithDetails = await Promise.all(
      reviews.map(async (review) => {
        const customer = await ctx.db.get(review.customerId);
        const booking = await ctx.db.get(review.bookingId);
        const service = booking ? await ctx.db.get(booking.serviceId) : null;

        return {
          ...review,
          customer: customer ? { name: customer.name } : null,
          service: service ? { name: service.name } : null,
        };
      })
    );

    return reviewsWithDetails;
  },
});

export const getMyReviews = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }

    const reviews = await ctx.db.query("reviews")
      .filter((q) => q.eq(q.field("customerId"), userId))
      .collect();

    // Get provider and service details for each review
    const reviewsWithDetails = await Promise.all(
      reviews.map(async (review) => {
        const provider = await ctx.db.get(review.providerId);
        const booking = await ctx.db.get(review.bookingId);
        const service = booking ? await ctx.db.get(booking.serviceId) : null;

        return {
          ...review,
          provider: provider ? { name: provider.name } : null,
          service: service ? { name: service.name } : null,
        };
      })
    );

    return reviewsWithDetails;
  },
});

export const getBookingReview = query({
  args: {
    bookingId: v.id("bookings"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.query("reviews")
      .withIndex("by_booking", (q) => q.eq("bookingId", args.bookingId))
      .first();
  },
});
