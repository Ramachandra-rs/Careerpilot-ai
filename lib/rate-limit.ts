import "server-only";
import { sql } from "@/lib/db";

export async function checkRateLimit(
  userId: string,
  feature: string,
  limit: number = 10
): Promise<boolean> {
  const rows = await sql`
    INSERT INTO public.ai_rate_limits (
      user_id,
      feature,
      window_start,
      request_count
    )
    VALUES (
      ${userId},
      ${feature},
      date_trunc('hour', NOW()),
      1
    )
    ON CONFLICT (
      user_id,
      feature,
      window_start
    )
    DO UPDATE SET
      request_count =
        ai_rate_limits.request_count + 1
    WHERE ai_rate_limits.request_count < ${limit}
    RETURNING request_count
  `;

  return rows.length > 0;
}