"use client";

import { Card, Notice, PageHeader, thCls } from "@/components/ui";
import { ACTIONS, MENUS, ROLES, type ActionKey, type MenuKey, type Role } from "@/lib/data";
import { useStore } from "@/lib/store";

export default function PermissionsPage() {
  const { matrix, setMatrix, users, can } = useStore();
  const edit = can("settings.edit");

  function toggle(role: Role, kind: "menus" | "actions", key: MenuKey | ActionKey) {
    const cur = matrix[role][kind] as string[];
    const next = cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key];
    setMatrix({ ...matrix, [role]: { ...matrix[role], [kind]: next } });
  }

  function grid(kind: "menus" | "actions", rows: { key: MenuKey | ActionKey; label: string }[]) {
    return (
      <table className="w-full">
        <thead className="border-b border-border">
          <tr>
            <th className={thCls}>{kind === "menus" ? "메뉴" : "기능"}</th>
            {ROLES.map((r) => (
              <th key={r.key} className={`${thCls} text-center`}>
                {r.label}
                <div className="font-normal normal-case">{users.filter((u) => u.role === r.key).length}명</div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row) => (
            <tr key={row.key}>
              <td className="px-3 py-2.5 text-sm">{row.label}</td>
              {ROLES.map((r) => (
                <td key={r.key} className="text-center">
                  <input
                    type="checkbox" className="size-4 cursor-pointer accent-neutral-900 disabled:cursor-not-allowed"
                    disabled={!edit || (r.key === "admin" && (row.key === "permissions" || row.key === "settings.edit"))}
                    checked={(matrix[r.key][kind] as string[]).includes(row.key)}
                    onChange={() => toggle(r.key, kind, row.key)}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  return (
    <>
      <PageHeader category="조직 & 보안" title="권한 관리" description="개발·테스트·품질·관리자 역할별로 메뉴 접근과 기능 권한을 배정합니다." />
      <Notice>프로토타입: 여기서 바꾼 권한은 좌측 하단 “역할 미리보기”로 바로 확인할 수 있습니다. 관리자의 권한 관리 접근은 잠금 해제를 막기 위해 끌 수 없습니다.</Notice>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="메뉴 접근">{grid("menus", MENUS)}</Card>
        <Card title="기능 권한">{grid("actions", ACTIONS)}</Card>
      </div>
    </>
  );
}
