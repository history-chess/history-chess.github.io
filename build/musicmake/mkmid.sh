# usage: name dir file
cd /tmp/mu/ftp/$2 || exit
for f in *.ly *.ily; do [ -f "$f" ] && convert-ly -e "$f" >/dev/null 2>&1; done
timeout 280 lilypond -dno-print-pages --loglevel=ERROR -o /tmp/mid/$1 "$3" > /tmp/mid/$1.log 2>&1
echo "$1 rc=$? $(ls /tmp/mid/$1*.mid* 2>/dev/null | tr '\n' ' ') $(grep -c error /tmp/mid/$1.log)"
