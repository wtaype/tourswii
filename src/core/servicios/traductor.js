// src/core/servicios/traductor.js
// 🌐 Traductor IA Batch (1 llamada Gemini Structured Output = 9 idiomas destino)
// Optimizado para Sand Board Evolution Huacachina · Cero redundancia

import { consultarJsonGemini } from './gemini.js';

const NOMBRES_IDIOMA = {
  es: 'Spanish',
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

const schemaBlogFicha = OBJ({
  titulo: STR,
  slug: STR,
  descripcion: STR,
  keywords: ARR(STR),
  categoria: STR,
  tags: ARR(STR),
  md: STR
});

const schemaCtaBlogFicha = OBJ({
  titulo: STR,
  subtitulo: STR,
  btn: STR
});

/** Traduce un artículo completo (incluyendo Markdown, slug SEO y alertas) al idioma destino. */
export async function traducirBlogIA(
  origenBlog,
  { origenLang = 'es', destinoLang = 'en', contexto = 'Operador oficial de sandboard y tubulares en Huacachina, Ica, Perú', timeoutMs = 55000 } = {}
) {
  const nomOrig = NOMBRES_IDIOMA[origenLang] || origenLang;
  const nomDest = NOMBRES_IDIOMA[destinoLang] || destinoLang;
  const prompt = `Traduce este artículo turístico de ${nomOrig} (${origenLang}) a ${nomDest} (${destinoLang}).
Reglas estrictas:
- Conserva intacta toda la sintaxis Markdown (##, ###, **, listas, tablas, ---, enlaces, URLs de imágenes ![alt](url) y bloques > [!NOTE], > [!TIP], > [!WARNING]).
- Traduce los títulos visibles pero NO cambies URLs de imágenes ni enlaces.
- Genera un slug SEO limpio en minúsculas con guiones ASCII (sin tildes ni caracteres especiales, máximo 70 chars) y adapta keywords y tags al idioma destino.
- Mantén titulo <= 65 caracteres y descripcion <= 190 caracteres.

JSON Origen (${origenLang}):
${JSON.stringify({
  titulo: origenBlog.titulo || '',
  slug: origenBlog.slug || '',
  descripcion: origenBlog.descripcion || '',
  keywords: origenBlog.keywords || [],
  categoria: origenBlog.categoria || '',
  tags: origenBlog.tags || [],
  md: origenBlog.md || ''
})}`;

  return consultarJsonGemini({
    prompt,
    systemInstruction: `Eres redactor turístico profesional y especialista SEO (${contexto}). Devuelve exclusivamente JSON válido respetando el esquema.`,
    responseSchema: schemaBlogFicha,
    thinkingLevel: 'LOW',
    timeoutMs
  });
}

/** Traduce un artículo hacia N idiomas usando una cola paralela (3 en 3) optimizada para artículos largos SEO. */
export async function traducirBlogBatchIA(
  origenBlog,
  destinos = [],
  { origenLang = 'es', contexto, concurrencia = 3, onProgreso } = {}
) {
  const cola = [...new Set((destinos || []).filter((c) => c && c !== origenLang))];
  const resultados = {};
  const errores = {};
  if (!cola.length) return { resultados, errores };

  let cursor = 0;
  const workers = Array.from({ length: Math.min(concurrencia, cola.length) }, async () => {
    while (cursor < cola.length) {
      const code = cola[cursor++];
      onProgreso?.(code, 'run');
      try {
        const trad = await traducirBlogIA(origenBlog, { origenLang, destinoLang: code, contexto, timeoutMs: 55000 });
        resultados[code] = trad;
        onProgreso?.(code, 'ok', trad);
      } catch (err) {
        errores[code] = err;
        onProgreso?.(code, 'err', err);
      }
    }
  });

  await Promise.all(workers);
  return { resultados, errores };
}

export function traducirCtaBlogIA(origenEs, destinos, contexto) {
  return ejecutarTraduccionBatch({
    origenEs,
    fichaSchema: schemaCtaBlogFicha,
    destinos,
    contexto,
    maxPorLote: 5,
    reglas: '- Mantén textos persuasivos cortos y claros para banner de reserva turística.'
  });
}
