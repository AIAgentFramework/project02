"use client";

import { useState } from "react";
import { BrainCircuitIcon, GitBranchIcon, PlugZapIcon, ServerIcon, ShieldCheckIcon } from "lucide-react";
import { Badge, Button, Card, Field, PageHeader, Tabs, inputCls, tdCls, thCls } from "@/components/ui";
import { REPOS, ROLES, type Role, type Severity } from "@/lib/data";
import { useStore } from "@/lib/store";

type TabKey = "llm" | "git" | "sap" | "gate";

function TestButton() {
  const [s, setS] = useState<"idle" | "busy" | "ok">("idle");
  return (
    <Button variant="outline" onClick={() => { setS("busy"); setTimeout(() => setS("ok"), 800); }}>
      <PlugZapIcon className="size-3.5" />{s === "busy" ? "확인 중…" : s === "ok" ? "연결 성공" : "연결 테스트"}
    </Button>
  );
}

const CI = {
  "GitHub Actions": `- name: 코딩 규칙 배포 게이트
  run: |
    RES=$(curl -sf -H "Authorization: Bearer $GALILEO_KEY" \\
      "$GALILEO_URL/api/v1/gate/check?repo=order-service&sha=$GITHUB_SHA")
    echo "$RES"
    [ "$(echo $RES | jq -r .result)" != "BLOCK" ]`,
  Jenkins: `stage('Coding Rule Gate') {
  steps {
    script {
      def res = httpRequest url: "\${GALILEO_URL}/api/v1/gate/check?repo=order-service&sha=\${GIT_COMMIT}",
        customHeaders: [[name: 'Authorization', value: "Bearer \${GALILEO_KEY}"]]
      if (readJSON(text: res.content).result == 'BLOCK') error('코딩 규칙 기준 미달로 배포 중단')
    }
  }
}`,
  "SAP 이관": `* 트랜스포트 Release 전 사용자 출구(CTS_REQUEST_CHECK)에서 호출
CALL FUNCTION 'Z_GALILEO_GATE_CHECK'
  EXPORTING iv_trkorr = request
  IMPORTING ev_result = lv_result.
IF lv_result = 'BLOCK'.
  MESSAGE e001(zgalileo) WITH request. " 코딩 규칙 기준 미달 — Release 차단
ENDIF.`,
};

