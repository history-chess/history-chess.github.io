# bash film.sh sound — проверка музыки; bash film.sh film — запись переходов между страницами
set -x
mkdir -p out
xcrun simctl list runtimes | tee out/runtimes.txt
# самый новый iPhone на самой новой iOS
ID=$(xcrun simctl list -j devices available | python3 -c "
import json,sys,re
d=json.load(sys.stdin)['devices'];R=sorted((k for k in d if 'iOS' in k and any('iPhone' in x['name'] for x in d[k])),key=lambda k:[int(x) for x in re.findall(r'\d+',k.split('iOS')[-1])])
x=[x for x in d[R[-1]] if 'iPhone' in x['name']];x=next((y for y in x if 'Pro' in y['name'] and 'Max' not in y['name']),x[0]);print(R[-1],x['name'],file=sys.stderr);print(x['udid'])" 2> out/device.txt)
cat out/device.txt
xcrun simctl boot "$ID"; xcrun simctl bootstatus "$ID" -b
xcrun simctl ui "$ID" appearance dark
if [ "${1:-film}" = sound ]; then
  python3 build/serve.py > out/serve.log 2>&1 &
  # Safari должен один раз открыться сам, иначе драйвер не дождётся его
  sleep 3; xcrun simctl openurl "$ID" "http://127.0.0.1:8123/"; sleep 60; xcrun simctl io "$ID" screenshot out/warm.png; xcrun simctl terminate "$ID" com.apple.mobilesafari; sleep 3
  sudo safaridriver --enable; safaridriver -p 4445 > out/driver.log 2>&1 &
  sleep 4; python3 build/ios/sound.py "$ID" 2>&1 | tee out/sound.log; xcrun simctl io "$ID" screenshot out/sound.png
  exit 0
fi
python3 build/ios/serve.py pages > out/serve.log 2>&1 &
sleep 2
xcrun simctl openurl "$ID" "http://127.0.0.1:8131/ru/history/?v=A"; sleep 45
for v in ${VARIANTS:-A}; do
  xcrun simctl terminate "$ID" com.apple.mobilesafari; sleep 2
  xcrun simctl io "$ID" recordVideo --codec h264 --force "out/$v.mp4" & P=$!
  sleep 2
  xcrun simctl openurl "$ID" "http://127.0.0.1:8131/ru/history/?v=$v"
  sleep 26
  kill -INT $P; wait $P
done
ls -la out
