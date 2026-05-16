import { z } from "zod"

export const LoginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
})
export type LoginPayload = z.infer<typeof LoginSchema>

export const RegisterSchema = LoginSchema.extend({
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
})
export type RegisterPayload = z.infer<typeof RegisterSchema>
