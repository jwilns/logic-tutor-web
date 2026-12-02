import { useEffect, useRef, useState } from "react";
import { call, stream, type ChatChunk, type Source, type Status } from "../api";
import Markdown from "../components/Markdown";
import Icon from "../components/Icon";

interface Turn {
  id: number;
  question: string;
  answer: string;
  status: Status;
  kind: "answer" | "command";
  sources: Source[];
  subject?: string;
  injections: string[];
  error?: string;
  time: Date;
}

const EXAMPLES = [
  { kind: "개념", text: "외연성 원리(Extensionality)를 설명해줘" },
  { kind: "증명", text: "러셀의 역설을 증명하시오" },
  { kind: "비교", text: "건전성 정리와 완전성 정리의 차이는?" },
];

// 검색 명령어 (Google 번역 · 옥스퍼드 사전 · 교재 검색)
const COMMANDS = [
  { cmd: "/번역", text: "/번역 러셀의 역설이 무엇인가요?", desc: "자동 번역 (한국어 ↔ 영어)" },
  { cmd: "/영한", text: "/영한 Every set is a subset of itself.", desc: "영어 → 한국어" },
  { cmd: "/한영", text: "/한영 두 집합은 같은 원소를 가지면 같다", desc: "한국어 → 영어" },
  { cmd: "/사전", text: "/사전 paradox", desc: "옥스퍼드 사전 (영어 단어)" },
  { cmd: "/교재", text: "/교재 completeness theorem", desc: "교재에서 쪽수 찾기" },
];

