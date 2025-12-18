import { mutation } from "./_generated/server";

export const seedServices = mutation({
  args: {},
  handler: async (ctx) => {
    const existingServices = await ctx.db.query("services").collect();
    if (existingServices.length > 0) {
      return "Services already exist";
    }

    const services = [
      {
        name: "Basic Plumbing Repair",
        description: "Fix leaky faucets, unclog drains, minor pipe repairs",
        category: "Plumbing",
        basePrice: 500,
        duration: 60,
        isActive: true,
      },
      {
        name: "Electrical Wiring & Repair",
        description: "Install switches, fix electrical issues, wiring work",
        category: "Electrical",
        basePrice: 800,
        duration: 90,
        isActive: true,
      },
      {
        name: "Deep House Cleaning",
        description: "Complete house cleaning including bathrooms, kitchen, and all rooms",
        category: "Cleaning",
        basePrice: 1200,
        duration: 180,
        isActive: true,
      },
      {
        name: "Furniture Assembly",
        description: "Assemble furniture, install shelves, minor carpentry work",
        category: "Carpentry",
        basePrice: 600,
        duration: 120,
        isActive: true,
      },
      {
        name: "Wall Painting",
        description: "Interior wall painting, touch-ups, color consultation",
        category: "Painting",
        basePrice: 2000,
        duration: 240,
        isActive: true,
      },
      {
        name: "AC Service & Repair",
        description: "AC cleaning, gas refill, repair and maintenance",
        category: "AC Repair",
        basePrice: 1000,
        duration: 90,
        isActive: true,
      },
      {
        name: "Washing Machine Repair",
        description: "Repair and maintenance of washing machines and dryers",
        category: "Appliance Repair",
        basePrice: 700,
        duration: 75,
        isActive: true,
      },
      {
        name: "Pest Control Treatment",
        description: "Complete pest control for cockroaches, ants, and other insects",
        category: "Pest Control",
        basePrice: 1500,
        duration: 120,
        isActive: true,
      },
    ];

    for (const service of services) {
      await ctx.db.insert("services", service);
    }

    return "Services seeded successfully";
  },
});

export const seedProviders = mutation({
  args: {},
  handler: async (ctx) => {
    const existingProviders = await ctx.db.query("serviceProviders").collect();
    if (existingProviders.length > 0) {
      return "Providers already exist";
    }

    // Create some sample users first (in a real app, these would be actual registered users)
    const sampleProviders = [
      {
        userId: "sample1" as any, // This would be a real user ID in production
        name: "Rajesh Kumar",
        phone: "+91-9876543210",
        specialties: ["Plumbing", "Electrical"],
        rating: 4.8,
        totalJobs: 156,
        isVerified: true,
        isAvailable: true,
        location: "Mumbai",
      },
      {
        userId: "sample2" as any,
        name: "Priya Sharma",
        phone: "+91-9876543211",
        specialties: ["Cleaning"],
        rating: 4.9,
        totalJobs: 203,
        isVerified: true,
        isAvailable: true,
        location: "Delhi",
      },
      {
        userId: "sample3" as any,
        name: "Amit Singh",
        phone: "+91-9876543212",
        specialties: ["Carpentry", "Painting"],
        rating: 4.7,
        totalJobs: 89,
        isVerified: true,
        isAvailable: true,
        location: "Bangalore",
      },
    ];

    // Note: In production, you wouldn't seed providers like this
    // They would register through the app
    return "Provider seeding skipped - providers register through the app";
  },
});
