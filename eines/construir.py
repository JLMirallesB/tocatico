"""Genera dades/ (mapa, sons i obra) i imatges/ a partir de originals/.

Ús (des de l'arrel del repo):
    ~/.venvs/musica/bin/python -I eines/construir.py

Necessita ffmpeg (amb libmp3lame) i Pillow. No toca originals/.
"""
import base64, gzip, json, os, subprocess, sys, tempfile
import xml.etree.ElementTree as ET
from PIL import Image

ARREL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORIG = os.path.join(ARREL, 'originals')
ALS = os.path.join(ORIG, 'tocatico sampler.als')
MOSTRES = os.path.join(ORIG, 'mostres')
IMG_ORIG = os.path.join(ORIG, 'imatges')
DADES = os.path.join(ARREL, 'dades')
IMG = os.path.join(ARREL, 'imatges')

# Les 28 tecles: nota MIDI -> síl·laba i imatge.
# La relació tecla-imatge ve del piano web de 2020 (Tocaweb.js).
# Dues tecles canvien d'imatge segons la capa de dinàmica:
#   66: «tac» en pp (S055) i «tan» en la resta (S056-S058, «tam»)
#   71: «ta» en pp (S005) i «tac» en la resta (S010, S015)
TECLES = [
    (48, 'xic', '27 xic'), (59, 'tugu', '25 tugu'), (60, 'ua', '24 ua'),
    (61, 'jon', '23 jon'), (62, 'bom', '13 bom'), (63, 'bom', '14 bom'),
    (64, 'brl', '16 brl'), (65, 'brr', '9 brr'), (66, 'tan', '19 tan'),
    (67, 'to', '1 to'), (68, 'ca', '2 ca'), (69, 'ti', '3 ti'),
    (70, 'co', '4 co'), (71, 'tac', '6 tac'), (72, 'pim', '12 pim'),
    (73, 'tic', '7 tic'), (74, 'tic', '8 ticA'), (75, 'tiki', '11 tiki2'),
    (76, 'tiki', '10 tiki'), (77, 'ta-o', '20 tao'), (78, 'xac', '15 xac'),
    (79, 'ti-ra', '17 tira'), (80, 'taka', '22 taka'), (81, 'pa-o', '21 pao'),
    (82, 'bob', '26 bob'), (83, 'bob', '26 bob'), (84, 'bi', '26 bob'),
    (96, 'ta', '28 ta'),
]
# Imatge i síl·laba pròpies d'una mostra (si no, les de la tecla)
PER_MOSTRA = {
    'S055_tac_pp': ('tac', '18 tac'),
    'S005_ta_1_pp': ('ta', '5 ta'),
}


MARGE_INICI = 0.5   # segons de silenci abans de la primera nota
CUA_FINAL = 4.0     # segons després de l'última nota (la mostra i la reverb)


def nom_img(n):
    """«27 xic» -> «27-xic.jpg»"""
    return n.replace(' ', '-') + '.jpg'


def color_fons(nom):
    """Color més freqüent de la imatge (el fons), en hexadecimal."""
    im = Image.open(os.path.join(IMG_ORIG, nom + '.jpeg')).convert('RGB').resize((64, 36))
    q = im.quantize(colors=6, method=Image.Quantize.MEDIANCUT)
    idx = max(q.getcolors(), key=lambda c: c[0])[1]
    r, g, b = q.getpalette()[idx * 3: idx * 3 + 3]
    return f'#{r:02x}{g:02x}{b:02x}'


