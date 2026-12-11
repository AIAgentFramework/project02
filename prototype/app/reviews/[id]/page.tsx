"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeftIcon, BanIcon, CheckCircle2Icon, ShieldAlertIcon } from "lucide-react";
import { Badge, Button, Card, Field, GateBadge, Modal, PageHeader, Tabs, inputCls, scoreTone, type Tone } from "@/components/ui";
import { gateOf, scoreOf, type Severity } from "@/lib/data";
import { useStore } from "@/lib/store";

const SEV: Record<Severity, Tone> = { critical: "danger", major: "warning", minor: "neutral" };

function ScoreRing({ score, threshold }: { score: number; threshold: number }) {
  const color = { success: "#10b981", warning: "#f59e0b", danger: "#f43f5e", neutral: "#94a3b8", info: "#0ea5e9" }[scoreTone(score, threshold)];
  return (
    <div className="relative size-32 shrink-0">
      <svg viewBox="0 0 36 36" className="size-32 -rotate-90">
        <circle cx="18" cy="18" r="15.9" fill="none" stroke="currentColor" strokeWidth="3" className="text-muted" />
        <circle cx="18" cy="18" r="15.9" fill="none" stroke={color} strokeWidth="3" strokeDasharray={`${score} 100`} strokeLinecap="round" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold">{score}</span>
        <span className="text-[10px] text-muted-foreground">/ 100 · 기준 {threshold}</span>
      </div>
    </div>
  );
}

