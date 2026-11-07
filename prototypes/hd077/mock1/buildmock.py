# HD-077 mockup page: python3 buildmock.py outM out.html   (frames from drvmock.js; WebP lossless data URIs)
# Page text is Polish (Maciej's tool); code and comments English. Layout of prototypes/README.md (HD-061).
import sys, os, io, json, base64
from PIL import Image
SRC, OUT = sys.argv[1], sys.argv[2]

def uri(path):
    im = Image.open(path).convert('RGB'); b = io.BytesIO(); im.save(b, 'WEBP', quality=int(os.environ.get('Q', '92')), method=6)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()

TOPICS = [
  dict(id='floor', name='Podłoga: twoje znaki na telegrafach', short='podłoga',
       q='Co ma być na wierzchu, gdy Twoja runa, deszcz albo Epicentre leży na telegrafie foe\'a? Dziś każdy Twój znak na podłodze rysuje się PO telegrafach foe\'ów (runy, glify, deszcz, Quake, wabik, sygnały talentów).',
       opts={'T': ('Dziś', 'Twoje znaki na wierzchu.', 'Runa na hexie: zostaje 0,49 kontrastu hexa; runa w tłumie 0,58-0,66.'),
             'A': ('Telegrafy na wierzch', 'Te same rysunki, inna kolejność: telegrafy foe\'ów po Twoich znakach.', 'Twoje okręgi przecięte czerwienią (zamierzone). Pole slamu Maula siedzi w innej warstwie i zostaje nad telegrafami, chyba że build je przeniesie.'),
             'B': ('Twoje znaki 55%', 'Kolejność jak dziś, Twoje znaki na podłodze przygaszone.', 'Słabsze wszędzie, także gdy w pobliżu nie ma foe\'a.'),
             'C': ('A + znaki 75%', 'Telegrafy na wierzch i Twoje znaki lekko przygaszone.', 'Dwie zmiany naraz; trudniej potem rozdzielić, co pomogło.')},
       scenes=[('rune', 'Runa na hexie, obok slam Brute\'a', 'Krypta', 'Czy widać krawędź i przerywany pierścień hexa pod runą?'),
               ('maulwind', 'Zamach Maula w tłumie (pole slamu)', 'Cinderworks', 'Pole slamu Maula rysuje się nawet po ciałach foe\'ów (warstwa znaków Maula): opcja A go NIE przesuwa, patrz ryzyko.'),
               ('rain', 'Rain Cloak nad slamem Brute\'a', 'Dwór', 'Który okrąg jest zagrożeniem: czerwony slam czy jasny brzeg deszczu?'),
               ('epi', 'Epicentre w tłumie', 'Krypta', 'Pęknięcia Epicentre na pasach lunge\'ów: czy pasy dalej czytelne?')]),
  dict(id='bursts', name='Białe wybuchy Twoich efektów', short='wybuchy',
       q='Specjale, slam Maula, wybuch runy i zabicia dochodzą do bieli (jasność 0,8-1,0), a telegrafy foe\'ów do 0,11-0,24. W tłumie slam Maula zostawia 0,59-0,71 sygnału zagrożeń przy Tobie, spin Blade 0,75-0,77. Ile ma zostać z tych wybuchów?',
       opts={'T': ('Dziś', 'Pełna jasność wszystkich cząsteczek.', 'Slam Maula: 31-42% pikseli zagrożeń przy Tobie traci ponad połowę kontrastu.'),
             'A': ('Wszystkie cząsteczki 60%', 'Smugi, pierścienie, iskry, kropki: każda 60%.', 'Słabsze także zwykłe trafienia; ruchu tu nie ocenisz.'),
             'B': ('Tylko duże wybuchy 50%', 'Pierścienie ≥ 6 px lub promień ≥ 60, słupy światła, ciężkie smugi, nova mrozu; reszta bez zmian.', 'Granica „duży” to jedna reguła w kodzie; do sprawdzenia w ruchu.'),
             'C': ('B + pociski na wierzch', 'Jak B, a pociski i linie celowania foe\'ów po Twoich cząsteczkach.', 'Pociski i tak mają kontrast 6,5-10,8; zysk mały, zmiana kolejności to osobny krok.')},
       scenes=[('maulslam', 'Slam Maula w tłumie, hex pod stopami', 'Cinderworks', 'Czy po lądowaniu slamu widać hex pod Tobą i pasy lunge\'ów?'),
               ('crowd', 'Spin Blade w tłumie, hex pod stopami', 'Dwór', 'Czy hex pod Twoimi stopami jest widoczny w spinie?'),
               ('thrall', 'Zabicie Thralla nad jego wybuchem', 'Cinderworks', 'Czy widać, że Thrall zaraz wybuchnie (czerwony krąg) pod Twoim wybuchem zabicia?'),
               ('shot', 'Strzał Bonecallera przez spin', 'Krypta', 'Gdzie jest strzała i linia celowania wewnątrz spinu?')]),
  dict(id='rain', name='Rain Cloak: jaśniejszy deszcz', short='rain cloak',
       q='Z Rain Cloak brzeg deszczu robi się prawie biały (3-3,6 px) i najjaśniejszą linią na podłodze; w tłumie deszcz z talentem zostawia 0,77-0,82 sygnału zagrożeń, bez talentu 0,88-0,93. Talent mówi: „stoisz pod swoim deszczem, -25% obrażeń”. Jak ma to pokazywać?',
       opts={'T': ('Dziś (HD-076 B)', 'Biały brzeg i lekkie wypełnienie, gdy stoisz w środku; obrys przy stopach.', 'Twój pick z prototypu HD-076; to pytanie wraca z pomiarem w tłumie.'),
             'A': ('Tylko obrys przy stopach', 'Deszcz jak bez talentu; schronienie mówi tylko cyjanowy obrys przy stopach.', 'Krawędzi deszczu dalej nie widać dobrze (dziś 1,6-2 px).'),
             'B': ('Brzeg w kolorze deszczu', 'Brzeg 2-2,6 px w cyjanie deszczu, bez bieli i bez wypełnienia; obrys przy stopach.', 'Środek wariantów: krawędź czytelna, nie najjaśniejsza.'),
             'C': ('B + przerywana krawędź wewnętrzna', 'Jak B, a gdy jesteś w środku, przerywany pierścień tuż wewnątrz brzegu.', 'Jeszcze jedna linia na podłodze w tłumie.')},
       scenes=[('slam', 'W deszczu, na slamie Brute\'a', 'Dwór', 'Który okrąg jest zagrożeniem? Czy wiesz, że jesteś pod deszczem?'),
               ('crowd', 'W deszczu, w tłumie, hex pod stopami', 'Krypta', 'Czy pasy lunge\'ów i hex pod Tobą wygrywają z brzegiem deszczu?'),
               ('out', 'Poza deszczem, obok slamu Brute\'a', 'Krypta', 'Czy widać, że NIE stoisz pod deszczem, i gdzie jest jego brzeg?')]),
]
meta = json.load(open(os.path.join(SRC, 'meta.json')))
data = {}
for t in TOPICS:
    for sid, *_ in t['scenes']:
        for o in 'TABC':
            k = f"{t['id']}_{sid}_{o}"
            data[k] = {'one': uri(os.path.join(SRC, k + '_one.png')), 'zoom': uri(os.path.join(SRC, k + '_zoom.png'))}
html = open(os.path.join(os.path.dirname(__file__), 'mock.template.html'), encoding='utf8').read()
html = html.replace('__TOPICS__', json.dumps(TOPICS, ensure_ascii=False)).replace('__DATA__', json.dumps(data))
open(OUT, 'w', encoding='utf8').write(html)
print(OUT, round(os.path.getsize(OUT) / 1e6, 2), 'MB')
