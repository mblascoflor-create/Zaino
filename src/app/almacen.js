/* ============================================================================
   ZAINO · almacén local del móvil (localStorage con prefijo «zaino.») — tarjeta b20
   ls(k)        lee (null si no hay o si el almacenamiento falla)
   ls(k, v)     guarda; ls(k, null) borra. Devuelve true si se ha podido y false si no
                (modo privado de Safari, sin espacio, almacenamiento bloqueado…).
   lsAvisa(k, v, avisar)  igual que ls(k, v), pero si falla llama a avisar(texto) UNA sola vez
                por sesión, para que quien rellena el cuestionario sepa que el borrador no se
                está guardando y no lo descubra al cerrar.
   Sin DOM: se prueba en node (tests/almacen.test.mjs).
   ============================================================================ */
var ZLS_PREF = 'zaino.', zlsAvisado = false;
var ZLS_TEXTO = 'Este móvil no deja guardar el borrador (¿modo privado o sin espacio?). Si cierras, se perderá lo que lleves.';
function zlsAlmacen(){ try{ return typeof localStorage !== 'undefined' ? localStorage : null; }catch(e){ return null; } }
function ls(k, v){
  var st = zlsAlmacen();
  if(v === undefined){
    try{ var x = st && st.getItem(ZLS_PREF + k); return x ? JSON.parse(x) : null; }catch(e){ return null; }
  }
  try{
    if(!st) return false;
    if(v === null) st.removeItem(ZLS_PREF + k); else st.setItem(ZLS_PREF + k, JSON.stringify(v));
    return true;
  }catch(e){ return false; }
}
function lsAvisa(k, v, avisar){
  var ok = ls(k, v);
  if(!ok && !zlsAvisado && typeof avisar === 'function'){ zlsAvisado = true; try{ avisar(ZLS_TEXTO); }catch(e){} }
  return ok;
}
