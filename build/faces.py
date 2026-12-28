# Портреты соперников: свои рисунки в духе наборов фигур. Поле 120×120, медальон.
K='#241c16'
def svg(bg,back,skin,front,face='',sh='',ry=22,rx=17.5):
    base=f'<ellipse cx="60" cy="56" rx="{rx}" ry="{ry}" fill="{skin}"/>'
    f=face or '<path d="M53 54v1.500M67 54v1.500" stroke-width="4"/><path d="M49.500 49q3.500-2 7 0M63.500 49q3.500-2 7 0" stroke-width="2.200" fill="none"/><path d="M60 55v7q-2 1.500-3 .5" stroke-width="1.800" fill="none"/><path d="M55.500 68q4.500 2 9 0" stroke-width="2.200" fill="none"/>'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><clipPath id="c"><circle cx="60" cy="60" r="55"/></clipPath></defs><circle cx="60" cy="60" r="55" fill="{bg}"/><g clip-path="url(#c)" stroke="{K}" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round">{back}<path d="M52 72h16v16H52z" fill="{skin}"/>{sh}{base}{f}{front}</g><circle cx="60" cy="60" r="55" fill="none" stroke="#C9A557" stroke-width="4"/><circle cx="60" cy="60" r="57.500" fill="none" stroke="#7A5C28" stroke-width="1.500"/></svg>'''
eyes='<path d="M53 54v1.500M67 54v1.500" stroke-width="4"/>'
def sh(c,mid=''): return f'<path d="M18 122c0-24 14-34 34-37l8 6 8-6c20 3 34 13 34 37z" fill="{c}"/>{mid}'
F={}
# Цезарь: лавровый венок, редкая чёлка, тога
F['caesar']=svg('#7E2B22','','#E6B98F','<path d="M43 47c2-14 32-15 34 0-5-5-9-4-12-5-3 2-7 2-10 0-4 2-8 1-12 5z" fill="#8B7A66"/>'
 +''.join(f'<path d="M{x} {y}q{dx} -5 {dx*2.2:.1f} -1q-{dx*.8:.1f} 5-{dx*2.2:.1f} 1z" fill="#C9A23C" stroke-width="1.600" transform="rotate({r} {x} {y})"/>' for x,y,dx,r in ((41,52,4,-75),(42,45,4,-60),(46,39,4,-35),(52,35,4,-15)))
 +''.join(f'<path d="M{x} {y}q-{dx} -5 -{dx*2.2:.1f} -1q{dx*.8:.1f} 5 {dx*2.2:.1f} 1z" fill="#C9A23C" stroke-width="1.600" transform="rotate({r} {x} {y})"/>' for x,y,dx,r in ((79,52,4,75),(78,45,4,60),(74,39,4,35),(68,35,4,15))),
 sh=sh('#F4EBDC','<path d="M38 90c14 12 32 16 58 14M30 98c18 14 40 18 70 16" fill="none" stroke-width="2"/><path d="M88 88c-8 10-26 22-52 34" fill="none" stroke="#7E2B22" stroke-width="5"/>'))
# Сунь-цзы: пучок с гуанем, длинная борода
F['suntzu']=svg('#3D5A4C','','#EBC49A','<path d="M42 48c1-16 35-16 36 0-3-6-8-9-18-9s-15 3-18 9z" fill="#2A2320"/><path d="M52 34c0-9 16-9 16 0z" fill="#2A2320"/><path d="M50 34h20v-5H50z" fill="#B78A35"/><path d="M46 31h28" stroke="#B78A35" stroke-width="3"/><path d="M53 67c-4 2-8 6-9 12M67 67c4 2 8 6 9 12" fill="none" stroke="#2A2320" stroke-width="3"/><path d="M53 74c2 14 3 22 7 28 4-6 5-14 7-28-4 3-10 3-14 0z" fill="#2A2320"/>',
 sh=sh('#7B2F2A','<path d="M44 88l16 20 16-20" fill="#EADBC0"/><path d="M44 88l22 26M76 88L54 114" fill="none" stroke="#D9B45A" stroke-width="4"/>'))
