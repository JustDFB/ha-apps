# Built from source (orochibraru/nuvio-web, pinned commit) so DB's patch can be applied:
# log failed title lookups and fall back to Cinemeta for IMDb ids no addon answers.
FROM oven/bun:1 AS build
ARG NUVIO_WEB_COMMIT=11635c5ce474982faaaf0132e8740627bb68f931
WORKDIR /src
ADD https://github.com/orochibraru/nuvio-web/archive/${NUVIO_WEB_COMMIT}.tar.gz /tmp/src.tar.gz
RUN tar -xzf /tmp/src.tar.gz --strip-components=1 -C /src && rm /tmp/src.tar.gz
COPY patch-meta.js /tmp/patch-meta.js
RUN bun /tmp/patch-meta.js
RUN bun install --frozen-lockfile --ignore-scripts
RUN bun run build || bun run build

FROM debian:bookworm-slim
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl \
    && rm -rf /var/lib/apt/lists/* \
    && useradd --system --create-home --uid 10001 app
WORKDIR /app
COPY --from=build --chown=app:app /src/build /app/dist
RUN mkdir -p /app/data && chown -R app:app /app/data
ENV SHUTDOWN_TIMEOUT=8
COPY run.sh /run.sh
RUN chmod a+x /run.sh
CMD ["/run.sh"]
