#!/bin/sh
set -e
# ORIGIN must be the exact URL used in the browser (scheme + host, no trailing slash), else saves get 403
ORIGIN="$(sed -n 's/.*"origin"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' /data/options.json | sed 's:/*$::')"
export ORIGIN="${ORIGIN:-https://nuvio.dbjb.com.au}"
export PORT=3000
# Keep sign in metrics and instance lock in the app's persistent folder
mkdir -p /data/appdata
chown -R 10001:10001 /data/appdata
rm -rf /app/data
ln -s /data/appdata /app/data
echo "Nuvio Web starting, ORIGIN=$ORIGIN"
cd /app
exec setpriv --reuid=10001 --regid=10001 --clear-groups /app/dist/server
