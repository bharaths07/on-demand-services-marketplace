import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  users: defineTable({
    name: v.optional(v.string()),
    email: v.optional(v.string()),
    phone: v.optional(v.string()),
    location: v.optional(v.string()),
    bio: v.optional(v.string()),
    isProvider: v.optional(v.boolean()),
    isAnonymous: v.optional(v.boolean()),
  }),

  services: defineTable({
    name: v.string(),
    description: v.string(),
    category: v.string(),
    basePrice: v.number(),
    duration: v.number(), // in minutes
    isActive: v.boolean(),
    imageId: v.optional(v.id("_storage")), // Photo upload for services
  }).index("by_category", ["category"]),

  serviceProviders: defineTable({
    userId: v.id("users"),
    name: v.string(),
    phone: v.string(),
    specialties: v.array(v.string()),
    rating: v.number(),
    totalJobs: v.number(),
    isVerified: v.boolean(),
    isAvailable: v.boolean(),
    location: v.string(),
    // Location coordinates for better matching
    latitude: v.optional(v.number()),
    longitude: v.optional(v.number()),
    serviceRadius: v.optional(v.number()), // in kilometers
  }).index("by_user", ["userId"])
    .index("by_availability", ["isAvailable"])
    .index("by_location", ["location"]),

  bookings: defineTable({
    customerId: v.id("users"),
    providerId: v.id("serviceProviders"),
    serviceId: v.id("services"),
    scheduledDate: v.string(),
    scheduledTime: v.string(),
    address: v.string(),
    phone: v.string(),
    notes: v.optional(v.string()),
    status: v.string(), // "pending", "confirmed", "in-progress", "completed", "cancelled"
    totalAmount: v.number(),
    paymentStatus: v.string(), // "pending", "paid", "refunded"
    // Customer location for provider matching
    customerLatitude: v.optional(v.number()),
    customerLongitude: v.optional(v.number()),
  }).index("by_customer", ["customerId"])
    .index("by_provider", ["providerId"])
    .index("by_status", ["status"]),

  reviews: defineTable({
    bookingId: v.id("bookings"),
    customerId: v.id("users"),
    providerId: v.id("serviceProviders"),
    rating: v.number(),
    comment: v.optional(v.string()),
  }).index("by_provider", ["providerId"])
    .index("by_booking", ["bookingId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
