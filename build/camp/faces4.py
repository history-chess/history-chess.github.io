import sys;sys.argv=['x'];exec(open('/home/claude/build/faces.py').read().split("for k,v in F.items()")[0]);F={}
mouth='<path d="M55.500 70.500q4.500 2 9 0" fill="none" stroke-width="2.200"/>'
nose='<path d="M60 55v7q-2 1.500-3 .5" stroke-width="1.800" fill="none"/>'
def brow(c,w=4,y=49,a=2):return f'<path d="M48.500 {y}q4-{a+1} 9 0M62.500 {y}q5-{a+1} 9 0" stroke="{c}" stroke-width="{w}" fill="none"/>'
# Гераклит: всклокоченные волосы и борода, тёмный плащ, огонь за плечом
F['heraclitus']=svg('#2C3A52','<path d="M92 86c-12-8-10-22 0-34 2 8 8 10 8 18 4-2 5-6 5-9 8 12 4 24-6 28z" fill="#D9762B"/><path d="M96 84c-6-5-4-12 1-18 1 6 5 8 4 14z" fill="#F0C04A" stroke-width="1.600"/><path d="M38 44c-6 12-6 26-2 38h48c4-12 4-26-2-38z" fill="#5E564F"/>','#D9A779',
 '<path d="M40 52c-7-22 6-34 20-33 15-1 27 11 20 33-2-6-3-9-7-11l1-5-7 3-4-6-5 6-7-4 0 7c-6 1-9 4-11 10z" fill="#6E655D"/><path d="M41 58c-5 20 0 40 19 50 19-10 24-30 19-50-3 7-7 9-10 8-4-3-14-3-18 0-3 1-7-1-10-8z" fill="#7C736A"/><path d="M48 78c2 8 4 14 7 20M72 78c-2 8-4 14-7 20M60 78v24" fill="none" stroke-width="1.600"/><path d="M55 71q5-2 10 0" stroke-width="2.200" fill="none"/>'+brow('#6E655D',4.4,49,1),
 face=eyes+nose,sh=sh('#3B2E4A','<path d="M22 104c16-14 40-14 62 16" fill="none" stroke="#8D7AA8" stroke-width="4"/>'),ry=23)
# Платон: широкие плечи, седая борода, повязка
F['plato']=svg('#3F6E8C','<path d="M41 46c-4 12-4 22-1 30h40c3-8 3-18-1-30z" fill="#E2DDD3"/>','#E6B78D',
 '<path d="M41 50c-5-20 6-30 19-30s24 10 19 30c-2-6-4-9-6-11-8-3-18-3-26 0-2 2-4 5-6 11z" fill="#EEEAE1"/><path d="M42 41c12-6 24-6 36 0" fill="none" stroke="#B0322A" stroke-width="4"/><path d="M42 58c-3 18 2 34 18 42 16-8 21-24 18-42-3 7-6 9-10 8-4-2-12-2-16 0-4 1-7-1-10-8z" fill="#F4F1EA"/><path d="M50 78q2 9 6 15M70 78q-2 9-6 15M60 78v18" fill="none" stroke-width="1.600"/><path d="M55 71q5 2 10 0" fill="none" stroke-width="2.200"/>'+brow('#EEEAE1',3.6),
 face=eyes+nose,sh='<path d="M8 122c0-26 18-36 40-37l12 8 12-8c22 1 40 11 40 37z" fill="#F1E7D2"/><path d="M12 112c26-20 50-22 74 10" fill="none" stroke="#B78A35" stroke-width="5"/>',ry=23,rx=18)
# Аристотель: короткая борода, редеющие волосы, охристый плащ
F['aristotle']=svg('#66753A','','#E0AE82',
 '<path d="M42 54c-4-18 4-29 18-29s22 11 18 29c-1-6-3-9-5-11-1-5-3-7-5-8-4-2-12-2-16 0-2 1-4 3-5 8-2 2-4 5-5 11z" fill="#8A6A4A"/><path d="M42 57c-2 14 3 28 18 33 15-5 20-19 18-33-3 6-6 9-9 8-5-2-13-2-18 0-3 1-6-2-9-8z" fill="#96785A"/><path d="M50 78q3 5 6 8M70 78q-3 5-6 8M60 77v10" fill="none" stroke-width="1.600"/><path d="M55 70.500q5 2 10 0" fill="none" stroke-width="2.200"/>'+brow('#7A5B3D',3.4),
 face=eyes+nose,sh=sh('#C98F2E','<path d="M30 92c16 0 32 10 40 30" fill="none" stroke="#7A4B1A" stroke-width="3"/><path d="M42 88c18 2 34 12 44 34" fill="none" stroke="#7A4B1A" stroke-width="3"/>'))
