import { useState } from "react";
import type { GradeResult } from "../api";
import useRequest from "../useRequest";
import ErrorCard from "../components/ErrorCard";
import Markdown from "../components/Markdown";

const pct = (x: number) => `${Math.round(x * 100)}%`;

// 한국어 답안 → 영어 번역 → 교재 기준 문장과 비교 → 100점 채점
export default function AnswerGrade({ ready }: { ready: boolean }) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const { data: r, loading, error, run } = useRequest<GradeResult>();

  return (
    <div className="panel">
      <section className="stack16">
        <h2 className="h2">한국어 답안 채점</h2>
        <p className="sub">한국어 답안을 영어로 옮긴 뒤 교재 원문과 비교해 100점 만점으로 채점합니다.</p>
        <input className="field" value={question} aria-label="문제 (선택)"
          placeholder="문제 (선택) — 예: 외연성 원리를 설명하시오" onChange={(e) => setQuestion(e.target.value)} />
        <textarea className="field area" rows={5} value={answer} aria-label="한국어 답안"
          placeholder="한국어 답안 — 예: 두 집합이 같은 원소를 가지면 두 집합은 같다"
          onChange={(e) => setAnswer(e.target.value)} />
        <div className="row gap16 wrap">
          <button type="button" className="btn primary" disabled={!ready || !answer.trim() || loading}
            onClick={() => run("/translate_grade", { answer: answer.trim(), question: question.trim() })}>
            {loading ? "채점 중…" : "채점"}
          </button>
          {loading && <span className="note">번역과 피드백 생성까지 10초 정도 걸립니다.</span>}
        </div>
      </section>

      {error && <ErrorCard message={error} />}

      {r && (
        <section className="stack24" aria-live="polite">
          <div className="row gap16 wrap baseline">
            <div className="big-number">{r.score}<span className="big-unit">점</span></div>
            <span className="pill on">{r.grade}</span>
            <span className="sub">{r.reference_ref} 기준</span>
          </div>

          <div className="metrics">
            <div className="metric"><div className="mono sub">의미 유사도</div><div className="metric-v">{pct(r.detail.semantic_scaled)}</div></div>
            <div className="metric"><div className="mono sub">핵심어 포함</div><div className="metric-v">{pct(r.detail.keyword)}</div></div>
            <div className="metric"><div className="mono sub">문장 일치 (ROUGE-L)</div><div className="metric-v">{pct(r.detail.rougeL)}</div></div>
          </div>

          <div className="cols">
            <div className="stack8">
              <div className="mono sub">영어로 옮긴 답안</div>
              <p className="body">{r.translation}</p>
              {r.glossary_terms.length > 0 && (
                <div className="pills">
                  {r.glossary_terms.map(([ko, en]) => <span key={ko} className="pill ghost">{ko} → {en}</span>)}
                </div>
              )}
            </div>
            <div className="stack8">
              <div className="mono sub">교재 기준 문장 · {r.reference_section}</div>
              <p className="body">{r.reference}</p>
            </div>
          </div>

          {r.detail.keywords_missing.length > 0 && (
            <div className="stack8">
              <div className="mono sub">빠진 핵심어</div>
              <div className="pills">{r.detail.keywords_missing.map((k) => <span key={k} className="pill ghost">{k}</span>)}</div>
            </div>
          )}

          {r.feedback && (
            <div className="card stack8">
              <div className="mono sub">피드백</div>
              <Markdown text={r.feedback} />
            </div>
          )}
        </section>
      )}
    </div>
  );
}
