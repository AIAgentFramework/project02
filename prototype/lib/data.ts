// 프로토타입 목업 데이터. 실제 시스템에서는 Prisma(PostgreSQL) 테이블로 옮겨 간다.

export type Role = "dev" | "test" | "qa" | "admin";
export const ROLES: { key: Role; label: string; desc: string }[] = [
  { key: "dev", label: "개발", desc: "소스 점검 요청·결과 확인" },
  { key: "test", label: "테스트", desc: "점검 결과 조회·테스트 이관 확인" },
  { key: "qa", label: "품질", desc: "스킬 관리·배포 차단 예외 승인" },
  { key: "admin", label: "관리자", desc: "사용자·권한·연동 설정 전체" },
];

export type MenuKey = "dashboard" | "reviews" | "skills" | "users" | "permissions" | "settings";
export const MENUS: { key: MenuKey; label: string }[] = [
  { key: "dashboard", label: "대시보드" },
  { key: "reviews", label: "소스 점검" },
  { key: "skills", label: "Skill 관리" },
  { key: "users", label: "사용자 관리" },
  { key: "permissions", label: "권한 관리" },
  { key: "settings", label: "Setting" },
];

export type ActionKey = "review.run" | "skill.edit" | "skill.activate" | "gate.override" | "settings.edit";
export const ACTIONS: { key: ActionKey; label: string }[] = [
  { key: "review.run", label: "소스 점검 실행" },
  { key: "skill.edit", label: "스킬 등록·새 버전 작성" },
  { key: "skill.activate", label: "스킬 버전 활성화" },
  { key: "gate.override", label: "배포 차단 예외 승인" },
  { key: "settings.edit", label: "연동 설정 변경" },
];

export type Matrix = Record<Role, { menus: MenuKey[]; actions: ActionKey[] }>;
export const DEFAULT_MATRIX: Matrix = {
  dev: { menus: ["dashboard", "reviews", "skills"], actions: ["review.run"] },
  test: { menus: ["dashboard", "reviews", "skills"], actions: [] },
  qa: { menus: ["dashboard", "reviews", "skills"], actions: ["review.run", "skill.edit", "skill.activate", "gate.override"] },
  admin: {
    menus: ["dashboard", "reviews", "skills", "users", "permissions", "settings"],
    actions: ["review.run", "skill.edit", "skill.activate", "gate.override", "settings.edit"],
  },
};

export type User = { id: string; name: string; email: string; role: Role; team: string; status: "활성" | "초대 대기" | "비활성"; lastActive: string };
export const USERS: User[] = [
  { id: "u1", name: "김개발", email: "dev.kim@example.com", role: "dev", team: "주문개발팀", status: "활성", lastActive: "2026-12-10 15:42" },
  { id: "u2", name: "박자바", email: "java.park@example.com", role: "dev", team: "결제개발팀", status: "활성", lastActive: "2026-12-10 11:05" },
  { id: "u3", name: "이아밥", email: "abap.lee@example.com", role: "dev", team: "SAP SD팀", status: "활성", lastActive: "2026-12-09 17:30" },
  { id: "u4", name: "정테스트", email: "qa.jung@example.com", role: "test", team: "테스트팀", status: "활성", lastActive: "2026-12-10 09:12" },
  { id: "u5", name: "최품질", email: "quality.choi@example.com", role: "qa", team: "품질보증팀", status: "활성", lastActive: "2026-12-10 14:20" },
  { id: "u6", name: "한관리", email: "admin.han@example.com", role: "admin", team: "개발운영팀", status: "활성", lastActive: "2026-12-10 16:01" },
  { id: "u7", name: "오신입", email: "new.oh@example.com", role: "dev", team: "주문개발팀", status: "초대 대기", lastActive: "-" },
];

export type SkillCategory = "개발방법론" | "개발 가이드" | "코딩 규칙";
export type SkillVersion = { version: string; status: "active" | "draft" | "archived"; author: string; createdAt: string; note: string; content: string };
export type Skill = { id: string; key: string; name: string; category: SkillCategory; target: string; description: string; versions: SkillVersion[] };

