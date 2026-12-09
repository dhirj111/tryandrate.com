import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { ContactSubmission } from "@/models/ContactSubmission";
import { checkRateLimit, getClientIp, hashIp } from "@/lib/rate-limit";
import { getEnv } from "@/lib/env";
import { logger } from "@/lib/logger";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(120),
  email: z.string().trim().email("Valid email is required").max(200),
  subject: z.string().trim().min(3, "Subject is required").max(200),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(5000),
  website: z.string().optional(), // honeypot
  formLoadedAt: z.number().finite(),
});

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request.headers);
    const ipHash = hashIp(ip);

    const rl = await checkRateLimit({
      namespace: "contact",
      identifier: ipHash,
      limit: 5,
      windowSeconds: 3600,
    });

    if (!rl.allowed) {
      return NextResponse.json(
        {
          error: "Too many messages sent recently. Please try again later.",
        },
        {
          status: 429,
          headers: { "Retry-After": String(rl.retryAfterSeconds) },
        }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid form input" },
        { status: 400 }
      );
    }

    const { name, email, subject, message, website, formLoadedAt } = parsed.data;

    // Honeypot check: silently accept to avoid tipping off bots
    if (website && website.trim().length > 0) {
      return NextResponse.json({ ok: true });
    }

    // Minimum fill time check (2.5 seconds)
    const elapsedMs = Date.now() - formLoadedAt;
    if (elapsedMs < 2500 || elapsedMs > 1000 * 60 * 60 * 24) {
      return NextResponse.json(
        { error: "Please take a moment to complete the form before submitting." },
        { status: 400 }
      );
    }

    try {
      await connectDB();
      await ContactSubmission.create({
        name,
        email,
        subject,
        message,
        ipHash,
        status: "unread",
      });
    } catch (dbErr) {
      logger.error("Contact submission DB unavailable", dbErr);
      const contactEmail = getEnv().CONTACT_EMAIL;
      const emailHint = contactEmail
        ? ` You can also email us directly at ${contactEmail}.`
        : "";
      return NextResponse.json(
        {
          error: `Our message inbox is temporarily unavailable. Please try again later.${emailHint}`,
        },
        { status: 503 }
      );
    }

    logger.info("Contact submission stored", { ipHash });
    return NextResponse.json({ ok: true });
  } catch (err) {
    logger.error("Contact submission error", err);
    return NextResponse.json(
      { error: "Unable to send your message right now. Please try again later." },
      { status: 500 }
    );
  }
}
