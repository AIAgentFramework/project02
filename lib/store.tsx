"use client";

// 프로토타입 전용 화면 상태. 새로고침하면 목업 초기값으로 돌아간다.
// ponytail: 메모리 상태만 둠 — 실제 시스템은 DB + API로 교체
import { createContext, useContext, useState, type ReactNode } from "react";
import {
  DEFAULT_GATE, DEFAULT_MATRIX, REVIEWS, SKILLS, USERS,
  type ActionKey, type GateSettings, type Matrix, type MenuKey, type Review, type Role, type Skill, type User,
} from "./data";

type Store = {
  role: Role; setRole: (r: Role) => void;
  matrix: Matrix; setMatrix: (m: Matrix) => void;
  skills: Skill[]; setSkills: (s: Skill[]) => void;
  reviews: Review[]; setReviews: (r: Review[]) => void;
  users: User[]; setUsers: (u: User[]) => void;
  gate: GateSettings; setGate: (g: GateSettings) => void;
  can: (a: ActionKey) => boolean;
  sees: (m: MenuKey) => boolean;
  me: User;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>("admin");
  const [matrix, setMatrix] = useState(DEFAULT_MATRIX);
  const [skills, setSkills] = useState(SKILLS);
  const [reviews, setReviews] = useState(REVIEWS);
  const [users, setUsers] = useState(USERS);
  const [gate, setGate] = useState(DEFAULT_GATE);
  const me = users.find((u) => u.role === role) ?? users[0];
  return (
    <Ctx.Provider
      value={{
        role, setRole, matrix, setMatrix, skills, setSkills, reviews, setReviews, users, setUsers, gate, setGate, me,
        can: (a) => matrix[role].actions.includes(a),
        sees: (m) => matrix[role].menus.includes(m),
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("StoreProvider 밖에서 useStore 호출");
  return s;
}
