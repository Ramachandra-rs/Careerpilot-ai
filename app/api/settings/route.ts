
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { sql } from "@/lib/db";
import { z } from "zod";

const settingsSchema = z.object({
  email_notifications: z.boolean(),
  job_reminders: z.boolean(),
  career_tips: z.boolean(),
  weekly_summary: z.boolean(),

  preferred_job_type: z.enum([
    "Full Time",
    "Part Time",
    "Internship",
    "Contract",
    "Freelance",
  ]),
});

// GET: Load settings

export async function GET() {
  try {
    const { data: session } = await auth.getSession();

    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const rows = await sql`
      SELECT *
      FROM public.user_settings
      WHERE user_id = ${session.user.id}
    `;

    return NextResponse.json({
      settings: rows[0] ?? {
        email_notifications: true,
        job_reminders: true,
        career_tips: true,
        weekly_summary: false,
        preferred_job_type: "Full Time",
      },

      account: {
        name: session.user.name,
        email: session.user.email,
      },
    });

  } catch {
    return NextResponse.json(
      { error: "Unable to load settings." },
      { status: 500 }
    );
  }
}

// POST: Save settings

export async function POST(request: NextRequest) {
  try {
    const { data: session } = await auth.getSession();

    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const parsed = settingsSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid settings." },
        { status: 400 }
      );
    }

    const settings = parsed.data;

    const rows = await sql`
      INSERT INTO public.user_settings (
        user_id,
        email_notifications,
        job_reminders,
        career_tips,
        weekly_summary,
        preferred_job_type
      )
      VALUES (
        ${session.user.id},
        ${settings.email_notifications},
        ${settings.job_reminders},
        ${settings.career_tips},
        ${settings.weekly_summary},
        ${settings.preferred_job_type}
      )
      ON CONFLICT (user_id)
      DO UPDATE SET
        email_notifications =
          EXCLUDED.email_notifications,
        job_reminders =
          EXCLUDED.job_reminders,
        career_tips =
          EXCLUDED.career_tips,
        weekly_summary =
          EXCLUDED.weekly_summary,
        preferred_job_type =
          EXCLUDED.preferred_job_type,
        updated_at = NOW()
      RETURNING *
    `;

    return NextResponse.json({
      success: true,
      settings: rows[0],
    });

  } catch {
    return NextResponse.json(
      { error: "Unable to save settings." },
      { status: 500 }
    );
  }
}
