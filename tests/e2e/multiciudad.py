"""Ruta de varias ciudades y postales en el navegador (móvil de 390 px, 320 px y teclado).
Uso: python3 tests/e2e/multiciudad.py   → capturas en tests/shots/ y resumen en la salida"""
import sys, os, json, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import harness as Hn
from playwright.sync_api import sync_playwright

URL = 'http://127.0.0.1:%d/index.html' % Hn.PORT
RES = []
def ok(c, m, x=''):
    RES.append(bool(c)); print(('✓ ' if c else '✗ ') + m + (('  · ' + str(x)[:160]) if x else ''))

VIAJE = "{titulo:'Ruta', jefe:'m1', integrantes:[{id:'m1',nombre:'Valentina'},{id:'m2',nombre:'Eustaquio'}], fechas:{modo:'fijas',inicio:'2027-05-07',fin:'2027-05-09'}, dias:3, destinos:[], ocasion:'erasmus'}"
RESP = "{nombre:'%s', done:true, origen:{ciudad:'Madrid',iata:'MAD',pais:'es'}, dormir:'piso', comida:'trattoria', ritmo:2, prioridades:['cultura','gastronomia'], updatedAt:Date.now()}"

def guardar_canvas(pg, nombre):
    d = pg.evaluate("document.getElementById('cv').toDataURL('image/png')")
    os.makedirs(os.path.join(Hn.ROOT, 'tests', 'shots'), exist_ok=True)
    open(os.path.join(Hn.ROOT, 'tests', 'shots', nombre + '.png'), 'wb').write(base64.b64decode(d.split(',', 1)[1]))

def abrir(pg):
    pg.reload(); pg.wait_for_timeout(1500)
    pg.evaluate("document.querySelector('[data-open]') && document.querySelector('[data-open]').click()"); pg.wait_for_timeout(1500)

