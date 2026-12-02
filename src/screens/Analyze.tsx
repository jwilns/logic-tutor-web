import { useState } from "react";
import type { AnalyzeResult } from "../api";
import useRequest from "../useRequest";
import ErrorCard from "../components/ErrorCard";

const W = 640, H = 200, LO = -3.5, HI = 3.5;
const x = (t: number) => ((t - LO) / (HI - LO)) * W;

// 가상 학생 능력 분포(막대) + 이 문제를 맞힐 확률(선)
function Chart({ c }: { c: AnalyzeResult["chart"] }) {
  const { counts, edges } = c.ability_hist;
  const max = Math.max(...counts, 1);
  const curve = c.p_curve.theta.map((t, i) => `${i ? "L" : "M"}${x(t).toFixed(1)},${(H - c.p_curve.p[i] * H).toFixed(1)}`).join("");
  const bx = x(c.item_b);
  return (
    <figure className="stack8">
      <svg className="chart" viewBox={`0 0 ${W} ${H + 24}`} role="img"
        aria-label="학생 능력 분포와 능력에 따른 정답 확률 곡선">
        {counts.map((n, i) => {
          const x0 = x(edges[i]), x1 = x(edges[i + 1]), h = (n / max) * H * 0.85;
          return <rect key={i} x={x0 + 1} y={H - h} width={Math.max(x1 - x0 - 2, 1)} height={h} rx={2} fill="var(--bar)" />;
        })}
        <path d={curve} fill="none" stroke="var(--accent)" strokeWidth={2} />
        <line x1={bx} x2={bx} y1={0} y2={H} stroke="var(--sub)" strokeWidth={1} strokeDasharray="3 4" />
        <text x={bx + 6} y={12} className="chart-label">문제 난이도</text>
        <text x={0} y={H + 18} className="chart-label">능력 낮음</text>
        <text x={W} y={H + 18} className="chart-label" textAnchor="end">능력 높음</text>
      </svg>
      <figcaption className="note">회색 막대: 가상 학생의 능력 분포 · 검은 선: 능력에 따라 이 문제를 맞힐 확률 · 점선: 문제 난이도</figcaption>
    </figure>
  );
}

// 시험문제 분석: 교재 위치 · 핵심 개념 · 출제 목적 · 난이도(예상 정답률)
export default function Analyze({ ready }: { ready: boolean }) {
  const [question, setQuestion] = useState("");
  const { data: r, loading, error, run } = useRequest<AnalyzeResult>();

  return (
    <div className="page narrow">
      <div className="page-head">
        <div className="mono">Analysis · 교재 쪽수 · 핵심개념 · 출제 목적 · 난이도</div>
        <h1 className="display">ANALYZE</h1>
        <p className="sub">문제가 교재 어디에서 나왔는지, 무엇을 묻는지, 얼마나 어려운지 분석합니다.</p>
      </div>

      <section className="stack16">
        <textarea className="field area" rows={3} value={question} aria-label="분석할 시험문제"
          placeholder="시험문제 — 예: 외연성 원리를 이용하여 {a, a, b} = {a, b} 임을 증명하시오."
          onChange={(e) => setQuestion(e.target.value)} />
        <div className="row gap16 wrap">
          <button type="button" className="btn primary" disabled={!ready || !question.trim() || loading}
            onClick={() => run("/analyze", { question: question.trim() })}>
            {loading ? "분석 중…" : "분석"}
          </button>
          {loading && <span className="note">문장 생성까지 10초 정도 걸립니다.</span>}
        </div>
      </section>

      {error && <ErrorCard message={error} />}

      {r && (
        <section className="stack48" aria-live="polite">
          <div className="stack16">
            <div className="row gap16 wrap baseline">
              <div className="big-number">{Math.round(r.difficulty.p_correct)}<span className="big-unit">%</span></div>
              <span className="pill on">{r.difficulty.label}</span>
              <span className="sub">예상 정답률 · 학생 {r.population.summary.n}명 기준</span>
            </div>
            <Chart c={r.chart} />
            <p className="note">학생 데이터: {r.population.source}. 실제 수업 성적이 아니라 대학 전공 과목 분포를 가정해 만든 가상 학생이며, 문항반응이론(IRT)으로 정답률을 계산했습니다.</p>
          </div>

          <div className="cols">
            <div className="stack16">
              <h3 className="h3">출제 목적</h3>
              <div className="mono sub">{r.purpose.bloom} · {r.item.part} · {r.item.type}</div>
              <p className="body">{r.purpose.purpose}</p>
            </div>
            <div className="stack16">
              <h3 className="h3">교재 위치</h3>
              <ol className="stack12 plain">
                {r.locations.map((l) => (
                  <li key={l.ref} className="stack4">
                    <span className="strong">{l.range}</span>
                    <span className="sub small">{l.section}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="stack16">
            <h3 className="h3">핵심 개념</h3>
            <ul className="stack12 plain">
              {r.concepts.map((c) => (
                <li key={c.ko + c.en} className="stack4">
                  <span><span className="strong">{c.ko}</span> <span className="sub">{c.en}</span></span>
                  {c.definition && <span className="small">{c.definition}</span>}
                  <span className="mono sub">{c.source}</span>
                </li>
              ))}
            </ul>
          </div>

          {r.free_text.length > 0 && (
            <div className="card stack8">
              <div className="mono sub">모델이 새로 쓴 설명 문장</div>
              <ul className="stack8 plain">
                {r.free_text.map((s) => <li key={s} className="body">{s}</li>)}
              </ul>
              <p className="note">언어모델이 생성한 문장이라 틀린 내용이 있을 수 있습니다.</p>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
