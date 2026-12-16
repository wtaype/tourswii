// src/core/servicios/gemini.js
// Cliente Google Gemini Centralizado vía Worker seguro /api/ai (0 API keys en navegador)

import { loadAuth } from '@feature/auth/firebaseLoader.js';

const TIMEOUT_MS = 45000;

export async function consultarGemini(arg) {
  const { obtenerHeadersGestor } = await loadAuth();
  const headers = await obtenerHeadersGestor(true);
  if (!headers) throw new Error('Inicia sesión como gestor para usar Gemini IA.');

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
  if (!textoPrompt) throw new Error('El prompt enviado a Gemini no puede estar vacío');

  const ctrl = timeoutMs > 0 ? new AbortController() : null;
  const tid = ctrl ? setTimeout(() => ctrl.abort(new Error('Tiempo de espera agotado con Gemini.')), timeoutMs) : null;

  try {
    const res = await fetch('/api/ai', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        prompt: textoPrompt,
        systemInstruction: String(systemInstruction || '').trim(),
        responseMimeType,
        ...(responseSchema ? { responseSchema } : {}),
        ...(thinkingLevel ? { thinkingLevel } : {})
      }),
      signal: ctrl?.signal
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.ok) {
      throw new Error(data?.error || `Error en API Gemini (${res.status})`);
    }
    const text = String(data.text || '').trim();
    if (!text) throw new Error('Gemini no devolvió contenido válido');
    return text;
  } finally {
    if (tid) clearTimeout(tid);
  }
}

export async function consultarJsonGemini(arg) {
  const options = typeof arg === 'string' ? { prompt: arg } : (arg || {});
  const rawJsonText = await consultarGemini({ ...options, responseMimeType: 'application/json' });

  try {
    return JSON.parse(rawJsonText);
  } catch {
    const cleaned = rawJsonText.replace(/```json/gi, '').replace(/```/g, '').trim();
    try {
      return JSON.parse(cleaned);
    } catch {
      const m = cleaned.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
      if (m) return JSON.parse(m[0]);
      throw new Error('Gemini devolvió un formato JSON inválido.');
    }
  }
}

export async function traducirJson(datos = {}, idiomaDestino = 'en', contexto = '') {
  return consultarJsonGemini({
    prompt: `Traduce los siguientes valores al idioma "${idiomaDestino}". Mantén estrictamente los nombres de las claves JSON originales (no traduzcas las claves, solo traduce sus valores de texto) y conserva intacto el formato Markdown si contiene encabezados (##, ###), citas o listas:\n\n${JSON.stringify(datos, null, 2)}`,
    systemInstruction: `Eres un traductor turístico y especialista SEO. ${contexto} Responde EXCLUSIVAMENTE con el objeto JSON traducido conservando exactamente las mismas claves JSON originales.`
  });
}