# Конфуций: шапка учёного, длинная тонкая борода, широкие рукава
F['confucius']=svg('#8E3B2A','','#EBC293',
 '<path d="M42 45c2-18 34-18 36 0-10-5-26-5-36 0z" fill="#2B2521"/><path d="M46 36V20h28v16c-8-4-20-4-28 0z" fill="#3E5A6E"/><path d="M44 21h32" stroke="#C9A557" stroke-width="4"/><path d="M41 45c12-5 26-5 38 0" fill="none" stroke="#C9A557" stroke-width="3"/><path d="M42 46c-4 8-4 16-2 22M78 46c4 8 4 16 2 22" fill="none" stroke="#3E5A6E" stroke-width="3.400"/><path d="M52 68c-5 3-7 12-6 20M68 68c5 3 7 12 6 20" fill="none" stroke="#D8D3C9" stroke-width="3"/><path d="M53 74c-1 16 2 26 7 34 5-8 8-18 7-34-4 3-10 3-14 0z" fill="#E6E2D8"/><path d="M60 80v20" stroke-width="1.500"/><path d="M52 67q8-3 16 0" stroke="#D8D3C9" stroke-width="3" fill="none"/><path d="M56 71q4 1.500 8 0" fill="none" stroke-width="2"/>'+brow('#CFCAC0',3,48.5),
 face=eyes+nose,sh=sh('#7A6A45','<path d="M42 87l18 24 18-24" fill="#F0E6CF"/><path d="M41 87l24 32M79 87L55 119" fill="none" stroke="#2B2521" stroke-width="4"/>'))
# Сенека: лысина, тога с пурпурной полосой
F['seneca']=svg('#5B4E72','','#DDAF86',
 '<path d="M42.500 58c-3-6-2-13 1-18-2 8 1 10 1 18zM77.500 58c3-6 2-13-1-18 2 8-1 10-1 18z" fill="#A79E93"/><path d="M50 40q10-3 20 0M52 36q8-2 16 0" fill="none" stroke-width="1.400"/><path d="M50 64q-2 4 0 8M70 64q2 4 0 8" fill="none" stroke-width="1.500"/><path d="M52 78q8 5 16 0" fill="none" stroke-width="1.500"/><path d="M55 70.500q5-1.500 10 0" fill="none" stroke-width="2.200"/>'+brow('#8D8479',3,49.5),
 face='<path d="M53 54.500v1.500M67 54.500v1.500" stroke-width="4"/><path d="M49.500 59.500q3.500 1.500 6.500 0M64 59.500q3.500 1.500 6.500 0" stroke-width="1.300" fill="none"/>'+nose,
 sh=sh('#F3ECDD','<path d="M26 100c18-14 40-10 58 22" fill="none" stroke="#7B2246" stroke-width="7"/><path d="M34 118c6-10 20-14 34 4" fill="none" stroke-width="1.700"/>'),ry=24,rx=18)
# Хайям: белая чалма, звёзды
star=lambda x,y,r:f'<path d="M{x} {y-r}l{r*.28:.1f} {r*.72:.1f} {r*.72:.1f} {r*.28:.1f}-{r*.72:.1f} {r*.28:.1f}-{r*.28:.1f} {r*.72:.1f}-{r*.28:.1f}-{r*.72:.1f}-{r*.72:.1f}-{r*.28:.1f} {r*.72:.1f}-{r*.28:.1f}z" fill="#F0D68A" stroke="none"/>'
F['khayyam']=svg('#1D3350',star(24,44,7)+star(96,38,8)+star(30,70,4.5)+star(98,66,5)+star(33,26,4),'#D6A272',
 '<path d="M39 47c-6-20 8-31 21-30 14-1 27 10 21 30-7-6-14-8-21-8s-14 2-21 8z" fill="#F4EFE4"/><path d="M40 43c10-12 26-16 40-6M45 28c10-6 22-5 33 6M53 20c10 2 18 8 24 18" fill="none" stroke="#B9AE97" stroke-width="1.900"/><circle cx="60" cy="34" r="3.200" fill="#2E8C7A"/><path d="M43 58c-2 16 2 30 17 39 15-9 19-23 17-39-3 7-6 9-9 8-4-3-12-3-16 0-3 1-6-1-9-8z" fill="#5B4B40"/><path d="M53 76q2 9 5 14M67 76q-2 9-5 14" fill="none" stroke="#A89A8A" stroke-width="2"/><path d="M55.500 70.500q4.500 2.500 9 0" fill="none" stroke="#D6A272" stroke-width="2.400"/>'+brow('#4A3B31',3),
 face=eyes+nose,sh=sh('#2C6E7A','<path d="M46 87l14 34 14-34" fill="#F0E2C2"/><path d="M45 87l13 35M75 87l-13 35" fill="none" stroke="#D9B45A" stroke-width="3.400"/>'))
