"""Prueba del navegador con el stack de Supabase CLI y el motor de la rama.

Ejecutar tras `npm run build`, `supabase start` y `supabase functions serve motor`.
La prueba usa exclusivamente la API de Supabase en 127.0.0.1.
"""
import json
import subprocess
import time
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import urlsplit
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from playwright.sync_api import expect, sync_playwright

import harness as web
import run_groups as flujo


def config_local():
    estado = json.loads(subprocess.check_output(['supabase', 'status', '-o', 'json'], text=True))
    api = estado['API_URL']
    local = urlsplit(api)
    if local.scheme != 'http' or local.hostname != '127.0.0.1' or local.username or local.password:
        raise RuntimeError('Esta prueba requiere el Supabase local de la CLI en 127.0.0.1')
    clave = estado.get('PUBLISHABLE_KEY') or estado['ANON_KEY']
    with urlopen(Request(api + '/auth/v1/settings', headers={'apikey': clave}), timeout=20) as res:
        assert res.status == 200
    motor = Request(api + '/functions/v1/motor', data=b'{}', headers={'apikey': clave, 'content-type': 'application/json'})
    for _ in range(30):
        try:
            with urlopen(motor, timeout=5):
                pass
        except HTTPError as error:
            if error.code == 400 and json.load(error).get('error') == 'codigo_no_valido':
                break
        except (URLError, TimeoutError):
            pass
        time.sleep(2)
    else:
        raise RuntimeError('El motor local no responde con la validación esperada')
    return {'supabaseUrl': api, 'supabaseAnonKey': clave, 'ia': False, 'sondeoMs': 1000}


class PaginaLocal(SimpleHTTPRequestHandler):
    def __init__(self, config, *args, **kwargs):
        self.config = config
        super().__init__(*args, **kwargs)

    def do_GET(self):
        if self.path != '/config.js':
            return super().do_GET()
        contenido = ('window.ZAINO_CONFIG=' + json.dumps(self.config)).encode()
        self.send_response(200)
        self.send_header('Content-Type', 'application/javascript')
        self.send_header('Content-Length', str(len(contenido)))
        self.end_headers()
        self.wfile.write(contenido)

    def log_message(self, *_):
        pass


def responder(pagina, ciudad):
    inicio = pagina.locator('.flow .body[data-step="origen"]')
    expect(inicio.or_(pagina.locator('#b-resp')).first).to_be_visible(timeout=20000)
    if not inicio.is_visible():
        pagina.locator('#b-resp').click()
    flujo.answer(pagina, {
        'origen': ('es', ciudad), 'fechasOk': 'si', 'afinar': False,
        'prioridades': ['cultura', 'gastronomia'], 'dieta': ['nada'], 'presIdeal': 425, 'presMax': 825,
    }, [])


def viaje_en_supabase(pagina, codigo):
    return pagina.evaluate('''async code => {
      const {supabaseUrl, supabaseAnonKey} = ZAINO_CONFIG;
      const sb = supabase.createClient(supabaseUrl, supabaseAnonKey, {auth:{storageKey:'zaino.sesion',autoRefreshToken:false}});
      const {data,error} = await sb.from('viajes').select('id,code,data').eq('code',code).single();
      if (error) throw Error(error.message);
      return {id:data.id, code:data.code, plan:data.data.plan};
    }''', codigo)


def probar(navegador, portada):
    _, ana = web.device(navegador, 'Ana')
    _, pol = web.device(navegador, 'Pol')
    token = flujo.crear(ana, {'jefe': 'Ana', 'crear': {
        'titulo': 'Bolonia y Florencia en tren', 'integrantes': ['Pol'], 'destModo': 'no',
        'fModo': 'fijas', 'inicio': '2027-05-07', 'fin': '2027-05-09', 'ocasion': 'erasmus', 'pres': 400, 'obs': [],
    }}, 'supabase-local')
    codigo = ana.evaluate("JSON.parse(localStorage.getItem('zaino.ult'))")
    assert codigo and ana.evaluate('ZSTORE.modo') == 'supabase'
    previo = viaje_en_supabase(ana, codigo)
    assert previo['code'] == codigo
    responder(ana, 'Madrid')
    pol.goto(portada + '#i-' + token)
    pol.locator('.flow [data-m]').filter(has_text='Pol').click(timeout=15000)
    flujo.ok(pol)
    responder(pol, 'Valencia')
    assert ana.evaluate('ZSTORE.uid()') != pol.evaluate('ZSTORE.uid()')

    ana.locator('#b-ruta').click(timeout=30000)
    for ciudad, id_ciudad in [('bolonia', 'bologna'), ('florencia', 'florencia')]:
        ana.locator('#r-q').fill(ciudad)
        ana.locator(f'[data-add-c={id_ciudad}]').click()
    expect(ana.locator('#r-cont')).to_contain_text('Vuestra ruta · 3 días')
    with ana.expect_response(lambda r: r.request.method == 'POST' and r.url.endswith('/functions/v1/motor')
                             and r.request.post_data_json.get('accion') == 'planear', timeout=90000) as guardado:
        ana.locator('#r-ok').click()
    motor = guardado.value
    assert motor.ok and motor.json().get('ok'), (motor.status, motor.text())
    plan_guardado = viaje_en_supabase(ana, codigo)['plan']
    assert len(plan_guardado['dias']) == 3
    assert [(t['ciudad'], t['dias']) for t in plan_guardado['tramos']] == [('bologna', 2), ('florencia', 1)]

    for pagina in (ana, pol):
        pagina.goto(portada)
        pagina.locator(f'[data-open="{codigo}"]').click(timeout=20000)
        pagina.locator('[data-sub=dias]').click(timeout=20000)
        expect(pagina.locator('[data-ir-dia]')).to_have_count(3)
        fila = viaje_en_supabase(pagina, codigo)
        assert fila == {'id': previo['id'], 'code': codigo, 'plan': plan_guardado}
    print('OK · Supabase real aislado: dos sesiones reabren la misma fila, con un código, dos tramos y tres días.', flush=True)

    rechazo = ana.evaluate('''async code => {
      const {supabaseUrl,supabaseAnonKey} = ZAINO_CONFIG;
      const {access_token} = JSON.parse(localStorage.getItem('zaino.sesion'));
      const r = await fetch(supabaseUrl+'/functions/v1/motor', {method:'POST', headers:{apikey:supabaseAnonKey,
          authorization:'Bearer '+access_token,'content-type':'application/json'},
        body:JSON.stringify({code,accion:'planear',tramos:[{ciudad:'bologna',dias:3},{ciudad:'florencia',dias:1}]})});
      return {status:r.status,error:(await r.json()).error};
    }''', codigo)
    assert rechazo == {'status': 400, 'error': 'dias_no_cuadran_con_fechas'}, rechazo
    assert viaje_en_supabase(ana, codigo)['plan'] == plan_guardado
    print('OK · El motor rechaza el cuarto día y conserva el plan guardado.', flush=True)


if __name__ == '__main__':
    assert (Path(web.SITE) / 'index.html').is_file(), 'Primero ejecuta npm run build'
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(PaginaLocal, config_local(), directory=web.SITE)) as servidor:
        web.PORT = servidor.server_port
        hilo = Thread(target=servidor.serve_forever, daemon=True)
        hilo.start()
        try:
            with sync_playwright() as pw:
                navegador = pw.chromium.launch()
                try:
                    probar(navegador, f'http://127.0.0.1:{web.PORT}/index.html')
                finally:
                    navegador.close()
        finally:
            servidor.shutdown()
            hilo.join()
