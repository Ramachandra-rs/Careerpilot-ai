
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { sql } from "@/lib/db";
import { z } from "zod";

const resumeSchema = z.object({
  full_name: z.string().trim().min(1).max(200),
  job_title: z.string().max(200),
  email: z.string().max(200),
  phone: z.string().max(50),
  location: z.string().max(200),
  linkedin: z.string().max(500),
  github: z.string().max(500),
  summary: z.string().max(5000),
  education: z.string().max(10000),
  skills: z.string().max(5000),
  experience: z.string().max(10000),
  projects: z.string().max(10000),
  certifications: z.string().max(5000),
});

// Fetch saved resume

export async function GET() {
  try {
    const { data: session } = await auth.getSession();

    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const result = await sql`
      SELECT
        full_name, job_title, email, phone,
        location, linkedin, github, summary,
        education, skills, experience,
        projects, certifications
      FROM public.resumes
      WHERE user_id = ${session.user.id}
      LIMIT 1
    `;

    return NextResponse.json(
      result[0] || {
        full_name: session.user.name || "",
        email: session.user.email || "",
      }
    );
  } catch (error) {
    console.error("Resume GET error:", error);

    return NextResponse.json(
      { error: "Unable to load resume." },
      { status: 500 }
    );
  }
}

// Create or update resume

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
    const parsed = resumeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter valid resume details." },
        { status: 400 }
      );
    }

    const r = parsed.data;

    await sql`
      INSERT INTO public.resumes (
        user_id,
        full_name,
        job_title,
        email,
        phone,
        location,
        linkedin,
        github,
        summary,
        education,
        skills,
        experience,
        projects,
        certifications
      )
      VALUES (
        ${session.user.id},
        ${r.full_name},
        ${r.job_title},
        ${r.email},
        ${r.phone},
        ${r.location},
        ${r.linkedin},
        ${r.github},
        ${r.summary},
        ${r.education},
        ${r.skills},
        ${r.experience},
        ${r.projects},
        ${r.certifications}
      )
      ON CONFLICT (user_id)
      DO UPDATE SET
        full_name = EXCLUDED.full_name,
        job_title = EXCLUDED.job_title,
        email = EXCLUDED.email,
        phone = EXCLUDED.phone,
        location = EXCLUDED.location,
        linkedin = EXCLUDED.linkedin,
        github = EXCLUDED.github,
        summary = EXCLUDED.summary,
        education = EXCLUDED.education,
        skills = EXCLUDED.skills,
        experience = EXCLUDED.experience,
        projects = EXCLUDED.projects,
        certifications = EXCLUDED.certifications,
        updated_at = NOW()
    `;

    return NextResponse.json({
      success: true,
      message: "Resume saved successfully.",
    });
  } catch (error) {
    console.error("Resume POST error:", error);

    return NextResponse.json(
      { error: "Unable to save resume." },
      { status: 500 }
    );
  }
}
