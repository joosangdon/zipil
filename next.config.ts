import type { NextConfig } from "next";

const securityHeaders = [
  {
    // MIME 타입 스니핑(XSS 악용) 차단
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    // 외부 사이트의 iframe 삽입(Clickjacking) 차단
    key: "X-Frame-Options",
    value: "SAMEORIGIN",
  },
  {
    // 외부 이동 시 민감한 URL 경로 유출 방지
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    // 프로덕션 환경 HTTPS 통신 강제 (HSTS)
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    // 발음 평가 기능을 위해 현재 도메인(self) 마이크만 허용하고 불필요한 장치 권한 차단
    key: "Permissions-Policy",
    value: "camera=(), geolocation=(), microphone=(self)",
  },
];

const nextConfig: NextConfig = {
  // 응답 헤더에서 X-Powered-By: Next.js 제거 (서버 스택 핑거프린팅 방지)
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;