# bash perf.sh <номер айфона>: открыть сайт в Safari, страница сама меряет свою скорость (perf.js)
ID=$1; mkdir -p out; : > out/perf.txt
OUT=perf.txt TEST=perf.js python3 build/ios/serve_sound.py > out/serve.log 2>&1 &
for i in $(seq 1 30); do curl -sf -o /dev/null http://127.0.0.1:8123/ && break; sleep 1; done; xcrun simctl openurl "$ID" "http://127.0.0.1:8123/"
for i in $(seq 1 110); do grep -q "КОНЕЦ" out/perf.txt && break; sleep 3; [ $((i % 20)) = 0 ] && ! grep -q открыта out/perf.txt && xcrun simctl openurl "$ID" "http://127.0.0.1:8123/"; done
xcrun simctl io "$ID" screenshot out/perf.png; cat out/perf.txt
