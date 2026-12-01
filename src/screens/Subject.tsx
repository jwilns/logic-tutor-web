import { useState } from "react";
import type { SubjectResult } from "../api";
import useRequest from "../useRequest";
import ErrorCard from "../components/ErrorCard";

// 과목 인식: 문장 속 핵심어 빈도로 어느 과목·단원의 질문인지 판단
export default function Subject({ online }: { online: boolean }) {
  const [text, setText] = useState("");
  const { data: r, loading, error, run } = useRequest<SubjectResult>();

  return (
    <div className="page narrow">
      <div className="page-head">
        <div className="mono">Subject · 과목 인식</div>
        <h1 className="hero">어느 과목의 질문일까요?</h1>
        <p className="sub">문장에 나온 핵심어로 과목과 교재 단원을 알아냅니다.</p>
      </div>

      <section className="stack16">
        <textarea className="field area" rows={3} value={text} aria-label="과목을 알아볼 문장"
          placeholder="문장 — 예: 외연성 원리에 따르면 두 집합은 원소가 같으면 같다"
          onChange={(e) => setText(e.target.value)} />
        <div className="row">
          <button type="button" className="btn primary" disabled={!online || !text.trim() || loading}
            onClick={() => run("/subject", { text: text.trim() })}>
            {loading ? "분석 중…" : "과목 알아보기"}
          </button>
        </div>
      </section>

      {error && <ErrorCard message={error} />}

      {r && (
        <section className="stack24" aria-live="polite">
          <div className="stack8">
            <h2 className="result-text">{r.subject}</h2>
            {r.subarea && <p className="body"><span className="mono sub">교재 단원 </span>{r.subarea}</p>}
          </div>

          {r.ranking.length > 0 && (
            <div className="stack8">
              <div className="mono sub">과목별 점수</div>
              {r.ranking.map(([name, score]) => (
                <div key={name} className="bar-row">
                  <span>{name}</span>
                  <span className="bar-track"><span className="bar-fill" style={{ width: `${Math.round(score * 100)}%` }} /></span>
                  <span className="mono">{Math.round(score * 100)}%</span>
                </div>
              ))}
            </div>
          )}

          {r.evidence.length > 0 && (
            <div className="stack8">
              <div className="mono sub">근거가 된 핵심어</div>
              <div className="pills">{r.evidence.map(([w, n]) => <span key={w} className="pill ghost">{w} × {n}</span>)}</div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
