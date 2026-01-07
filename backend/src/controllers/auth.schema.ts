import z from "zod";

// 6953b15eb230f4fce071a700

export const verificationCodeSchema = z.string().length(24);
export const passwordSchema = z.string().min(1).max(255);
export const emailSchema = z.string().email().min(1).max(255);

export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  userAgent: z.string().optional(),
});
export const registerSchema = loginSchema
  .extend({
    confirmPassword: passwordSchema,
  })
  .refine(
    (autoArgFields) => autoArgFields.password === autoArgFields.confirmPassword,
    {
      message: "Password and confirm password don't match",
      path: ["confirmPassword"],
    }
  );

export const resetPasswordSchema = z.object({
  verificationCode: verificationCodeSchema,
  password: passwordSchema,
});