# Макиавелли: короткие тёмные волосы, узкое лицо, усмешка
F['machiavelli']=svg('#3F5145','','#EAC39C',
 '<path d="M44 54c-5-20 2-31 16-31s21 11 16 31c-1-7-2-11-5-14-5 1-8-1-11-4-3 3-6 5-11 4-3 3-4 7-5 14z" fill="#2C211B"/><path d="M50 65q-1 5 1 9M70 65q1 5-1 9" fill="none" stroke-width="1.400"/><path d="M55 71q5 2.500 11-1.500" fill="none" stroke-width="2.300"/>'+brow('#2C211B',2.6,49),
 face=eyes+'<path d="M60 54v9q-2.500 1.500-4 .2" stroke-width="1.900" fill="none"/>',
 sh=sh('#26211F','<path d="M42 87c4 8 32 8 36 0l-3 9H45z" fill="#FBF7EC"/><path d="M38 90l14 32M82 90l-14 32" fill="none" stroke="#A8322B" stroke-width="9"/><path d="M60 100v22" stroke="#6B625B" stroke-width="2"/>'),ry=23,rx=15.5)
# Лейбниц: огромный тёмный парик
curl=lambda x,y,r,c:f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>'
F['leibniz']=svg('#7D6A9A',''.join(curl(x,y,r,'#3A2A22') for x,y,r in ((35,92,10),(85,92,10),(32,78,11),(88,78,11),(33,62,11),(87,62,11))),'#F0C9A6',
 ''.join(curl(x,y,r,'#46332A') for x,y,r in ((38,50,10),(82,50,10),(43,37,10),(77,37,10),(53,28,10),(67,28,10)))+'<path d="M43 52c2-12 8-15 16-20 8 4 16 8 18 20 2-14-4-24-17-26-13 2-19 12-17 26z" fill="#46332A"/><path d="M36 58q4 4 1 9M84 58q-4 4-1 9M34 74q5 3 2 8M86 74q-5 3-2 8" fill="none" stroke="#7A5E4E" stroke-width="1.800"/>',
 sh=sh('#34506E','<path d="M50 86c-3 14 2 22 10 28 8-6 13-14 10-28z" fill="#FBF7EC"/><path d="M53 96q7 5 14 0M54 104q6 4 12 0" fill="none" stroke-width="1.600"/><path d="M42 89l8 33M78 89l-8 33" stroke="#D9B45A" stroke-width="2.600"/>'),rx=16.5)
# Вольтер: худое лицо, тонкая улыбка, седой парик, красный халат
F['voltaire']=svg('#B4673A','<path d="M40 48c-5 16-7 34-4 46h48c3-12 1-30-4-46z" fill="#D8D2C6"/>','#F0CDAB',
 '<path d="M43 54c-6-20 3-32 17-32s23 12 17 32c-1-8-3-13-6-15-7-3-15-3-22 0-3 2-5 7-6 15z" fill="#E6E1D6"/><path d="M42 60q-4 8-3 16M78 60q4 8 3 16M45 34q14-8 30 0" fill="none" stroke-width="1.600"/><path d="M49.500 63q-1.500 5 2 9M70.500 63q1.500 5-2 9" fill="none" stroke-width="1.500"/><path d="M52.500 69.500q7.500 5 15 0" fill="none" stroke-width="2.300"/>'+brow('#9A9186',2.6,48.5,3),
 face='<path d="M50.500 54q2.500-2 5 0M64.500 54q2.500-2 5 0" stroke-width="2.200" fill="none"/><path d="M53 55.500v.6M67 55.500v.6" stroke-width="3.400"/><path d="M60 54v9.500q-2.500 2-4.500.4" stroke-width="1.900" fill="none"/>',
 sh=sh('#8A2433','<path d="M50 86l10 14 10-14 3 4-13 22-13-22z" fill="#FBF7EC"/><path d="M42 88c2 14 8 26 14 34M78 88c-2 14-8 26-14 34" fill="none" stroke="#E2B64A" stroke-width="3"/>'),rx=15.5,ry=23)
