import "server-only";

import nodemailer from "nodemailer";
import prisma from "@/lib/db";

export type EnquiryEmailPayload = {
  id: string;
  name: string;
  designation: string;
  countryCode: string;
  mobile: string;
  email: string;
  company: string;
  companyAddress: string;
  technologies: string[];
  products: string[];
  message: string;
};

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderTagListHtml(items: string[]): string {
  if (items.length === 0) {
    return `<span style="color: #64748b; font-style: italic;">None selected</span>`;
  }
  return items
    .map(
      (item) =>
        `<span style="display: inline-block; margin: 2px 4px 2px 0; padding: 3px 8px; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 999px; font-size: 12px; color: #1e3a8a;">${escapeHtml(item)}</span>`,
    )
    .join("");
}

function getTransporter() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) return null;

  const port = Number(process.env.SMTP_PORT || 587);
  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

async function resolveAdminRecipient(): Promise<string | null> {
  if (process.env.ENQUIRY_TO_EMAIL?.trim()) {
    return process.env.ENQUIRY_TO_EMAIL.trim();
  }
  const settings = await prisma.contactSetting.findUnique({
    where: { id: "default" },
    select: { supportEmail: true },
  });
  return settings?.supportEmail?.trim() || null;
}

export async function sendEnquiryEmails(enquiry: EnquiryEmailPayload) {
  const transporter = getTransporter();
  if (!transporter) {
    console.warn("[enquiryMailer] SMTP not configured; skipping email delivery.");
    return;
  }

  const from =
    process.env.SMTP_FROM || `Chemdist Group <${process.env.SMTP_USER}>`;
  const adminTo = await resolveAdminRecipient();
  const fullPhone = `${enquiry.countryCode} ${enquiry.mobile}`.trim();

  const tasks: Promise<unknown>[] = [];

  // 1. Admin notification email
  if (adminTo) {
    tasks.push(
      transporter.sendMail({
        from,
        to: adminTo,
        replyTo: `${enquiry.name} <${enquiry.email}>`,
        subject: `New Website Enquiry: ${enquiry.company} (${enquiry.name})`,
        text: [
          `New enquiry received on Chemdist Group website`,
          ``,
          `Name: ${enquiry.name}`,
          ...(enquiry.designation ? [`Designation: ${enquiry.designation}`] : []),
          `Contact No.: ${fullPhone}`,
          `Email: ${enquiry.email}`,
          `Company: ${enquiry.company}`,
          ...(enquiry.companyAddress
            ? [`Company Address: ${enquiry.companyAddress}`]
            : []),
          ``,
          `Technologies: ${enquiry.technologies.length ? enquiry.technologies.join(", ") : "None"}`,
          `Products: ${enquiry.products.length ? enquiry.products.join(", ") : "None"}`,
          ...(enquiry.message ? [``, `Notes / Comments:`, enquiry.message] : []),
        ].join("\n"),
        html: `
          <div style="font-family: Arial, sans-serif; color: #102c59; max-width: 640px; line-height: 1.6;">
            <h2 style="margin: 0 0 12px; color: #102c59;">New Website Enquiry</h2>
            <p style="margin: 0 0 16px; color: #475569;">A new enquiry was submitted via the Chemdist Group contact form.</p>
            <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
              <tr><td style="padding: 8px; border-bottom: 1px solid #e2e8f0; font-weight: 600; width: 150px;">Name</td><td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${escapeHtml(enquiry.name)}</td></tr>
              ${
                enquiry.designation
                  ? `<tr><td style="padding: 8px; border-bottom: 1px solid #e2e8f0; font-weight: 600;">Designation</td><td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${escapeHtml(enquiry.designation)}</td></tr>`
                  : ""
              }
              <tr><td style="padding: 8px; border-bottom: 1px solid #e2e8f0; font-weight: 600;">Contact No.</td><td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${escapeHtml(fullPhone)}</td></tr>
              <tr><td style="padding: 8px; border-bottom: 1px solid #e2e8f0; font-weight: 600;">Email</td><td style="padding: 8px; border-bottom: 1px solid #e2e8f0;"><a href="mailto:${escapeHtml(enquiry.email)}">${escapeHtml(enquiry.email)}</a></td></tr>
              <tr><td style="padding: 8px; border-bottom: 1px solid #e2e8f0; font-weight: 600;">Company</td><td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${escapeHtml(enquiry.company)}</td></tr>
              ${
                enquiry.companyAddress
                  ? `<tr><td style="padding: 8px; border-bottom: 1px solid #e2e8f0; font-weight: 600;">Company Address</td><td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${escapeHtml(enquiry.companyAddress)}</td></tr>`
                  : ""
              }
              <tr><td style="padding: 8px; border-bottom: 1px solid #e2e8f0; font-weight: 600; vertical-align: top;">Technologies</td><td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${renderTagListHtml(enquiry.technologies)}</td></tr>
              <tr><td style="padding: 8px; border-bottom: 1px solid #e2e8f0; font-weight: 600; vertical-align: top;">Products</td><td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${renderTagListHtml(enquiry.products)}</td></tr>
            </table>
            ${
              enquiry.message
                ? `<div style="margin-top: 16px; padding: 14px; background: #f8fafc; border-left: 3px solid #1d4ed8; border-radius: 4px;">
                    <div style="font-size: 12px; font-weight: 600; text-transform: uppercase; color: #64748b; margin-bottom: 6px;">Notes / Comments</div>
                    <div style="white-space: pre-wrap; font-size: 14px;">${escapeHtml(enquiry.message)}</div>
                  </div>`
                : ""
            }
          </div>
        `,
      }),
    );
  }

  // 2. User confirmation email
  tasks.push(
    transporter.sendMail({
      from,
      to: enquiry.email,
      ...(adminTo ? { replyTo: adminTo } : {}),
      subject: "Thank you for contacting Chemdist Group",
      text: [
        `Dear ${enquiry.name},`,
        ``,
        `Thank you for reaching out to Chemdist Group. We have received your enquiry and our team will review it and get back to you shortly.`,
        ...(enquiry.technologies.length
          ? [``, `Selected Technologies: ${enquiry.technologies.join(", ")}`]
          : []),
        ...(enquiry.products.length
          ? [`Selected Products: ${enquiry.products.join(", ")}`]
          : []),
        ...(enquiry.message ? [``, `Your Notes / Comments:`, enquiry.message] : []),
        ``,
        `Warm regards,`,
        `Chemdist Group`,
      ].join("\n"),
      html: `
        <div style="font-family: Arial, sans-serif; color: #102c59; max-width: 640px; line-height: 1.6;">
          <h2 style="margin: 0 0 12px; color: #102c59;">Thank you for contacting Chemdist Group</h2>
          <p>Dear ${escapeHtml(enquiry.name)},</p>
          <p>We have received your enquiry for <strong>${escapeHtml(enquiry.company)}</strong>. Our team is reviewing your requirements and will respond shortly.</p>
          ${
            enquiry.technologies.length > 0
              ? `<div style="margin: 12px 0;">
                  <div style="font-size: 12px; font-weight: 600; text-transform: uppercase; color: #64748b; margin-bottom: 4px;">Selected Technologies</div>
                  <div>${renderTagListHtml(enquiry.technologies)}</div>
                </div>`
              : ""
          }
          ${
            enquiry.products.length > 0
              ? `<div style="margin: 12px 0;">
                  <div style="font-size: 12px; font-weight: 600; text-transform: uppercase; color: #64748b; margin-bottom: 4px;">Selected Products</div>
                  <div>${renderTagListHtml(enquiry.products)}</div>
                </div>`
              : ""
          }
          ${
            enquiry.message
              ? `<div style="margin: 16px 0; padding: 14px; background: #f8fafc; border-left: 3px solid #1d4ed8; border-radius: 4px;">
                  <div style="font-size: 12px; font-weight: 600; text-transform: uppercase; color: #64748b; margin-bottom: 6px;">Your Notes / Comments</div>
                  <div style="white-space: pre-wrap; font-size: 14px;">${escapeHtml(enquiry.message)}</div>
                </div>`
              : ""
          }
          <p style="margin-top: 20px; font-size: 14px; color: #475569;">
            Warm regards,<br />
            <strong>Chemdist Group</strong>
          </p>
        </div>
      `,
    }),
  );

  const results = await Promise.allSettled(tasks);
  for (const res of results) {
    if (res.status === "rejected") {
      console.error("[enquiryMailer] Email send failed:", res.reason);
    }
  }
}