# Ас-Сули: чалма, борода
F['suli']=svg('#2E4A63','','#C99565','<path d="M42 58c0 20 6 30 18 30s18-10 18-30c-2 8-4 10-8 10-3-3-17-3-20 0-4 0-6-2-8-10z" fill="#2B211B"/><path d="M55 70.500q5 2.500 10 0" fill="none" stroke="#C99565" stroke-width="2.400"/><path d="M38 46c-4-22 14-30 24-28 14 0 24 12 20 28-8-6-14-7-22-7s-14 2-22 7z" fill="#F2EBDD"/><path d="M39 42c12-14 26-16 42-6M42 30c10-6 24-6 36 2M50 21c8 4 18 10 30 22" fill="none" stroke-width="1.900"/>',
 sh=sh('#5B7F6E','<path d="M46 87l14 34 14-34" fill="#F2EBDD"/><path d="M42 88c4 10 10 24 14 34M78 88c-4 10-10 24-14 34" fill="none" stroke="#C9A23C" stroke-width="3"/>'))
# Вэнь Тяньсян: сунская шапка с длинными крыльями
F['wen']=svg('#A33A2C','<path d="M4 37h112v5H4z" fill="#241c16"/>','#EFCBA2','<path d="M42 45V29c0-3 4-4 6-4 2-6 22-6 24 0 2 0 6 1 6 4v16c-10-4-26-4-36 0z" fill="#2A2320"/><path d="M44 38c10-3 22-3 32 0" stroke="#7a6a58" fill="none" stroke-width="1.600"/><path d="M54 66q6-2 12 0M58 74c0 8 1 12 2 16 1-4 2-8 2-16" fill="#2A2320" stroke="#2A2320" stroke-width="2.200"/>',
 sh=sh('#C6483A','<path d="M46 87c4 8 24 8 28 0" fill="#F6EFDF"/><path d="M60 94v28" stroke-width="2"/>'))
# Альфонсо X: корона, волосы до плеч
F['alfonso']=svg('#6A2F55','<path d="M38 50c-2 18-4 30-8 38h60c-4-8-6-20-8-38z" fill="#8A5A2E"/>','#EFC7A0','<path d="M42 50c4-6 10-6 18-6s14 0 18 6V40H42z" fill="#8A5A2E"/><path d="M39 42l-3-20 11 8 13-12 13 12 11-8-3 20z" fill="#E2B64A"/><path d="M39 42h42v-6H39z" fill="#C9942F"/><circle cx="60" cy="33" r="2.500" fill="#B0322A"/><circle cx="48" cy="35" r="2" fill="#2E5E86"/><circle cx="72" cy="35" r="2" fill="#2E5E86"/><path d="M47 66c2 14 7 18 13 18s11-4 13-18c-5 6-6 5-8 3-3-1-7-1-10 0-2 2-3 3-8-3z" fill="#8A5A2E"/>',
 sh=sh('#EDE3CF','<path d="M18 122c0-20 10-30 24-34v34z" fill="#B0322A"/><path d="M102 122c0-20-10-30-24-34v34z" fill="#C9942F"/>'))
# Акбар: могольский тюрбан с пером, усы
F['akbar']=svg('#2F6B5A','','#C48E5E','<path d="M40 48c-6-16 6-26 20-26s28 8 22 24c-10-7-30-7-42 2z" fill="#C9502F"/><path d="M40 47c10-14 28-20 42-14M46 30c12-2 26 0 36 12" fill="none" stroke="#E9C25A" stroke-width="2.600"/><path d="M50 26c-4-12 0-18 6-21 2 8 2 14 0 20z" fill="#F4EBDC"/><circle cx="53" cy="27" r="3.500" fill="#2E8C7A"/><path d="M48 68c5-5 9-4 12-2 3-2 7-3 12 2-5 1-9 2-12 0-3 2-7 1-12 0z" fill="#2B211B"/>',
 sh=sh('#F2E6CC','<path d="M46 88c4 14 24 14 28 0" fill="none" stroke="#E9C25A" stroke-width="3"/><path d="M42 90c4 22 32 22 36 0" fill="none" stroke="#F8F3E6" stroke-width="4" stroke-dasharray="0.1 6"/><path d="M60 100v22" stroke-width="2"/>'))
