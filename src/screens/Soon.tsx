// 아직 서버에 연결하지 않은 탭 (PDF 필기 인식 · 수식 답안 채점) — 다음 단계에서 화면을 채움
export default function Soon({ eyebrow, title, desc }: { eyebrow: string; title: string; desc: string }) {
  return (
    <div className="page narrow">
      <div className="page-head">
        <div className="mono">{eyebrow}</div>
        <h1 className="display">{title}</h1>
        <p className="sub">{desc}</p>
      </div>
      <div className="card stack8">
        <div className="mono sub">준비 중</div>
        <p className="body">이 기능은 다음 단계에서 연결합니다.</p>
      </div>
    </div>
  );
}
