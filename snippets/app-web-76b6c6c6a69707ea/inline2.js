
const BD = 'temporizador', ALMACEN = 'instantaneas', CLAVE = 'principal';
function abrir() {
  return new Promise((ok, mal) => {
    const req = indexedDB.open(BD, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(ALMACEN);
    req.onsuccess = () => ok(req.result);
    req.onerror = () => mal(req.error);
  });
}
export async function cargar() {
  const db = await abrir();
  return new Promise((ok, mal) => {
    const req = db.transaction(ALMACEN).objectStore(ALMACEN).get(CLAVE);
    req.onsuccess = () => ok(req.result ?? null);
    req.onerror = () => mal(req.error);
  });
}
export async function guardar(bytes) {
  const db = await abrir();
  return new Promise((ok, mal) => {
    const tx = db.transaction(ALMACEN, 'readwrite');
    tx.objectStore(ALMACEN).put(bytes, CLAVE);
    tx.oncomplete = () => ok();
    tx.onerror = () => mal(tx.error);
  });
}
const canal = ('BroadcastChannel' in self) ? new BroadcastChannel('temporizador') : null;
export function avisarCambio() { canal?.postMessage('cambio'); }
export function alCambiarEnOtraPestana(cb) { if (canal) canal.onmessage = () => cb(); }
export function pedirPersistencia() {
  try { navigator.storage?.persist?.(); } catch (_) {}
}
