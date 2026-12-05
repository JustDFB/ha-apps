FROM savibrabo/nexotv:3.6.0
COPY run.sh /run.sh
COPY curation /app/curation
COPY guide /app/guide
COPY patch-search.js /tmp/patch-search.js
COPY patch-guide.js /tmp/patch-guide.js
RUN chmod a+x /run.sh && node /tmp/patch-search.js && node /tmp/patch-guide.js && rm /tmp/patch-search.js /tmp/patch-guide.js
WORKDIR /app
CMD ["/run.sh"]
