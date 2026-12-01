import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root=new URL('../',import.meta.url);
const ctx=vm.createContext({});
for(const file of ['data','engine','compat','servidor']){
  const name=new URL('src/core/'+file+'.js',root);
  vm.runInContext(fs.readFileSync(name,'utf8'),ctx,{filename:fileURLToPath(name)});
}
const {ENG,COMPAT,SERVIDOR}=ctx;
const lib=JSON.parse(fs.readFileSync(new URL('public/biblioteca.json',root),'utf8'));
const zonas=lib.zonas.map(z=>ENG.normalizar(z));

function minutos(hora){
  const [,h,m,dias='0']=/^(\d+):(\d{2})(?: \(\+(\d+) días?\))?$/.exec(hora);
  return Number(h)*60+Number(m)+Number(dias)*1440;
}

const base=ctx.GEO.florencia;
const museo={id:'museo',geo:[base[0]+0.003,base[1]],duracion:'1h'};
const diaCompleto={id:'excursion',geo:[base[0]+0.4,base[1]],duracion:'dia_completo'};
const noche={id:'concierto',geo:[base[0]+0.01,base[1]],duracion:'2h'};
const zona={actividades:[museo,diaCompleto,noche]};
const plan={base:'florencia',inicio:780,coche:false};
const act=(ref,momento)=>({k:'act',ref,momento});

test('Completa la excursión con una pausa durante la visita sin invertir el reloj',()=>{
  const d={slots:[act(diaCompleto.id,'dia'),{k:'comida',momento:'comida',durante:true},{k:'comida',momento:'cena'}]};
  const [excursion,comida,cena]=ENG.cronograma(zona,plan,d).slots;
  assert.ok(minutos(excursion.hora)<minutos(comida.hora));
  assert.ok(minutos(comida.hora)<minutos(cena.hora));
  assert.ok(cena.tramo.minutos>0);
  assert.match(cena.tramo.maps,/origin=.*destination=.*travelmode=transit/);
});

test('Traslado sin billete: mantiene el orden y las duraciones sin sugerir hora de llegada o cena',()=>{
  const d={slots:[{k:'traslado',momento:'manana'},act(museo.id,'tarde'),{k:'comida',momento:'cena'}]};
  const [traslado,visita,cena]=ENG.cronograma(zona,plan,d).slots;
  assert.equal(traslado.etiqueta,'Horario por confirmar');
  assert.equal(visita.hora,null);
  assert.equal(visita.duracion,60);
  assert.equal(cena.hora,null);
});

test('Concierto geolocalizado: calcula el trayecto y mantiene el billete de vuelta sin hora supuesta',()=>{
  const d={slots:[act(museo.id,'tarde'),{k:'comida',momento:'cena'},act(noche.id,'noche'),{k:'vuelta'}]};
  const cron=ENG.cronograma(zona,plan,d);
  const [,cena,concierto,salida]=cron.slots;
  assert.equal(concierto.tramo.modo,'walking');
  assert.equal(concierto.tramo.desde,'base');
  assert.ok(minutos(concierto.hora)>=minutos(cena.hora)+cena.duracion);
  assert.equal(salida.etiqueta,'Según vuestro billete');
  assert.equal(cron.regreso,null);
});

test('Si falta ubicación no inventa la salida del siguiente trayecto',()=>{
  const area={actividades:[...zona.actividades,{id:'desconocido',duracion:'1h'}]};
  const d={slots:[act(museo.id,'manana'),act('desconocido','manana'),act(noche.id,'noche')]};
  assert.equal(ENG.cronograma(area,plan,d).slots[2].tramo,null);
});

const hoy='2026-12-02';
const tarifa={calidad:'verificado',min:12,max:12,moneda:'EUR',concepto:'Entrada general',fuente:'https://museo.example/entradas',comprobado:'2026-11-29'};
test('Publica solo importes cerrados con fuente, fecha y condiciones',()=>{
  assert.equal(ENG.tarifasPublicadas(tarifa,hoy)[0].importe,12);
  assert.equal(ENG.tarifasPublicadas({...tarifa,min:0,max:0},hoy)[0].importe,0);
  for(const posible of [
    {...tarifa,min:7}, {...tarifa,calidad:'orientativo'}, {...tarifa,comprobado:'2026-11-01'},
    {...tarifa,comprobado:'2026-12-03'}, {...tarifa,comprobado:'2026-11-31'},
    {...tarifa,fuente:'http://museo.example'}, {...tarifa,fuente:'https://@museo.example'},
    {...tarifa,fuente:'https://?sin-host'}, {...tarifa,vigente_hasta:'2026-12-01'}
  ]) assert.equal(ENG.tarifasPublicadas(posible,hoy).length,0);
});
test('Las modalidades se publican por separado y heredan la fuente si falta',()=>{
  const opciones=ENG.tarifasPublicadas({...tarifa,tarifas:[
    {importe:12,concepto:'Adulto'}, {importe:5,concepto:'Estudiante',nota:'Con acreditación'},
    {importe:7,concepto:'Promoción',vigente_hasta:'2026-12-01'}
  ]},hoy);
  assert.equal(opciones.length,2);
  assert.equal(opciones[0].fuente,tarifa.fuente);
  assert.equal(opciones[1].importe,5);
  assert.equal(opciones[1].nota,'Con acreditación');
  const real=zonas.flatMap(z=>z.actividades).find(a=>ENG.tarifasPublicadas(a.precio,hoy).length);
  assert.ok(real,'En la instantánea hay tarifas que sobreviven a la normalización');
});

