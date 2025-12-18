import { mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const updateUser = mutation({
  args: {
    name: v.optional(v.string()),
    email: v.optional(v.string()),
    bio: v.optional(v.string()),
    skills: v.optional(v.array(v.string())),
    location: v.optional(v.string()),
    isProvider: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    // Update the user document
    await ctx.db.patch(userId, {
      name: args.name,
      email: args.email,
      bio: args.bio,
      location: args.location,
      isProvider: args.isProvider,
    });

    // If the user is a provider, update or create serviceProvider document
    if (args.isProvider && args.skills) {
      const existingProvider = await ctx.db
        .query("serviceProviders")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .first();

      if (existingProvider) {
        await ctx.db.patch(existingProvider._id, {
          specialties: args.skills,
        });
      } else {
        await ctx.db.insert("serviceProviders", {
          userId,
          name: args.name || "",
          phone: "", // This should be collected separately
          specialties: args.skills,
          rating: 0,
          totalJobs: 0,
          isVerified: false,
          isAvailable: true,
          location: args.location || "",
        });
      }
    }
  },
});
