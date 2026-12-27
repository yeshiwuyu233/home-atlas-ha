#!/usr/bin/env sh
HASH_FILE="/config/frp/.frpc.toml.sha256"
CUR_HASH="$(sha256sum /config/frp/frpc.toml | cut -d" " -f1)"
OLD_HASH="$(cat "$HASH_FILE" 2>/dev/null || true)"
if pgrep -f "/config/frp/frpc -c /config/frp/frpc.toml" >/dev/null 2>&1; then
  if [ "$CUR_HASH" = "$OLD_HASH" ]; then
    exit 0
  fi
  pkill -f "/config/frp/frpc -c /config/frp/frpc.toml" >/dev/null 2>&1 || true
  sleep 1
fi
printf "%s\n" "$CUR_HASH" > "$HASH_FILE"
nohup /config/frp/frpc -c /config/frp/frpc.toml >> /config/frp/frpc.log 2>&1 < /dev/null &
