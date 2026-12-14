
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { sql } from "@/lib/db";
import { z } from "zod";

const optionalUrl = z.string().trim().max(500).refine(
  (value) => {
    if (!value) return true;

    try {
      const url = new URL(value);
      return url.protocol === "https:" ||
             url.protocol === "http:";
    } catch {
      return false;
    }
  },
  "Enter a valid HTTP or HTTPS URL."
);

const profileSchema = z.object({
  full_name: z.string().trim().min(2).max(150),
  phone: z.string().trim().max(30),
  location: z.string().trim().max(200),
  job_title: z.string().trim().max(200),
  bio: z.string().trim().max(2000),
  education: z.string().trim().max(1000),

  experience_level: z.enum([
    "Fresher",
    "Intermediate",
    "Experienced",
  ]),

  skills: z.string().trim().max(5000),
  target_role: z.string().trim().max(200),
  preferred_location: z.string().trim().max(200),
  linkedin: optionalUrl,
  github: optionalUrl,
  portfolio: optionalUrl,
});

// GET: Load user profile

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
      FROM public.user_profiles
      WHERE user_id = ${session.user.id}
    `;

    const profile = rows[0] ?? {
      full_name: session.user.name || "",
      phone: "",
      location: "",
      job_title: "",
      bio: "",
      education: "",
      experience_level: "Fresher",
      skills: "",
      target_role: "",
      preferred_location: "",
      linkedin: "",
      github: "",
      portfolio: "",
    };

    return NextResponse.json({
      ...profile,
      email: session.user.email,
    });

  } catch {
    return NextResponse.json(
      { error: "Unable to load profile." },
      { status: 500 }
    );
  }
}

// POST: Create or update profile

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
    const parsed = profileSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Invalid profile information.",
        },
        { status: 400 }
      );
    }

    const profile = parsed.data;

    const rows = await sql`
      INSERT INTO public.user_profiles (
        user_id,
        full_name,
        phone,
        location,
        job_title,
        bio,
        education,
        experience_level,
        skills,
        target_role,
        preferred_location,
        linkedin,
        github,
        portfolio
      )
      VALUES (
        ${session.user.id},
        ${profile.full_name},
        ${profile.phone},
        ${profile.location},
        ${profile.job_title},
        ${profile.bio},
        ${profile.education},
        ${profile.experience_level},
        ${profile.skills},
        ${profile.target_role},
        ${profile.preferred_location},
        ${profile.linkedin},
        ${profile.github},
        ${profile.portfolio}
      )
      ON CONFLICT (user_id)
      DO UPDATE SET
        full_name = EXCLUDED.full_name,
        phone = EXCLUDED.phone,
        location = EXCLUDED.location,
        job_title = EXCLUDED.job_title,
        bio = EXCLUDED.bio,
        education = EXCLUDED.education,
        experience_level = EXCLUDED.experience_level,
        skills = EXCLUDED.skills,
        target_role = EXCLUDED.target_role,
        preferred_location = EXCLUDED.preferred_location,
        linkedin = EXCLUDED.linkedin,
        github = EXCLUDED.github,
        portfolio = EXCLUDED.portfolio,
        updated_at = NOW()
      RETURNING *
    `;

    return NextResponse.json({
      success: true,
      profile: {
        ...rows[0],
        email: session.user.email,
      },
    });

  } catch {
    return NextResponse.json(
      { error: "Unable to save profile." },
      { status: 500 }
    );
  }
}
