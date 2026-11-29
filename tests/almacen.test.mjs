// Almacén local (src/app/almacen.js, tarjeta b20): si localStorage falla, se sabe y se avisa una vez.
import fs from 'node:fs'; import vm from 'node:vm';
let fallos = 0; const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ') + m + (x !== undefined ? '  · ' + JSON.stringify(x) : '')); if (!c) fallos++; };
const src = fs.readFileSync('src/app/almacen.js', 'utf8');
function montar(almacen) {
  const ctx = { JSON }; if (almacen !== undefined) ctx.localStorage = almacen;
  vm.createContext(ctx); vm.runInContext(src + ';this.ls=ls;this.lsAvisa=lsAvisa;', ctx); return ctx;
}
const memoria = () => { const m = new Map(); return { m, getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }; };

// 1. Normal: guarda, lee, borra y devuelve true
let A = memoria(), c = montar(A);
ok(c.ls('perfil', { nombre: 'Leo' }) === true, 'guardar devuelve true');
ok(A.m.has('zaino.perfil'), 'usa el prefijo zaino.');
ok(c.ls('perfil').nombre === 'Leo', 'lee lo guardado');
ok(c.ls('perfil', null) === true && c.ls('perfil') === null, 'borrar devuelve true y ya no está');
ok(c.ls('nada') === null, 'leer algo que no existe da null');

// 2. Sin espacio: setItem lanza → false, y la lectura no rompe
A = memoria(); A.setItem = () => { const e = new Error('QuotaExceededError'); e.name = 'QuotaExceededError'; throw e; }; c = montar(A);
ok(c.ls('borrador.ABC', { _i: 3 }) === false, 'cuota llena: guardar devuelve false (antes: undefined, igual que un éxito)');

// 3. Aviso una sola vez por sesión
const avisos = []; const av = t => avisos.push(t);
c.lsAvisa('borrador.ABC', { _i: 3 }, av); c.lsAvisa('borrador.ABC', { _i: 4 }, av); c.lsAvisa('borrador.crear', { _i: 1 }, av);
ok(avisos.length === 1 && /borrador/.test(avisos[0]), 'avisa una vez aunque falle tres veces', avisos);

// 4. Si funciona, no avisa
A = memoria(); c = montar(A); const av2 = [];
ok(c.lsAvisa('borrador.X', { _i: 1 }, t => av2.push(t)) === true && av2.length === 0, 'si se guarda, no hay aviso');

// 5. localStorage inaccesible (Safari con cookies bloqueadas lanza al tocar la propiedad)
const ctx = { JSON }; Object.defineProperty(ctx, 'localStorage', { get() { throw new Error('SecurityError'); } });
vm.createContext(ctx); vm.runInContext(src + ';this.ls=ls;this.lsAvisa=lsAvisa;', ctx);
ok(ctx.ls('perfil') === null, 'almacenamiento bloqueado: leer da null');
ok(ctx.ls('perfil', { a: 1 }) === false, 'almacenamiento bloqueado: guardar da false');

// 6. Sin localStorage (node, webview rara)
c = montar(undefined);
ok(c.ls('x', 1) === false && c.ls('x') === null, 'sin localStorage: false / null, sin excepciones');

// 7. JSON roto guardado por otra versión: no rompe
A = memoria(); A.m.set('zaino.viajes', '{roto'); c = montar(A);
ok(c.ls('viajes') === null, 'JSON roto: se trata como vacío');

// 8. Un avisar que lanza no rompe el guardado
A = memoria(); A.setItem = () => { throw new Error('x'); }; c = montar(A);
ok(c.lsAvisa('k', 1, () => { throw new Error('toast roto'); }) === false, 'si el aviso falla, no propaga el error');

console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nalmacen: todo OK');
process.exit(fallos ? 1 : 0);
