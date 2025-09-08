import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const createBooking = mutation({
  args: {
    roomId: v.string(),
    bookerName: v.string(),
    bookerEmail: v.string(),
    description: v.string(),
    teammates: v.array(v.string()),
    expectedOccupancy: v.number(),
    allowOthersToJoin: v.boolean(),
    startTime: v.number(),
    endTime: v.number(),
  },
  handler: async (ctx, args) => {
    // Check for conflicts
    const conflicts = await ctx.db
      .query("bookings")
      .withIndex("by_room_and_time", (q) => q.eq("roomId", args.roomId))
      .filter((q) => 
        q.and(
          q.eq(q.field("status"), "confirmed"),
          q.or(
            // New booking starts during existing booking
            q.and(
              q.gte(q.field("startTime"), args.startTime),
              q.lt(q.field("startTime"), args.endTime)
            ),
            // New booking ends during existing booking
            q.and(
              q.gt(q.field("endTime"), args.startTime),
              q.lte(q.field("endTime"), args.endTime)
            ),
            // New booking completely contains existing booking
            q.and(
              q.lte(q.field("startTime"), args.startTime),
              q.gte(q.field("endTime"), args.endTime)
            )
          )
        )
      )
      .collect();

    if (conflicts.length > 0) {
      throw new Error("Room is already booked for this time slot");
    }

    return await ctx.db.insert("bookings", {
      ...args,
      status: "confirmed",
    });
  },
});

export const getBookingsForRoom = query({
  args: { roomId: v.string(), date: v.string() },
  handler: async (ctx, args) => {
    const startOfDay = new Date(args.date).getTime();
    const endOfDay = startOfDay + 24 * 60 * 60 * 1000;

    return await ctx.db
      .query("bookings")
      .withIndex("by_room_and_time", (q) => q.eq("roomId", args.roomId))
      .filter((q) => 
        q.and(
          q.eq(q.field("status"), "confirmed"),
          q.gte(q.field("startTime"), startOfDay),
          q.lt(q.field("startTime"), endOfDay)
        )
      )
      .collect();
  },
});

export const getAllBookings = query({
  args: { date: v.string() },
  handler: async (ctx, args) => {
    const startOfDay = new Date(args.date).getTime();
    const endOfDay = startOfDay + 24 * 60 * 60 * 1000;

    return await ctx.db
      .query("bookings")
      .withIndex("by_time")
      .filter((q) => 
        q.and(
          q.eq(q.field("status"), "confirmed"),
          q.gte(q.field("startTime"), startOfDay),
          q.lt(q.field("startTime"), endOfDay)
        )
      )
      .collect();
  },
});

export const cancelBooking = mutation({
  args: { bookingId: v.id("bookings") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.bookingId, { status: "cancelled" });
  },
});
