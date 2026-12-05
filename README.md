# DB Home Assistant apps

## NexoTV
Wraps the official `savibrabo/nexotv` image (https://github.com/joaosavi/nexotv) as a Home Assistant app.
A random CONFIG_SECRET is generated on first start and kept in the app's /data folder, so tokens stay encrypted and survive restarts.

## Nuvio Web
Wraps the unofficial `orochibraru/nuvio-web` image (https://github.com/orochibraru/nuvio-web, AGPL 3.0) as a Home Assistant app.
Sign in with your Nuvio account. Set `origin` to the exact URL you browse to (default https://nuvio.dbjb.com.au), otherwise saves fail.
