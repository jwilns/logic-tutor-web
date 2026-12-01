import { useState } from "react";
import type { DictResult } from "../api";
import useRequest from "../useRequest";
import ErrorCard from "../components/ErrorCard";

const EXAMPLES = ["theorem", "extensionality", "tautology", "inference"];

export default function Dictionary({ online }: { online: boolean }) {
  const [word, setWord] = useState("");
  const { data: r, loading, error, run } = useRequest<DictResult>();
  const go = (w: string) => {
    if (!w.trim() || loading) return;
    setWord(w);
    run("/dictionary", { word: w.trim() });
  };

  return (
    <div className="page narrow">
      <div className="page-head">
        <div className="mono">Dictionary · 용어 사전</div>
        <h1 className="hero">영어 용어를 찾아보세요.</h1>
        <p className="sub">영어 뜻과 함께 교재의 한국어 용어, 교재 속 위치를 보여 줍니다.</p>
      </div>

      <section className="stack16">
        <div className="row gap8 wrap">
          <input className="field grow" value={word} aria-label="찾을 영어 단어" placeholder="영어 단어 — 예: theorem"
            onChange={(e) => setWord(e.target.value)} onKeyDown={(e) => e.key === "Enter" && go(word)} />
          <button type="button" className="btn primary" disabled={!online || !word.trim() || loading} onClick={() => go(word)}>
            {loading ? "찾는 중…" : "찾기"}
          </button>
        </div>
        <div className="pills">
          {EXAMPLES.map((w) => (
            <button key={w} type="button" className="pill ghost chip" disabled={!online} onClick={() => go(w)}>{w}</button>
          ))}
        </div>
      </section>

      {error && <ErrorCard message={error} />}

      {r && (
        <section className="stack24" aria-live="polite">
          <div className="stack8">
            <div className="row gap16 wrap baseline">
              <h2 className="result-text">{r.word}</h2>
              {r.senses[0]?.pron && <span className="mono sub">{r.senses[0].pron}</span>}
            </div>
            {r.glossary_ko && <p className="body"><span className="mono sub">교재 용어 </span>{r.glossary_ko}</p>}
            {r.textbook && <p className="body"><span className="mono sub">교재 위치 </span>{r.textbook}</p>}
          </div>

          {r.senses.length > 0 ? (
            <ol className="stack16 plain">
              {r.senses.map((s, i) => (
                <li key={i} className="stack4">
                  <span className="mono sub">{s.pos}</span>
                  <span className="body">{s.definition}</span>
                  {s.example && <span className="sub small">“{s.example}”</span>}
                </li>
              ))}
            </ol>
          ) : (
            <p className="sub">일반 사전에는 없는 단어입니다. 위의 교재 용어와 위치를 참고하세요.</p>
          )}

          <p className="note">
            {r.source && <>{r.source} · </>}
            <a href={r.link} target="_blank" rel="noreferrer">옥스퍼드 학습자 사전에서 보기</a>
          </p>
        </section>
      )}
    </div>
  );
}
