import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Helper function to calculate distance between two points using Haversine formula
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

export const listProviders = query({
  args: {
    specialty: v.optional(v.string()),
    customerLat: v.optional(v.number()),
    customerLon: v.optional(v.number()),
    maxDistance: v.optional(v.number()), // in kilometers
  },
  handler: async (ctx, args) => {
    const allProviders = await ctx.db.query("serviceProviders")
      .filter((q) => q.eq(q.field("isAvailable"), true))
      .collect();

    let filteredProviders = allProviders;

    // Filter by specialty if provided
    if (args.specialty) {
      filteredProviders = filteredProviders.filter(provider =>
        provider.specialties.includes(args.specialty!)
      );
    }

    // Filter by location if coordinates are provided
    if (args.customerLat && args.customerLon) {
      const maxDist = args.maxDistance || 50; // Default 50km radius

      filteredProviders = filteredProviders.filter(provider => {
        if (!provider.latitude || !provider.longitude) {
          return true; // Include providers without coordinates for now
        }

        const distance = calculateDistance(
          args.customerLat!,
          args.customerLon!,
          provider.latitude,
          provider.longitude
        );

        return distance <= Math.min(maxDist, provider.serviceRadius || 25);
      });

      // Sort by distance (closest first)
      filteredProviders.sort((a, b) => {
        if (!a.latitude || !a.longitude || !b.latitude || !b.longitude) {
          return 0;
        }

        const distA = calculateDistance(args.customerLat!, args.customerLon!, a.latitude, a.longitude);
        const distB = calculateDistance(args.customerLat!, args.customerLon!, b.latitude, b.longitude);

        return distA - distB;
      });
    }

    // Add distance information to the response
    const providersWithDistance = filteredProviders.map(provider => {
      let distance = null;
      if (args.customerLat && args.customerLon && provider.latitude && provider.longitude) {
        distance = calculateDistance(
          args.customerLat,
          args.customerLon,
          provider.latitude,
          provider.longitude
        );
      }

      return {
        ...provider,
        distance: distance ? Math.round(distance * 10) / 10 : null, // Round to 1 decimal
      };
    });

    return providersWithDistance;
  },
});

export const getProvidersByService = query({
  args: { 
    serviceCategory: v.string(),
    customerLat: v.optional(v.number()),
    customerLon: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const allProviders = await ctx.db.query("serviceProviders")
      .filter((q) => q.eq(q.field("isAvailable"), true))
      .collect();
    
    // Filter providers who have the required specialty
    let filteredProviders = allProviders.filter(provider => 
      provider.specialties.includes(args.serviceCategory)
    );

    // Apply location-based filtering and sorting if coordinates provided
    if (args.customerLat && args.customerLon) {
      filteredProviders = filteredProviders.filter(provider => {
        if (!provider.latitude || !provider.longitude) {
          return true; // Include providers without coordinates
        }
        
        const distance = calculateDistance(
          args.customerLat!,
          args.customerLon!,
          provider.latitude,
          provider.longitude
        );
        
        return distance <= (provider.serviceRadius || 25);
      });

      // Sort by distance and rating
      filteredProviders.sort((a, b) => {
        if (!a.latitude || !a.longitude || !b.latitude || !b.longitude) {
          return b.rating - a.rating; // Sort by rating if no coordinates
        }
        
        const distA = calculateDistance(args.customerLat!, args.customerLon!, a.latitude, a.longitude);
        const distB = calculateDistance(args.customerLat!, args.customerLon!, b.latitude, b.longitude);
        
        // Combine distance and rating for scoring (closer and higher rated = better)
        const scoreA = (1 / (distA + 1)) * a.rating;
        const scoreB = (1 / (distB + 1)) * b.rating;
        
        return scoreB - scoreA;
      });
    }

    // Add distance information to the response
    const providersWithDistance = filteredProviders.map(provider => {
      let distance = null;
      if (args.customerLat && args.customerLon && provider.latitude && provider.longitude) {
        distance = calculateDistance(
          args.customerLat,
          args.customerLon,
          provider.latitude,
          provider.longitude
        );
      }
      
      return {
        ...provider,
        distance: distance ? Math.round(distance * 10) / 10 : null, // Round to 1 decimal
      };
    });

    return providersWithDistance;
  },
});

export const registerAsProvider = mutation({
  args: {
    name: v.string(),
    phone: v.string(),
    specialties: v.array(v.string()),
    location: v.string(),
    latitude: v.optional(v.number()),
    longitude: v.optional(v.number()),
    serviceRadius: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Must be logged in to register as provider");
    }

    // Check if user is already a provider
    const existingProvider = await ctx.db.query("serviceProviders")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();
    
    if (existingProvider) {
      throw new Error("User is already registered as a provider");
    }

    return await ctx.db.insert("serviceProviders", {
      userId,
      name: args.name,
      phone: args.phone,
      specialties: args.specialties,
      location: args.location,
      latitude: args.latitude,
      longitude: args.longitude,
      serviceRadius: args.serviceRadius || 25, // Default 25km radius
      rating: 5.0,
      totalJobs: 0,
      isVerified: false,
      isAvailable: true,
    });
  },
});

export const updateProviderLocation = mutation({
  args: {
    latitude: v.number(),
    longitude: v.number(),
    serviceRadius: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Must be logged in");
    }

    const provider = await ctx.db.query("serviceProviders")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();

    if (!provider) {
      throw new Error("Provider not found");
    }

    await ctx.db.patch(provider._id, {
      latitude: args.latitude,
      longitude: args.longitude,
      serviceRadius: args.serviceRadius || provider.serviceRadius || 25,
    });
  },
});

export const getCurrentProvider = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return null;
    }

    return await ctx.db.query("serviceProviders")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();
  },
});

export const updateVerificationStatus = mutation({
  args: {
    providerId: v.id("serviceProviders"),
    isVerified: v.boolean(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Must be logged in");
    }

    // Only allow admin to update verification status
    // For now, we'll assume the user is admin if they have access to this function
    // In a real app, you'd check for admin role

    await ctx.db.patch(args.providerId, {
      isVerified: args.isVerified,
    });
  },
});
