// src/feature/personal/modulos/app/dataApp.js
// 🏜️ Fuente base para /personal/app — Consume directamente tourswii.js y lista de 10 idiomas
import tourswiiSeed, {
  COLECCION_APP,
  DOC_APP_ID,
  STORAGE_KEY,
  EVENTO_APP_ACTUALIZADO
} from '@semillas/tourswii.js';
import { LISTA_IDIOMAS } from '@idioma';
import { getls } from '@widev/storage.js';

export { COLECCION_APP, DOC_APP_ID, STORAGE_KEY, EVENTO_APP_ACTUALIZADO };

export function obtenerSnapshotApp() {
  const cache = typeof localStorage !== 'undefined' ? getls(STORAGE_KEY) : null;
  if (cache && typeof cache === 'object') {
    return {
      ...tourswiiSeed,
      ...cache,
      marca: { ...tourswiiSeed.marca, ...(cache.marca || {}) },
      contacto: { ...tourswiiSeed.contacto, ...(cache.contacto || {}) },
      hero: { ...tourswiiSeed.hero, ...(cache.hero || {}) }
    };
  }
  return tourswiiSeed;
}

export const IDIOMAS_DISPONIBLES = LISTA_IDIOMAS;
