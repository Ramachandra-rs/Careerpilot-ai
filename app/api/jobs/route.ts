
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { sql } from "@/lib/db";
import { z } from "zod";

const jobSchema = z.object({
  company: z.string().trim().min(1).max(200),
  role: z.string().trim().min(1).max(200),
  location: z.string().max(200),
  salary: z.string().max(100),
  status: z.enum([
    "Applied",
    "Interview",
    "Offered",
    "Rejected",
  ]),
  applied_date: z.string().date(),
  interview_date: z.union([
    z.string().date(),
    z.literal(""),
  ]),
  job_url: z.string().max(2000),
  notes: z.string().max(5000),
});

async function getUserId() {
  const { data: session } = await auth.getSession();
  return session?.user?.id ?? null;
}

function unauthorized() {
  return NextResponse.json(
    { error: "Unauthorized" },
    { status: 401 }
  );
}

function serverError(error: unknown) {
  console.error("Job API error:", error);

  return NextResponse.json(
    { error: "Something went wrong." },
    { status: 500 }
  );
}

// GET: Fetch all applications

export async function GET() {
  try {
    const userId = await getUserId();

    if (!userId) return unauthorized();

    const jobs = await sql`
      SELECT *
      FROM public.job_applications
      WHERE user_id = ${userId}
      ORDER BY created_at DESC
    `;

    return NextResponse.json(jobs);
  } catch (error) {
    return serverError(error);
  }
}

// POST: Add a new application

export async function POST(request: NextRequest) {
  try {
    const userId = await getUserId();

    if (!userId) return unauthorized();

    const body = await request.json();
    const parsed = jobSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter valid job details." },
        { status: 400 }
      );
    }

    const job = parsed.data;

    const result = await sql`
      INSERT INTO public.job_applications (
        user_id,
        company,
        role,
        location,
        salary,
        status,
        applied_date,
        interview_date,
        job_url,
        notes
      )
      VALUES (
        ${userId},
        ${job.company},
        ${job.role},
        ${job.location},
        ${job.salary},
        ${job.status},
        ${job.applied_date},
        ${job.interview_date || null},
        ${job.job_url},
        ${job.notes}
      )
      RETURNING *
    `;

    return NextResponse.json(result[0], {
      status: 201,
    });
  } catch (error) {
    return serverError(error);
  }
}

// PUT: Update an existing application

export async function PUT(request: NextRequest) {
  try {
    const userId = await getUserId();

    if (!userId) return unauthorized();

    const body = await request.json();

    const parsed = jobSchema.extend({
      id: z.string().uuid(),
    }).safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid application details." },
        { status: 400 }
      );
    }

    const job = parsed.data;

    const result = await sql`
      UPDATE public.job_applications
      SET
        company = ${job.company},
        role = ${job.role},
        location = ${job.location},
        salary = ${job.salary},
        status = ${job.status},
        applied_date = ${job.applied_date},
        interview_date = ${job.interview_date || null},
        job_url = ${job.job_url},
        notes = ${job.notes},
        updated_at = NOW()
      WHERE id = ${job.id}
      AND user_id = ${userId}
      RETURNING *
    `;

    if (!result.length) {
      return NextResponse.json(
        { error: "Application not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(result[0]);
  } catch (error) {
    return serverError(error);
  }
}

// DELETE: Remove an application

export async function DELETE(request: NextRequest) {
  try {
    const userId = await getUserId();

    if (!userId) return unauthorized();

    const id = request.nextUrl.searchParams.get("id");

    if (!z.string().uuid().safeParse(id).success) {
      return NextResponse.json(
        { error: "Invalid application ID." },
        { status: 400 }
      );
    }

    const result = await sql`
      DELETE FROM public.job_applications
      WHERE id = ${id}
      AND user_id = ${userId}
      RETURNING id
    `;

    if (!result.length) {
      return NextResponse.json(
        { error: "Application not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return serverError(error);
  }
}
