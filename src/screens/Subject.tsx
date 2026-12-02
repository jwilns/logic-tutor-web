import { useState } from "react";
import type { FusionResult, FusionTask, SubjectResult } from "../api";
import useRequest from "../useRequest";
import ErrorCard from "../components/ErrorCard";
import Markdown from "../components/Markdown";

const PARTNERS = ["자동 추천", "영어", "국어", "수학", "컴퓨터과학", "철학"];

// 기능8 과목 인식: 핵심어 빈도로 과목·교재 단원 결정 · 기능9 과목 융합: 다른 과목 소양을 함께 기르는 과제 + 두 축 채점
export default function Subject({ ready }: { ready: boolean }) {
  const [text, setText] = useState("");
  const [partner, setPartner] = useState("자동 추천");
  const [answer, setAnswer] = useState("");
  const subj = useRequest<SubjectResult>();
  const task = useRequest<FusionTask>();
  const grade = useRequest<FusionResult>();
  const busy = subj.loading || task.loading || grade.loading;
  const t = task.data;

  function makeTask() {
    setAnswer("");
    task.run("/fusion_task", { topic: text.trim(), partner: partner === "자동 추천" ? "" : partner });
  }

  return (
    <div className="page narrow">
      <div className="page-head">
        <div className="mono">Subject · 과목 인식 · 과목 융합</div>
        <h1 className="display">SUBJECT</h1>
        <p className="sub">문장의 핵심어로 과목을 알아내고, 다른 과목의 소양을 함께 기르는 과제를 냅니다.</p>
      </div>

      <section className="stack16">
        <textarea className="field area" rows={3} value={text} aria-label="문장 또는 질문"
          placeholder="문장 또는 질문 — 예: 러셀의 역설이 집합론에 준 영향"
          onChange={(e) => setText(e.target.value)} />
        <div className="row gap16 wrap">
          <button type="button" className="btn ghost" disabled={!text.trim() || busy}
            onClick={() => subj.run("/subject", { text: text.trim() })}>
            {subj.loading ? "분석 중…" : "과목 인식"}
          </button>
        </div>
      </section>

      {subj.error && <ErrorCard message={subj.error} />}

      {subj.data && (
        <section className="stack24" aria-live="polite">
          <div className="stack8">
            <div className="mono sub">과목</div>
            <h2 className="result-text">{subj.data.subject}</h2>
            {subj.data.subarea && <p className="body"><span className="mono sub">교재 단원 </span>{subj.data.subarea}</p>}
          </div>
          {subj.data.ranking.length > 0 && (
            <div className="stack8">
              <div className="mono sub">과목별 점수</div>
              {subj.data.ranking.map(([name, score]) => (
                <div key={name} className="bar-row">
                  <span>{name}</span>
                  <span className="bar-track"><span className="bar-fill" style={{ width: `${Math.round(score * 100)}%` }} /></span>
                  <span className="mono">{Math.round(score * 100)}%</span>
                </div>
              ))}
            </div>
          )}
          {subj.data.evidence.length > 0 && (
            <div className="stack8">
              <div className="mono sub">근거가 된 핵심어 (빈도)</div>
              <div className="pills">{subj.data.evidence.map(([w, n]) => <span key={w} className="pill ghost">{w} × {n}</span>)}</div>
            </div>
          )}
        </section>
      )}

      <section className="stack16">
        <h2 className="h2">과목 융합 과제</h2>
        <div className="stack8">
          <div className="mono sub">함께 기를 과목</div>
          <div className="pills" role="radiogroup" aria-label="함께 기를 과목">
            {PARTNERS.map((p) => (
              <button key={p} type="button" role="radio" aria-checked={partner === p}
                className={`pill choice ${partner === p ? "on" : "ghost"}`} onClick={() => setPartner(p)}>{p}</button>
            ))}
          </div>
          {partner === "자동 추천" && <p className="note">학습 기록에서 가장 약한 소양을 골라 줍니다.</p>}
        </div>
        <div className="row">
          <button type="button" className="btn primary" disabled={!ready || !text.trim() || busy} onClick={makeTask}>
            {task.loading ? "과제 만드는 중…" : "융합 과제 만들기"}
          </button>
        </div>
      </section>

      {task.error && <ErrorCard message={task.error} />}

      {t && (
        <section className="stack24" aria-live="polite">
          <div className="stack8">
            <div className="mono">{t.main_subject} × {t.partner} · {t.skill}</div>
            <h2 className="question">{t.prompt}</h2>
            {t.source && <div className="mono sub">참고 {t.source}</div>}
          </div>
          <p className="body">{t.instruction}</p>
          {t.vocab && t.vocab.length > 0 && (
            <div className="stack8">
              <div className="mono sub">전공 영단어</div>
              <ul className="stack8 plain">
                {t.vocab.map((v) => (
                  <li key={v.term} className="small">
                    <span className="strong">{v.term}</span>{v.ko && <span className="sub"> {v.ko}</span>}
                    {v.definition && <span> — {v.definition}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="stack8">
            <div className="mono sub">채점 기준</div>
            <div className="pills">{t.rubric.map((x) => <span key={x} className="pill ghost">{x}</span>)}</div>
          </div>
          <textarea className="field area" rows={6} value={answer} aria-label="과제 답안"
            placeholder={t.partner === "영어" ? "Answer in English" : "답안"}
            onChange={(e) => setAnswer(e.target.value)} />
          <div className="row gap16 wrap">
            <button type="button" className="btn primary" disabled={!answer.trim() || busy}
              onClick={() => grade.run("/fusion_grade", { answer: answer.trim() })}>
              {grade.loading ? "채점 중…" : "융합 채점"}
            </button>
            {grade.loading && <span className="note">피드백 생성까지 10초 정도 걸립니다.</span>}
          </div>
        </section>
      )}

      {grade.error && <ErrorCard message={grade.error} />}

      {grade.data && (
        <section className="stack24" aria-live="polite">
          <div className="row gap16 wrap baseline">
            <div className="big-number">{grade.data.total}<span className="big-unit">점</span></div>
            <span className="sub">융합 소양 {grade.data.fusion_skill}점 · 내용 {grade.data.content ?? "—"}점</span>
          </div>
          <div className="stack8">
            {Object.entries(grade.data.detail).map(([k, v]) => (
              <div key={k} className="bar-row wide">
                <span>{k}</span>
                <span className="bar-track"><span className="bar-fill" style={{ width: `${v}%` }} /></span>
                <span className="mono">{v}</span>
              </div>
            ))}
          </div>
          {grade.data.notes.length > 0 && (
            <div className="card stack8">
              <div className="mono sub">피드백</div>
              {grade.data.notes.map((n, i) => <Markdown key={i} text={n} />)}
            </div>
          )}
          <p className="note">결과는 학습 기록에 쌓여, 다음 과제의 자동 추천에 반영됩니다.</p>
        </section>
      )}
    </div>
  );
}
