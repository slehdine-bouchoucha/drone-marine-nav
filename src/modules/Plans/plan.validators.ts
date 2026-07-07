import { z } from "zod";
import { PlanStatus } from "#modules/Plans/plan.types.js";

const waypointSchema = z.object({
  latitude: z
    .number({ error: "Latitude is required" })
    .min(-90, "Latitude must be between -90 and 90")
    .max(90, "Latitude must be between -90 and 90"),
  longitude: z
    .number({ error: "Longitude is required" })
    .min(-180, "Longitude must be between -180 and 180")
    .max(180, "Longitude must be between -180 and 180"),
});

export const createPlanSchema = z
  .object({
    boatIdentifier: z
      .string({ error: "Boat identifier is required" })
      .length(9, "Boat identifier must be exactly 9 characters"),
    startDateTime: z.coerce.date({ error: "Start date/time is required" }),
    endDateTime: z.coerce.date({ error: "End date/time is required" }),
    route: z
      .array(waypointSchema)
      .min(2, "Route must contain at least 2 waypoints"),
  })
  .refine((data) => data.endDateTime > data.startDateTime, {
    message: "End date/time must be after start date/time",
    path:    ["endDateTime"],
  });

export const listPlansSchema = z.object({
  state: z
    .enum(Object.values(PlanStatus) as [PlanStatus, ...PlanStatus[]])
    .optional(),
  dateFrom: z.coerce.date().optional(),
  dateTo:   z.coerce.date().optional(),
});

export const planIdParamSchema = z.object({
  id: z.uuid("Invalid plan id"),
});

export type CreatePlanInput = z.infer<typeof createPlanSchema>;
export type ListPlansInput = z.infer<typeof listPlansSchema>;
export type PlanIdParam = z.infer<typeof planIdParamSchema>;
