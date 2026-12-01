import Essay from "./Essay";

// 서술형 시험: 교재 정의·정리에서 출제 → 답안(한국어면 영어로 번역) → 모범답안과 60% 이상 일치하면 정답
export default function Exam({ ready }: { ready: boolean }) {
  return (
    <div className="page">
      <div className="page-head">
        <div className="mono">Mock exam · 서술형</div>
        <h1 className="display">EXAM</h1>
      </div>
      <Essay ready={ready} />
    </div>
  );
}
