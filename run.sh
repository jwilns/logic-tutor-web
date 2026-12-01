#!/bin/zsh
# 서버(logic-tutor-space)와 웹 화면(logic-tutor-web)을 한 번에 켜고, Ctrl+C 한 번으로 모두 끕니다.
# 사용법:  zsh run.sh        → 실제 모델 (맥 GPU), 이 맥에서만 열림
#          zsh run.sh mock   → 가짜 모델 (화면 개발용, 바로 켜짐)
#          zsh run.sh share  → 실제 모델 + 공유 링크 (링크를 가진 사람 누구나 브라우저로 열 수 있음, 설치 필요 없음)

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
  kill $SERVER_PID $WEB_PID $TUNNEL_PID $WATCH_PID 2>/dev/null
  [[ -n "$TUNNEL_LOG" ]] && pkill -f "tail -n +1 -f $TUNNEL_LOG" 2>/dev/null
  wait 2>/dev/null
  echo "■ 모두 껐습니다. 모델이 쓰던 메모리도 풀렸고, 공유 링크도 더 이상 열리지 않습니다."
  exit 0
}
trap cleanup INT TERM

# 1) 서버: 켜 둔 동안 맥이 잠들지 않게 caffeinate 로 감쌈
( cd "$SERVER_DIR" && source .venv/bin/activate && exec caffeinate -i python app.py ) &
SERVER_PID=$!

if [[ "$1" == "share" ]]; then
  # 2) 웹 화면: 완성본을 만들어 4173 에서 띄움 (모델 서버 요청도 이 주소로 함께 받음)
  ( cd "$WEB_DIR" && npm run build --silent >/dev/null && exec npx vite preview --port 4173 --strictPort ) &
  WEB_PID=$!

  # 3) 공유 링크: localhost.run 무료 터널. 설치 없이 맥에 기본으로 있는 ssh 를 씀
  #    무료라 켤 때마다 주소가 바뀌고, 켜 둔 동안에도 가끔 바뀜 → 바뀌면 새 링크를 다시 보여 줌
  TUNNEL_LOG=$(mktemp -t logic-tunnel)
  ssh -o StrictHostKeyChecking=accept-new -o ServerAliveInterval=30 -o ExitOnForwardFailure=yes \
    -R 80:localhost:4173 nokey@localhost.run >"$TUNNEL_LOG" 2>&1 </dev/null &
  TUNNEL_PID=$!
  ( tail -n +1 -f "$TUNNEL_LOG" | grep --line-buffered -oE '[a-z0-9]+\.app\.lhr\.life' |
    awk '!seen[$0]++ { print "\n▶ 공유 링크: https://" $0 "\n  링크를 가진 사람은 브라우저로 열기만 하면 됩니다. 맥과 이 창이 켜져 있는 동안만 열립니다.\n"; fflush() }' ) &
  WATCH_PID=$!
else
  # 2) 웹 화면: 준비되면 브라우저가 자동으로 열림 (http://localhost:5173)
  ( cd "$WEB_DIR" && exec npx vite --open ) &
  WEB_PID=$!
fi

echo "▶ 끌 때는 이 창에서 Ctrl+C 를 한 번 누르세요."
wait