export default function ReviewDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { reviews, setReviews, skills, gate, role, me } = useStore();
  const r = reviews.find((x) => x.id === id);
  const [sev, setSev] = useState<"all" | Severity>("all");
  const [file, setFile] = useState<string>();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  if (!r) return <p className="text-sm text-muted-foreground">점검을 찾을 수 없습니다.</p>;

  const w = gate.weights;
  const score = scoreOf(r.violations, w);
  const result = gateOf(r, gate);
  const crit = r.violations.some((v) => v.severity === "critical");
  const reasons = [score < gate.threshold && `점수 ${score}점 < 기준 ${gate.threshold}점`, gate.blockOnCritical && crit && "critical 위반 존재"].filter(Boolean);
  const list = r.violations.filter((v) => (sev === "all" || v.severity === sev) && (!file || v.file === file));
  const canOverride = gate.overrideRoles.includes(role) && result === "BLOCK";

  function override() {
    setReviews(reviews.map((x) => (x.id === r!.id ? { ...x, override: { by: me.name, reason, at: "2026-12-10 16:35" } } : x)));
    setOpen(false);
  }

  return (
    <>
      <Link href="/reviews" className="mb-3 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"><ArrowLeftIcon className="size-3.5" />점검 목록</Link>
      <PageHeader category={`점검 ${r.id} · ${r.source === "git" ? "Git" : "SAP ERP"}`} title={r.target} description={`${r.detail} · ${r.requester} · ${r.at}`} />

      {/* 배포 판정 배너 */}
      <div className={`mb-4 flex flex-col gap-5 rounded-xl border p-5 sm:flex-row sm:items-center ${result === "PASS" ? "border-emerald-200 bg-emerald-50/50" : result === "BLOCK" ? "border-rose-200 bg-rose-50/50" : "border-amber-200 bg-amber-50/50"}`}>
        <ScoreRing score={score} threshold={gate.threshold} />
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2 text-lg font-bold">
            {result === "PASS" ? <CheckCircle2Icon className="size-5 text-emerald-600" /> : result === "BLOCK" ? <BanIcon className="size-5 text-rose-600" /> : <ShieldAlertIcon className="size-5 text-amber-600" />}
            {result === "PASS" ? "배포 가능" : result === "BLOCK" ? "배포 차단" : "예외 승인으로 배포 허용"}
          </div>
          {result !== "PASS" && <p className="text-sm">차단 사유: {reasons.join(" · ")}</p>}
          {r.override && <p className="text-sm">예외 승인: {r.override.by} ({r.override.at}) — “{r.override.reason}”</p>}
          <p className="text-xs text-muted-foreground">
            감점: critical −{w.critical} · major −{w.major} · minor −{w.minor} / 위반 {r.violations.length}건
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {canOverride && <Button variant="outline" onClick={() => setOpen(true)}><ShieldAlertIcon className="size-3.5" />예외 승인</Button>}
          </div>
        </div>
        <pre className="hidden rounded-lg bg-slate-900 p-3 font-mono text-[11px] leading-relaxed text-slate-100 lg:block">
{`GET /api/v1/gate/${r.id}
→ ${JSON.stringify({ result, score, threshold: gate.threshold }, null, 1).replace(/\n\s*/g, " ")}`}
          <div className="mt-1 text-slate-400">{r.source === "git" ? "CI 파이프라인이 이 값으로 배포 진행/중단" : "SAP 이관 전 점검이 이 값으로 Release 허용/차단"}</div>
        </pre>
      </div>

      <div className="mb-4 grid gap-4 lg:grid-cols-2">
        <Card title="스킬별 점수">
          <ul className="space-y-3">
            {r.skills.map((s) => {
              const sk = skills.find((x) => x.key === s.key);
              const vs = r.violations.filter((v) => v.skillKey === s.key);
              const sc = scoreOf(vs, w);
              return (
                <li key={s.key}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span>{sk?.name ?? s.key} <span className="font-mono text-[11px] text-muted-foreground">v{s.version}</span></span>
                    <span className="font-semibold">{sc}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted"><div className="h-1.5 rounded-full bg-primary" style={{ width: `${sc}%` }} /></div>
                </li>
              );
            })}
          </ul>
        </Card>
        <Card title="파일별 결과">
          <ul className="-m-1 space-y-0.5">
            {r.files.map((f) => {
              const n = r.violations.filter((v) => v.file === f).length;
              return (
                <li key={f}>
                  <button onClick={() => setFile(file === f ? undefined : f)} className={`flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-left font-mono text-xs ${file === f ? "bg-primary/10" : "hover:bg-muted/60"}`}>
                    <span className="truncate">{f}</span>
                    {n ? <Badge tone="warning">{n}건</Badge> : <Badge tone="success">통과</Badge>}
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      <Card title={`위반 항목 ${list.length}건${file ? ` · ${file.split("/").pop()}` : ""}`} actions={file && <button className="cursor-pointer text-xs text-muted-foreground hover:text-foreground" onClick={() => setFile(undefined)}>파일 필터 해제</button>}>
        <Tabs value={sev} onChange={setSev} items={[{ key: "all", label: "전체" }, { key: "critical", label: "critical" }, { key: "major", label: "major" }, { key: "minor", label: "minor" }]} />
        <ul className="space-y-3">
          {list.map((v, i) => (
            <li key={i} className="rounded-lg border border-border p-3">
              <div className="mb-1.5 flex flex-wrap items-center gap-2">
                <Badge tone={SEV[v.severity]}>{v.severity} −{w[v.severity]}</Badge>
                <span className="font-mono text-xs font-semibold">{v.rule}</span>
                <span className="font-mono text-xs text-muted-foreground">{v.file}{v.line ? `:${v.line}` : ""}</span>
              </div>
              <p className="text-sm">{v.message}</p>
              <pre className="my-2 overflow-x-auto rounded-md bg-rose-50 px-3 py-2 font-mono text-xs text-rose-900">{v.snippet}</pre>
              <p className="text-xs text-emerald-800"><span className="font-semibold">개선 제안:</span> {v.suggestion}</p>
            </li>
          ))}
          {!list.length && <li className="py-6 text-center text-sm text-muted-foreground">위반 항목이 없습니다.</li>}
        </ul>
      </Card>

      <Modal open={open} title="배포 차단 예외 승인" onClose={() => setOpen(false)} footer={<><Button variant="outline" onClick={() => setOpen(false)}>취소</Button><Button variant="danger" disabled={reason.length < 10} onClick={override}>예외 승인</Button></>}>
        <p className="mb-3 text-sm text-muted-foreground">기준 미달인 이 변경분의 배포를 허용합니다. 승인자와 사유가 점검 이력에 남습니다.</p>
        <Field label="승인 사유" hint="10자 이상"><input className={inputCls} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="예: 운영 장애 긴급 핫픽스, 후속 티켓에서 수정" /></Field>
      </Modal>
    </>
  );
}
