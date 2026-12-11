"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckIcon, GitBranchIcon, Loader2Icon, PlayIcon, ServerIcon } from "lucide-react";
import { Badge, Button, Card, Field, PageHeader, Tabs, inputCls } from "@/components/ui";
import { REPOS, SAMPLE_GIT_VIOLATIONS, SAMPLE_SAP_VIOLATIONS, TRANSPORTS, type Review } from "@/lib/data";
import { useStore } from "@/lib/store";

const STEPS = ["소스 가져오기", "활성 스킬 불러오기", "LLM 규칙 점검", "점수 산정·배포 판정"];

export default function NewReviewPage() {
  const router = useRouter();
  const { skills, reviews, setReviews, me } = useStore();
  const [src, setSrc] = useState<"git" | "sap">("git");
  const [repo, setRepo] = useState(REPOS[0].name);
  const r = REPOS.find((x) => x.name === repo)!;
  const [branch, setBranch] = useState(r.branches[1]);
  const [base, setBase] = useState(r.tags[0]);
  const [tr, setTr] = useState(TRANSPORTS[1].id);
  const t = TRANSPORTS.find((x) => x.id === tr)!;
  const [step, setStep] = useState(-1);

  const lang = src === "git" ? r.lang : "ABAP";
  const applied = skills
    .filter((s) => s.target === lang || (src === "git" && s.target === "공통"))
    .map((s) => ({ s, v: s.versions.find((v) => v.status === "active") }));

  const files = src === "git"
    ? [`src/main/java/com/acme/${repo.split("-")[0]}/...Service.java`, `src/main/java/com/acme/${repo.split("-")[0]}/...Controller.java`, "외 변경 파일"]
    : t.objects.map((o) => `${o.type} ${o.name}`);

  function run() {
    STEPS.forEach((_, i) => setTimeout(() => setStep(i), i * 700));
    setTimeout(() => {
      const id = `R-${1043 + reviews.length - 4}`;
      const nr: Review = {
        id, source: src, requester: me.name, at: "2026-12-10 16:30", status: "done",
        target: src === "git" ? repo : t.id,
        detail: src === "git" ? `${branch} → ${base} · 커밋 3개 · 파일 4개` : `${t.desc} · ${t.target} · 오브젝트 ${t.objects.length}개`,
        files: src === "git" ? ["src/main/java/com/acme/order/OrderService.java", "src/main/java/com/acme/order/CancelPolicy.java"] : t.objects.map((o) => `${o.type} ${o.name}`),
        skills: applied.filter((a) => a.v).map((a) => ({ key: a.s.key, version: a.v!.version })),
        violations: src === "git" ? SAMPLE_GIT_VIOLATIONS : SAMPLE_SAP_VIOLATIONS,
      };
      setReviews([nr, ...reviews]);
      router.push(`/reviews/${id}`);
    }, STEPS.length * 700 + 300);
  }

  return (
    <>
      <PageHeader category="소스 점검" title="새 점검" description="배포하려는 변경분을 고르면, 그 사이에 바뀐 파일 전체를 활성 스킬 기준으로 점검합니다." />

      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <Card title="점검 대상">
          <Tabs value={src} onChange={setSrc} items={[{ key: "git", label: <span className="flex items-center gap-1.5"><GitBranchIcon className="size-3.5" />Git</span> }, { key: "sap", label: <span className="flex items-center gap-1.5"><ServerIcon className="size-3.5" />SAP ERP (MCP)</span> }]} />
          {src === "git" ? (
            <div className="grid grid-cols-2 gap-4">
              <Field label="저장소">
                <select className={inputCls} value={repo} onChange={(e) => { const nr = REPOS.find((x) => x.name === e.target.value)!; setRepo(nr.name); setBranch(nr.branches[1]); setBase(nr.tags[0]); }}>
                  {REPOS.map((x) => <option key={x.name} value={x.name}>{x.name} ({x.provider} · {x.lang})</option>)}
                </select>
              </Field>
              <div />
              <Field label="배포할 브랜치" hint="커밋이 끝난 작업 브랜치">
                <select className={inputCls} value={branch} onChange={(e) => setBranch(e.target.value)}>
                  {r.branches.filter((b) => b !== "main").map((b) => <option key={b}>{b}</option>)}
                </select>
              </Field>
              <Field label="비교 기준" hint="기본값: 마지막 운영 배포 태그">
                <select className={inputCls} value={base} onChange={(e) => setBase(e.target.value)}>
                  {[...r.tags, "main"].map((b) => <option key={b}>{b}</option>)}
                </select>
              </Field>
            </div>
          ) : (
            <div className="space-y-4">
              <Field label="트랜스포트 요청" hint="Release 전 요청만 표시 (SAP MCP: get_transport_requests)">
                <select className={inputCls} value={tr} onChange={(e) => setTr(e.target.value)}>
                  {TRANSPORTS.map((x) => <option key={x.id} value={x.id}>{x.id} · {x.desc} ({x.owner})</option>)}
                </select>
              </Field>
              <p className="text-xs text-muted-foreground">이관 경로: {t.target}</p>
            </div>
          )}

          <div className="mt-5">
            <div className="mb-1.5 text-xs font-medium">점검할 소스 {src === "git" ? "(변경된 파일 전체)" : "(요청에 포함된 오브젝트)"}</div>
            <ul className="space-y-1 rounded-lg bg-muted/50 p-3 font-mono text-xs">
              {files.map((f) => <li key={f}>{f}</li>)}
            </ul>
          </div>
        </Card>

        <div className="space-y-4">
          <Card title={`적용 스킬 (${lang}${src === "git" ? " + 공통" : ""})`}>
            <ul className="space-y-2">
              {applied.map(({ s, v }) => (
                <li key={s.id} className="flex items-center justify-between text-sm">
                  <span>{s.name}</span>
                  {v ? <Badge tone="success">v{v.version}</Badge> : <Badge>활성 버전 없음 · 제외</Badge>}
                </li>
              ))}
              {!applied.length && <li className="text-xs text-muted-foreground">적용할 스킬이 없습니다.</li>}
            </ul>
            <p className="mt-3 text-[11px] text-muted-foreground">스킬별 활성 버전이 자동 적용되며, 결과에 버전이 기록됩니다.</p>
          </Card>

          <Card>
            {step < 0 ? (
              <Button className="h-10 w-full text-sm" onClick={run} disabled={!applied.some((a) => a.v)}><PlayIcon className="size-4" />점검 실행</Button>
            ) : (
              <ol className="space-y-2">
                {STEPS.map((s, i) => (
                  <li key={s} className={`flex items-center gap-2 text-sm ${i > step ? "text-muted-foreground" : ""}`}>
                    {i < step ? <CheckIcon className="size-4 text-emerald-600" /> : i === step ? <Loader2Icon className="size-4 animate-spin" /> : <span className="size-4" />}
                    {s}
                  </li>
                ))}
              </ol>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
