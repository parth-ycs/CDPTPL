import { NextResponse, after } from "next/server";
import { createEnquiry } from "@/lib/db/queries/enquiries";
import { sendEnquiryEmails } from "@/lib/email/enquiryMailer";
import {
  createEnquirySchema,
  formatZodError,
} from "@/lib/validation/enquiries";

export const runtime = "nodejs";

async function verifyRecaptcha(token?: string | null): Promise<boolean> {
  const secret = process.env.RECAPTCHA_SECRET_KEY;
  if (!secret) return true;
  if (!token) return false;

  try {
    const body = new URLSearchParams({ secret, response: token });
    const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    const data = (await res.json()) as { success?: boolean };
    return Boolean(data.success);
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  const raw = await request.json().catch(() => null);
  const parsed = createEnquirySchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: formatZodError(parsed.error) },
      { status: 400 },
    );
  }

  const { recaptchaToken, ...fields } = parsed.data;
  const captchaOk = await verifyRecaptcha(recaptchaToken);
  if (!captchaOk) {
    return NextResponse.json(
      { error: "reCAPTCHA verification failed. Please try again." },
      { status: 400 },
    );
  }

  const enquiry = await createEnquiry(fields);

  // Send emails in the background after returning the response
  after(async () => {
    await sendEnquiryEmails(enquiry);
  });

  return NextResponse.json({ ok: true, id: enquiry.id }, { status: 201 });
}