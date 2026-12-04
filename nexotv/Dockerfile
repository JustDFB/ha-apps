FROM savibrabo/nexotv:3.6.0
COPY run.sh /run.sh
COPY curation /app/curation
RUN chmod a+x /run.sh
WORKDIR /app
CMD ["/run.sh"]
