"use client";

import { useState } from "react";
import { MailPlusIcon } from "lucide-react";
import { Badge, Button, Card, Field, Modal, PageHeader, inputCls, tdCls, thCls } from "@/components/ui";
import { ROLES, type Role } from "@/lib/data";
import { useStore } from "@/lib/store";

export default function UsersPage() {
  const { users, setUsers, can } = useStore();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", team: "", role: "dev" as Role });
  const edit = can("settings.edit");

  function invite() {
    setUsers([...users, { id: `u${Date.now()}`, ...form, status: "초대 대기", lastActive: "-" }]);
    setOpen(false);
    setForm({ name: "", email: "", team: "", role: "dev" });
  }

  return (
    <>
      <PageHeader
        category="조직 & 보안" title="사용자 관리"
        description="이메일로 초대하고 역할을 배정합니다. 역할별 메뉴·기능은 권한 관리에서 정합니다."
        actions={edit && <Button onClick={() => setOpen(true)}><MailPlusIcon className="size-3.5" />사용자 초대</Button>}
      />
      <Card>
        <table className="w-full">
          <thead className="border-b border-border"><tr><th className={thCls}>이름</th><th className={thCls}>소속</th><th className={thCls}>역할</th><th className={thCls}>상태</th><th className={thCls}>최근 접속</th></tr></thead>
          <tbody className="divide-y divide-border">
            {users.map((u) => (
              <tr key={u.id}>
                <td className={tdCls}><div className="font-medium">{u.name}</div><div className="text-[11px] text-muted-foreground">{u.email}</div></td>
                <td className={tdCls}>{u.team}</td>
                <td className={tdCls}>
                  <select disabled={!edit} className={`${inputCls} w-28`} value={u.role} onChange={(e) => setUsers(users.map((x) => (x.id === u.id ? { ...x, role: e.target.value as Role } : x)))}>
                    {ROLES.map((r) => <option key={r.key} value={r.key}>{r.label}</option>)}
                  </select>
                </td>
                <td className={tdCls}><Badge tone={u.status === "활성" ? "success" : u.status === "초대 대기" ? "warning" : "neutral"}>{u.status}</Badge></td>
                <td className={`${tdCls} text-muted-foreground`}>{u.lastActive}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Modal open={open} title="사용자 초대" onClose={() => setOpen(false)} footer={<><Button variant="outline" onClick={() => setOpen(false)}>취소</Button><Button disabled={!form.name || !form.email.includes("@")} onClick={invite}>초대 메일 보내기</Button></>}>
        <div className="space-y-4">
          <Field label="이름"><input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="이메일"><input type="email" className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
          <Field label="소속"><input className={inputCls} value={form.team} onChange={(e) => setForm({ ...form, team: e.target.value })} /></Field>
          <Field label="역할">
            <select className={inputCls} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })}>
              {ROLES.map((r) => <option key={r.key} value={r.key}>{r.label} — {r.desc}</option>)}
            </select>
          </Field>
        </div>
      </Modal>
    </>
  );
}
