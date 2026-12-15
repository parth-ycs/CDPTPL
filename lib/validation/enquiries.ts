import { z } from "zod";

export const ENQUIRY_STATUSES = [
  "new",
  "in_progress",
  "replied",
  "closed",
] as const;

export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export const createEnquirySchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(150),
  designation: z.string().trim().max(150).optional().default(""),
  countryCode: z.string().trim().min(1).max(10).default("+91"),
  mobile: z
    .string()
    .trim()
    .regex(/^[0-9 ]{6,15}$/, "Enter a valid mobile number"),
  email: z.string().trim().email("Enter a valid email address").max(150),
  company: z.string().trim().min(1, "Company name is required").max(150),
  companyAddress: z.string().trim().max(300).optional().default(""),
  technologies: z.array(z.string().trim().min(1).max(150)).optional().default([]),
  products: z.array(z.string().trim().min(1).max(150)).optional().default([]),
  message: z.string().trim().max(5000).optional().default(""),
  recaptchaToken: z.string().nullable().optional(),
});

export const updateEnquirySchema = z
  .object({
    status: z.enum(ENQUIRY_STATUSES).optional(),
    adminNotes: z.string().max(5000).optional(),
  })
  .strict();

export type CreateEnquiryInput = z.infer<typeof createEnquirySchema>;
export type UpdateEnquiryInput = z.infer<typeof updateEnquirySchema>;

export function formatZodError(error: z.ZodError): string {
  return error.issues
    .map((i) => (i.path.length ? `${i.path.join(".")}: ${i.message}` : i.message))
    .join("; ");
}