# Руссо: меховая «армянская» шапка
F['rousseau']=svg('#4E7A5C','<path d="M42 48c-3 12-3 20 0 28h36c3-8 3-16 0-28z" fill="#6B4A33"/>','#EFC7A0',
 '<path d="M38 44c-2-18 8-28 22-28s24 10 22 28c-14-6-30-6-44 0z" fill="#5A3D2A"/><path d="M42 40l-3-3M44 32l-4-3M50 25l-3-5M58 21l-1-5M66 22l2-5M73 26l4-4M77 33l5-2M50 34l-2-4M60 30v-5M69 33l3-4" stroke="#8D6A4B" stroke-width="2"/><path d="M38 45c14-6 30-6 44 0" fill="none" stroke="#3A271B" stroke-width="3"/><path d="M42 48c-1 5-1 10 1 14M78 48c1 5 1 10-1 14" stroke="#6B4A33" stroke-width="3.400" fill="none"/>',
 sh=sh('#5B3A5E','<path d="M50 86c0 10 4 15 10 18 6-3 10-8 10-18z" fill="#FBF7EC"/><path d="M36 91c8 10 14 20 16 31M84 91c-8 10-14 20-16 31" fill="none" stroke="#5A3D2A" stroke-width="10"/><path d="M36 91c8 10 14 20 16 31M84 91c-8 10-14 20-16 31" fill="none" stroke="#8D6A4B" stroke-width="2" stroke-dasharray="2 5"/>'))
# Кант: маленький белый парик, высокий лоб
F['kant']=svg('#5E7488','<path d="M74 84c8 4 10 14 6 22l-6-3z" fill="#EDE8DD"/><path d="M72 84l10 4-8 7z" fill="#26262C"/>','#F1CDAC',
 '<path d="M43 46c0-16 8-22 17-22s17 6 17 22c-2-7-6-11-17-11s-15 4-17 11z" fill="#EDE8DD"/><path d="M35 54a5 5 0 1 0 8 3M36 64a4.600 4.600 0 1 0 8 2M85 54a5 5 0 1 1-8 3M84 64a4.600 4.600 0 1 1-8 2" fill="#EDE8DD"/><path d="M43 46c-3 4-4 7-3 10M77 46c3 4 4 7 3 10" stroke="#EDE8DD" stroke-width="5" fill="none"/><path d="M50 42q10-3 20 0" fill="none" stroke-width="1.300"/>',
 sh=sh('#7A5636','<path d="M51 86c-1 9 3 14 9 18 6-4 10-9 9-18z" fill="#FBF7EC"/><path d="M54 93q6 4 12 0" fill="none" stroke-width="1.600"/><path d="M42 89l9 33M78 89l-9 33" stroke="#4E3520" stroke-width="2.400"/><path d="M47 104v.1M50 114v.1" stroke="#D9B45A" stroke-width="4.600"/>'),rx=16.5)
# Гегель: редкие волосы, мешки под глазами, меховой воротник
F['hegel']=svg('#2E4C40','','#E9C2A0',
 '<path d="M42 52c-4-18 5-27 18-27s22 9 18 27c-1-5-2-8-4-10-2 0-4-2-5-4-6 3-14 3-19-1-1 3-2 4-4 5-2 2-3 5-4 10z" fill="#9C958A"/><path d="M49 37q3 4 2 8M57 35q1 5-1 8M66 36q-1 4 1 7" fill="none" stroke="#7D766C" stroke-width="2"/><path d="M42 52v10M78 52v10" stroke="#9C958A" stroke-width="4"/><path d="M50 65q-2 5 1 9M70 65q2 5-1 9" fill="none" stroke-width="1.500"/><path d="M55 71.500q5-2 10 0" fill="none" stroke-width="2.200"/>'+brow('#857E74',3.2,48.5,1),
 face='<path d="M53 54v1.500M67 54v1.500" stroke-width="4"/><path d="M49 59q4 3 7.500.5M63.500 59.500q4 2.500 7.500-.5" stroke-width="1.500" fill="none"/>'+nose,
 sh=sh('#4A3A31','<path d="M50 86l10 12 10-12 2 5-12 14-12-14z" fill="#FBF7EC"/><path d="M36 90c4 12 12 24 18 32M84 90c-4 12-12 24-18 32" fill="none" stroke="#8A6D4C" stroke-width="11"/><path d="M36 90c4 12 12 24 18 32M84 90c-4 12-12 24-18 32" fill="none" stroke="#5E472F" stroke-width="2" stroke-dasharray="2 5"/>'))