const JAVA_RULES_V13 = `---
name: java-coding-rules
description: 사내 Java/Spring 서비스 코딩 규칙. Java 소스 점검 시 적용한다.
---

# Java 코딩 규칙

각 규칙은 \`[심각도]\`를 가진다. 점검 결과의 감점은 심각도 기준으로 계산한다.

## JAVA-01 [critical] SQL 문자열 결합 금지
- 쿼리에 사용자 입력을 문자열로 이어 붙이지 않는다.
- MyBatis는 \`#{}\`만 사용하고 \`\${}\`는 금지한다.

## JAVA-02 [critical] 비밀 정보 하드코딩 금지
- 비밀번호·API 키·토큰을 소스에 넣지 않는다. 환경 변수나 Vault를 쓴다.

## JAVA-03 [major] 예외 삼키기 금지
- \`catch\` 블록을 비워 두거나 \`printStackTrace()\`만 호출하지 않는다.
- 로그를 남기고 의미 있는 예외로 다시 던진다.

## JAVA-04 [major] 트랜잭션 경계
- 쓰기 작업은 Service 계층의 \`@Transactional\` 안에서만 수행한다.

## JAVA-05 [minor] 매직 넘버 금지
- 의미 있는 숫자·문자열은 상수로 선언한다.

## JAVA-06 [minor] 메서드 길이
- 한 메서드는 60줄을 넘기지 않는다.
`;

