import Link from "next/link";
import { FileQuestion, Home, Sparkles } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl border border-gray-100 shadow-sm p-8 text-center">
        <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-violet-50 flex items-center justify-center text-violet-600">
          <FileQuestion className="w-8 h-8" />
        </div>

        <p className="text-sm font-bold tracking-wider text-violet-600 mb-2">
          404 NOT FOUND
        </p>
        <h1 className="text-2xl font-bold text-gray-900 mb-3">
          페이지를 찾을 수 없습니다
        </h1>
        <p className="text-sm text-gray-500 leading-relaxed mb-8">
          주소가 잘못 입력되었거나, 삭제 혹은 변경된 페이지입니다.
          <br />
          홈으로 돌아가 영어 학습을 이어가 보세요.
        </p>

        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/"
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition-colors"
          >
            <Home className="w-4 h-4" />
            홈으로 돌아가기
          </Link>
          <Link
            href="/analyze"
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            AI 문서 분석
          </Link>
        </div>
      </div>
    </div>
  );
}