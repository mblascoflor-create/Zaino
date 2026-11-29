// Propuestas con pocas respuestas (src/app/confianza.js, tarjeta b16): no deben parecer definitivas.
import fs from 'node:fs'; import vm from 'node:vm';
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync('src/app/confianza.js', 'utf8') + ';this.ZCONF=ZCONF;', ctx);
const { ZCONF } = ctx;
let fallos = 0; const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ') + m + (x !== undefined ? '  · ' + JSON.stringify(x) : '')); if (!c) fallos++; };
const R = (h, n, prov = true) => ({ provisional: prov, n_total: n, respondidos: Array.from({ length: h }, (_, i) => 'm' + i) });

let e = ZCONF.estado(R(1, 4));
ok(e.pocas && e.prefijo === '~', '1 de 4: orientativo con «~»', e);
ok(e.nota === 'Orientativo · 1 de 4 respuestas', '1 de 4: nota con el recuento', e.nota);
ok(e.elegir === 'Elegir ya (faltan 3)', '1 de 4: botón avisa de que faltan 3', e.elegir);

e = ZCONF.estado(R(1, 2));
ok(e.pocas && e.elegir === 'Elegir ya (falta 1)', '1 de 2: una sola respuesta nunca basta (singular)', e.elegir);

e = ZCONF.estado(R(2, 5));
ok(e.pocas, '2 de 5: menos de la mitad → orientativo');

e = ZCONF.estado(R(2, 4));
ok(!e.pocas && e.provisional && e.prefijo === '' && e.elegir === 'Elegir', '2 de 4: la mitad ya cuenta (sigue «Provisional», sin «~»)', e);

e = ZCONF.estado(R(4, 4, false));
ok(!e.pocas && !e.provisional && e.nota === '' && e.elegir === 'Elegir', 'grupo completo: normal', e);

e = ZCONF.estado(R(4, 4, true));
ok(!e.provisional && !e.pocas, 'marcado provisional pero sin nadie pendiente: normal');

e = ZCONF.estado(R(6, 4));
ok(e.hechos === 4 && e.faltan === 0 && !e.pocas, 'más respuestas que integrantes (alguien se fue): no da negativos', e);

e = ZCONF.estado(null);
ok(!e.pocas && e.total === 0 && e.elegir === 'Elegir', 'sin datos: no rompe', e);

e = ZCONF.estado({ provisional: true, n_total: '3', respondidos: ['a'] });
ok(e.pocas && e.total === 3, 'n_total como texto: se convierte', e);

console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nconfianza: todo OK');
process.exit(fallos ? 1 : 0);
