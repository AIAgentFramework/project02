# 갈릴레오 개발 관리 시스템 — 화면 프로토타입

개념을 잡기 위한 클릭 프로토타입입니다. DB·인증·실제 LLM 호출 없이 목업 데이터(`lib/data.ts`)로 동작하며, 새로고침하면 초기값으로 돌아갑니다.

- 좌측 하단 "역할 미리보기"로 개발·테스트·품질·관리자 화면을 전환해 볼 수 있습니다.
- 점수 = 100 − (critical 15 · major 5 · minor 1 감점 합), 기준 80점 미만 또는 critical 1건 이상이면 배포 차단 (Setting > 배포 게이트에서 변경).

## 실행

```bash
cd prototype
pnpm install
pnpm dev   # http://localhost:3100
```

## Vercel 배포

```bash
npx vercel        # 미리보기 배포
npx vercel --prod # 운영 배포
```

Git 연동 배포 시 Vercel 프로젝트 Settings → Build and Deployment → **Root Directory**를 `prototype`으로 지정합니다.