def llegir_als():
    arrel = ET.fromstring(gzip.open(ALS).read())
    zones = []
    for p in arrel.iter('MultiSamplePart'):
        v = lambda cami: p.find(cami).get('Value')
        if v('IsActive') != 'true':
            continue  # S022_tac_11_mf està desactivada en el Sampler
        fitxer = p.find('SampleRef/FileRef/Name').get('Value')
        zones.append({
            'mostra': os.path.splitext(fitxer)[0],
            'fitxer': fitxer,
            'kmin': int(v('KeyRange/Min')), 'kmax': int(v('KeyRange/Max')),
            'arrel': int(v('RootKey')),
            # Rang de velocitat i fosa (crossfade) com en Ableton
            'vmin': int(v('VelocityRange/Min')), 'vmax': int(v('VelocityRange/Max')),
            'fmin': int(v('VelocityRange/CrossfadeMin')), 'fmax': int(v('VelocityRange/CrossfadeMax')),
            'mostres': int(v('SampleRef/DefaultDuration')),
            'sr': int(v('SampleRef/DefaultSampleRate')),
        })
    zones.sort(key=lambda z: (z['kmin'], z['vmin']))
    clip = next(arrel.iter('MidiClip'))
    tempo = float(next(e for e in arrel.iter('Tempo')).find('Manual').get('Value'))
    notes = []
    for kt in clip.iter('KeyTrack'):
        k = int(kt.find('MidiKey').get('Value'))
        for n in kt.iter('MidiNoteEvent'):
            if n.get('IsEnabled') != 'true':
                continue
            notes.append([round(float(n.get('Time')) * 60 / tempo, 4), k, int(float(n.get('Velocity')))])
    notes.sort()
    # Els primers 46 s del clip són una prova de totes les tecles (per a despertar
    # els llums de TouchDesigner), no l'obra. L'obra comença amb la primera frase
    # de la partitura: to-ca-ti-co-to-ca (67 68 69 70 67 68).
    frase = [67, 68, 69, 70, 67, 68]
    inici = next(i for i in range(len(notes)) if [n[1] for n in notes[i:i + 6]] == frase)
    t0 = notes[inici][0] - MARGE_INICI
    notes = [[round(t - t0, 4), k, v] for t, k, v in notes[inici:]]
    durada = notes[-1][0] + CUA_FINAL
    return zones, notes, tempo, durada


def mp3_base64(aif):
    with tempfile.TemporaryDirectory() as tmp:
        sortida = os.path.join(tmp, 'm.mp3')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', aif, '-ac', '1',
                        '-c:a', 'libmp3lame', '-b:a', '128k', sortida], check=True)
        return base64.b64encode(open(sortida, 'rb').read()).decode()


def main():
    zones, notes, tempo, durada = llegir_als()
    os.makedirs(DADES, exist_ok=True)
    os.makedirs(IMG, exist_ok=True)

    # Sons
    sons = {}
    for z in zones:
        sons[z['mostra']] = mp3_base64(os.path.join(MOSTRES, z['fitxer']))
    with open(os.path.join(DADES, 'sons.js'), 'w') as f:
        f.write('// Generat per eines/construir.py: les 67 mostres en MP3 (mono, 128 kbps), en base64.\n')
        f.write('// Veu de Carles Santos: material de tercers (vegeu el README).\n')
        f.write('window.TOCATICO_SONS = {\n')
        for k, b in sons.items():
            f.write(f'"{k}":"{b}",\n')
        f.write('};\n')

    # Mapa
    tecles = []
    for k, sil, img in TECLES:
        tecles.append({'nota': k, 'sil': sil, 'img': nom_img(img), 'color': color_fons(img)})
    zones_js = []
    for z in zones:
        extra = PER_MOSTRA.get(z['mostra'])
        d = {x: z[x] for x in ('mostra', 'kmin', 'kmax', 'arrel', 'vmin', 'vmax', 'fmin', 'fmax', 'mostres', 'sr')}
        if extra:
            d['sil'], d['img'] = extra[0], nom_img(extra[1])
        zones_js.append(d)
    mapa = {'tecles': tecles, 'zones': zones_js}
    with open(os.path.join(DADES, 'mapa.js'), 'w') as f:
        f.write('// Generat per eines/construir.py a partir de «tocatico sampler.als» (Ableton Live 10).\n')
        f.write('window.TOCATICO_MAPA = ' + json.dumps(mapa, ensure_ascii=False, indent=1) + ';\n')

    # Obra: [segon, nota, velocitat]
    with open(os.path.join(DADES, 'obra.js'), 'w') as f:
        f.write(f'// Generat per eines/construir.py: el clip MIDI de l\'obra ({len(notes)} notes, tempo {tempo:g}).\n')
        f.write('window.TOCATICO_OBRA = {durada: %.3f, notes: [\n' % durada)
        for t, k, v in notes:
            f.write(f'[{t:g},{k},{v}],\n')
        f.write(']};\n')

    # Imatges: 1280×720, JPEG
    for n in sorted(os.listdir(IMG_ORIG)):
        if not n.endswith('.jpeg'):
            continue
        im = Image.open(os.path.join(IMG_ORIG, n)).convert('RGB')
        im.thumbnail((1280, 720), Image.LANCZOS)
        im.save(os.path.join(IMG, nom_img(n[:-5])), quality=82, optimize=True, progressive=True)

    print(f'{len(zones)} zones, {len(sons)} sons, {len(notes)} notes, durada {durada:.1f} s')


if __name__ == '__main__':
    sys.exit(main())
