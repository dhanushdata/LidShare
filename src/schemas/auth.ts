import { z } from "zod";

export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export const registrationSchema = z
  .object({
    displayName: z.string().trim().min(1),
    email: z.email(),
    password: z.string().min(8),
    confirmPassword: z.string().min(1),
  })
  .refine(form => form.password === form.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });
