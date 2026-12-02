import { useEffect, useRef, useState } from "react";
import { call, getServerUrl, setServerUrl, type Health } from "./api";
import Translate from "./screens/Translate";
import Exam from "./screens/Exam";
import Chat from "./screens/Chat";
import Analyze from "./screens/Analyze";
import Subject from "./screens/Subject";
import Soon from "./screens/Soon";
import Lecture from "./screens/Lecture";
import Icon from "./components/Icon";

type Tab = "chat" | "translate" | "pdf" | "formula" | "exam" | "analyze" | "lecture" | "subject" | "search";
type Conn = "connecting" | "ok" | "down";

// 순서: 노트북 통합 화면과 같음
const TABS: { id: Tab; label: string }[] = [
  { id: "chat", label: "챗봇" },
  { id: "translate", label: "번역" },
  { id: "pdf", label: "PDF 필기 인식" },
  { id: "formula", label: "수식 답안 채점" },
  { id: "exam", label: "서술형 시험" },
  { id: "analyze", label: "문제 분석" },
  { id: "lecture", label: "강의 질문 인식" },
  { id: "subject", label: "과목 인식·융합" },
  { id: "search", label: "검색" },
];

export default function App() {
  const [tab, setTab] = useState<Tab>("chat");
  const [health, setHealth] = useState<Health | null>(null);
  const [conn, setConn] = useState<Conn>("connecting");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [urlDraft, setUrlDraft] = useState(getServerUrl());
  const [chatKey, setChatKey] = useState(0);
  const [searchKey, setSearchKey] = useState(0);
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
          {(tab === "chat" || tab === "search") && (
            <button type="button" className="glass gbtn" aria-label={tab === "chat" ? "새 문답" : "새 검색"}
              onClick={() => (tab === "chat" ? setChatKey : setSearchKey)((k) => k + 1)}>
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
        <section hidden={tab !== "chat"}><Chat key={chatKey} mode="chat" ready={ready} /></section>
        <section hidden={tab !== "translate"}><Translate ready={ready} /></section>
        <section hidden={tab !== "pdf"}>
          <Soon eyebrow="Handwriting · PDF 필기 인식 (CNN)" title="PDF" desc="필기한 PDF에서 필기만 분리해 글자와 기호를 인식하고, 교재 문장·쪽수와 연결합니다." />
        </section>
        <section hidden={tab !== "formula"}>
          <Soon eyebrow="Formula · 수식 답안 채점" title="FORMULA" desc="답안 이미지의 수식을 인식해 교재와 비교 채점하고, 틀린 위치를 표시합니다." />
        </section>
        <section hidden={tab !== "exam"}><Exam ready={conn === "ok"} /></section>
        <section hidden={tab !== "analyze"}><Analyze ready={ready} /></section>
        <section hidden={tab !== "lecture"}><Lecture /></section>
        <section hidden={tab !== "subject"}><Subject ready={ready} /></section>
        <section hidden={tab !== "search"}><Chat key={`s${searchKey}`} mode="search" ready={ready} /></section>
      </main>
    </div>
  );
}
