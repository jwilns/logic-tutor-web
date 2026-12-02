import { useRef, useState } from "react";
import { call, fileToDataUrl, type FormulaResult, type FormulaSample } from "../api";
import useRequest from "../useRequest";
import ErrorCard from "../components/ErrorCard";
import Markdown from "../components/Markdown";

// 기능3: 답안 이미지 → 수식 인식(pix2tex) → 어떤 수식인지(교재 수식 은행) → 교재와 비교 채점 → 오류 위치 표시
export default function Formula({ ready }: { ready: boolean }) {
  const [image, setImage] = useState("");
  const [imageName, setImageName] = useState("");
  const [question, setQuestion] = useState("");
  const [reference, setReference] = useState("");
  const [hand, setHand] = useState(false);
  const [sampleError, setSampleError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const { data: r, loading, error, run } = useRequest<FormulaResult>();

  async function pick(file: File | undefined) {
    if (!file) return;
    setImage(await fileToDataUrl(file));
    setImageName(file.name);
  }

  async function sample(kind: "printed" | "wrong") {
    setSampleError("");
    try {
      const s = await call<FormulaSample>("/formula_sample", { kind });
      if (s.status !== "done") throw new Error(s.error);
      setImage(s.image);
      setImageName(kind === "wrong" ? "예시: 틀린 답 (∉ → ∈)" : "예시: 교재 수식 그대로");
      setQuestion(s.question);
      setReference("");
    } catch (e) {
      setSampleError(e instanceof Error ? e.message : String(e));
    }
  }

  return (
    <div className="page narrow">
      <div className="page-head">
        <div className="mono">Formula · 수식 답안 채점</div>
        <h1 className="display">FORMULA</h1>
        <p className="sub">답안 이미지의 수식을 읽어 교재의 어떤 수식인지 찾고, 교재와 비교해 채점한 뒤 틀린 곳을 표시합니다.</p>
      </div>

      <section className="stack16">
        <input ref={inputRef} type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0])} />
        <div className="row gap16 wrap">
          <button type="button" className="btn ghost" onClick={() => inputRef.current?.click()}>이미지 고르기</button>
          <button type="button" className="btn ghost" disabled={!ready} onClick={() => sample("printed")}>예시: 교재 수식</button>
          <button type="button" className="btn ghost" disabled={!ready} onClick={() => sample("wrong")}>예시: 틀린 답</button>
        </div>
        {image && (
          <figure className="stack8">
            <img className="shot small-shot" src={image} alt="채점할 답안 이미지" />
            <figcaption className="note">{imageName}</figcaption>
          </figure>
        )}
        <input className="field" value={question} aria-label="문제 (선택)"
          placeholder="문제 (선택) — 교재에서 관련 쪽을 먼저 찾아 더 정확히 비교합니다"
          onChange={(e) => setQuestion(e.target.value)} />
        <input className="field" value={reference} aria-label="정답 수식 (선택)"
          placeholder="정답 수식 (선택) — 비우면 교재 수식과 비교. 예: R = {x : x ∉ x}"
          onChange={(e) => setReference(e.target.value)} />
        <div className="row gap16 wrap">
          <button type="button" className="btn primary" disabled={!ready || !image || loading}
            onClick={() => run("/formula_grade", { image, question, reference, handwritten: hand })}>
            {loading ? "채점하는 중…" : "채점"}
          </button>
          <label className="check">
            <input type="checkbox" checked={hand} onChange={(e) => setHand(e.target.checked)} />
            손글씨 답안
          </label>
        </div>
        {loading && <p className="note">수식 인식과 설명 생성까지 10초 정도 걸립니다.</p>}
      </section>

      {sampleError && <ErrorCard message={sampleError} />}
      {error && <ErrorCard message={error} />}

      {r && (
        <section className="stack48" aria-live="polite">
          <div className="row gap16 wrap baseline">
            <div className="big-number">{r.score}<span className="big-unit">점</span></div>
            <span className={`pill ${r.verdict === "정답" ? "on" : ""}`}>{r.verdict}</span>
            <span className="sub">{r.seconds}초</span>
          </div>

          <figure className="stack8">
            <img className="shot" src={r.annotated_image} alt="틀린 위치를 번호 상자로 표시한 답안 이미지" />
            <figcaption className="note">
              {r.lines.some((l) => l.errors.length) ? "상자와 번호가 틀린 위치입니다." : "틀린 곳이 없습니다."}
              {!r.image_quality.ok && ` 이미지 점검: ${r.image_quality.issues.join(" · ")}`}
            </figcaption>
          </figure>

          {r.lines.map((l) => {
            const m = l.matches[0];
            return (
              <div key={l.line} className="steps">
                <div className="step">
                  <span className="step-n mono">1</span>
                  <div className="stack8">
                    <h3 className="h3">인식한 수식</h3>
                    <Markdown text={`$$${l.latex}$$`} />
                    <div className="note">기호열 {l.tokens.join(" ")}{l.ocr_confidence != null && ` · 인식 신뢰도 ${Math.round(l.ocr_confidence * 100)}%`}</div>
                  </div>
                </div>
                <div className="step">
                  <span className="step-n mono">2</span>
                  <div className="stack8">
                    <h3 className="h3">어떤 수식인가</h3>
                    {l.kind.length > 0 && <div className="pills">{l.kind.map((k) => <span key={k} className="pill ghost">{k}</span>)}</div>}
                    {m ? (
                      <>
                        <p className="body">{m.header || "교재 수식"} — {m.text}</p>
                        <div className="note">{m.ref} · {m.section} · 유사도 {Math.round(m.similarity * 100)}%</div>
                        {m.similarity < 0.5 && <p className="note">교재 수식과 많이 달라 인식 오류일 수 있습니다.</p>}
                      </>
                    ) : <p className="sub">교재에서 비슷한 수식을 찾지 못했습니다.</p>}
                  </div>
                </div>
                <div className="step">
                  <span className="step-n mono">3</span>
                  <div className="stack8">
                    <h3 className="h3">채점 · 오류 위치</h3>
                    <div className="note">기준: {l.reference_source} · {l.score}점</div>
                    {l.errors.length === 0 ? <p className="body">오류 없음</p> : (
                      <ul className="stack8 plain">
                        {l.errors.map((e, i) => (
                          <li key={i} className="body">
                            <span className="strong">#{e.no ?? i + 1} {e.type}</span> {e.message}
                            {e.maybe_ocr_confusion && <span className="note"> · 인식 혼동일 수 있음 (원본 확인)</span>}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {r.explanation && (
            <div className="card stack8">
              <div className="mono sub">수식의 뜻</div>
              <Markdown text={r.explanation} />
              <p className="note">언어모델이 쓴 설명이라 틀린 내용이 있을 수 있습니다.</p>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