const amigo=(id,nombre,ajustes)=>({
  miembro:id,nombre,done:true,origen:{ciudad:'Bolonia',pais:'it'},comida:'trattoria',dormir:'hostel',ritmo:2,...ajustes
});
const trio=[
  amigo('a','Irene',{coche:'no',prioridades:['cultura','gastronomia'],noche:'aperitivo'}),
  amigo('b','Marta',{coche:'no',prioridades:['cultura','postal'],noche:'calma',origen:{ciudad:'Florencia',pais:'it'},dieta:['sin_gluten']}),
  amigo('c','Jan',{coche:'no',prioridades:['naturaleza','gastronomia'],noche:'aperitivo'})
];
function viaje(R,dias,destinos,inicio,fin){
  return {integrantes:R.map(r=>({id:r.miembro,nombre:r.nombre})),dias,destinos,fechas:{modo:'fijas',inicio,fin}};
}
test('Trío Erasmus, tres días: dos alternativas independientes; comida sin gluten por confirmar',()=>{
  const ids=['emilia-romana-gastronomica','toscana'];
  const trip=viaje(trio,3,ids,'2027-03-19','2027-03-21');
  const respuestas=COMPAT.recomendar(zonas,trip,trio,{});
  assert.deepEqual(Array.from(respuestas.propuestas,p=>p.zona).sort(),[...ids].sort());
  for(const id of ids){
    const resultado=SERVIDOR.planear(zonas,trip,trio,{},id);
    assert.equal(resultado.zona,id);
    assert.equal(resultado.dias.length,3);
    const comidas=resultado.dias.flatMap(d=>d.slots.filter(s=>s.k==='comida'));
    assert.ok(comidas.length>0);
    assert.ok(comidas.every(s=>s.verificar_dieta && !s.plato && /sin gluten/.test(s.descripcion)));
    assert.ok(comidas.every(s=>!s.descripcion.includes('Marta')));
  }
});
test('Cuatro amigos, seis días en Sicilia: mezcla cultura, costa y noches distintas',()=>{
  const grupo=[
    amigo('a','Pau',{coche:'conduzco',prioridades:['playa','naturaleza'],noche:'aperitivo',origen:{ciudad:'Palermo',pais:'it'}}),
    amigo('b','Mira',{coche:'no',prioridades:['cultura','gastronomia'],noche:'calma',origen:{ciudad:'Catania',pais:'it'}}),
    amigo('c','Lara',{coche:'no',prioridades:['gastronomia','postal'],noche:'fiesta',origen:{ciudad:'Catania',pais:'it'}}),
    amigo('d','Nina',{coche:'no',prioridades:['playa','cultura'],noche:'calma',origen:{ciudad:'Palermo',pais:'it'}})
  ];
  const trip=viaje(grupo,6,['sicilia'],'2027-05-10','2027-05-15');
  const resultado=SERVIDOR.planear(zonas,trip,grupo,{},'sicilia');
  assert.equal(resultado.dias.length,6);
  assert.ok(resultado.dias.some(d=>d.titulo.includes('Cefalù')));
  assert.ok(resultado.dias.some(d=>d.titulo.includes('Palermo')));
  const catalogo=zonas.find(z=>z.id==='sicilia');
  const tipos=new Set(resultado.dias.flatMap(d=>d.slots.map(s=>catalogo.actividades.find(a=>a.id===s.ref)?.tipo)));
  assert.ok(tipos.has('cultura'));
  assert.ok(tipos.has('playa'));
  const noches=new Set(resultado.dias.slice(0,-1).flatMap(d=>d.slots.filter(s=>s.momento==='noche').map(s=>s.nombre)));
  assert.ok(noches.size>1);
});
