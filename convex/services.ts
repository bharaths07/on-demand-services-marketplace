import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const listServices = query({
  args: { category: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const services = await ctx.db.query("services")
      .filter((q) => 
        q.and(
          q.eq(q.field("isActive"), true),
          args.category ? q.eq(q.field("category"), args.category) : true
        )
      )
      .collect();

    // Get image URLs for services that have photos
    const servicesWithImages = await Promise.all(
      services.map(async (service) => ({
        ...service,
        imageUrl: service.imageId ? await ctx.storage.getUrl(service.imageId) : null,
      }))
    );

    return servicesWithImages;
  },
});

export const getServiceCategories = query({
  args: {},
  handler: async (ctx) => {
    const services = await ctx.db.query("services")
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect();

    const categories = [...new Set(services.map(s => s.category))];
    return categories;
  },
});

export const getServiceById = query({
  args: { serviceId: v.id("services") },
  handler: async (ctx, args) => {
    const service = await ctx.db.get(args.serviceId);
    if (!service || !service.isActive) {
      return null;
    }

    return {
      ...service,
      imageUrl: service.imageId ? await ctx.storage.getUrl(service.imageId) : null,
    };
  },
});

export const createService = mutation({
  args: {
    name: v.string(),
    description: v.string(),
    category: v.string(),
    basePrice: v.number(),
    duration: v.number(),
    imageId: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Must be logged in to create services");
    }

    return await ctx.db.insert("services", {
      ...args,
      isActive: true,
    });
  },
});

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

export const updateServiceImage = mutation({
  args: {
    serviceId: v.id("services"),
    imageId: v.id("_storage"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Must be logged in");
    }

    await ctx.db.patch(args.serviceId, {
      imageId: args.imageId,
    });
  },
});