export default function SettingsPage() {
  const { gate, setGate, can } = useStore();
  const [tab, setTab] = useState<TabKey>("gate");
  const [ci, setCi] = useState<keyof typeof CI>("GitHub Actions");
  const edit = can("settings.edit");

  return (
    <>
      <PageHeader category="조직 & 보안" title="Setting" description="LLM·Git·SAP ERP(MCP) 연결과 배포 게이트 기준을 설정합니다." />
      <Tabs<TabKey>
        value={tab} onChange={setTab}
        items={[
          { key: "gate", label: <span className="flex items-center gap-1.5"><ShieldCheckIcon className="size-3.5" />배포 게이트</span> },
          { key: "llm", label: <span className="flex items-center gap-1.5"><BrainCircuitIcon className="size-3.5" />LLM</span> },
          { key: "git", label: <span className="flex items-center gap-1.5"><GitBranchIcon className="size-3.5" />Git</span> },
          { key: "sap", label: <span className="flex items-center gap-1.5"><ServerIcon className="size-3.5" />SAP ERP (MCP)</span> },
        ]}
      />

      <fieldset disabled={!edit}>
        {tab === "gate" && (
          <div className="grid gap-4 lg:grid-cols-2">
            <Card title="차단 기준">
              <div className="space-y-5">
                <Field label={`배포 기준 점수: ${gate.threshold}점`} hint="이 점수 미만이면 배포를 막습니다">
                  <input type="range" min={50} max={100} value={gate.threshold} onChange={(e) => setGate({ ...gate, threshold: +e.target.value })} className="w-full accent-neutral-900" />
                </Field>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" className="size-4 accent-neutral-900" checked={gate.blockOnCritical} onChange={(e) => setGate({ ...gate, blockOnCritical: e.target.checked })} />
                  critical 위반이 1건이라도 있으면 점수와 관계없이 차단
                </label>
                <div>
                  <div className="mb-1.5 text-xs font-medium">심각도별 감점 (100점에서 차감)</div>
                  <div className="grid grid-cols-3 gap-3">
                    {(["critical", "major", "minor"] as Severity[]).map((s) => (
                      <Field key={s} label={s}>
                        <input type="number" min={0} max={50} className={inputCls} value={gate.weights[s]} onChange={(e) => setGate({ ...gate, weights: { ...gate.weights, [s]: +e.target.value } })} />
                      </Field>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="mb-1.5 text-xs font-medium">예외 승인 가능 역할</div>
                  <div className="flex flex-wrap gap-3">
                    {ROLES.map((r) => (
                      <label key={r.key} className="flex items-center gap-1.5 text-sm">
                        <input
                          type="checkbox" className="size-4 accent-neutral-900" checked={gate.overrideRoles.includes(r.key)}
                          onChange={() => setGate({ ...gate, overrideRoles: gate.overrideRoles.includes(r.key) ? gate.overrideRoles.filter((x) => x !== r.key) : [...gate.overrideRoles, r.key as Role] })}
                        />
                        {r.label}
                      </label>
                    ))}
                  </div>
                </div>
                <p className="rounded-md bg-muted/60 p-2.5 text-[11px] text-muted-foreground">
                  바꾼 기준은 점검 목록·결과 화면의 점수와 판정에 바로 반영됩니다 (프로토타입은 과거 점검도 다시 계산).
                </p>
              </div>
            </Card>
            <Card title="배포 파이프라인 연동">
              <Tabs value={ci} onChange={setCi} items={Object.keys(CI).map((k) => ({ key: k as keyof typeof CI, label: k }))} />
              <pre className="overflow-x-auto rounded-lg bg-slate-900 p-3 font-mono text-[11px] leading-relaxed text-slate-100">{CI[ci]}</pre>
              <p className="mt-3 text-xs text-muted-foreground">
                배포할 커밋(SHA) 또는 트랜스포트 요청 번호로 게이트 API를 부릅니다. 해당 대상의 점검이 없거나 결과가 <code>BLOCK</code>이면 배포가 멈춥니다. <code>OVERRIDE</code>(예외 승인)는 통과합니다.
              </p>
            </Card>
          </div>
        )}

        {tab === "llm" && (
          <Card title="점검용 LLM" actions={<TestButton />}>
            <div className="grid max-w-2xl grid-cols-2 gap-4">
              <Field label="Provider"><select className={inputCls} defaultValue="anthropic"><option value="anthropic">Anthropic</option><option>OpenAI</option><option>Google Gemini</option><option>Azure OpenAI</option></select></Field>
              <Field label="모델"><input className={inputCls} defaultValue="claude-sonnet-5-5" /></Field>
              <Field label="API Key" hint="암호화 저장, 다시 표시하지 않음"><input type="password" className={inputCls} defaultValue="sk-ant-••••••••" /></Field>
              <Field label="Temperature" hint="점검 결과 재현성을 위해 0 권장"><input type="number" step={0.1} className={inputCls} defaultValue={0} /></Field>
              <Field label="파일당 최대 토큰"><input type="number" className={inputCls} defaultValue={32000} /></Field>
              <Field label="동시 점검 파일 수"><input type="number" className={inputCls} defaultValue={4} /></Field>
            </div>
          </Card>
        )}

        {tab === "git" && (
          <div className="space-y-4">
            <Card title="Git 연결" actions={<TestButton />}>
              <div className="grid max-w-2xl grid-cols-2 gap-4">
                <Field label="유형"><select className={inputCls} defaultValue="GitLab"><option>GitLab</option><option>GitHub</option><option>Bitbucket</option></select></Field>
                <Field label="URL"><input className={inputCls} defaultValue="https://gitlab.example.com" /></Field>
                <Field label="Access Token" hint="read_repository 권한만 필요"><input type="password" className={inputCls} defaultValue="glpat-••••••••" /></Field>
                <Field label="운영 배포 태그 패턴" hint="비교 기준 기본값으로 사용"><input className={inputCls} defaultValue="v*.*.*" /></Field>
              </div>
            </Card>
            <Card title="점검 대상 저장소">
              <table className="w-full">
                <thead className="border-b border-border"><tr><th className={thCls}>저장소</th><th className={thCls}>Provider</th><th className={thCls}>언어</th><th className={thCls}>상태</th></tr></thead>
                <tbody className="divide-y divide-border">
                  {REPOS.map((r) => <tr key={r.name}><td className={`${tdCls} font-mono`}>{r.name}</td><td className={tdCls}>{r.provider}</td><td className={tdCls}>{r.lang}</td><td className={tdCls}><Badge tone="success">연결됨</Badge></td></tr>)}
                </tbody>
              </table>
            </Card>
          </div>
        )}

        {tab === "sap" && (
          <Card title="SAP ERP MCP 서버" actions={<TestButton />}>
            <div className="grid max-w-2xl grid-cols-2 gap-4">
              <Field label="MCP 서버 URL"><input className={inputCls} defaultValue="https://sap-mcp.example.com/mcp" /></Field>
              <Field label="인증 헤더"><input type="password" className={inputCls} defaultValue="Bearer ••••••••" /></Field>
              <Field label="SAP 시스템 ID"><input className={inputCls} defaultValue="DEV" /></Field>
              <Field label="Client"><input className={inputCls} defaultValue="100" /></Field>
            </div>
            <div className="mt-5">
              <div className="mb-1.5 text-xs font-medium">허용 MCP 도구 (읽기 전용만)</div>
              <ul className="space-y-1.5 text-sm">
                {[["get_transport_requests", "Release 전 트랜스포트 요청 목록"], ["get_transport_objects", "요청에 포함된 오브젝트"], ["read_abap_source", "ABAP 소스 읽기"]].map(([k, d]) => (
                  <li key={k} className="flex items-center gap-2"><input type="checkbox" defaultChecked className="size-4 accent-neutral-900" /><code className="text-xs">{k}</code><span className="text-xs text-muted-foreground">{d}</span></li>
                ))}
              </ul>
            </div>
          </Card>
        )}
      </fieldset>
    </>
  );
}
