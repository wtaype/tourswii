// src/core/servicios/gemini.js
// Cliente Google Gemini Centralizado — Única lista de modelos + Header x-goog-api-key + Thinking LOW + Auto-Fallback
// Para actualizar modelos en el futuro, edita únicamente MODELOS_GEMINI aquí.

import { obtenerSecretoServicio } from '@feature/personal/modulos/perfil/boveda.js';

// Orden Free Tier AI Studio: primero 500 RPD / 15 RPM (3.1 Lite), 4 fallbacks (20 RPD / 5 RPM) y 3.5 Lite al final
export const MODELOS_GEMINI = [
  'gemini-3.1-flash-lite',
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-4-hydrogen',
  'gemini-3-flash',
  'gemini-3.5-flash-lite'
];

const TIMEOUT_MS = 25000;
let _modeloActivo = MODELOS_GEMINI[0];

export async function obtenerApiKeyGemini() {
  return obtenerSecretoServicio('gemini', import.meta.env.PUBLIC_GEMINI_KEY || '');
}

const esErrorThinking = (status, msg = '') => status === 400 && /thinking|budget|level/i.test(msg);
const esErrorFatalAuth = (status, msg = '') =>
  status === 401 || status === 403 || /api key not valid|api_key_invalid|permission/i.test(msg);

async function postGemini(modelo, apiKey, body, timeoutMs) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`;
  const ctrl = timeoutMs > 0 ? new AbortController() : null;
  const tid = ctrl ? setTimeout(() => ctrl.abort(new Error('Tiempo de espera agotado con Gemini.')), timeoutMs) : null;

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify(body),
      signal: ctrl?.signal
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      const msg = errJson?.error?.message || res.statusText || 'Error HTTP';
      const err = new Error(`HTTP ${res.status}: ${msg}`);
      err.status = res.status;
      err.apiMsg = msg;
      throw err;
    }

    return res.json();
  } finally {
    if (tid) clearTimeout(tid);
  }
}

async function ejecutarConFallback({ apiKey, payload, timeoutMs = TIMEOUT_MS }) {
  const modelosAProbar = [_modeloActivo, ...MODELOS_GEMINI.filter((m) => m !== _modeloActivo)];
  let ultimoError = null;

  for (const modelo of modelosAProbar) {
    try {
      let data;
      try {
        data = await postGemini(modelo, apiKey, payload, timeoutMs);
      } catch (err) {
        if (payload.generationConfig?.thinkingConfig && esErrorThinking(err.status, err.apiMsg)) {
          const { thinkingConfig: _, ...genSinThinking } = payload.generationConfig;
          data = await postGemini(modelo, apiKey, { ...payload, generationConfig: genSinThinking }, timeoutMs);
        } else {
          throw err;
        }
      }

      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error('Gemini no devolvió contenido válido');

      _modeloActivo = modelo;
      return { modelo, text: text.trim() };
    } catch (err) {
      ultimoError = err;
      if (esErrorFatalAuth(err.status, err.apiMsg)) {
        throw new Error(`API Key de Gemini inválida o sin permisos (HTTP ${err.status}). Verifica tu clave en Mi Perfil → Bóveda.`);
      }
      console.warn(`[gemini] Falló "${modelo}": ${err?.message || err}. Probando siguiente fallback...`);
    }
  }

  throw new Error(`Todos los modelos de Gemini fallaron. Último error: ${ultimoError?.message || ultimoError}`);
}

/**
 * Prueba rápida de conexión reutilizando la lista centralizada MODELOS_GEMINI y header x-goog-api-key
 */
export async function pingGemini(apiKey) {
  const key = String(apiKey || '').trim();
  if (!key) throw new Error('Ingresa la API Key de Gemini antes de probar.');

  const { modelo } = await ejecutarConFallback({
    apiKey: key,
    timeoutMs: 12000,
    payload: {
      contents: [{ parts: [{ text: 'ping' }] }],
      generationConfig: {
        maxOutputTokens: 4,
        temperature: 0,
        thinkingConfig: { thinkingLevel: 'LOW' }
      }
    }
  });

  return { ok: true, modelo, mensaje: `¡Conexión Gemini OK (${modelo})! API Key válida y activa.` };
}

/**
 * Consulta general a Gemini con cascada multimodelo centralizada
 */
export async function consultarGemini(arg) {
  const apiKey = await obtenerApiKeyGemini();
  if (!apiKey) {
    throw new Error('No se encontró ninguna clave de acceso para Google Gemini (configúrala en tu Bóveda de Servicios en Mi Perfil).');
  }

  const options = typeof arg === 'string' ? { prompt: arg } : (arg || {});
  const {
    prompt = '',
    systemInstruction = '',
    responseMimeType = 'text/plain',
    responseSchema = null,
    thinkingLevel = 'LOW',
    timeoutMs = TIMEOUT_MS
  } = options;

  const textoPrompt = String(prompt || '').trim();
  if (!textoPrompt) {
    throw new Error('El prompt enviado a Gemini no puede estar vacío');
  }

  const generationConfig = {
    temperature: 0.2,
    responseMimeType
  };
  if (responseSchema) generationConfig.responseSchema = responseSchema;
  if (thinkingLevel) generationConfig.thinkingConfig = { thinkingLevel };

  const payload = {
    contents: [{ parts: [{ text: textoPrompt }] }],
    generationConfig
  };
  if (systemInstruction && String(systemInstruction).trim()) {
    payload.systemInstruction = { parts: [{ text: String(systemInstruction).trim() }] };
  }

  const { text } = await ejecutarConFallback({ apiKey, payload, timeoutMs });
  return text;
}

/**
 * Consulta a Gemini forzando y parseando respuesta en formato JSON estructurado
 */
export async function consultarJsonGemini(arg) {
  const options = typeof arg === 'string' ? { prompt: arg } : (arg || {});
  const rawJsonText = await consultarGemini({
    ...options,
    responseMimeType: 'application/json'
  });

  try {
    return JSON.parse(rawJsonText);
  } catch {
    const cleaned = rawJsonText.replace(/```json/gi, '').replace(/```/g, '').trim();
    return JSON.parse(cleaned);
  }
}

/**
 * Helper universal y ultracorto para traducción estructurada con IA.
 * Recibe un objeto con los datos a traducir y devuelve el mismo objeto traducido.
 */
export async function traducirJson(datos = {}, idiomaDestino = 'en', contexto = '') {
  return consultarJsonGemini({
    prompt: `Traduce los siguientes valores al idioma "${idiomaDestino}". Mantén estrictamente los nombres de las claves JSON originales (no traduzcas las claves, solo traduce sus valores de texto) y conserva intacto el formato Markdown si contiene encabezados (##, ###), citas o listas:\n\n${JSON.stringify(datos, null, 2)}`,
    systemInstruction: `Eres un traductor turístico y especialista SEO. ${contexto} Responde EXCLUSIVAMENTE con el objeto JSON traducido conservando exactamente las mismas claves JSON originales.`
  });
}