# Шопенгауэр: белые вихры по бокам, бакенбарды
F['schopenhauer']=svg('#43424F','<path d="M44 34c-10-2-16 6-14 13-6 5-4 14 3 16 2 6 8 8 13 5zM76 34c10-2 16 6 14 13 6 5 4 14-3 16-2 6-8 8-13 5z" fill="#F4F0E8"/><path d="M35 47q4 1 7 5M36 58q4-1 7 1M85 47q-4 1-7 5M84 58q-4-1-7 1" fill="none" stroke="#A8A196" stroke-width="1.700"/>','#EFC9A8',
 '<path d="M42 54c-3 9-2 19 7 23l2-7c-4-4-5-9-5-16zM78 54c3 9 2 19-7 23l-2-7c4-4 5-9 5-16z" fill="#F4F0E8"/><path d="M51 42q9-3 18 0M53 38q7-2 14 0" fill="none" stroke-width="1.300"/><path d="M54 72.500q6-4 12 0" fill="none" stroke-width="2.300"/>'+brow('#E4DFD5',3.8,48.5,1),
 face='<path d="M53 54v1.500M67 54v1.500" stroke-width="4"/>'+nose,
 sh=sh('#1F1E22','<path d="M47 86c2 9 24 9 26 0l-2 12H49z" fill="#FBF7EC"/><path d="M51 92l9 4 9-4v8l-9-3-9 3z" fill="#3b3a42"/><path d="M42 89l10 33M78 89l-10 33" stroke="#5b5a63" stroke-width="2"/>'),ry=23)
# Ницше: усы, зачёсанные назад волосы, горы
F['nietzsche']=svg('#C08A3E','<path d="M2 92l22-34 12 16 10-12 18 30z" fill="#6E7F92"/><path d="M24 58l-6 9 6 3 4-3 4 3 1-1z" fill="#F4F1EA" stroke-width="1.600"/><path d="M66 92l24-36 28 38z" fill="#5D6E82"/><path d="M90 56l-7 10 6 3 4-4 4 5 2-2z" fill="#F4F1EA" stroke-width="1.600"/>','#EBC29C',
 '<path d="M43 50c-5-18 5-28 19-28 12 0 20 9 16 28-1-5-3-8-5-10-9 2-18 0-23-5-2 4-5 8-7 15z" fill="#3A281D"/><path d="M50 33c6-6 14-8 22-5M49 37c8 2 16 2 23 0" fill="none" stroke="#6B4E3B" stroke-width="1.600"/><path d="M60 65c-3-2-9-1-12 3-2 3-3 7-2 10 4-1 6-3 8-3 2 1 4 1 6 0 2 1 4 1 6 0 2 0 4 2 8 3 1-3 0-7-2-10-3-4-9-5-12-3z" fill="#3A281D"/><path d="M52 70q-2 2-3 5M68 70q2 2 3 5M57 69v4M63 69v4" stroke="#6B4E3B" stroke-width="1.500" fill="none"/>'+brow('#3A281D',4.6,48.5,1),
 face='<path d="M53 54.500v1.500M67 54.500v1.500" stroke-width="4"/><path d="M60 55v7q-2 1.500-3 .5" stroke-width="1.800" fill="none"/>',
 sh=sh('#2B2A30','<path d="M48 86l12 14 12-14 1 6-13 20-13-20z" fill="#FBF7EC"/><path d="M57 98h6l2 20h-10z" fill="#6E2A32"/><path d="M42 89l12 33M78 89l-12 33" stroke="#5a5961" stroke-width="2"/>'))
for k,v in F.items():open(f'/home/claude/site/img/{k}.svg','w').write(v)
open('/tmp/fc.html','w').write('<body style="margin:0;background:#F4EFE7;display:grid;grid-template-columns:repeat(5,1fr);gap:14px;padding:14px">'+''.join(F.values()))
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    g=p.chromium.launch().new_page(viewport={'width':1100,'height':690});g.goto('file:///tmp/fc.html');g.screenshot(path='/tmp/fc.png')
