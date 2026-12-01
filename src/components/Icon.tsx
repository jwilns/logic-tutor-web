// 얇은 선 아이콘 (SF Symbols 느낌)
const PATHS: Record<string, string> = {
  plus: "M9 3v12M3 9h12",
  up: "M9 14V4M4.5 8.5 9 4l4.5 4.5",
  pause: "M6.5 4.5v9M11.5 4.5v9",
  play: "M6 4.5v9l7.5-4.5z",
  chevron: "M7 4.5 11.5 9 7 13.5",
  check: "M4 9.5 7.5 13 14 5.5",
  x: "M4.5 4.5l9 9M13.5 4.5l-9 9",
};

export default function Icon({ name, size = 18 }: { name: keyof typeof PATHS | string; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 18 18" fill="none" stroke="currentColor"
      strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d={PATHS[name]} />
    </svg>
  );
}