def main():
    Hn.build_site(); Hn.serve(); Hn.reset_db()
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx, pg = Hn.device(b, 'Ruta'); pg.goto(URL); pg.wait_for_timeout(1500)
        code = pg.evaluate("""async () => { const d = await ZSTORE.crearViaje(%s);
          localStorage.setItem('zaino.viajes', JSON.stringify([{code:d.code, miembro:'m1', nombre:'Valentina', rol:'jefe', titulo:'Ruta'}]));
          localStorage.setItem('zaino.ult', JSON.stringify(d.code)); return d.code; }""" % VIAJE)
        for m, n in (('m1', 'Valentina'), ('m2', 'Eustaquio')):
            pg.evaluate("ZSTORE.db.doc('viajes2/%s/resp/%s').set(%s)" % (code, m, RESP % n))
        abrir(pg)
        pg.wait_for_selector('#b-ruta', timeout=15000)
        ok(pg.locator('#b-ruta').count() == 1, '1. El organizador ve «Armar una ruta con varias ciudades» en las propuestas')
        Hn.shot(pg, 'multi-01-propuestas', full=False)
        pg.click('#b-ruta'); pg.wait_for_selector('#r-q')
        pg.fill('#r-q', 'bolonia'); pg.wait_for_timeout(200)
        ok(pg.locator('[data-add-c]').count() == 1 and 'Bolonia' in pg.text_content('[data-add-c]'), '2. Se busca por nombre sin tildes: «bolonia» ofrece solo Bolonia')
        pg.click('[data-add-c="bologna"]'); pg.fill('#r-q', 'flor'); pg.click('[data-add-c="florencia"]'); pg.wait_for_timeout(200)
        ok('Ruta compatible' in pg.text_content('#r-cont') and 'tren directo, unos 37–38 min' in pg.text_content('#r-cont'), '2. Con Bolonia y Florencia sale la ruta compatible y el tren con su tiempo')
        # 3 días: 2 + 1
        ok('3 días' in pg.text_content('#r-cont'), '2. El reparto suma los 3 días del viaje', pg.text_content('#r-cont')[:140])
        menos_bolonia = pg.get_by_role('button', name='Un día menos en Bolonia')
        mas_bolonia = pg.get_by_role('button', name='Un día más en Bolonia')
        menos_florencia = pg.get_by_role('button', name='Un día menos en Florencia')
        mas_florencia = pg.get_by_role('button', name='Un día más en Florencia')
        ok(mas_bolonia.is_disabled() and mas_florencia.is_disabled(), '2. Con fechas fijas no se puede añadir un cuarto día')
        menos_bolonia.click()
        ok(pg.locator('#r-ok').is_disabled() and 'Días por repartir: 1' in pg.text_content('#r-cont'), '2. Un reparto incompleto no se puede guardar')
        mas_florencia.click()
        ok(pg.locator('#r-ok').is_enabled(), '2. Mover un día a Florencia recupera el reparto válido')
        menos_florencia.click(); mas_bolonia.click()
        Hn.shot(pg, 'multi-02-explorador')
        pg.click('#r-ok'); pg.wait_for_timeout(3500)
        pg.evaluate("document.querySelector('[data-sub=dias]') && document.querySelector('[data-sub=dias]').click()"); pg.wait_for_timeout(800)
        txt = pg.text_content('#app')
        ok('Horarios y billetes' in txt and 'Día 1' in txt, '3. Se guarda el plan y se vuelve a abrir en «Día a día» con el aviso de horarios sin confirmar', txt[:300])
        ok(pg.evaluate("ZSTORE.db.doc('viajes2/%s').get().then(s=>{const t=s.data();return !!(t.plan&&t.plan.tramos&&t.plan.tramos.length===2&&t.eleccion&&t.eleccion.tramos.length===2)})" % code), '3. El plan guardado lleva dos tramos y la elección los recuerda')
        Hn.shot(pg, 'multi-03-dia1')
        pg.evaluate("document.querySelector('[data-ir-dia=\"3\"]').click()"); pg.wait_for_timeout(500)
        for sel in pg.query_selector_all('.agenda-slot'): sel.evaluate('e=>e.open=true')
        t3 = pg.text_content('.day')
        ok('Tren de Bolonia a Florencia' in t3 and 'Bologna Centrale' in t3 and 'Firenze Santa Maria Novella' in t3 and '37–38 min' in t3, '4. El día 3 enseña estación de salida y llegada y tiempo del tren')
        ok('Consulta tarifa' in t3 and '€' not in t3.split('Consulta tarifa')[0][-60:], '4. La tarifa sale como «Consulta tarifa», sin importe inventado')
        ok(pg.locator('.tren a[href*="italotreno"]').count() >= 1 and pg.locator('.tren a[href*="trenitalia"]').count() == 1, '4. Hay enlaces al operador y fuentes por separado')
        Hn.shot(pg, 'multi-04-tren', full=True)
        # recarga: el viaje se reabre igual
        abrir(pg); pg.evaluate("document.querySelector('[data-sub=dias]') && document.querySelector('[data-sub=dias]').click()"); pg.wait_for_timeout(600)
        ok('Día 3' in pg.text_content('#app'), '5. Al recargar el viaje de varias ciudades se reabre con sus 3 días')
        ok(pg.locator('[data-ir-dia]').count() == 3 and pg.locator('[data-ir-dia="4"]').count() == 0, '5. El mismo viaje no contiene un cuarto día después de reabrirlo')
        # postales
        pg.evaluate("document.querySelector('[data-sub=tarjeta]').click()"); pg.wait_for_timeout(1800)
        ok(pg.locator('#cv').count() == 1 and pg.evaluate("document.getElementById('cv').width") == 1080 and pg.evaluate("document.getElementById('cv').height") == 1920, '6. La postal es de 1080×1920')
        px = pg.evaluate("(()=>{const c=document.getElementById('cv'),x=c.getContext('2d').getImageData(0,0,1080,1920).data;let n=0;for(let i=0;i<x.length;i+=4*997)if(x[i+3]>0)n++;return n})()")
        ok(px > 100, '6. La portada se ha pintado (no está en blanco)', px)
        Hn.shot(pg, 'multi-05-postal-portada'); guardar_canvas(pg, 'postal-portada-1080x1920')
        pg.click('[data-postal="momentos"]'); pg.wait_for_timeout(1800)
        ok(pg.get_attribute('[data-postal="momentos"]', 'aria-pressed') == 'true', '7. Se cambia a «Tres momentos» y queda marcado (aria-pressed)')
        Hn.shot(pg, 'multi-06-postal-momentos'); guardar_canvas(pg, 'postal-momentos-1080x1920')
        # exportación: el PNG existe y el texto de la página no mete nombres ni código en la imagen (se comprueba la descripción)
        aria = pg.get_attribute('#cv', 'aria-label') or ''
        ok('Valentina' not in aria and code not in aria, '7. La descripción accesible de la postal no lleva nombres ni código')
        data = pg.evaluate("document.getElementById('cv').toDataURL('image/png').length")
        ok(data > 20000, '7. El PNG se puede exportar', data)
        # teclado: los chips son botones alcanzables
        pg.focus('[data-postal="portada"]'); pg.keyboard.press('Enter'); pg.wait_for_timeout(1500)
        ok(pg.get_attribute('[data-postal="portada"]', 'aria-pressed') == 'true', '8. Con teclado (Enter) se vuelve a «Portada»')
        # 320 px
        pg.set_viewport_size({'width': 320, 'height': 700}); pg.wait_for_timeout(600)
        ov = pg.evaluate("document.documentElement.scrollWidth > document.documentElement.clientWidth")
        ok(not ov, '9. A 320 px no hay desbordamiento horizontal en la postal')
        pg.evaluate("document.querySelector('[data-sub=dias]').click()"); pg.wait_for_timeout(600)
        ov = pg.evaluate("document.documentElement.scrollWidth > document.documentElement.clientWidth")
        ok(not ov, '9. A 320 px no hay desbordamiento horizontal en el día a día', pg.evaluate("document.documentElement.scrollWidth"))
        Hn.shot(pg, 'multi-07-320', full=False)
        errs = [e for e in pg.errors if 'ERR_INTERNET' not in e and 'favicon' not in e]
        ok(not errs, '10. Sin errores de JavaScript', errs[:3])
        ctx.close(); b.close()
    f = RES.count(False); print('\n%d de %d pasan' % (len(RES) - f, len(RES))); sys.exit(1 if f else 0)

if __name__ == '__main__': main()
