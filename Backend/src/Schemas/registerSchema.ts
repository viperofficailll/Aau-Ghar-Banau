import { z } from "zod";

export const registerSchema = z.object({
  username: z.string().min(5, "Username must be at least 5 characters"),
  email: z.email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  phoneNumber: z.preprocess((val) => {
    // Convert to string and remove any whitespace
    const cleaned = String(val).trim();
    console.log("Cleaned phoneNumber:", cleaned, "Length:", cleaned.length);
    return cleaned;
  }, z.string().regex(/^\d{10}$/, "Phone number must be exactly 10 digits")),
});