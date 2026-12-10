"use client";

import Link from "next/link";
import { Badge, Card, GateBadge, PageHeader, scoreTone, tdCls, thCls } from "@/components/ui";
import { gateOf, scoreOf } from "@/lib/data";
import { useStore } from "@/lib/store";

export default function DashboardPage() {
  const { reviews, gate, skills } = useStore();
  const done = reviews.filter((r) => r.status === "done");
  const scores = done.map((r) => scoreOf(r.violations, gate.weights));
  const gates = done.map((r) => gateOf(r, gate));
  const top = Object.entries(
    done.flatMap((r) => r.violations).reduce<Record<string, number>>((m, v) => ({ ...m, [v.rule]: (m[v.rule] ?? 0) + 1 }), {}),
  ).sort((a, b) => b[1] - a[1]).slice(0, 5);

  const kpis = [
    { label: "점검 수", value: done.length, sub: "최근 7일" },
    { label: "평균 점수", value: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : "-", sub: `배포 기준 ${gate.threshold}점` },
    { label: "배포 차단", value: gates.filter((g) => g === "BLOCK").length, sub: "현재 차단 중" },
    { label: "예외 승인", value: gates.filter((g) => g === "OVERRIDE").length, sub: "품질 승인으로 허용" },
  ];

  return (
    <>
      <PageHeader category="개요" title="대시보드" description="배포 전 코딩 규칙 점검 현황" />
      <div className="mb-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((k) => (
          <Card key={k.label}>
            <div className="text-xs text-muted-foreground">{k.label}</div>
            <div className="mt-1 text-3xl font-bold">{k.value}</div>
            <div className="text-[11px] text-muted-foreground">{k.sub}</div>
          </Card>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <Card title="최근 점검" actions={<Link href="/reviews" className="text-xs text-muted-foreground hover:text-foreground">전체 보기</Link>}>
          <table className="w-full">
            <thead className="border-b border-border"><tr><th className={thCls}>ID</th><th className={thCls}>대상</th><th className={thCls}>점수</th><th className={thCls}>판정</th><th className={thCls}>요청자</th></tr></thead>
            <tbody className="divide-y divide-border">
              {done.slice(0, 6).map((r) => {
                const s = scoreOf(r.violations, gate.weights);
                return (
                  <tr key={r.id}>
                    <td className={tdCls}><Link href={`/reviews/${r.id}`} className="font-mono hover:underline">{r.id}</Link></td>
                    <td className={tdCls}>{r.target}</td>
                    <td className={tdCls}><Badge tone={scoreTone(s, gate.threshold)}>{s}점</Badge></td>
                    <td className={tdCls}><GateBadge result={gateOf(r, gate)} /></td>
                    <td className={tdCls}>{r.requester}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
        <div className="space-y-4">
          <Card title="자주 어기는 규칙">
            <ol className="space-y-2">
              {top.map(([rule, n]) => (
                <li key={rule} className="flex items-center justify-between text-sm"><span className="font-mono text-xs">{rule}</span><span className="text-muted-foreground">{n}건</span></li>
              ))}
            </ol>
          </Card>
          <Card title="활성 스킬">
            <ul className="space-y-2">
              {skills.map((s) => {
                const v = s.versions.find((x) => x.status === "active");
                return <li key={s.id} className="flex items-center justify-between text-sm"><span className="truncate">{s.name}</span>{v ? <span className="font-mono text-xs text-muted-foreground">v{v.version}</span> : <span className="text-xs text-muted-foreground">없음</span>}</li>;
              })}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
