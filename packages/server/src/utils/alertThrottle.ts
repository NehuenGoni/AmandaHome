/**
 * Rate-limit en memoria para los avisos al técnico (`services/alertService.ts`).
 * Evita que un error en loop (un webhook fallando, una ruta rota) llene la
 * casilla de mails.
 *
 * Nota: con varias máquinas en Fly cada proceso tiene su propio `Map`; el techo
 * real es "N instancias × 1 aviso por ventana". Aceptable a esta escala.
 */
const lastSentAt = new Map<string, number>();

/**
 * Devuelve `true` la primera vez que se llama con una `key` y de nuevo cuando
 * pasó `windowMs` desde la última vez que devolvió `true`. Limpia de paso las
 * entradas vencidas para que el `Map` no crezca sin límite.
 */
export function shouldAlert(key: string, windowMs: number): boolean {
  const now = Date.now();
  const last = lastSentAt.get(key);
  if (last !== undefined && now - last < windowMs) return false;

  lastSentAt.set(key, now);
  for (const [k, ts] of lastSentAt) {
    if (now - ts >= windowMs) lastSentAt.delete(k);
  }
  return true;
}
