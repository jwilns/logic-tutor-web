# LOGIC — 논리학 AI 튜터 웹 화면

`logic-tutor-space`(서버)에 연결해서 쓰는 웹 화면입니다. React + Vite + TypeScript.

- **문답**: 답변 스트리밍, 수식 표시(KaTeX), 근거 쪽수, `Esc` 일시정지 → 추가 지시 → 이어서 생성
- **시험**: 서술형 출제 → 답안 채점 (일치도·핵심어·모범답안)
- **모델**: 모델 사양과 서버 상태
- 오른쪽 위 상태 표시를 누르면 서버 주소를 바꿀 수 있습니다 (기본 `http://127.0.0.1:7860`).

## 폴더 배치

```
~/Developer/
├─ logic-tutor-space/   서버 (파이썬)
└─ logic-tutor-web/     웹 화면 (이 폴더)
```

## 처음 한 번 설치

```zsh
cd ~/Developer/logic-tutor-web && npm install
```

서버 쪽 설치는 `logic-tutor-space/README.md`를 따릅니다.

## 켜고 끄기

```zsh
cd ~/Developer/logic-tutor-web && zsh run.sh mock
```

위는 가짜 모델(화면 개발용)이고, 실제 모델은 `mock`을 빼고 `zsh run.sh`로 켭니다.
브라우저가 자동으로 열리고, 끌 때는 터미널에서 `Ctrl+C` 한 번이면 서버와 화면이 모두 꺼집니다.

## 폴더 구성

| 파일 | 내용 |
|---|---|
| `src/api.ts` | 서버 연결과 응답 모양 |
| `src/App.tsx` | 머리 막대, 탭, 서버 상태 |
| `src/screens/` | 문답 · 시험 · 모델 화면 |
| `src/components/` | 수식 마크다운, 아이콘 |
| `src/styles.css` | MUSE 톤 디자인 값 |
| `run.sh` | 서버 + 화면 한 번에 켜기/끄기 |
