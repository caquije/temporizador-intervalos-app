
export function registrar(nombre, tipo, paso, momento, programadoMs) {
  const r = (window.__registroSonidos ??= []);
  r.push({ nombre, tipo, paso, momento, programadoMs, sonoMs: performance.now() });
  if (r.length > 500) r.shift();
}
export function registrarOmitido(paso, programadoMs) {
  const r = (window.__sonidosOmitidos ??= []);
  r.push({ paso, programadoMs, ahora: performance.now() });
}
export function hablar(texto) {
  try {
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = 'es-ES';
    speechSynthesis.speak(u);
  } catch (_) {}
}
export function callarVoz() {
  try { speechSynthesis.cancel(); } catch (_) {}
}