const JAVA_RULES_V12 = JAVA_RULES_V13.replace(/\n## JAVA-06[\s\S]*$/, "\n");

const ABAP_RULES = `---
name: abap-coding-rules
description: SAP ERP ABAP 개발 코딩 규칙. 트랜스포트 요청의 ABAP 오브젝트 점검 시 적용한다.
---

# ABAP 코딩 규칙

## ABAP-01 [critical] 루프 안 SELECT 금지
- \`LOOP\` 안에서 \`SELECT\`를 실행하지 않는다. \`FOR ALL ENTRIES\` 또는 JOIN을 쓴다.

## ABAP-02 [critical] 권한 점검 누락 금지
- 데이터 변경 전 \`AUTHORITY-CHECK\`를 수행한다.

## ABAP-03 [major] SELECT * 금지
- 필요한 필드만 조회한다.

## ABAP-04 [major] SY-SUBRC 확인
- DB 작업·함수 호출 뒤 \`SY-SUBRC\`를 확인한다.

## ABAP-05 [minor] 명명 규칙
- 지역 변수는 \`LV_\`, 내부 테이블은 \`LT_\`, 구조는 \`LS_\` 접두어를 쓴다.
`;

const GUIDE = `---
name: layered-architecture-guide
description: Controller-Service-Repository 계층 구조 개발 가이드. 모든 백엔드 소스 점검에 적용한다.
---

# 계층 구조 개발 가이드

## ARCH-01 [major] 계층 건너뛰기 금지
- Controller는 Repository를 직접 호출하지 않는다.

## ARCH-02 [minor] DTO 분리
- API 요청·응답에는 Entity 대신 DTO를 쓴다.
`;

const METHOD = `---
name: commit-and-branch-method
description: 브랜치 전략과 커밋 메시지 규칙. 점검 대상 커밋 메시지에 적용한다.
---

# 브랜치·커밋 방법론

## METH-01 [minor] 커밋 메시지 형식
- \`[티켓번호] 유형: 요약\` 형식을 따른다. 예: \`[ORD-142] feat: 주문 취소 API\`

## METH-02 [minor] 브랜치 이름
- \`feature/티켓번호\`, \`hotfix/티켓번호\`, \`release/버전\`만 허용한다.
`;

export const SKILLS: Skill[] = [
  {
    id: "s1", key: "java-coding-rules", name: "Java 코딩 규칙", category: "코딩 규칙", target: "Java",
    description: "사내 Java/Spring 서비스 코딩 규칙",
    versions: [
      { version: "1.3.0", status: "active", author: "최품질", createdAt: "2026-12-02", note: "메서드 길이 규칙(JAVA-06) 추가", content: JAVA_RULES_V13 },
      { version: "1.2.0", status: "archived", author: "최품질", createdAt: "2026-10-15", note: "MyBatis \${} 금지 명시", content: JAVA_RULES_V12 },
      { version: "1.4.0", status: "draft", author: "최품질", createdAt: "2026-12-09", note: "로깅 규칙 추가 검토 중", content: JAVA_RULES_V13 + "\n## JAVA-07 [minor] 로그 레벨\n- 운영 로그에 DEBUG를 남기지 않는다.\n" },
    ],
  },
  {
    id: "s2", key: "abap-coding-rules", name: "ABAP 코딩 규칙", category: "코딩 규칙", target: "ABAP",
    description: "SAP ERP ABAP 개발 코딩 규칙",
    versions: [
      { version: "2.0.1", status: "active", author: "최품질", createdAt: "2026-11-20", note: "SY-SUBRC 규칙 문구 정리", content: ABAP_RULES },
      { version: "2.0.0", status: "archived", author: "한관리", createdAt: "2026-09-01", note: "최초 등록", content: ABAP_RULES },
    ],
  },
  {
    id: "s3", key: "layered-architecture-guide", name: "계층 구조 개발 가이드", category: "개발 가이드", target: "Java",
    description: "Controller-Service-Repository 계층 구조",
    versions: [{ version: "1.0.0", status: "active", author: "한관리", createdAt: "2026-08-12", note: "최초 등록", content: GUIDE }],
  },
  {
    id: "s4", key: "commit-and-branch-method", name: "브랜치·커밋 방법론", category: "개발방법론", target: "공통",
    description: "브랜치 전략과 커밋 메시지 규칙",
    versions: [{ version: "1.1.0", status: "active", author: "한관리", createdAt: "2026-09-30", note: "hotfix 브랜치 허용", content: METHOD }],
  },
  {
    id: "s5", key: "typescript-coding-rules", name: "TypeScript 코딩 규칙", category: "코딩 규칙", target: "TypeScript",
    description: "프론트엔드 TypeScript 규칙 (작성 중)",
    versions: [{ version: "0.1.0", status: "draft", author: "최품질", createdAt: "2026-12-08", note: "초안", content: "---\nname: typescript-coding-rules\ndescription: 프론트엔드 TypeScript 규칙\n---\n\n# TypeScript 코딩 규칙\n\n## TS-01 [major] any 금지\n" }],
  },
];

export type Repo = { name: string; provider: string; lang: string; branches: string[]; tags: string[] };
export const REPOS: Repo[] = [
  { name: "order-service", provider: "GitLab", lang: "Java", branches: ["main", "feature/ORD-142", "feature/ORD-150", "hotfix/ORD-139"], tags: ["v1.8.2 (운영 배포)", "v1.8.1"] },
  { name: "payment-api", provider: "GitLab", lang: "Java", branches: ["main", "release/2.3", "feature/PAY-77"], tags: ["v2.2.0 (운영 배포)"] },
  { name: "admin-web", provider: "GitHub", lang: "TypeScript", branches: ["main", "feature/ADM-31"], tags: ["v0.9.0 (운영 배포)"] },
];

export type Transport = { id: string; desc: string; owner: string; target: string; objects: { type: string; name: string }[] };
export const TRANSPORTS: Transport[] = [
  { id: "DEVK900231", desc: "판매오더 리포트 성능 개선", owner: "이아밥", target: "QAS → PRD", objects: [{ type: "PROG", name: "ZSD_ORDER_REPORT" }, { type: "CLAS", name: "ZCL_SD_ORDER_UTIL" }] },
  { id: "DEVK900245", desc: "출하 확정 BAPI 래퍼 추가", owner: "이아밥", target: "DEV → QAS", objects: [{ type: "FUGR", name: "ZFG_SD_DELIVERY" }, { type: "PROG", name: "ZSD_DELIVERY_CONFIRM" }, { type: "TABL", name: "ZSD_DLV_LOG" }] },
];

export type Severity = "critical" | "major" | "minor";
export type Violation = { severity: Severity; skillKey: string; rule: string; file: string; line: number; message: string; suggestion: string; snippet: string };
export type Review = {
  id: string;
  source: "git" | "sap";
  target: string;
  detail: string;
  requester: string;
  at: string;
  status: "running" | "done";
  files: string[];
  skills: { key: string; version: string }[];
  violations: Violation[];
  override?: { by: string; reason: string; at: string };
};

export const REVIEWS: Review[] = [
  {
    id: "R-1042", source: "git", target: "order-service", detail: "feature/ORD-142 → v1.8.2 (운영 배포) · 커밋 4개 · 파일 5개",
    requester: "김개발", at: "2026-12-10 15:40", status: "done",
    files: ["src/main/java/com/acme/order/OrderController.java", "src/main/java/com/acme/order/OrderService.java", "src/main/java/com/acme/order/OrderRepository.java", "src/main/java/com/acme/order/CancelPolicy.java", "src/main/resources/mapper/OrderMapper.xml"],
    skills: [{ key: "java-coding-rules", version: "1.3.0" }, { key: "layered-architecture-guide", version: "1.0.0" }, { key: "commit-and-branch-method", version: "1.1.0" }],
    violations: [
      { severity: "critical", skillKey: "java-coding-rules", rule: "JAVA-01", file: "src/main/resources/mapper/OrderMapper.xml", line: 42, message: "주문 검색 조건에 ${keyword}를 사용해 SQL 인젝션 위험이 있습니다.", suggestion: "#{keyword}로 바꾸고 LIKE는 CONCAT('%', #{keyword}, '%')를 사용하세요.", snippet: "WHERE o.memo LIKE '%${keyword}%'" },
      { severity: "major", skillKey: "java-coding-rules", rule: "JAVA-03", file: "src/main/java/com/acme/order/OrderService.java", line: 118, message: "결제 취소 실패 예외를 잡고 아무 처리도 하지 않습니다.", suggestion: "로그를 남기고 OrderCancelException으로 다시 던지세요.", snippet: "} catch (PaymentException e) {\n    // ignore\n}" },
      { severity: "major", skillKey: "layered-architecture-guide", rule: "ARCH-01", file: "src/main/java/com/acme/order/OrderController.java", line: 57, message: "Controller에서 OrderRepository를 직접 호출합니다.", suggestion: "OrderService.findCancelable()로 옮기세요.", snippet: "return orderRepository.findByStatus(\"PAID\");" },
      { severity: "minor", skillKey: "java-coding-rules", rule: "JAVA-05", file: "src/main/java/com/acme/order/CancelPolicy.java", line: 23, message: "취소 가능 기간 7이 매직 넘버로 쓰였습니다.", suggestion: "CANCELABLE_DAYS 상수로 선언하세요.", snippet: "if (days > 7) {" },
      { severity: "minor", skillKey: "commit-and-branch-method", rule: "METH-01", file: "(커밋 a3f91c2)", line: 0, message: "커밋 메시지 'fix'가 형식에 맞지 않습니다.", suggestion: "[ORD-142] fix: 취소 기간 계산 오류 수정", snippet: "fix" },
    ],
  },
  {
    id: "R-1041", source: "sap", target: "DEVK900231", detail: "판매오더 리포트 성능 개선 · QAS → PRD · 오브젝트 2개",
    requester: "이아밥", at: "2026-12-10 11:22", status: "done",
    files: ["PROG ZSD_ORDER_REPORT", "CLAS ZCL_SD_ORDER_UTIL"],
    skills: [{ key: "abap-coding-rules", version: "2.0.1" }],
    violations: [
      { severity: "major", skillKey: "abap-coding-rules", rule: "ABAP-03", file: "PROG ZSD_ORDER_REPORT", line: 88, message: "VBAK을 SELECT *로 조회합니다.", suggestion: "VBELN, ERDAT, KUNNR만 조회하세요.", snippet: "SELECT * FROM vbak INTO TABLE lt_vbak WHERE erdat IN s_erdat." },
      { severity: "minor", skillKey: "abap-coding-rules", rule: "ABAP-05", file: "CLAS ZCL_SD_ORDER_UTIL", line: 14, message: "지역 변수 count에 LV_ 접두어가 없습니다.", suggestion: "lv_count로 이름을 바꾸세요.", snippet: "DATA count TYPE i." },
    ],
  },
  {
    id: "R-1040", source: "git", target: "payment-api", detail: "release/2.3 → v2.2.0 (운영 배포) · 커밋 12개 · 파일 9개",
    requester: "박자바", at: "2026-12-09 18:05", status: "done",
    files: ["src/main/java/com/acme/pay/RefundService.java", "src/main/java/com/acme/pay/PgClient.java"],
    skills: [{ key: "java-coding-rules", version: "1.3.0" }, { key: "layered-architecture-guide", version: "1.0.0" }, { key: "commit-and-branch-method", version: "1.1.0" }],
    violations: [
      { severity: "minor", skillKey: "java-coding-rules", rule: "JAVA-06", file: "src/main/java/com/acme/pay/RefundService.java", line: 40, message: "refund() 메서드가 74줄입니다.", suggestion: "검증·PG 호출·이력 저장을 메서드로 나누세요.", snippet: "public RefundResult refund(RefundCommand cmd) {" },
    ],
  },
  {
    id: "R-1039", source: "git", target: "order-service", detail: "hotfix/ORD-139 → v1.8.1 · 커밋 1개 · 파일 2개",
    requester: "김개발", at: "2026-12-08 21:14", status: "done",
    files: ["src/main/java/com/acme/order/PgConfig.java", "src/main/java/com/acme/order/OrderService.java"],
    skills: [{ key: "java-coding-rules", version: "1.2.0" }, { key: "layered-architecture-guide", version: "1.0.0" }],
    violations: [
      { severity: "critical", skillKey: "java-coding-rules", rule: "JAVA-02", file: "src/main/java/com/acme/order/PgConfig.java", line: 12, message: "PG 테스트 키가 소스에 하드코딩돼 있습니다.", suggestion: "환경 변수 PG_API_KEY로 옮기세요.", snippet: "private static final String KEY = \"test_sk_...\";" },
      { severity: "major", skillKey: "java-coding-rules", rule: "JAVA-04", file: "src/main/java/com/acme/order/OrderService.java", line: 201, message: "@Transactional 밖에서 주문 상태를 변경합니다.", suggestion: "cancelOrder()에 @Transactional을 붙이세요.", snippet: "order.setStatus(CANCELED);\norderRepository.save(order);" },
    ],
    override: { by: "최품질", reason: "운영 장애 긴급 핫픽스. PG 키는 테스트 키이며 ORD-140에서 환경 변수로 이전 예정.", at: "2026-12-08 21:30" },
  },
];

// 새 점검 실행 시 프로토타입이 돌려줄 가짜 결과
export const SAMPLE_GIT_VIOLATIONS: Violation[] = [REVIEWS[0].violations[1], REVIEWS[0].violations[3]];
export const SAMPLE_SAP_VIOLATIONS: Violation[] = [
  { severity: "critical", skillKey: "abap-coding-rules", rule: "ABAP-01", file: "PROG ZSD_DELIVERY_CONFIRM", line: 132, message: "LOOP 안에서 LIPS를 SELECT 합니다.", suggestion: "LOOP 전에 FOR ALL ENTRIES로 한 번에 조회하세요.", snippet: "LOOP AT lt_likp INTO ls_likp.\n  SELECT * FROM lips WHERE vbeln = ls_likp-vbeln." },
  ...REVIEWS[1].violations,
];

export type GateSettings = { threshold: number; blockOnCritical: boolean; weights: Record<Severity, number>; overrideRoles: Role[] };
export const DEFAULT_GATE: GateSettings = { threshold: 80, blockOnCritical: true, weights: { critical: 15, major: 5, minor: 1 }, overrideRoles: ["qa", "admin"] };

// 점수: 100점에서 위반 심각도별 감점을 뺀다 (0점 미만은 0점)
export function scoreOf(violations: Violation[], w: GateSettings["weights"]) {
  return Math.max(0, 100 - violations.reduce((sum, v) => sum + w[v.severity], 0));
}

export type GateResult = "PASS" | "BLOCK" | "OVERRIDE";
export function gateOf(r: Review, g: GateSettings): GateResult {
  const blocked = scoreOf(r.violations, g.weights) < g.threshold || (g.blockOnCritical && r.violations.some((v) => v.severity === "critical"));
  if (!blocked) return "PASS";
  return r.override ? "OVERRIDE" : "BLOCK";
}

export function skillMarkdownFile(s: Skill, v: SkillVersion) {
  return { name: `${s.key}-v${v.version}.md`, body: v.content };
}
