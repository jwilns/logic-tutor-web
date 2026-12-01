import { useEffect, useRef, useState } from "react";
import { call, getServerUrl, setServerUrl, type Health } from "./api";
import Translate from "./screens/Translate";
import Exam from "./screens/Exam";
import Search, { type SearchMode } from "./screens/Search";
import Icon from "./components/Icon";

type Tab = "translate" | "exam" | "search";
type Conn = "connecting" | "ok" | "down";

const TABS: { id: Tab; label: string }[] = [
  { id: "translate", label: "번역" },
  { id: "exam", label: "서술형시험" },
  { id: "search", label: "검색" },
];

export default function App() {
  const [tab, setTab] = useState<Tab>("search");
  const [health, setHealth] = useState<Health | null>(null);
  const [conn, setConn] = useState<Conn>("connecting");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [urlDraft, setUrlDraft] = useState(getServerUrl());
  const [chatKey, setChatKey] = useState(0);
  const [searchMode, setSearchMode] = useState<SearchMode>("chat");
  const timer = useRef<number | undefined>(undefined);

  // 서버 상태 확인: 준비 전에는 4초마다, 준비되면 30초마다
  async function poll() {
    window.clearTimeout(timer.current);
    try {
      const h = await call<Health>("/health");
      setHealth(h);
      setConn("ok");
      timer.current = window.setTimeout(poll, h.model === "ready" || h.model === "mock" ? 30000 : 4000);
    } catch {
      setConn("down");
      timer.current = window.setTimeout(poll, 5000);
    }
  }

  useEffect(() => {
    poll();
    return () => window.clearTimeout(timer.current);
  }, []);

  const ready = conn === "ok" && (health?.model === "ready" || health?.model === "mock");
  const status =
    conn === "down" ? "서버 꺼짐"
      : conn === "connecting" || !health ? "연결 중"
        : health.model === "loading" ? "모델 준비 중"
          : health.model === "error" ? "모델 오류"
            : health.model === "mock" ? "가짜 모델"
              : `준비됨 · ${health.device}`;

  function saveUrl(url: string) {
    setServerUrl(url);
    setUrlDraft(getServerUrl());
    setSettingsOpen(false);
    setConn("connecting");
    setHealth(null);
    poll();
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="wordmark">LOGIC</div>
          <div className="mono sub tracking">OPEN LOGIC TEXT</div>
        </div>

        <nav className="glass tabbar" aria-label="화면 전환">
          {TABS.map((t) => (
            <button key={t.id} type="button" className={`tab ${tab === t.id ? "on" : ""}`}
              aria-current={tab === t.id ? "page" : undefined} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </nav>

        <div className="top-right">
          <button type="button" className="status-btn" onClick={() => setSettingsOpen((v) => !v)}
            aria-expanded={settingsOpen} aria-label={`서버 상태: ${status}. 서버 주소 설정 열기`}>
            <span className={`dot ${ready ? "ok" : conn === "down" ? "down" : "wait"}`} aria-hidden="true" />
            <span className="mono">{status}</span>
          </button>
          {tab === "search" && searchMode === "chat" && (
            <button type="button" className="glass gbtn" aria-label="새 문답" onClick={() => setChatKey((k) => k + 1)}>
              <Icon name="plus" />
            </button>
          )}
          {settingsOpen && (
            <div className="glass popover" role="dialog" aria-label="서버 주소와 모델 정보">
              <label className="mono sub" htmlFor="server-url">서버 주소</label>
              <input id="server-url" className="field" value={urlDraft} onChange={(e) => setUrlDraft(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && saveUrl(urlDraft)} spellCheck={false} />
              <div className="row gap8">
                <button type="button" className="btn primary" onClick={() => saveUrl(urlDraft)}>저장</button>
                <button type="button" className="btn ghost" onClick={() => saveUrl("")}>기본값</button>
              </div>
              {health?.error && <p className="note">{health.error}</p>}
              {health && (
                <dl className="spec">
                  <dt className="mono sub">모델</dt><dd>{health.base_model.split("/").pop()}</dd>
                  <dt className="mono sub">장치</dt><dd>{health.device}{health.dtype ? ` · ${health.dtype}` : ""}</dd>
                  <dt className="mono sub">LoRA</dt><dd>{health.lora ?? "없음 (기본 모델)"}</dd>
                  <dt className="mono sub">교재</dt><dd>{health.textbook_pages}쪽 · 정의·정리 {health.statements}개</dd>
                  <dt className="mono sub">검색</dt><dd>{health.search === "dense" ? "의미 검색 + 키워드" : "키워드 (TF-IDF)"}</dd>
                  <dt className="mono sub">답변 길이</dt><dd>최대 {health.max_new_tokens} 토큰</dd>
                </dl>
              )}
            </div>
          )}
        </div>
      </header>

      {conn === "down" && (
        <div className="banner" role="status">
          서버에 연결할 수 없습니다. 터미널에서 서버를 켰는지 확인하세요. <span className="mono">{getServerUrl()}</span>
        </div>
      )}

      <main>
        <section hidden={tab !== "translate"}><Translate online={conn === "ok"} /></section>
        <section hidden={tab !== "exam"}><Exam online={conn === "ok"} ready={ready} /></section>
        <section hidden={tab !== "search"}>
          <Search online={conn === "ok"} ready={ready} chatKey={chatKey} mode={searchMode} onMode={setSearchMode} />
        </section>
      </main>
    </div>
  );
}
