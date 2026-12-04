"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // 운영 환경에서 내부 에러 원인은 클라이언트 UI에 숨기고 로깅으로만 기록
    console.error("Unhandled Application Error:", error);
  }, [error]);

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl border border-gray-100 shadow-sm p-8 text-center">
        <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-rose-50 flex items-center justify-center text-rose-500">
          <AlertTriangle className="w-8 h-8" />
        </div>

        <p className="text-sm font-bold tracking-wider text-rose-500 mb-2">
          SYSTEM ERROR
        </p>
        <h1 className="text-2xl font-bold text-gray-900 mb-3">
          일시적인 오류가 발생했습니다
        </h1>
        <p className="text-sm text-gray-500 leading-relaxed mb-6">
          요청을 처리하는 중 예상치 못한 문제가 생겼습니다.
          <br />
          잠시 후 다시 시도하거나 홈으로 이동해 주세요.
        </p>

        {error.digest && (
          <div className="mb-6 px-3 py-2 rounded-lg bg-gray-50 border border-gray-100 text-xs text-gray-400 font-mono">
            Error Code: {error.digest}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => reset()}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            다시 시도하기
          </button>
          <Link
            href="/"
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold transition-colors"
          >
            <Home className="w-4 h-4" />
            홈으로 이동
          </Link>
        </div>
      </div>
    </div>
  );
}