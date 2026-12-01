import Segmented from "../components/Segmented";
import Chat from "./Chat";
import Dictionary from "./Dictionary";
import Subject from "./Subject";

export type SearchMode = "chat" | "dict" | "subject";
const MODES: { id: SearchMode; label: string }[] = [
  { id: "chat", label: "문답" },
  { id: "dict", label: "용어 사전" },
  { id: "subject", label: "과목 인식" },
];

export default function Search({ online, ready, chatKey, mode, onMode }: {
  online: boolean; ready: boolean; chatKey: number; mode: SearchMode; onMode: (m: SearchMode) => void;
}) {
  return (
    <>
      <div className="mode-bar"><Segmented label="검색 기능" value={mode} options={MODES} onChange={onMode} /></div>
      <div className="search-chat" hidden={mode !== "chat"}><Chat key={chatKey} ready={ready} /></div>
      <div hidden={mode !== "dict"}><Dictionary online={online} /></div>
      <div hidden={mode !== "subject"}><Subject online={online} /></div>
    </>
  );
}
