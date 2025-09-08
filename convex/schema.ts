import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  bookings: defineTable({
    roomId: v.string(),
    bookerName: v.string(),
    bookerEmail: v.string(),
    description: v.string(),
    teammates: v.array(v.string()),
    expectedOccupancy: v.number(),
    allowOthersToJoin: v.boolean(),
    startTime: v.number(), // timestamp
    endTime: v.number(), // timestamp
    status: v.union(v.literal("confirmed"), v.literal("cancelled")),
  })
    .index("by_room_and_time", ["roomId", "startTime"])
    .index("by_time", ["startTime"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
