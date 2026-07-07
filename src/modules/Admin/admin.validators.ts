import { z } from "zod";

export const rechargeUserSchema = z.object({
  email: z
    .string({ error: "Email is required" })
    .trim()
    .min(1, "Email is required")
    .email("Invalid email format"),
  credit: z
    .number({ error: "Credit is required" })
    .positive("Credit must be greater than 0"),
});

export const searchUserSchema = z.object({
  email: z
    .string({ error: "Email is required" })
    .trim()
    .min(1, "Email is required")
    .email("Invalid email format"),
});

export type RechargeUserInput = z.infer<typeof rechargeUserSchema>;
export type SearchUserInput = z.infer<typeof searchUserSchema>;
