#!/bin/sh
set -e
# Keep the token secret and cache in the app's persistent /data folder
if [ ! -s /data/config_secret ]; then
  node -e 'process.stdout.write(require("crypto").randomBytes(32).toString("hex"))' > /data/config_secret
  chmod 600 /data/config_secret
fi
export CONFIG_SECRET="$(cat /data/config_secret)"
export SQLITE_PATH=/data/cache.sqlite
# Channel curation profiles shipped with the app (english = English language groups only)
export CURATION_DIR=/app/curation
export DEBUG_MODE="$(node -e 'try{process.stdout.write(String(require("/data/options.json").debug===true))}catch(e){process.stdout.write("false")}')"
cd /app
exec node packages/backend/dist/server.js
