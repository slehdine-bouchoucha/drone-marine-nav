import { z } from "zod";
import { PlanStatus } from "#modules/Plans/plan.types.js";

const latitudeSchema = z
  .number({ error: "Latitude is required" })
  .min(-90, "Latitude must be between -90 and 90")
  .max(90, "Latitude must be between -90 and 90");

const longitudeSchema = z
  .number({ error: "Longitude is required" })
  .min(-180, "Longitude must be between -180 and 180")
  .max(180, "Longitude must be between -180 and 180");

const forbiddenAreaBoundsFieldsSchema = z.object({
  topLeftLatitude:      latitudeSchema,
  topLeftLongitude:     longitudeSchema,
  bottomRightLatitude:  latitudeSchema,
  bottomRightLongitude: longitudeSchema,
});

const forbiddenAreaBoundsSchema = forbiddenAreaBoundsFieldsSchema
  .refine(
    (data) => data.topLeftLatitude >= data.bottomRightLatitude,
    {
      message: "Top-left latitude must be greater than or equal to bottom-right latitude",
      path:    ["topLeftLatitude"],
    },
  )
  .refine(
    (data) => data.topLeftLongitude <= data.bottomRightLongitude,
    {
      message: "Top-left longitude must be less than or equal to bottom-right longitude",
      path:    ["topLeftLongitude"],
    },
  );

export const createForbiddenAreaSchema = forbiddenAreaBoundsSchema;

// Zod 4: .partial() cannot be applied to schemas with refinements —
// use the base fields schema; merged bounds are validated in the service.
export const updateForbiddenAreaSchema = forbiddenAreaBoundsFieldsSchema
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    { message: "At least one field must be provided" },
  );

export const forbiddenAreaIdParamSchema = z.object({
  id: z.uuid("Invalid forbidden area id"),
});

export const listRequestsSchema = z.object({
  status: z
    .enum(Object.values(PlanStatus) as [PlanStatus, ...PlanStatus[]])
    .optional(),
});

export const requestIdParamSchema = z.object({
  id: z.uuid("Invalid request id"),
});

export const patchRequestSchema = z.discriminatedUnion("status", [
  z.object({ status: z.literal(PlanStatus.ACCEPTED) }),
  z.object({
    status:          z.literal(PlanStatus.REJECTED),
    rejectionReason: z
      .string({ error: "Rejection reason is required" })
      .trim()
      .min(1, "Rejection reason is required"),
  }),
]);

export type CreateForbiddenAreaInput = z.infer<typeof createForbiddenAreaSchema>;
export type UpdateForbiddenAreaInput = z.infer<typeof updateForbiddenAreaSchema>;
export type ForbiddenAreaIdParam = z.infer<typeof forbiddenAreaIdParamSchema>;
export type ListRequestsInput = z.infer<typeof listRequestsSchema>;
export type RequestIdParam = z.infer<typeof requestIdParamSchema>;
export type PatchRequestInput = z.infer<typeof patchRequestSchema>;
