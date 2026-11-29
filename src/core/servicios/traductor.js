// src/core/servicios/traductor.js
// 🌐 Traductor IA Batch (1 llamada Gemini Structured Output = 9 idiomas destino)
// Optimizado para Sand Board Evolution Huacachina · Cero redundancia

import { consultarJsonGemini } from './gemini.js';

const NOMBRES_IDIOMA = {
  en: 'English',
  pt: 'Portuguese',
  fr: 'French',
  de: 'German',
  nl: 'Dutch',
  it: 'Italian',
  ja: 'Japanese',
  zh: 'Simplified Chinese',
  ko: 'Korean'
};

const STR = { type: 'STRING' };
const OBJ = (properties) => ({
  type: 'OBJECT',
  properties,
  required: Object.keys(properties)
});

function buildSchemaIdiomas(destinos) {
  const fichaSchema = OBJ({
    seo: OBJ({ titulo: STR, descripcion: STR, keywords: STR }),
    marca: OBJ({ slogan: STR }),
    contacto: OBJ({ horario: STR, waMsg: STR }),
    hero: OBJ({
      badge: STR,
      h1Start: STR,
      h1Highlight: STR,
      lead1: STR,
      lead2: STR,
      showcaseTitle: STR,
      showcaseSub: STR,
      floatTopLeft: STR,
      floatTopRight: STR,
      perks: OBJ({ fogata: STR, coctel: STR, fotos: STR, grupo: STR }),
      tarjetas: OBJ({
        diaria: OBJ({ tag: STR, titulo: STR, sub: STR, btn: STR, waMsg: STR }),
        vip: OBJ({ tag: STR, titulo: STR, sub: STR, btn: STR, waMsg: STR })
      })
    })
  });

  const props = {};
  for (const code of destinos) props[code] = fichaSchema;
  return OBJ(props);
}

async function traducirLote(origenEs, grupo, contexto) {
  const mapaDestinos = grupo.map((c) => `${c}: ${NOMBRES_IDIOMA[c] || c}`).join(', ');
  const prompt = `Traduce el siguiente JSON del Español hacia estos idiomas (${mapaDestinos}).
Reglas estrictas:
- Conserva intactos los nombres propios: "Sand Board Evolution", "Huacachina", "Ica", "3:00 PM".
- Mantén seo.titulo <= 65 caracteres y seo.descripcion <= 160 caracteres con tono turístico natural.
- Conserva seo.keywords separado por comas en cada idioma.

JSON Origen (es):
${JSON.stringify(origenEs)}`;

  return consultarJsonGemini({
    prompt,
    systemInstruction: `Eres copywriter turístico multilingüe y especialista SEO (${contexto}). Devuelve exclusivamente JSON válido respetando exactamente el esquema solicitado.`,
    responseSchema: buildSchemaIdiomas(grupo),
    thinkingLevel: 'LOW'
  });
}

/**
 * Traduce el paquete completo de Español hacia todos los idiomas destino.
 * Divide > 5 idiomas en 2 lotes paralelos para evitar truncamientos y aprovechar los 15 RPM de Flash Lite.
 */
export async function traducirPaqueteApp(
  origenEs,
  destinos = Object.keys(NOMBRES_IDIOMA),
  contexto = 'Operador oficial de sandboard y tubulares en las dunas de Huacachina, Ica, Perú'
) {
  const lista = destinos.filter((c) => c && c !== 'es');
  if (!lista.length) return {};

  const mitad = Math.ceil(lista.length / 2);
  const lotes = lista.length > 5 ? [lista.slice(0, mitad), lista.slice(mitad)] : [lista];
  const partes = await Promise.all(lotes.map((grupo) => traducirLote(origenEs, grupo, contexto)));
  return Object.assign({}, ...partes);
}
