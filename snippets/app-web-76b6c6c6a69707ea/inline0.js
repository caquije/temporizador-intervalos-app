
let bloqueo = null;
const ms = () => ('mediaSession' in navigator) ? navigator.mediaSession : null;
export function sesionAudioReproduccion() {
  // Safari 16.4+: tratar el audio como reproducción (suena con el
  // interruptor de silencio y sigue con la pantalla bloqueada si el sistema lo permite).
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (_) {}
}
export function mediaActivar(play, pause, next, prev) {
  const s = ms(); if (!s) return;
  const poner = (a, f) => { try { s.setActionHandler(a, f); } catch (_) {} };
  poner('play', play); poner('pause', pause); poner('nexttrack', next); poner('previoustrack', prev);
}
export function mediaActualizar(titulo, rutina, sonando) {
  const s = ms(); if (!s) return;
  const m = s.metadata;
  if (!m || m.title !== titulo || m.artist !== rutina) {
    s.metadata = new MediaMetadata({ title: titulo, artist: rutina, album: 'Temporizador' });
  }
  s.playbackState = sonando ? 'playing' : 'paused';
}
export function mediaDesactivar() {
  const s = ms(); if (!s) return;
  for (const a of ['play', 'pause', 'nexttrack', 'previoustrack']) { try { s.setActionHandler(a, null); } catch (_) {} }
  s.metadata = null; s.playbackState = 'none';
}
let ultimoIntento = 0;
export async function pantallaPedir() {
  if (bloqueo && !bloqueo.released) return;
  if (document.visibilityState !== 'visible' || performance.now() - ultimoIntento < 5000) return;
  ultimoIntento = performance.now();
  try { if ('wakeLock' in navigator) bloqueo = await navigator.wakeLock.request('screen'); } catch (_) { bloqueo = null; }
}
export function pantallaSoltar() { try { bloqueo?.release(); } catch (_) {} bloqueo = null; }
