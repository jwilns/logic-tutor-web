import { useState } from "react";
import type { TranslateResult } from "../api";
import useRequest from "../useRequest";
import Segmented from "../components/Segmented";
import ErrorCard from "../components/ErrorCard";

type Dir = "auto" | "ko2en" | "en2ko";
const DIRS: { id: Dir; label: string }[] = [
  { id: "auto", label: "자동" },
  { id: "ko2en", label: "한 → 영" },
  { id: "en2ko", label: "영 → 한" },
];
const ENGINE: Record<string, string> = { marian: "번역 모델 (opus-mt)", llm: "언어모델", google: "Google 번역" };

export default function Translate({ online }: { online: boolean }) {
  const [text, setText] = useState("");
  const [dir, setDir] = useState<Dir>("auto");
  const { data, loading, error, run } = useRequest<TranslateResult>();
  const go = () => text.trim() && !loading && run("/translate", { text: text.trim(), direction: dir });

  return (
    <div className="page narrow">
      <div className="page-head">
        <div className="mono">Translate · 한국어 ↔ 영어</div>
        <h1 className="display">TRANSLATE</h1>
      </div>

      <section className="stack16">
        <Segmented label="번역 방향" value={dir} options={DIRS} onChange={setDir} />
        <textarea className="field area" rows={4} value={text} aria-label="번역할 문장"
          placeholder="번역할 문장 — 예: 두 집합은 같은 원소를 가지면 같다"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) go();
          }} />
        <div className="row gap16 wrap">
          <button type="button" className="btn primary" disabled={!online || !text.trim() || loading} onClick={go}>
            {loading ? "번역 중…" : "번역"}
          </button>
          <span className="note">⌘ + Enter 로도 번역합니다.</span>
        </div>
      </section>

      {error && <ErrorCard message={error} />}

      {data && (
        <section className="stack16" aria-live="polite">
          <div className="mono sub">{data.target === "ko" ? "한국어" : "영어"} · {ENGINE[data.engine] ?? data.engine}</div>
          <p className="result-text">{data.translation}</p>
          <p className="sub">{data.source_text}</p>
        </section>
      )}
    </div>
  );
}