const pad = (n: number) => String(n).padStart(3, "0");
const stamp = (d: Date) =>
  `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;

// mode: chat = 교재 근거 문답 (챗봇 탭) · search = 번역·사전·교재 명령어 (검색 탭)
export default function Chat({ ready, mode }: { ready: boolean; mode: "chat" | "search" }) {
  const search = mode === "search";
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const last = turns[turns.length - 1];
  const generating = busy && last?.status === "generating";
  const paused = !busy && last?.status === "paused";

  const update = (id: number, patch: Partial<Turn>) =>
    setTurns((ts) => ts.map((t) => (t.id === id ? { ...t, ...patch } : t)));

  useEffect(() => {
    if (turns.length) endRef.current?.scrollIntoView({ block: "end" });
  }, [turns]);

  // Esc : 생성 중인 답변 일시정지
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && generating) {
        e.preventDefault();
        pause();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  async function run(id: number, chunks: AsyncGenerator<ChatChunk>) {
    setBusy(true);
    try {
      for await (const c of chunks) {
        if (c.status === "error" || c.status === "loading") {
          update(id, { status: "error", error: c.error || "오류가 났습니다." });
          break;
        }
        update(id, {
          status: c.status,
          answer: c.text ?? "",
          ...(c.kind ? { kind: c.kind } : {}),
          ...(c.sources ? { sources: c.sources } : {}),
          ...(c.subject ? { subject: c.subject.subject } : {}),
        });
      }
    } catch (e) {
      update(id, { status: "error", error: e instanceof Error ? e.message : String(e) });
    } finally {
      setBusy(false);
      inputRef.current?.focus();
    }
  }

  function ask(text: string) {
    const q = text.trim();
    if (!q || busy || !ready) return;
    const id = Date.now();
    setTurns((ts) => [...ts, { id, question: q, answer: "", status: "generating", kind: "answer", sources: [],
      injections: [], time: new Date() }]);
    setInput("");
    run(id, stream<ChatChunk>("/chat", { message: q, partner: "" }));
  }

  async function pause() {
    try {
      await call("/pause");
    } catch {
      /* 이미 끝난 경우 무시 */
    }
  }

  function resume() {
    if (!last) return;
    const extra = input.trim();
    if (extra) update(last.id, { injections: [...last.injections, extra] });
    update(last.id, { status: "generating" });
    setInput("");
    run(last.id, stream<ChatChunk>("/resume", { extra }));
  }

  function submit() {
    if (paused) resume();
    else ask(input);
  }

  return (
    <div className="chat">
      <div className="column">
        {turns.length === 0 && (
          <div className="empty">
            <div className="mono">{search ? "Search · 번역 · 사전 · 교재" : `No.${pad(1)} · 새 문답`}</div>
            <h1 className="hero">{search ? "명령어로 찾아보세요." : "문제를 입력하세요."}</h1>
            <p className="sub lead">{search
              ? "Google 번역 · 옥스퍼드 사전 · 교재 쪽수 찾기를 명령어 하나로 씁니다."
              : "The Open Logic Text 범위의 문제에 교재 근거와 함께 답합니다."}</p>
            {!search && <>
            <div className="mono sub label-gap">이렇게 물어보세요</div>
            <div className="examples">
              {EXAMPLES.map((ex) => (
                <button key={ex.text} type="button" className="example" disabled={!ready} onClick={() => ask(ex.text)}>
                  <span className="mono sub">{ex.kind}</span>
                  <span className="example-text">{ex.text}</span>
                  <Icon name="chevron" />
                </button>
              ))}
            </div>
            </>}
            {search && <>
            <div className="mono sub label-gap">검색 명령어</div>
            <div className="examples">
              {COMMANDS.map((c) => (
                <button key={c.cmd} type="button" className="example" disabled={!ready} onClick={() => ask(c.text)}>
                  <span className="mono">{c.cmd}</span>
                  <span className="example-text">{c.text.slice(c.cmd.length + 1)}<span className="sub small"> · {c.desc}</span></span>
                  <Icon name="chevron" />
                </button>
              ))}
            </div>
            </>}
          </div>
        )}

        {turns.map((t, i) => (
          <article key={t.id} className="turn">
            <div className="mono" role={t.status === "generating" ? "status" : undefined}>
              No.{pad(i + 1)} · {t.kind === "command" ? "명령" : "질문"} · {stamp(t.time)}
              {t.status === "generating" && <span className="sub"> · 답변 생성 중</span>}
              {t.status === "paused" && <span className="sub"> · 일시정지</span>}
            </div>
            <h2 className="question">{t.question}</h2>

            {t.answer ? (
              t.kind === "command" ? <pre className="command">{t.answer}</pre> : <Markdown text={t.answer} />
            ) : t.status === "generating" ? (
              <div className="skeleton" aria-hidden="true"><div /><div /><div /></div>
            ) : null}

            {t.injections.length > 0 && (
              <div className="pills">
                {t.injections.map((x, k) => <span key={k} className="pill ghost">추가 지시 · {x}</span>)}
              </div>
            )}

            {t.status === "error" && (
              <div className="card" role="alert">
                <p className="strong">답변을 받지 못했습니다.</p>
                <p className="sub">{t.error}</p>
              </div>
            )}

            {t.status === "done" && t.kind === "answer" && (
              <>
                {t.sources.length > 0 && (
                  <div className="pills">
                    {t.subject && t.subject !== "미분류" && <span className="pill">{t.subject}</span>}
                    {t.sources.filter((s, i, a) => a.findIndex((o) => o.ref === s.ref && o.section === s.section) === i).map((s) => (
                      <span key={s.ref + s.section} className="pill ghost" title={s.section}>{s.ref}</span>
                    ))}
                  </div>
                )}
                <p className="note">모델이 생성한 답입니다. 교재(Open Logic Text)와 대조해 확인하세요.</p>
              </>
            )}
          </article>
        ))}
        <div ref={endRef} />
      </div>

      <div className="composer-wrap">
        {paused && (
          <div className="paused-hint mono sub">
            일시정지됨 — 추가 지시를 입력하고 이어서 생성하거나, 그대로 이어서 생성하세요.
            <button type="button" className="linkish" onClick={() => last && update(last.id, { status: "done" })}>
              여기서 끝내기
            </button>
          </div>
        )}
        <form className="glass composer" onSubmit={(e) => { e.preventDefault(); submit(); }}>
          <textarea
            ref={inputRef}
            rows={1}
            value={input}
            disabled={!ready || generating}
            aria-label={paused ? "추가 지시 입력" : "문제 입력"}
            placeholder={!ready ? "서버가 준비되면 입력할 수 있습니다" : paused ? "추가 지시 (선택)" : search ? "명령어 + 내용 (/번역 /영한 /한영 /사전 /교재)" : "문제를 입력하세요"}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                submit();
              }
            }}
          />
          {generating ? (
            <button type="button" className="send" aria-label="일시정지 (Esc)" title="일시정지 (Esc)" onClick={pause}>
              <Icon name="pause" />
            </button>
          ) : (
            <button type="submit" className="send" aria-label={paused ? "이어서 생성" : "보내기"}
              disabled={!ready || busy || (!paused && !input.trim())}>
              <Icon name={paused ? "play" : "up"} />
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