# Карл XII: короткие волосы дыбом, синий мундир
F['charles']=svg('#C9A23C','','#F0C9A6','<path d="M42 44c0-14 8-20 18-20s18 6 18 20c-3-6-6-8-9-9l-4-6-3 5-5-6-2 6-6-3 0 5c-3 1-5 4-7 8z" fill="#9A6B3A"/>',
 sh=sh('#2F4F83','<path d="M46 86h28v9H46z" fill="#241c16"/><path d="M60 95v27" stroke-width="2.200"/><path d="M36 92l16 30M84 92l-16 30" stroke="#E3C25C" stroke-width="4"/><path d="M53 104h.1M53 114h.1" stroke="#E3C25C" stroke-width="5"/>'))
# Тереза Авильская: покрывало и вимпл
F['teresa']=svg('#6E8B9C','<path d="M28 122c-2-44 4-92 32-92s34 48 32 92z" fill="#2A2422"/>','#F0CBA8','<path d="M42 58c-1-20 6-27 18-27s19 7 18 27c3 0 5 2 5 6-4 18-12 24-23 24s-19-6-23-24c0-4 2-6 5-6zM45 56c0 14 5 22 15 22s15-8 15-22c0-9-5-15-15-15s-15 6-15 15z" fill="#F8F4EA" fill-rule="evenodd"/>',
 sh='<path d="M22 122c2-22 16-32 38-32s36 10 38 32z" fill="#8A6343"/><path d="M34 96c8 10 44 10 52 0l6 26H28z" fill="#F3EBD8"/><path d="M60 104v10M55.500 108h9" stroke="#7A5C28" stroke-width="3"/>',ry=21,rx=16)
# Наполеон: двууголка
F['napoleon']=svg('#33506E','','#F1CDAA','<path d="M43 46l-1 12M77 46l1 12M52 40l6 8M62 40l-2 8" stroke="#4A3424" stroke-width="3.400"/><path d="M14 40c16-28 36-32 46-32s30 4 46 32c-20-8-72-8-92 0z" fill="#25201D"/><path d="M60 36V20" stroke="#E3C25C" stroke-width="3"/><circle cx="60" cy="17" r="4.500" fill="#B0322A"/><circle cx="60" cy="17" r="1.800" fill="#F4EBDC" stroke="none"/>',
 sh=sh('#2E5A41','<path d="M48 86l12 36 12-36" fill="#F6EFE0"/><path d="M48 86l-8 8 14 28M72 86l8 8-14 28" fill="#B0322A"/><path d="M50 82h20v7H50z" fill="#F6EFE0"/>'))
# Франклин: залысина, волосы до плеч, очки
F['franklin']=svg('#5E7A5A','<path d="M36 52c-3 16-4 28-7 36h62c-3-8-4-20-7-36z" fill="#A79C90"/>','#F0C8A2','<path d="M42 54c-2-10 0-16 4-19-8 1-12 10-10 24M78 54c2-10 0-16-4-19 8 1 12 10 10 24" fill="#A79C90"/><circle cx="52.500" cy="55" r="6.500" fill="#fff" fill-opacity=".45"/><circle cx="67.500" cy="55" r="6.500" fill="#fff" fill-opacity=".45"/><path d="M59 55h2M46 54l-4-2M74 54l4-2" stroke-width="2"/><path d="M52.500 55v1M67.500 55v1" stroke-width="4"/>',
 face='<path d="M49 45q3.500-2 7 0M64 45q3.500-2 7 0" stroke-width="2.200" fill="none"/><path d="M60 58v5q-2 1.500-3 .5" stroke-width="1.800" fill="none"/><path d="M54 69q6 4 12 0" stroke-width="2.200" fill="none"/>',
 sh=sh('#7A5236','<path d="M46 86l14 36 14-36" fill="#EFE3CB"/><path d="M52 84c0 10 2 14 8 18 6-4 8-8 8-18z" fill="#FBF7EC"/>'),ry=24,rx=19)
