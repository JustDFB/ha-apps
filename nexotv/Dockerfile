FROM savibrabo/nexotv:3.6.0
COPY run.sh /run.sh
COPY curation /app/curation
COPY guide /app/guide
COPY patch-search.js patch-guide.js patch-onnow.js /tmp/
RUN chmod a+x /run.sh \
 && node /tmp/patch-search.js \
 && node /tmp/patch-guide.js \
 && node /tmp/patch-onnow.js \
 && rm /tmp/patch-search.js /tmp/patch-guide.js /tmp/patch-onnow.js
WORKDIR /app
CMD ["/run.sh"]
