// src/core/servicios/gemini.js
// Cliente Google Gemini con Cascada Multimodelo + Structured Outputs + Secretos Cifrados
// 100% Lazy: lee secreto desde bóveda cifrada (@feature/personal/modulos/perfil/boveda.js) o .env

import { obtenerSecretoServicio } from '@feature/personal/modulos/perfil/boveda.js';

const MODELOS_CANDIDATOS = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-flash-latest'
];
let _modeloActivo = MODELOS_CANDIDATOS[0];

export async function obtenerApiKeyGemini() {
  return obtenerSecretoServicio('gemini', import.meta.env.PUBLIC_GEMINI_KEY || '');
}

/**
 * Consulta general a Gemini con cascada de auto-fallback multimodelo
 * Soporta tanto objeto ({ prompt, systemInstruction }) como string directo (prompt)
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
    responseSchema = null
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

  const payload = {
    contents: [{ parts: [{ text: textoPrompt }] }],
    generationConfig
  };

  if (systemInstruction && String(systemInstruction).trim()) {
    payload.systemInstruction = {
      parts: [{ text: String(systemInstruction).trim() }]
    };
  }

  // Cascada inteligente: arranca con el modelo activo y prueba los demás si falla
  const modelosAProbar = [_modeloActivo, ...MODELOS_CANDIDATOS.filter(m => m !== _modeloActivo)];
  let ultimoError = null;

  for (const modelo of modelosAProbar) {
    try {
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent?key=${apiKey}`;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const mensaje = errorData?.error?.message || response.statusText;
        throw new Error(`HTTP ${response.status}: ${mensaje}`);
      }

      const data = await response.json();
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) {
        throw new Error('Gemini no devolvió ninguna respuesta válida');
      }

      // Recordar que este modelo funciona para las siguientes peticiones
      _modeloActivo = modelo;
      return rawText.trim();
    } catch (err) {
      console.warn(`[gemini] Falló modelo "${modelo}": ${err?.message || err}. Probando siguiente fallback...`);
      ultimoError = err;
    }
  }

  throw new Error(`Todos los modelos de Gemini fallaron. Último error: ${ultimoError?.message || ultimoError}`);
}

/**
 * Consulta a Gemini forzando y parseando respuesta en formato JSON estructurado
 * Soporta tanto objeto ({ prompt, systemInstruction }) como string directo (prompt)
 */
export async function consultarJsonGemini(arg) {
  const options = typeof arg === 'string' ? { prompt: arg } : (arg || {});
  const { prompt = '', systemInstruction = '', responseSchema = null } = options;

  const rawJsonText = await consultarGemini({
    prompt,
    systemInstruction,
    responseMimeType: 'application/json',
    responseSchema
  });

  try {
    return JSON.parse(rawJsonText);
  } catch (err) {
    // Limpieza por si contiene bloques markdown ```json ... ```
    const cleaned = rawJsonText
      .replace(/```json/gi, '')
      .replace(/```/g, '')
      .trim();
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
