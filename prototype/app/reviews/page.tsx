"use client";

import Link from "next/link";
import { useState } from "react";
import { GitBranchIcon, PlayIcon, ServerIcon } from "lucide-react";
import { Badge, Button, Card, GateBadge, PageHeader, Tabs, scoreTone, tdCls, thCls } from "@/components/ui";
import { gateOf, scoreOf } from "@/lib/data";
import { useStore } from "@/lib/store";

export default function ReviewsPage() {
  const { reviews, gate, can } = useStore();
  const [f, setF] = useState<"all" | "BLOCK" | "mine">("all");
  const { me } = useStore();
  const list = reviews.filter((r) => (f === "all" ? true : f === "mine" ? r.requester === me.name : gateOf(r, gate) === "BLOCK"));

  return (
    <>
      <PageHeader
        category="코드 품질"
        title="소스 점검"
        description="커밋된 소스를 배포 전에 활성 스킬 기준으로 점검하고 100점 만점으로 평가합니다. 기준에 못 미치면 배포가 차단됩니다."
        actions={can("review.run") && <Link href="/reviews/new"><Button><PlayIcon className="size-3.5" />새 점검</Button></Link>}
      />
      <Tabs value={f} onChange={setF} items={[{ key: "all", label: "전체" }, { key: "BLOCK", label: "배포 차단" }, { key: "mine", label: "내 점검" }]} />
      <Card>
        <table className="w-full">
          <thead className="border-b border-border">
            <tr><th className={thCls}>점검 ID</th><th className={thCls}>대상</th><th className={thCls}>점수</th><th className={thCls}>배포 판정</th><th className={thCls}>위반</th><th className={thCls}>요청자</th><th className={thCls}>일시</th></tr>
          </thead>
          <tbody className="divide-y divide-border">
            {list.map((r) => {
              const score = scoreOf(r.violations, gate.weights);
              const crit = r.violations.filter((v) => v.severity === "critical").length;
              return (
                <tr key={r.id} className="hover:bg-muted/40">
                  <td className={tdCls}><Link href={`/reviews/${r.id}`} className="font-mono font-medium hover:underline">{r.id}</Link></td>
                  <td className={tdCls}>
                    <div className="flex items-center gap-1.5 font-medium">
                      {r.source === "git" ? <GitBranchIcon className="size-3.5" /> : <ServerIcon className="size-3.5" />}
                      {r.target}
                    </div>
                    <div className="whitespace-normal text-[11px] text-muted-foreground">{r.detail}</div>
                  </td>
                  <td className={tdCls}>{r.status === "running" ? <Badge tone="info">점검 중</Badge> : <Badge tone={scoreTone(score, gate.threshold)}>{score}점</Badge>}</td>
                  <td className={tdCls}>{r.status === "done" && <GateBadge result={gateOf(r, gate)} />}</td>
                  <td className={`${tdCls} text-xs`}>{r.violations.length}건{crit > 0 && <span className="ml-1 text-rose-600">(critical {crit})</span>}</td>
                  <td className={tdCls}>{r.requester}</td>
                  <td className={`${tdCls} text-muted-foreground`}>{r.at}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!list.length && <p className="py-8 text-center text-sm text-muted-foreground">점검 이력이 없습니다.</p>}
      </Card>
    </>
  );
}
