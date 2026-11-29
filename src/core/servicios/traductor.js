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
const ARR = (items) => ({ type: 'ARRAY', items });
const OBJ = (properties) => ({
  type: 'OBJECT',
  properties,
  required: Object.keys(properties)
});

function buildMapaSchema(destinos, fichaSchema) {
  const props = {};
  for (const code of destinos) props[code] = fichaSchema;
  return OBJ(props);
}

const schemaAppFicha = OBJ({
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

const schemaTourFicha = OBJ({
  tag: STR,
  badgeIzq: STR,
  badgeDer: STR,
  titulo: STR,
  resumen: STR,
  incluye: ARR(STR),
  detalle: OBJ({
    tituloLargo: STR,
    sobreExperiencia: ARR(STR),
    chips: OBJ({ duracion: STR, modalidad: STR, transporte: STR, edad: STR }),
    itinerario: ARR(OBJ({ hora: STR, fase: STR, titulo: STR, desc: STR })),
    noIncluye: ARR(STR),
    faqs: ARR(OBJ({ q: STR, a: STR })),
    seo: OBJ({ titulo: STR, descripcion: STR, keywords: STR })
  })
});

const schemaAjustesTourFicha = OBJ({
  btnReservar: STR,
  btnVerMas: STR,
  btnDetalleWa: STR,
  waPlantillaCard: STR,
  waPlantillaDetalle: STR,
  tasaAcrNota: STR,
  garantias: ARR(STR)
});

function partirLotes(lista, maxPorLote) {
  const out = [];
  for (let i = 0; i < lista.length; i += maxPorLote) {
    out.push(lista.slice(i, i + maxPorLote));
  }
  return out;
}

async function ejecutarTraduccionBatch({
  origenEs,
  fichaSchema,
  destinos = Object.keys(NOMBRES_IDIOMA),
  contexto = 'Operador oficial de sandboard y tubulares en las dunas de Huacachina, Ica, Perú',
  reglas = '',
  maxPorLote = 5
}) {
  const lista = destinos.filter((c) => c && c !== 'es');
  if (!lista.length) return {};

  const lotes = partirLotes(lista, maxPorLote);
  const runLote = (grupo) => {
    const mapa = grupo.map((c) => `${c}: ${NOMBRES_IDIOMA[c] || c}`).join(', ');
    const prompt = `Traduce el siguiente JSON del Español hacia (${mapa}).
Reglas estrictas:
- Conserva intactos los nombres propios: "Sand Board Evolution", "Huacachina", "Ica", "3:00 PM".
${reglas}

JSON Origen (es):
${JSON.stringify(origenEs)}`;

    return consultarJsonGemini({
      prompt,
      systemInstruction: `Eres copywriter turístico multilingüe y especialista SEO (${contexto}). Devuelve exclusivamente JSON válido respetando el esquema.`,
      responseSchema: buildMapaSchema(grupo, fichaSchema),
      thinkingLevel: 'LOW'
    });
  };

  const partes = await Promise.all(lotes.map(runLote));
  return Object.assign({}, ...partes);
}

export function traducirPaqueteApp(origenEs, destinos, contexto) {
  return ejecutarTraduccionBatch({
    origenEs,
    fichaSchema: schemaAppFicha,
    destinos,
    contexto,
    maxPorLote: 5,
    reglas: '- Mantén seo.titulo <= 65 caracteres y seo.descripcion <= 160 caracteres.\n- Conserva seo.keywords separado por comas.'
  });
}

export function traducirPaqueteTour(origenEs, destinos, contexto) {
  return ejecutarTraduccionBatch({
    origenEs,
    fichaSchema: schemaTourFicha,
    destinos,
    contexto,
    maxPorLote: 3,
    reglas: '- Conserva horarios ("3:20 PM - 3:30 PM"), precios en S/ si aparecen en notas, y longitudes SEO (<= 65 y <= 160 chars).'
  });
}

export function traducirAjustesTours(origenEs, destinos, contexto) {
  return ejecutarTraduccionBatch({
    origenEs,
    fichaSchema: schemaAjustesTourFicha,
    destinos,
    contexto,
    maxPorLote: 5,
    reglas: '- Mantén EXACTOS e intactos todos los placeholders entre llaves: {tour}, {precio}, {fecha}, {pax}, {horario}, {total}.'
  });
}
