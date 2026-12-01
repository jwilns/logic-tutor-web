import { useState } from "react";
import type { GradeResult } from "../api";
import useRequest from "../useRequest";
import ErrorCard from "../components/ErrorCard";
import Markdown from "../components/Markdown";

const pct = (x: number) => `${Math.round(x * 100)}%`;
const ENGINE: Record<string, string> = { google_api: "Google Cloud 번역", google: "Google 번역기", marian: "오프라인 번역 모델", llm: "언어모델" };

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <div className="step">
      <div className="step-n mono">{n}</div>
      <div className="stack8">
        <h3 className="h3">{title}</h3>
        {children}
      </div>
    </div>
  );
}

// 기능1: 한국어 입력 → 영어 번역(+용어집 보정) → 교재 근거 문장 검색 → 100점 채점 → 빠진 개념·쪽수·피드백
export default function Translate({ ready }: { ready: boolean }) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const { data: r, loading, error, run } = useRequest<GradeResult>();
  const go = () => answer.trim() && !loading && run("/translate_grade", { answer: answer.trim(), question: question.trim() });

  return (
    <div className="page narrow">
      <div className="page-head">
        <div className="mono">Translate · 영어 번역 → 교재 비교 → 채점</div>
        <h1 className="display">TRANSLATE</h1>
        <p className="sub">한국어로 쓰면 영어로 번역한 뒤, 교재 원문과 비교해 100점 만점으로 채점합니다.</p>
      </div>

      <section className="stack16">
        <input className="field" value={question} aria-label="문제 (선택)"
          placeholder="문제 (선택) — 예: 외연성 원리를 설명하시오" onChange={(e) => setQuestion(e.target.value)} />
        <textarea className="field area" rows={4} value={answer} aria-label="한국어 문장"
          placeholder="한국어 문장 — 예: 두 집합이 같은 원소를 가지면 두 집합은 같다"
          onChange={(e) => setAnswer(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) go();
          }} />
        <div className="row gap16 wrap">
          <button type="button" className="btn primary" disabled={!ready || !answer.trim() || loading} onClick={go}>
            {loading ? "번역하고 채점하는 중…" : "번역하고 채점"}
          </button>
          <span className="note">{loading ? "피드백 생성까지 10초 정도 걸립니다." : "⌘ + Enter 로도 실행합니다."}</span>
        </div>
      </section>

      {error && <ErrorCard message={error} />}

      {r && (
        <section className="stack48" aria-live="polite">
          <div className="row gap16 wrap baseline">
            <div className="big-number">{r.score}<span className="big-unit">점</span></div>
            <span className="pill on">{r.grade}</span>
            <span className="sub">{r.reference_ref} 기준</span>
          </div>

          <div className="steps">
            <Step n={1} title="입력 감지">
              <p className="body">{r.is_korean ? "한국어 입력 → 영어로 번역합니다." : "영어 입력 → 번역 없이 바로 비교합니다."}</p>
            </Step>

            <Step n={2} title="영어 번역">
              <p className="result-text">{r.translation}</p>
              <div className="mono sub">{ENGINE[r.translation_engine] ?? r.translation_engine}{r.glossary_terms.length > 0 && " · 용어집 보정"}</div>
              {r.glossary_terms.length > 0 && (
                <div className="pills">
                  {r.glossary_terms.map(([ko, en]) => <span key={ko} className="pill ghost">{ko} → {en}</span>)}
                </div>
              )}
            </Step>

            <Step n={3} title="교재 근거 문장">
              <p className="body">{r.reference}</p>
              <div className="mono sub">{r.reference_ref} · {r.reference_section}</div>
            </Step>

            <Step n={4} title="채점">
              <div className="metrics">
                <div className="metric"><div className="mono sub">의미 유사도</div><div className="metric-v">{pct(r.detail.semantic_scaled)}</div></div>
                <div className="metric"><div className="mono sub">핵심 용어</div><div className="metric-v">{pct(r.detail.keyword)}</div></div>
                <div className="metric"><div className="mono sub">ROUGE-L</div><div className="metric-v">{pct(r.detail.rougeL)}</div></div>
              </div>
            </Step>

            <Step n={5} title="빠진 개념 · 근거 쪽수 · 피드백">
              {r.detail.keywords_missing.length > 0 && (
                <div className="stack8">
                  <div className="mono sub">빠진 개념</div>
                  <div className="pills">{r.detail.keywords_missing.map((k) => <span key={k} className="pill ghost">{k}</span>)}</div>
                </div>
              )}
              {r.hits.length > 0 && (
                <div className="stack8">
                  <div className="mono sub">근거 쪽수</div>
                  <ul className="stack4 plain">
                    {r.hits.filter((h, i, a) => a.findIndex((o) => o.ref === h.ref) === i).slice(0, 4).map((h) => (
                      <li key={h.ref} className="small"><span className="strong">{h.ref}</span> <span className="sub">{h.section}</span></li>
                    ))}
                  </ul>
                </div>
              )}
              {r.feedback && (
                <div className="card stack8">
                  <div className="mono sub">피드백</div>
                  <Markdown text={r.feedback} />
                </div>
              )}
            </Step>
          </div>
        </section>
      )}
    </div>
  );
}
