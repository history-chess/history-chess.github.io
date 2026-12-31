# bash sound.sh <номер айфона>: открыть «Музыку», нажать пальцем по экрану (щелчок мышью по окну симулятора) и дождаться отчёта
ID=$1; : > out/sound.txt
python3 build/ios/serve_sound.py > out/serve.log 2>&1 &
for i in $(seq 1 30); do curl -sf -o /dev/null http://127.0.0.1:8123/ && break; sleep 1; done
open -a Simulator --args -CurrentDeviceUDID "$ID"; brew install -q cliclick > out/brew.log 2>&1
xcrun simctl openurl "$ID" "http://127.0.0.1:8123/#music"
# сервер на свежей машине отвечает не сразу: если страница не открылась, открываем ещё раз
for i in $(seq 1 60); do grep -q "страница открыта" out/sound.txt && break; sleep 3; [ $((i % 15)) = 0 ] && xcrun simctl openurl "$ID" "http://127.0.0.1:8123/#music"; done
sleep 25
osascript -e 'tell application "Simulator" to activate' -e 'delay 2' -e 'tell application "System Events" to tell process "Simulator" to get {position, size} of window 1' | tee out/win.txt
P=$(python3 -c "
import re;a=[int(x) for x in re.findall(r'-?\d+',open('out/win.txt').read())];print(f'{a[0]+a[2]//2},{a[1]+a[3]//2}')")
# первое нажатие может уйти на подсказку самого Safari
for n in 1 2 3 4 5 6 7 8 9 10 11 12; do cliclick c:"$P"; sleep 4; xcrun simctl io "$ID" screenshot "out/tap$n.png"; grep -q "сразу после" out/sound.txt && break; done
for i in $(seq 1 30); do grep -q "КОНЕЦ" out/sound.txt && break; sleep 2; done
xcrun simctl io "$ID" screenshot out/end.png; cat out/sound.txt
