// src/core/widev/datauid.js
// Generadores y validadores agnósticos de IDs (Web Crypto API · D1 / SQL / Firestore / UI · 0 dependencias)

const ALFABETO_UID = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const ALFABETO_COD = 'abcdefghijklmnopqrstuvwxyz0123456789';

/** ID alfanumérico criptográfico (ej. langId de 20 chars o doc ID). */
export function wiUid(longitud = 20, alfabeto = ALFABETO_UID) {
  const len = Math.max(1, Math.floor(Number(longitud) || 20));
  const pool = String(alfabeto || ALFABETO_UID);
  const maxByte = 256 - (256 % pool.length);
  const out = [];
  const buf = new Uint8Array(Math.max(8, len));

  while (out.length < len) {
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(buf);
    else for (let i = 0; i < buf.length; i++) buf[i] = Math.floor(Math.random() * 256);
    for (let i = 0; i < buf.length && out.length < len; i++) {
      if (buf[i] < maxByte) out.push(pool[buf[i] % pool.length]);
    }
  }
  return out.join('');
}

/** Código corto en minúsculas [a-z0-9] (5 chars = 60,466,176 combinaciones uniformes). */
export const wiCodigo = (longitud = 5) => wiUid(longitud, ALFABETO_COD);

/** Siguiente entero correlativo puro (sin decimales .0 ni sqlite_sequence). */
export function wiSiguienteId(actuales = [], base = 10001) {
  const min = Math.trunc(Number(base) || 1);
  const max = (Array.isArray(actuales) ? actuales : []).reduce((m, item) => {
    const raw = typeof item === 'object' && item !== null ? (item.id ?? item.postId ?? item.docId ?? 0) : item;
    const n = Math.trunc(Number(raw) || 0);
    return n > m ? n : m;
  }, min - 1);
  return max + 1;
}

/** Valida si un texto cumple un UID alfanumérico exacto. */
export const esUid = (str, longitud = 20) =>
  typeof str === 'string' && new RegExp(`^[A-Za-z0-9]{${Math.max(1, Math.floor(Number(longitud) || 20))}}$`).test(str.trim());

export const d1Uid = wiSiguienteId;
export const firebaseUid = (len = 20) => wiUid(len, ALFABETO_UID);
export const asegurarDocUid = (docId, len = 20) => (esUid(docId, len) ? docId.trim() : wiUid(len));
