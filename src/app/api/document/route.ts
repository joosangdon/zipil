import { NextResponse } from "next/server";
import OpenAI from "openai";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { checkApiRateLimit } from "@/lib/rateLimit";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: Request) {
  try {
    // 1. Authorization 토큰 검증
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "인증 정보가 없습니다." }, { status: 401 });
    }
    const token = authHeader.replace("Bearer ", "");

    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token);
    if (authError || !user) {
      return NextResponse.json({ error: "유효하지 않은 로그인입니다." }, { status: 401 });
    }

    // 2. PRO 권한 검증 (service_role 기반이라 RLS 간섭 없이 정확히 조회)
    const ADMIN_EMAILS = ["plimieom0@gmail.com", "admin@zipil.com"];
    let isPro = ADMIN_EMAILS.includes(user.email || "");

    if (!isPro) {
      const { data: sub } = await supabaseAdmin
        .from("subscriptions")
        .select("status")
        .eq("user_id", user.id)
        .maybeSingle();

      if (sub?.status === "ACTIVE") {
        isPro = true;
      }
    }

    if (!isPro) {
      return NextResponse.json({ error: "PRO 멤버십 전용 기능입니다." }, { status: 403 });
    }

    // 3. DB 기반 Rate Limiting (1분당 최대 5회 제한)
    const rateLimit = await checkApiRateLimit(user.id, "/api/document", 5, 60);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: `요청이 너무 많습니다. ${rateLimit.retryAfterSeconds}초 후 다시 시도해 주세요.` },
        {
          status: 429,
          headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
        }
      );
    }

    // 4. 입력값 검증 및 OpenAI 호출
    const { text, summaryLength } = await req.json();

    if (!text || text.trim() === "") {
      return NextResponse.json({ error: "분석할 문서를 입력해주세요." }, { status: 400 });
    }
    if (text.length > 3000) {
      return NextResponse.json({ error: "텍스트가 3,000자를 초과했습니다." }, { status: 400 });
    }

    const allowedLengths = [3, 5, 10];
    const targetLength = allowedLengths.includes(summaryLength) ? summaryLength : 3;

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `You are an expert English-Korean translator and English teacher. 
          Analyze the provided English text and return a JSON object exactly matching this structure:
          {
            "summary": "Provide exactly ${targetLength} sentences summarizing the core content in natural Korean.",
            "translation": "Provide the full Korean translation of the provided text.",
            "words": [
              {"word": "english word 1", "meaning": "Korean meaning", "pos": "part of speech (e.g., 명사, 동사)"},
              {"word": "english word 2", "meaning": "Korean meaning", "pos": "part of speech"}
            ] (Extract exactly 5 difficult/advanced English words from the text)
          }`,
        },
        {
          role: "user",
          content: text,
        },
      ],
      temperature: 0.3,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return NextResponse.json(result);
  } catch (error) {
    console.error("Document Analysis Error:", error);
    return NextResponse.json(
      { error: "문서 분석 중 서버 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}