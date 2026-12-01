import { useState } from "react";
import { call, type EssayQuestion, type EssayResult } from "../api";
import ErrorCard from "../components/ErrorCard";

const pct = (x: number) => `${Math.round(x * 100)}%`;

export default function Essay({ ready }: { ready: boolean }) {
  const [topic, setTopic] = useState("");
  const [q, setQ] = useState<EssayQuestion | null>(null);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState(false);
  const [result, setResult] = useState<EssayResult | null>(null);
  const [loading, setLoading] = useState<"" | "new" | "grade">("");
  const [error, setError] = useState("");

  async function newQuestion() {
    setLoading("new");
    setError("");
    setResult(null);
    try {
      const r = await call<EssayQuestion>("/essay_new", { topic: topic.trim() });
      if (r.status !== "done") throw new Error(r.error);
      setQ(r);
      setAnswer("");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading("");
    }
  }

  async function grade() {
    setLoading("grade");
    setError("");
    try {
      const r = await call<EssayResult>("/essay_grade", { answer, feedback });
      if (r.status !== "done") throw new Error(r.error);
      setResult(r);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading("");
    }
  }

  return (
    <div className="panel">
      <section className="stack16">
        <h2 className="h2">문제 받기</h2>
        <div className="row gap8 wrap">
          <input className="field grow" value={topic} placeholder="주제 (비우면 무작위) — 예: 러셀의 역설"
            aria-label="출제 주제" onChange={(e) => setTopic(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && newQuestion()} />
          <button type="button" className="btn primary" disabled={!ready || loading !== ""} onClick={newQuestion}>
            {loading === "new" ? "출제 중…" : "새 문제"}
          </button>
        </div>
      </section>

      {q && (
        <section className="stack16">
          <div className="mono">서술형 · {q.kind} · 기준 {q.threshold_percent}% 이상 일치</div>
          <h2 className="question">{q.question}</h2>
          <div className="mono sub">{q.source}</div>
          <textarea className="field area" rows={6} value={answer} placeholder="답안 (한국어 또는 영어)"
            aria-label="답안" onChange={(e) => setAnswer(e.target.value)} />
          <div className="row gap16 wrap">
            <label className="check">
              <input type="checkbox" checked={feedback} onChange={(e) => setFeedback(e.target.checked)} />
              모델 피드백 받기 (느림)
            </label>
            <button type="button" className="btn primary" disabled={!answer.trim() || loading !== ""} onClick={grade}>
              {loading === "grade" ? "채점 중…" : "채점"}
            </button>
          </div>
        </section>
      )}

      {error && <ErrorCard message={error} />}

      {result && (
        <section className="stack24" aria-live="polite">
          <div className="row gap16 wrap baseline">
            <div className="big-number">{Math.round(result.match_percent)}<span className="big-unit">%</span></div>
            <span className={`pill ${result.verdict === "정답" ? "on" : ""}`}>{result.verdict}</span>
            <span className="sub">기준 {result.threshold_percent}% · {result.compared_with}와 비교</span>
          </div>

          <div className="metrics">
            <div className="metric"><div className="mono sub">의미 유사도</div><div className="metric-v">{pct(result.detail.semantic_scaled)}</div></div>
            <div className="metric"><div className="mono sub">핵심어 포함</div><div className="metric-v">{pct(result.detail.keyword)}</div></div>
            <div className="metric"><div className="mono sub">문장 일치 (ROUGE-L)</div><div className="metric-v">{pct(result.detail.rougeL)}</div></div>
          </div>

          {result.answer_en && result.answer_en !== answer.trim() && (
            <div className="stack8">
              <div className="mono sub">영어로 옮긴 답안</div>
              <p className="body">{result.answer_en}</p>
            </div>
          )}

          {result.missing.length > 0 && (
            <div className="stack8">
              <div className="mono sub">빠진 핵심어</div>
              <div className="pills">{result.missing.map((m) => <span key={m} className="pill ghost">{m}</span>)}</div>
            </div>
          )}

          {result.feedback && (
            <div className="stack8"><div className="mono sub">피드백</div><p className="body">{result.feedback}</p></div>
          )}

          {result.model_answer_en && (
            <div className="card stack8">
              <div className="mono sub">모범답안 · 교재 원문 · {result.source}</div>
              <p className="body">{result.model_answer_en}</p>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
