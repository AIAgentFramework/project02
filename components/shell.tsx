"use client";

// 갈릴레오 AdminShell과 같은 구조: 좌측 그룹 메뉴 + 하단 사용자 카드.
// 프로토타입 전용으로 하단에 "역할 미리보기" 전환기를 둔다.
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileCode2Icon, LayoutDashboardIcon, LockIcon, SettingsIcon, ShieldIcon, SparklesIcon, TelescopeIcon, UsersIcon, type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { ROLES, type MenuKey, type Role } from "@/lib/data";
import { useStore } from "@/lib/store";

const NAV: { title: string; items: { key: MenuKey; label: string; href: string; icon: LucideIcon }[] }[] = [
  { title: "개요", items: [{ key: "dashboard", label: "대시보드", href: "/", icon: LayoutDashboardIcon }] },
  {
    title: "코드 품질",
    items: [
      { key: "reviews", label: "소스 점검", href: "/reviews", icon: FileCode2Icon },
      { key: "skills", label: "Skill 관리", href: "/skills", icon: SparklesIcon },
    ],
  },
  {
    title: "조직 & 보안",
    items: [
      { key: "users", label: "사용자 관리", href: "/users", icon: UsersIcon },
      { key: "permissions", label: "권한 관리", href: "/permissions", icon: ShieldIcon },
      { key: "settings", label: "Setting", href: "/settings", icon: SettingsIcon },
    ],
  },
];

function menuOf(pathname: string): MenuKey {
  if (pathname === "/") return "dashboard";
  return NAV.flatMap((g) => g.items).find((i) => i.href !== "/" && pathname.startsWith(i.href))?.key ?? "dashboard";
}

export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { role, setRole, sees, me } = useStore();
  const roleLabel = ROLES.find((r) => r.key === role)!.label;

  return (
    <div className="flex h-dvh w-full overflow-hidden">
      <aside className="flex h-full w-60 shrink-0 flex-col border-r border-border/70 bg-muted/20">
        <div className="flex items-center gap-2 border-b border-border/60 p-3.5">
          <div className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
            <TelescopeIcon className="size-4" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold tracking-tight">갈릴레오 DevOps</div>
            <div className="truncate text-[10px] text-muted-foreground">개발 관리 시스템 · 프로토타입</div>
          </div>
        </div>

        <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-3">
          {NAV.map((g) => {
            const items = g.items.filter((i) => sees(i.key));
            if (!items.length) return null;
            return (
              <div key={g.title} className="space-y-0.5">
                <div className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">{g.title}</div>
                {items.map((i) => {
                  const active = menuOf(pathname) === i.key;
                  return (
                    <Link
                      key={i.key}
                      href={i.href}
                      className={`flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-xs font-medium ${active ? "bg-primary/10 font-semibold text-primary" : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"}`}
                    >
                      <i.icon className="size-4" />
                      {i.label}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-border/60 bg-muted/20 p-3">
          <div className="rounded-lg border border-dashed border-sky-300 bg-sky-50/60 p-2">
            <div className="mb-1 text-[10px] font-semibold text-sky-800">역할 미리보기 (프로토타입)</div>
            <select value={role} onChange={(e) => setRole(e.target.value as Role)} className="h-7 w-full rounded border border-sky-200 bg-white px-1.5 text-xs">
              {ROLES.map((r) => <option key={r.key} value={r.key}>{r.label}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2.5 rounded-lg border border-border/60 bg-background/60 p-2">
            <div className="flex size-7 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">{me.name[0]}</div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-xs font-semibold">{me.name}</span>
                <span className="rounded-full bg-primary/10 px-1.5 text-[9px] font-semibold text-primary">{roleLabel}</span>
              </div>
              <p className="truncate text-[10px] text-muted-foreground">{me.email}</p>
            </div>
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-6xl p-6 lg:p-8">
          {sees(menuOf(pathname)) ? (
            children
          ) : (
            <div className="flex flex-col items-center gap-2 py-24 text-center text-muted-foreground">
              <LockIcon className="size-8" />
              <p className="text-sm font-medium text-foreground">이 메뉴에 접근할 권한이 없습니다</p>
              <p className="text-xs">현재 역할: {roleLabel} · 권한 관리에서 메뉴 접근을 배정합니다.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
