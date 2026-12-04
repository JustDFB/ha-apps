# DB Home Assistant apps

## NexoTV
Wraps the official `savibrabo/nexotv` image (https://github.com/joaosavi/nexotv) as a Home Assistant app.
A random CONFIG_SECRET is generated on first start and kept in the app's /data folder, so tokens stay encrypted and survive restarts.
