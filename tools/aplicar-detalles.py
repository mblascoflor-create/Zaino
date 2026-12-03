# Añade el campo «detalle» (descripción larga) a las actividades de la biblioteca desde detalles/<zona>.json
import json, sys, glob, os
p = 'public/biblioteca.json'
b = json.load(open(p, encoding='utf-8'))
n = 0
for f in sorted(glob.glob(sys.argv[1] + '/*.json')):
    zid = os.path.basename(f)[:-5]
    d = json.load(open(f, encoding='utf-8'))
    z = next(z for z in b['zonas'] if z['id'] == zid)
    ids = {a['id'] for a in z['actividades']}
    falt = set(d) - ids
    if falt: sys.exit(f'{zid}: ids desconocidos {falt}')
    for a in z['actividades']:
        if a['id'] in d: a['detalle'] = d[a['id']]; n += 1
open(p, 'w', encoding='utf-8').write(json.dumps(b, ensure_ascii=False, separators=(',', ':')))
print('detalles aplicados:', n)
