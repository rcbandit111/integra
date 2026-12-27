#!/bin/sh
set -eu

if [ -z "${API_UPSTREAM:-}" ] && [ -f /etc/integra/backend-url ]; then
  API_UPSTREAM="$(cat /etc/integra/backend-url)"
  export API_UPSTREAM
fi

case "${API_UPSTREAM:-}" in
  http://localhost:*|https://localhost:*|http://127.0.0.1:*|https://127.0.0.1:*)
    API_UPSTREAM="$(printf '%s' "$API_UPSTREAM" | sed 's/localhost/host.docker.internal/; s/127.0.0.1/host.docker.internal/')"
    export API_UPSTREAM
    ;;
esac

exec /docker-entrypoint.sh "$@"
