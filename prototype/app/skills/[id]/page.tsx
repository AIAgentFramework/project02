"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeftIcon, CheckCircle2Icon, DownloadIcon, GitBranchPlusIcon } from "lucide-react";
import { Badge, Button, Card, Field, Modal, PageHeader, inputCls, textareaCls } from "@/components/ui";
import { skillMarkdownFile, type SkillVersion } from "@/lib/data";
import { useStore } from "@/lib/store";

const STATUS = { active: { tone: "success", label: "활성" }, draft: { tone: "warning", label: "초안" }, archived: { tone: "neutral", label: "보관" } } as const;

function bump(v: string, kind: "patch" | "minor" | "major") {
  const [a, b, c] = v.split(".").map(Number);
  return kind === "major" ? `${a + 1}.0.0` : kind === "minor" ? `${a}.${b + 1}.0` : `${a}.${b}.${c + 1}`;
}

export default function SkillDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { skills, setSkills, reviews, can, me } = useStore();
  const skill = skills.find((s) => s.id === id);
  const [sel, setSel] = useState<string>();
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<"patch" | "minor" | "major">("minor");
  const [note, setNote] = useState("");
  const [content, setContent] = useState("");

  if (!skill) return <p className="text-sm text-muted-foreground">스킬을 찾을 수 없습니다.</p>;
  const versions = [...skill.versions].sort((a, b) => b.version.localeCompare(a.version, undefined, { numeric: true }));
  const cur = versions.find((v) => v.version === sel) ?? versions.find((v) => v.status === "active") ?? versions[0];
  const latest = versions[0].version;
  const usedIn = reviews.filter((r) => r.skills.some((s) => s.key === skill.key && s.version === cur.version));

  function update(vs: SkillVersion[]) {
    setSkills(skills.map((s) => (s.id === skill!.id ? { ...s, versions: vs } : s)));
  }
  function activate(v: SkillVersion) {
    update(skill!.versions.map((x) => ({ ...x, status: x.version === v.version ? "active" : x.status === "active" ? "archived" : x.status })));
  }
  function download(v: SkillVersion) {
    const f = skillMarkdownFile(skill!, v);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([f.body], { type: "text/markdown;charset=utf-8" }));
    a.download = f.name;
    a.click();
    URL.revokeObjectURL(a.href);
  }
  function openNew() {
    setContent(cur.content);
    setNote("");
    setOpen(true);
  }
  function createVersion() {
    const v: SkillVersion = { version: bump(latest, kind), status: "draft", author: me.name, createdAt: "2026-12-10", note, content };
    update([...skill!.versions, v]);
    setSel(v.version);
    setOpen(false);
  }

  return (
    <>
      <Link href="/skills" className="mb-3 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"><ArrowLeftIcon className="size-3.5" />Skill 목록</Link>
      <PageHeader
        category={`${skill.category} · ${skill.target}`}
        title={skill.name}
        description={skill.description}
        actions={can("skill.edit") && <Button onClick={openNew}><GitBranchPlusIcon className="size-3.5" />새 버전 작성</Button>}
      />

      <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
        <Card title="버전">
          <ul className="-m-2 space-y-1">
            {versions.map((v) => (
              <li key={v.version}>
                <button
                  onClick={() => setSel(v.version)}
                  className={`w-full cursor-pointer rounded-lg border p-2.5 text-left ${v.version === cur.version ? "border-primary/40 bg-primary/5" : "border-transparent hover:bg-muted/60"}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-semibold">v{v.version}</span>
                    <Badge tone={STATUS[v.status].tone}>{STATUS[v.status].label}</Badge>
                  </div>
                  <div className="mt-1 truncate text-[11px] text-muted-foreground">{v.note}</div>
                  <div className="text-[11px] text-muted-foreground">{v.createdAt} · {v.author}</div>
                </button>
              </li>
            ))}
          </ul>
        </Card>

        <Card
          title={<span className="flex items-center gap-2 font-mono">{skill.key}-v{cur.version}.md <Badge tone={STATUS[cur.status].tone}>{STATUS[cur.status].label}</Badge></span>}
          actions={
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => download(cur)}><DownloadIcon className="size-3.5" />.md 다운로드</Button>
              {can("skill.activate") && cur.status !== "active" && <Button onClick={() => activate(cur)}><CheckCircle2Icon className="size-3.5" />이 버전 활성화</Button>}
            </div>
          }
        >
          {cur.status !== "active" && (
            <p className="mb-3 rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-800">
              이 버전은 점검에 쓰이지 않습니다. 활성화하면 현재 활성 버전은 보관 상태가 되고, 이후 점검부터 이 버전이 적용됩니다.
            </p>
          )}
          <pre className="max-h-[60dvh] overflow-auto whitespace-pre-wrap rounded-lg bg-muted/50 p-4 font-mono text-xs leading-relaxed">{cur.content}</pre>
          <p className="mt-3 text-[11px] text-muted-foreground">
            이 버전으로 수행된 점검 {usedIn.length}건{usedIn.length > 0 && ` (${usedIn.map((r) => r.id).join(", ")})`} — 점검 결과는 적용한 스킬 버전을 함께 기록합니다.
          </p>
        </Card>
      </div>

      <Modal
        open={open} title={`새 버전 작성 — 기준 v${cur.version}`} onClose={() => setOpen(false)} wide
        footer={<><Button variant="outline" onClick={() => setOpen(false)}>취소</Button><Button disabled={!note} onClick={createVersion}>v{bump(latest, kind)} 초안 저장</Button></>}
      >
        <div className="grid grid-cols-2 gap-4">
          <Field label="버전 올림" hint={`최신 v${latest} 기준`}>
            <select className={inputCls} value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}>
              <option value="patch">patch — 문구 수정 (v{bump(latest, "patch")})</option>
              <option value="minor">minor — 규칙 추가 (v{bump(latest, "minor")})</option>
              <option value="major">major — 규칙 체계 변경 (v{bump(latest, "major")})</option>
            </select>
          </Field>
          <Field label="변경 내용"><input className={inputCls} value={note} onChange={(e) => setNote(e.target.value)} placeholder="예: 로깅 규칙 추가" /></Field>
        </div>
        <div className="mt-4"><textarea className={textareaCls} rows={16} value={content} onChange={(e) => setContent(e.target.value)} /></div>
      </Modal>
    </>
  );
}
