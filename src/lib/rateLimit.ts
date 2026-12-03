import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export interface RateLimitResult {
  allowed: boolean;
  currentCount: number;
  retryAfterSeconds: number;
}

export async function checkApiRateLimit(
  userId: string,
  endpoint: string,
  limit: number = 5,
  windowSeconds: number = 60
): Promise<RateLimitResult> {
  const { data, error } = await supabaseAdmin.rpc("check_rate_limit", {
    p_user_id: userId,
    p_endpoint: endpoint,
    p_limit: limit,
    p_window_seconds: windowSeconds,
  });

  if (error) {
    console.error("Rate limit RPC error:", error);
    return { allowed: false, currentCount: limit, retryAfterSeconds: 10 };
  }

  const row = Array.isArray(data) ? data[0] : data;

  return {
    allowed: Boolean(row?.allowed),
    currentCount: Number(row?.current_count ?? 0),
    retryAfterSeconds: Number(row?.retry_after_seconds ?? 0),
  };
}

// 💡 인증(401) + Rate Limiting(429) 공통 가드
export async function guardApiRequest(
  req: Request,
  endpoint: string,
  limit: number = 10,
  windowSeconds: number = 60
) {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: "로그인이 필요합니다." },
        { status: 401 }
      ),
    };
  }

  const token = authHeader.replace("Bearer ", "");
  const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token);

  if (authError || !user) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: "유효하지 않은 로그인입니다." },
        { status: 401 }
      ),
    };
  }

  const rateLimit = await checkApiRateLimit(user.id, endpoint, limit, windowSeconds);
  if (!rateLimit.allowed) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: `요청이 너무 많습니다. ${rateLimit.retryAfterSeconds}초 후 다시 시도해 주세요.` },
        {
          status: 429,
          headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
        }
      ),
    };
  }

  return { user, errorResponse: null };
}