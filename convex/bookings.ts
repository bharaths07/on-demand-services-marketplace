import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const createBooking = mutation({
  args: {
    providerId: v.id("serviceProviders"),
    serviceId: v.id("services"),
    scheduledDate: v.string(),
    scheduledTime: v.string(),
    address: v.string(),
    phone: v.string(),
    notes: v.optional(v.string()),
    customerLatitude: v.optional(v.number()),
    customerLongitude: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Must be logged in to create booking");
    }

    const service = await ctx.db.get(args.serviceId);
    if (!service) {
      throw new Error("Service not found");
    }

    const provider = await ctx.db.get(args.providerId);
    if (!provider) {
      throw new Error("Provider not found");
    }

    return await ctx.db.insert("bookings", {
      customerId: userId,
      providerId: args.providerId,
      serviceId: args.serviceId,
      scheduledDate: args.scheduledDate,
      scheduledTime: args.scheduledTime,
      address: args.address,
      phone: args.phone,
      notes: args.notes,
      customerLatitude: args.customerLatitude,
      customerLongitude: args.customerLongitude,
      status: "pending",
      totalAmount: service.basePrice,
      paymentStatus: "pending",
    });
  },
});

export const getMyBookings = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }

    const bookings = await ctx.db.query("bookings")
      .withIndex("by_customer", (q) => q.eq("customerId", userId))
      .collect();

    // Get service and provider details for each booking
    const bookingsWithDetails = await Promise.all(
      bookings.map(async (booking) => {
        const service = await ctx.db.get(booking.serviceId);
        const provider = await ctx.db.get(booking.providerId);
        return {
          ...booking,
          service,
          provider,
        };
      })
    );

    return bookingsWithDetails;
  },
});

export const getProviderBookings = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }

    const provider = await ctx.db.query("serviceProviders")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();

    if (!provider) {
      return [];
    }

    const bookings = await ctx.db.query("bookings")
      .withIndex("by_provider", (q) => q.eq("providerId", provider._id))
      .collect();

    // Get service and customer details for each booking
    const bookingsWithDetails = await Promise.all(
      bookings.map(async (booking) => {
        const service = await ctx.db.get(booking.serviceId);
        const customer = await ctx.db.get(booking.customerId);
        return {
          ...booking,
          service,
          customer,
        };
      })
    );

    return bookingsWithDetails;
  },
});

export const updateBookingStatus = mutation({
  args: {
    bookingId: v.id("bookings"),
    status: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Must be logged in");
    }

    const booking = await ctx.db.get(args.bookingId);
    if (!booking) {
      throw new Error("Booking not found");
    }

    // Check if user is the provider for this booking
    const provider = await ctx.db.get(booking.providerId);
    if (!provider || provider.userId !== userId) {
      throw new Error("Not authorized to update this booking");
    }

    await ctx.db.patch(args.bookingId, {
      status: args.status,
    });

    // If completed, update provider stats
    if (args.status === "completed") {
      await ctx.db.patch(booking.providerId, {
        totalJobs: provider.totalJobs + 1,
      });
    }
  },
});

export const cancelBooking = mutation({
  args: {
    bookingId: v.id("bookings"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Must be logged in");
    }

    const booking = await ctx.db.get(args.bookingId);
    if (!booking) {
      throw new Error("Booking not found");
    }

    // Only customer can cancel their own booking, and only if it's pending
    if (booking.customerId !== userId) {
      throw new Error("Not authorized to cancel this booking");
    }

    if (booking.status !== "pending") {
      throw new Error("Can only cancel pending bookings");
    }

    await ctx.db.patch(args.bookingId, {
      status: "cancelled",
    });
  },
});
