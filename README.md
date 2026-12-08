# ✍️ Zipil (지필) — AI 영작 교정 · 발음 평가 · 문서 분석 SaaS

> **AI 기반 영어 문장 교정, 실시간 발음 정확도 분석, 장문 문서 요약 및 토스페이먼츠 정기결제(테스트)를 통합한 1인 풀스택 웹 서비스**

[![Live Demo](https://img.shields.io/badge/Live_Demo-zipil--tawny.vercel.app-7c3aed?style=for-the-badge&logo=vercel&logoColor=white)](https://zipil-tawny.vercel.app)
![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![OpenAI](https://img.shields.io/badge/OpenAI_API-412991?style=for-the-badge&logo=openai&logoColor=white)

---

## 📌 프로젝트 개요

* **개발 형태:** 1인 풀스택 개발 (기획 · UI/UX · 백엔드 API · DB/RLS · 보안 설계 · 프로덕션 배포)
* **개발 기간:** `2026.08 ~ 2026.12` *(실 작업 28일)*
  * **1차 MVP 개발 (`2026.08 ~ 2026.09`):** AI 영작 교정, 음성 발음 평가, 단어장·기록장, 퀴즈·출석, 토스페이먼츠 테스트 빌링 연동
  * **2차 보안 고도화 및 배포 QA (`2026.11 ~ 2026.12`):** 전 AI 엔드포인트 JWT 인증·Rate Limiting 적용, 커스텀 에러 바운더리, HTTP 보안 헤더 5종 적용 및 프로덕션 E2E 검증
* **배포 URL:** https://zipil-tawny.vercel.app

---

## ✨ 핵심 기능

| 영역 | 주요 기능 |
| :--- | :--- |
| **AI 영작 교정 & 단어 분해** | 한글/영문 입력 시 자연스러운 영어 교정, 한국어 완역, 뉘앙스 해설 및 품사·뜻 토큰 분해 뷰 제공 |
| **발음 평가 & TTS** | Web Speech API(`SpeechRecognition`, `speechSynthesis`) 기반 배속별 원어민 듣기 및 단어별 매칭률(%) 시각화 |
| **AI 문서 분석 (PRO)** | 최대 3,000자 영문 논문·아티클 3/5/10줄 요약, 전체 번역, 핵심 어휘 자동 추출 및 원클릭 단어장 저장 |
| **개인화 학습 관리** | 나만의 단어장(블라인드·암기 체크·다중 삭제), 학습 기록장, AI 퀴즈 및 일일 출석 통계 대시보드 |
| **구독 결제 데모** | Toss Payments SDK(`requestBillingAuth`) 기반 테스트 카드 빌링 등록 및 PRO 권한 제어 *(실제 미청구)* |

---

## 🏗️ 시스템 & 보안 아키텍처

단순 AI API 래핑에 그치지 않고, **API 비용 남용 방지 · 인증/인가 검증 · 브라우저 공격 표면 최소화**를 목표로 다계층 보안 구조를 적용했습니다.

```mermaid
flowchart LR
    U[User Browser] -->|HTTPS + 5종 보안 헤더| NX[Next.js 16 App Router / Vercel]
    NX -->|Bearer JWT| API["Protected API Routes<br/>(/api/analyze, /document, /chat, /hint)"]
    API -->|1. JWT 검증| AUTH[Supabase Auth]
    API -->|2. Sliding Window Rate Limit| DB_ADMIN["Supabase Admin<br/>(Service Role)"]
    API -->|3. AI 추론| OAI[OpenAI API]
    U -->|Client Query + RLS 정책| DB[(Supabase PostgreSQL)]
    U -->|테스트 빌링 인증| TOSS[Toss Payments SDK]
```

### 🔒 적용된 보안 설계

1. **API 인증 강제 (`401 Unauthorized`)**
   * OpenAI API를 호출하는 모든 서버 라우트(`/api/analyze`, `/api/document`, `/api/chat`, `/api/hint`)에서 요청 헤더의 Supabase JWT를 서버 측에서 검증해 비인증 외부 직접 호출 차단.
2. **DB 기반 Rate Limiting (`429 Too Many Requests`)**
   * 서버리스(Vercel) 환경의 인메모리 상태 초기화 한계를 보완하기 위해 Supabase 기반 호출 제한 로직을 구현하여 API 과금 폭탄(DoS) 방어.
3. **행 수준 보안(RLS) 및 권한 분리**
   * 클라이언트 조회/저장은 Supabase `anon` 키와 테이블별 RLS(`auth.uid() = user_id`)로 격리하고, 서버 전용 관리 작업만 `SUPABASE_SERVICE_ROLE_KEY`로 분리.
4. **HTTP 보안 응답 헤더 5종 & 정보 노출 차단 (`next.config.ts`)**
   * `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Strict-Transport-Security`(HSTS) 전역 적용.
   * `Permissions-Policy`에서 카메라·위치 권한을 차단하고 발음 녹음에 필요한 `microphone=(self)`만 최소 권한 원칙으로 허용.
   * `poweredByHeader: false` 설정으로 `X-Powered-By: Next.js` 프레임워크 핑거프린팅 차단.
5. **안전한 예외 처리 (`error.tsx`, `not-found.tsx`)**
   * 런타임 오류 발생 시 내부 에러 메시지나 스택 트레이스 노출을 차단하고 안전한 `error.digest` 참조값과 복구 UI만 제공.

---

## 🛠️ 주요 트러블슈팅

### 1. Vercel 프로덕션 빌드 실패 (`SUPABASE_SERVICE_ROLE_KEY` 누락)
* **원인:** 보안 강화를 위해 서버 전용 Admin 클라이언트(`supabaseAdmin.ts`)를 도입한 뒤 자동 배포 시, 운영 환경 변수에 Service Role Key가 미등록되어 정적 페이지 수집 단계에서 빌드 중단.
* **해결:** Vercel `Environment Variables`에 서버 전용 키(`SUPABASE_SERVICE_ROLE_KEY`, `TOSS_SECRET_KEY`)를 **Secret** 타입으로, 클라이언트 공개 키를 **Config** 타입으로 분리 등록해 로컬·운영 환경 완전 동기화.

### 2. Supabase 조회 시 브라우저 콘솔 `406 (Not Acceptable)` 반복 발생
* **원인:** `profiles` 및 일일 `attendance` 조회 쿼리에 `.single()`을 사용해 레코드가 0행인 신규/당일 미출석 상태에서 PostgREST가 `406` 에러를 반환.
* **해결:** 전체 코드베이스의 선택적 단건 조회를 0행 시 안전하게 `null`을 반환하는 `.maybeSingle()`로 교체하여 전 페이지 콘솔 에러 `0건` 달성.

### 3. Rate Limit(`429`) 차단 시 기존 AI 문서 분석 결과 유실
* **원인:** `/analyze`에서 요청 직전 `setResult(null)`을 선제 실행해, 연속 호출 제한(`429`)이나 일시적 오류 발생 시 사용자가 보고 있던 직전 요약·단어장 결과까지 초기화되는 UX 결함.
* **해결:** 선제 초기화를 제거하고 `200 OK` 응답 시점에만 상태를 갱신하며, 요청 직전 `supabase.auth.getSession()`을 재조회해 장시간 체류 시 만료 토큰(`401`) 오류까지 함께 방지.

---

## 💻 기술 스택

* **Frontend:** Next.js 16 (App Router, Turbopack), React, TypeScript, Tailwind CSS, Lucide React
* **Backend & DB:** Next.js Route Handlers, Supabase (Auth, PostgreSQL, Row Level Security)
* **AI & External APIs:** OpenAI API, Toss Payments SDK, Web Speech API (TTS / STT)
* **Deployment:** Vercel (CI/CD, Production Environment Management)

---

## 🚀 로컬 실행 방법

```bash
# 1. 저장소 클론 및 패키지 설치
git clone [https://github.com/joosangdon/zipil.git](https://github.com/joosangdon/zipil.git)
cd zipil
npm install

# 2. 환경 변수 설정 (.env.example 참고)
cp .env.example .env.local

# 3. 개발 서버 실행
npm run dev
```

필수 환경 변수 목록은 루트 디렉터리의 [`.env.example`](./.env.example)을 참고하세요.