"use client";

import Link from "next/link";
import { useState } from "react";
import { PlusIcon, UploadIcon } from "lucide-react";
import { Badge, Button, Card, Field, Modal, PageHeader, Tabs, inputCls, tdCls, textareaCls, thCls } from "@/components/ui";
import type { Skill, SkillCategory } from "@/lib/data";
import { useStore } from "@/lib/store";

const CATS: ("전체" | SkillCategory)[] = ["전체", "개발방법론", "개발 가이드", "코딩 규칙"];

export default function SkillsPage() {
  const { skills, setSkills, can, me } = useStore();
  const [cat, setCat] = useState<(typeof CATS)[number]>("전체");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ key: "", name: "", category: "코딩 규칙" as SkillCategory, target: "Java", content: "" });

  const list = skills.filter((s) => cat === "전체" || s.category === cat);

  function create() {
    const s: Skill = {
      id: `s${Date.now()}`, key: form.key, name: form.name, category: form.category, target: form.target, description: form.name,
      versions: [{ version: "0.1.0", status: "draft", author: me.name, createdAt: "2026-12-10", note: "최초 등록", content: form.content }],
    };
    setSkills([s, ...skills]);
    setOpen(false);
  }

  async function loadFile(f?: File) {
    if (!f) return;
    const text = await f.text();
    const name = text.match(/^name:\s*(.+)$/m)?.[1]?.trim() ?? f.name.replace(/\.md$/, "");
    setForm({ ...form, key: name, name: form.name || name, content: text });
  }

  return (
    <>
      <PageHeader
        category="코드 품질"
        title="Skill 관리"
        description="개발방법론·개발 가이드·코딩 규칙을 스킬로 등록하고 버전별로 관리합니다. 소스 점검은 각 스킬의 활성 버전만 기준으로 삼습니다."
        actions={can("skill.edit") && <Button onClick={() => setOpen(true)}><PlusIcon className="size-3.5" />스킬 등록</Button>}
      />
      <Tabs value={cat} onChange={setCat} items={CATS.map((c) => ({ key: c, label: c }))} />
      <Card>
        <table className="w-full">
          <thead className="border-b border-border">
            <tr><th className={thCls}>스킬</th><th className={thCls}>분류</th><th className={thCls}>적용 대상</th><th className={thCls}>활성 버전</th><th className={thCls}>버전 수</th><th className={thCls}>최근 수정</th></tr>
          </thead>
          <tbody className="divide-y divide-border">
            {list.map((s) => {
              const active = s.versions.find((v) => v.status === "active");
              const latest = [...s.versions].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
              return (
                <tr key={s.id} className="hover:bg-muted/40">
                  <td className={tdCls}>
                    <Link href={`/skills/${s.id}`} className="font-medium hover:underline">{s.name}</Link>
                    <div className="font-mono text-[11px] text-muted-foreground">{s.key}</div>
                  </td>
                  <td className={tdCls}><Badge tone="info">{s.category}</Badge></td>
                  <td className={tdCls}>{s.target}</td>
                  <td className={tdCls}>{active ? <Badge tone="success">v{active.version}</Badge> : <Badge>활성 버전 없음</Badge>}</td>
                  <td className={tdCls}>{s.versions.length}</td>
                  <td className={`${tdCls} text-muted-foreground`}>{latest.createdAt} · {latest.author}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>

      <Modal
        open={open} title="스킬 등록" onClose={() => setOpen(false)} wide
        footer={<><Button variant="outline" onClick={() => setOpen(false)}>취소</Button><Button disabled={!form.key || !form.name} onClick={create}>초안으로 등록</Button></>}
      >
        <div className="grid grid-cols-2 gap-4">
          <Field label="스킬 키" hint="영소문자·숫자·하이픈"><input className={inputCls} value={form.key} onChange={(e) => setForm({ ...form, key: e.target.value })} placeholder="java-coding-rules" /></Field>
          <Field label="이름"><input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Java 코딩 규칙" /></Field>
          <Field label="분류">
            <select className={inputCls} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as SkillCategory })}>
              {CATS.slice(1).map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="적용 대상" hint="점검 소스의 언어와 맞는 스킬만 자동 적용">
            <select className={inputCls} value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })}>
              {["Java", "ABAP", "TypeScript", "공통"].map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
        </div>
        <div className="mt-4 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium">본문 (Markdown, SKILL.md 형식)</span>
            <label className="inline-flex cursor-pointer items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
              <UploadIcon className="size-3.5" />SKILL.md 불러오기
              <input type="file" accept=".md" className="hidden" onChange={(e) => loadFile(e.target.files?.[0])} />
            </label>
          </div>
          <textarea className={textareaCls} rows={14} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder={"---\nname: ...\ndescription: ...\n---\n\n## RULE-01 [critical] 규칙 제목\n- 설명"} />
          <p className="text-[11px] text-muted-foreground">규칙마다 <code>[critical]</code>·<code>[major]</code>·<code>[minor]</code> 심각도를 달면 점수 감점에 그대로 쓰입니다.</p>
        </div>
      </Modal>
    </>
  );
}
