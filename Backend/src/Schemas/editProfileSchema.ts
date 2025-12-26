import { z } from "zod";

export const editProfileSchema = z.object({
  username: z.string().min(5, "Username must be at least 5 characters").optional(),
  email: z.email("Invalid email address").optional(),
  phoneNumber: z.preprocess((val) => {
    // Convert to string and remove any whitespace
    const cleaned = String(val).trim();
    return cleaned;
  }, z.string().regex(/^\d{10}$/, "Phone number must be exactly 10 digits")).optional(),
});