import { useRef, useState } from "react";
import { fileToDataUrl, type HandwritingResult } from "../api";
import useRequest from "../useRequest";
import ErrorCard from "../components/ErrorCard";
import Markdown from "../components/Markdown";

const pct = (x: number) => `${Math.round(x * 100)}%`;

// 기능2: 태블릿 펜 주석 PDF → 필기만 분리 → EasyOCR(CNN) 인식 → 교재 어휘 보정 → 교재 쪽수·문장 연결 + 요약
export default function Handwriting({ ready }: { ready: boolean }) {
  const [file, setFile] = useState<File | null>(null);
  const [reading, setReading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { data: r, loading, error, run } = useRequest<HandwritingResult>();
  const busy = loading || reading;
  const count = r ? r.pages.reduce((n, p) => n + p.items.length, 0) : 0;

  async function go(useDemo: boolean) {
    let pdf = "";
    if (!useDemo && file) {
      setReading(true);
      try {
        pdf = await fileToDataUrl(file);
      } finally {
        setReading(false);
      }
    }
    run("/pdf_handwriting", { pdf });
  }

  return (
    <div className="page narrow">
      <div className="page-head">
        <div className="mono">Handwriting · PDF 필기 인식 (CNN)</div>
        <h1 className="display">PDF</h1>
        <p className="sub">태블릿 펜으로 PDF에 쓴 필기만 골라 읽고, 교재의 어느 쪽·문장에 쓴 것인지 연결합니다.</p>
      </div>

      <section className="stack16">
        <input ref={inputRef} type="file" accept="application/pdf,.pdf" hidden
          onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        <div className="row gap16 wrap">
          <button type="button" className="btn ghost" onClick={() => inputRef.current?.click()}>PDF 고르기</button>
          <span className={file ? "body" : "sub"}>{file ? file.name : "고른 파일 없음"}</span>
        </div>
        <div className="row gap16 wrap">
          <button type="button" className="btn primary" disabled={!ready || !file || busy} onClick={() => go(false)}>
            {busy ? "인식하는 중…" : "필기 인식"}
          </button>
          <button type="button" className="btn ghost" disabled={!ready || busy} onClick={() => go(true)}>예시 PDF로 해보기</button>
        </div>
        <p className="note">
          {busy ? "필기한 쪽 한 장에 몇 초, 요약까지 10초 정도 걸립니다."
            : "Apple Pencil 등 태블릿 펜으로 PDF에 직접 쓴 필기(주석)만 읽습니다. 스캔본·사진은 지원하지 않습니다."}
        </p>
      </section>

      {error && <ErrorCard message={error} />}

      {r && (
        <section className="stack48" aria-live="polite">
          <div className="row gap16 wrap baseline">
            <div className="big-number">{count}<span className="big-unit">개</span></div>
            <span className="sub">필기 · {r.pages.length}쪽 · {r.seconds}초{r.demo && " · 예시 PDF (교재 26~27쪽)"}</span>
          </div>

          {r.summary && (
            <div className="card stack8">
              <div className="mono sub">필기 요약</div>
              <Markdown text={r.summary} />
              <p className="note">언어모델이 쓴 요약이라 틀린 내용이 있을 수 있습니다.</p>
            </div>
          )}

          {r.pages.map((p) => (
            <div key={p.pdf_page} className="stack24">
              <div className="stack4">
                <h2 className="h2">PDF {p.pdf_page}쪽{p.textbook_page && ` · ${p.textbook_page}`}</h2>
                {p.section && <span className="sub small">{p.section}</span>}
              </div>
              <img className="shot" src={p.image} alt={`PDF ${p.pdf_page}쪽: 인식한 필기를 파란 상자와 번호로 표시`} />
              <ol className="stack16 plain">
                {p.items.map((it, k) => (
                  <li key={k} className="step">
                    <span className="step-n mono">{k + 1}</span>
                    <div className="stack4">
                      <span className="result-line">{it.text || "—"}</span>
                      <span className="note">
                        신뢰도 {pct(it.confidence)}
                        {it.raw && it.raw !== it.text && ` · 보정 전 ${it.raw}`}
                        {it.symbol_cnn && ` · 기호 CNN ${it.symbol_cnn[0][0]}`}
                      </span>
                      {it.near_textbook && <span className="small sub">교재 근처 문장 — {it.near_textbook}</span>}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
