#!/bin/zsh
# 서버(logic-tutor-space)와 웹 화면(logic-tutor-web)을 한 번에 켜고, Ctrl+C 한 번으로 둘 다 끕니다.
# 사용법:  zsh run.sh        → 실제 모델 (맥 GPU)
#          zsh run.sh mock   → 가짜 모델 (화면 개발용, 바로 켜짐)

WEB_DIR="${0:A:h}"
SERVER_DIR="${WEB_DIR:h}/logic-tutor-space"

if [[ "$1" == "mock" ]]; then
  export MOCK_LLM=1
  echo "▶ 가짜 모델 모드로 켭니다."
else
  unset MOCK_LLM
  echo "▶ 실제 모델로 켭니다. 처음 한 번은 모델을 받느라 몇 분 걸립니다."
fi

# 비밀 키(GOOGLE_TRANSLATE_API_KEY 등)는 logic-tutor-space/.env 에 두고 여기서 읽음 (git에는 안 올라감)
if [[ -f "$SERVER_DIR/.env" ]]; then
  set -a; source "$SERVER_DIR/.env"; set +a
  echo "▶ .env 의 키를 읽었습니다."
fi

cleanup() {
  echo "\n■ 끄는 중…"
  kill $SERVER_PID $WEB_PID 2>/dev/null
  wait 2>/dev/null
  echo "■ 서버와 웹 화면을 모두 껐습니다. 모델이 쓰던 메모리도 풀렸습니다."
  exit 0
}
trap cleanup INT TERM

# 1) 서버: 켜 둔 동안 맥이 잠들지 않게 caffeinate 로 감쌈
( cd "$SERVER_DIR" && source .venv/bin/activate && exec caffeinate -i python app.py ) &
SERVER_PID=$!

# 2) 웹 화면: 준비되면 브라우저가 자동으로 열림 (http://localhost:5173)
( cd "$WEB_DIR" && exec npx vite --open ) &
WEB_PID=$!

echo "▶ 끌 때는 이 창에서 Ctrl+C 를 한 번 누르세요."
wait
