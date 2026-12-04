FROM savibrabo/nexotv:3.6.0
COPY run.sh /run.sh
COPY curation /app/curation
COPY patch-search.js /tmp/patch-search.js
RUN chmod a+x /run.sh && node /tmp/patch-search.js && rm /tmp/patch-search.js
WORKDIR /app
CMD ["/run.sh"]
