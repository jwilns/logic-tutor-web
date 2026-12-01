import { useState } from "react";
import Segmented from "../components/Segmented";
import Essay from "./Essay";
import AnswerGrade from "./AnswerGrade";
import Analyze from "./Analyze";

type Mode = "essay" | "grade" | "analyze";
const MODES: { id: Mode; label: string }[] = [
  { id: "essay", label: "출제 · 채점" },
  { id: "grade", label: "한국어 답안 채점" },
  { id: "analyze", label: "문제 분석" },
];

export default function Exam({ online, ready }: { online: boolean; ready: boolean }) {
  const [mode, setMode] = useState<Mode>("essay");
  return (
    <div className="page">
      <div className="page-head">
        <div className="mono">Mock exam · 서술형</div>
        <h1 className="display">EXAM</h1>
      </div>
      <Segmented label="시험 기능" value={mode} options={MODES} onChange={setMode} />
      <div hidden={mode !== "essay"}><Essay ready={online} /></div>
      <div hidden={mode !== "grade"}><AnswerGrade ready={ready} /></div>
      <div hidden={mode !== "analyze"}><Analyze ready={ready} /></div>
    </div>
  );
}
