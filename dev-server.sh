#!/bin/bash
# SNAIRK - local dev server (Vite)
# Usage: ./dev-server.sh [port] [--no-dev-mode] [--lan]
#   port            default: 5173
#   --no-dev-mode   don't force DEV_MODE on for this run (no dev banner)
#   --lan           listen on all interfaces so phones/tablets on your network can
#                   open it, and print the addresses to use (default: 127.0.0.1 only)
set -e
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$DIR"

DEV_MODE=1
HOST=127.0.0.1
PORT=5173
for arg in "$@"; do
    case "$arg" in
        --no-dev-mode) DEV_MODE=0 ;;
        --lan) HOST=0.0.0.0 ;;
        ''|*[!0-9]*) echo "Unknown option: $arg" >&2; echo "Usage: ./dev-server.sh [port] [--no-dev-mode] [--lan]" >&2; exit 1 ;;
        *) PORT="$arg" ;;
    esac
done

[ -d node_modules ] || npm install

if [ "$DEV_MODE" = 1 ]; then
    export VITE_DEV_MODE=1
else
    unset VITE_DEV_MODE
fi

echo "SNAIRK running at http://127.0.0.1:$PORT"
if [ "$HOST" = "0.0.0.0" ]; then
    # This machine's IPv4 addresses (Windows, macOS or Linux), minus loopback
    case "$OSTYPE" in
        msys*|cygwin*|win32*) ADDRS="$(ipconfig | awk -F': *' '/IPv4/{print $2}' | tr -d '\r')" ;;
        darwin*) ADDRS="$(ifconfig | awk '/inet /{print $2}')" ;;
        *) ADDRS="$(hostname -I 2>/dev/null)" ;;
    esac
    echo "On your local network (--lan), open one of these on the other device:"
    for a in $ADDRS; do
        case "$a" in 127.*|'') ;; *) echo "    http://$a:$PORT" ;; esac
    done
    echo "  (usually the 192.168.x.x one; allow Node through the firewall if asked)"
fi
exec npx vite --host "$HOST" --port "$PORT" --strictPort
