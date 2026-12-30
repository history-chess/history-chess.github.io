# bash sound.sh <номер айфона>: открыть «Музыку», нажать пальцем по экрану и дождаться отчёта
ID=$1; : > out/sound.txt
python3 build/ios/serve_sound.py > out/serve.log 2>&1 &
open -a Simulator --args -CurrentDeviceUDID "$ID"
(brew tap facebook/fb && brew install idb-companion; python3 -m venv /tmp/v && /tmp/v/bin/pip install -q fb-idb) > out/idb.log 2>&1
brew install -q cliclick >> out/idb.log 2>&1
xcrun simctl openurl "$ID" "http://127.0.0.1:8123/#music"
for i in $(seq 1 60); do grep -q "страница открыта" out/sound.txt && break; sleep 3; done
sleep 4; xcrun simctl io "$ID" screenshot out/t0.png
/tmp/v/bin/idb connect "$ID" >> out/idb.log 2>&1; /tmp/v/bin/idb ui tap --udid "$ID" 200 420 >> out/idb.log 2>&1; sleep 4
if ! grep -q "сразу после" out/sound.txt; then
  # запасной путь: щелчок мышью по окну симулятора
  osascript -e 'tell application "Simulator" to activate' -e 'delay 2' -e 'tell application "System Events" to tell process "Simulator" to get {position, size} of window 1' | tee out/win.txt
  P=$(python3 -c "
import re;a=[int(x) for x in re.findall(r'-?\d+',open('out/win.txt').read())];print(f'{a[0]+a[2]//2},{a[1]+a[3]//2}')"); echo "$P" >> out/win.txt
  cliclick c:"$P" >> out/idb.log 2>&1; sleep 4; screencapture -x out/desk.png
fi
xcrun simctl io "$ID" screenshot out/t1.png
for i in $(seq 1 30); do grep -q "КОНЕЦ" out/sound.txt && break; sleep 2; done
cat out/sound.txt
