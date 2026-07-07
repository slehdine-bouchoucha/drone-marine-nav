import { z } from "zod";
import { ExportFormat } from "#modules/Export/export.types.js";
import { PlanStatus } from "#modules/Plans/plan.types.js";

export const exportPlansSchema = z.object({
  format: z
    .enum([ExportFormat.JSON, ExportFormat.PDF])
    .default(ExportFormat.JSON),
  state: z
    .enum(Object.values(PlanStatus) as [PlanStatus, ...PlanStatus[]])
    .optional(),
  dateFrom: z.coerce.date().optional(),
  dateTo:   z.coerce.date().optional(),
});

export type ExportPlansInput = z.infer<typeof exportPlansSchema>;