# Филидор: белый парик с буклями
F['philidor']=svg('#8A6A2A','<path d="M46 84c-2 8 0 16 4 22h20c4-6 6-14 4-22z" fill="#EDE8DD"/>','#F2CFAE','<path d="M41 56c-6-30 6-36 19-36s25 6 19 36c-2-12-6-17-19-17s-17 5-19 17z" fill="#F4F0E6"/><path d="M34 52a5 5 0 1 0 8 4M34 63a5 5 0 1 0 9 3M86 52a5 5 0 1 1-8 4M86 63a5 5 0 1 1-9 3" fill="#F4F0E6"/><path d="M48 30c6-4 18-4 24 0" fill="none" stroke-width="1.600"/>',
 sh=sh('#6B2F3A','<path d="M50 84c-2 12 2 20 10 26 8-6 12-14 10-26z" fill="#FBF7EC"/><path d="M54 92c4 4 8 4 12 0M53 99c4 5 10 5 14 0" fill="none" stroke-width="1.600"/>'))
# Толстой: высокий лоб, огромная борода
F['tolstoy']=svg('#5A6B78','<path d="M40 48c-4 14-3 22 0 28h40c3-6 4-14 0-28z" fill="#D9D4CB"/>','#EBC29B','<path d="M42 46c0-6 2-12 8-15-10 0-14 10-12 24M78 46c0-6-2-12-8-15 10 0 14 10 12 24" fill="#D9D4CB"/><path d="M41 60c-4 26 2 48 19 54 17-6 23-28 19-54-4 8-8 8-12 6-5-2-9-2-14 0-4 2-8 2-12-6z" fill="#EDE9E1"/><path d="M50 82c0 10 4 20 7 26M70 82c0 10-4 20-7 26M60 80v32" fill="none" stroke-width="1.600"/><path d="M55 71q5 2 10 0" stroke-width="2.200" fill="none"/><path d="M47 49q5-5 10-1M63 48q5-4 10 1" stroke="#D9D4CB" stroke-width="4.500" fill="none"/>',
 face=eyes+'<path d="M60 55v7q-3 2-4 0" stroke-width="1.800" fill="none"/>',sh=sh('#E9E1D0','<path d="M44 90v32M76 90v32" stroke-width="1.800"/>'),ry=24)
# Морфи: пробор, бабочка
F['morphy']=svg('#7A2E3A','','#F3D3B2','<path d="M42 50c-3-20 6-28 20-28 13 0 19 10 16 28-1-7-3-10-6-12-8 2-18-1-23-5-2 5-6 9-7 17z" fill="#33241B"/><path d="M50 33c4-6 8-8 14-8" fill="none" stroke="#6b5140" stroke-width="1.600"/>',
 sh=sh('#26262C','<path d="M46 86l14 34 14-34" fill="#FBF7EC"/><path d="M60 92l-13-6v13zM60 92l13-6v13z" fill="#26262C"/><circle cx="60" cy="92" r="2.600" fill="#26262C"/><path d="M42 88l10 34M78 88l-10 34" stroke="#55555f" stroke-width="2"/>'))
for k,v in F.items(): open(f'/home/claude/site/img/{k}.svg','w').write(v)
print(len(F),sum(map(len,F.values())))
