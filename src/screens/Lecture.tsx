import { useEffect, useRef, useState } from "react";

const SAMPLE = "외연성 원리가 왜 집합을 정의하는 데 꼭 필요할까요?";

// 기능7 강의 질문 인식 — 껍데기 화면 (음성 인식·답변은 연결하지 않음)
// 흐름: 녹음 → 교수님 목소리의 질문(의문문) 찾기 → 창: y 답 보기 / Space 질문 수정 / n·Enter 닫기
export default function Lecture() {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [question, setQuestion] = useState(SAMPLE);
  const [notice, setNotice] = useState("");
  const editRef = useRef<HTMLInputElement>(null);

  function close() {
    setOpen(false);
    setEditing(false);
    setNotice("");
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (editing) {
        if (e.key === "Enter") { e.preventDefault(); setEditing(false); }
        if (e.key === "Escape") setEditing(false);
        return;
      }
      const k = e.key.toLowerCase();
      if (k === "y") { e.preventDefault(); setNotice("시연용 화면이라 답변은 연결되어 있지 않습니다."); }
      else if (e.key === " ") { e.preventDefault(); setEditing(true); }
      else if (k === "n" || e.key === "Enter" || e.key === "Escape") { e.preventDefault(); close(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, editing]);

  useEffect(() => {
    if (editing) editRef.current?.focus();
  }, [editing]);

  return (
    <div className="page narrow">
      <div className="page-head">
        <div className="mono">Lecture · 강의 질문 인식</div>
        <h1 className="display">LECTURE</h1>
        <p className="sub">강의 녹음에서 교수님 목소리의 질문을 찾아, 답을 볼지 묻는 창을 띄웁니다.</p>
      </div>

      <section className="stack16">
        <div className="row gap16 wrap">
          <button type="button" className="btn primary" disabled>녹음 시작</button>
          <button type="button" className="btn ghost" disabled>교수님 목소리 등록</button>
        </div>
        <p className="note">시연용 화면입니다. 음성 인식은 아직 연결되어 있지 않습니다.</p>
      </section>

      <section className="stack16">
        <h2 className="h2">이렇게 동작합니다</h2>
        <ol className="stack12 plain">
          <li className="step"><span className="step-n mono">1</span><span className="body">말소리 구간을 나누고, 음성 인식(Whisper)으로 문장을 받아 적습니다.</span></li>
          <li className="step"><span className="step-n mono">2</span><span className="body">목소리 특징(화자 임베딩)으로 정보를 전하는 강의자, 곧 교수님의 목소리를 찾습니다.</span></li>
          <li className="step"><span className="step-n mono">3</span><span className="body">끝을 올리는 억양과 의문 어미로 질문(의문문)인지 판단합니다.</span></li>
          <li className="step"><span className="step-n mono">4</span><span className="body">질문을 찾으면 창을 띄우고, 질문·수정·답변을 모두 기록합니다.</span></li>
        </ol>
      </section>

      <section className="stack16">
        <h2 className="h2">창 미리 보기</h2>
        <div className="row">
          <button type="button" className="btn ghost" onClick={() => { setQuestion(SAMPLE); setOpen(true); }}>예시 창 띄우기</button>
        </div>
      </section>

      {open && (
        <div className="modal-back" onClick={close}>
          <div className="glass modal stack16" role="dialog" aria-modal="true" aria-label="인식한 질문"
            onClick={(e) => e.stopPropagation()}>
            <div className="mono sub">인식한 질문 · 예시</div>
            {editing ? (
              <input ref={editRef} className="field" value={question} aria-label="질문 수정"
                onChange={(e) => setQuestion(e.target.value)} />
            ) : (
              <h2 className="question">{question}</h2>
            )}
            <p className="body">질문에 대한 답을 알고 싶으신가요?</p>
            {notice && <p className="note" role="status">{notice}</p>}
            <div className="row gap8 wrap">
              <button type="button" className="btn primary" onClick={() => setNotice("시연용 화면이라 답변은 연결되어 있지 않습니다.")}>
                <span className="kbd">Y</span> 답 보기
              </button>
              <button type="button" className="btn ghost" onClick={() => setEditing((v) => !v)}>
                <span className="kbd">Space</span> {editing ? "수정 완료" : "질문 수정"}
              </button>
              <button type="button" className="btn ghost" onClick={close}>
                <span className="kbd">N</span> 닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
