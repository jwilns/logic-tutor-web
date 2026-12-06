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

## 서버와 라이선스

- 이 저장소는 웹 화면만 담고 있습니다. 화면이 부르는 모델 서버(`logic-tutor-space`)는 팀 프로젝트라 공개하지 않았습니다. 그래서 이 저장소만으로는 `run.sh`가 동작하지 않습니다.
- 코드: MIT 라이선스 (`LICENSE`).
- 교재: 튜터는 Open Logic Project의 *The Open Logic Text*를 근거로 답합니다. 이 교재는 [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/) 라이선스이며, 이 저장소에는 교재 파일이 들어 있지 않습니다. https://openlogicproject.org

---

## English

**Logic Tutor (web client)**: the web front end for an AI tutor in formal logic. Answers are grounded in *The Open Logic Text* (Open Logic Project, CC BY 4.0) and cite the textbook pages they come from.

Built with React, Vite and TypeScript. It talks to a Gradio model server through `@gradio/client`.

**Screens**
- **Chat**: streaming answers with KaTeX math and textbook page citations. Press `Esc` to pause, add an instruction, then continue generating.
- **Translation**: grades a Korean answer against the textbook after translating it to English.
- **Essay exam**: generates a written question from textbook definitions and theorems, then grades the answer (match score, key terms, model answer).
- **Handwriting (PDF)**: reads tablet-pen notes from a PDF and links them to textbook pages.
- **Formula grading**: reads a formula from an image and checks it against the textbook.
- **Question analysis, subject recognition, search**: more tools that the server provides.

**Server**: the model server (`logic-tutor-space`) is part of a team project and is not public. Without it, the client opens but cannot answer. You can change the server address from the status indicator in the top right (default `http://127.0.0.1:7860`).

**Development**

```sh
npm install
npm run dev
```

**Credits**: I designed and built the web client. A teammate built the model and retrieval pipeline.

**License**: MIT for the code in this repository. The Open Logic Text is © Open Logic Project, licensed under CC BY 4.0, and is not included here.
