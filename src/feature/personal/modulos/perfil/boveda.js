// src/feature/personal/modulos/perfil/boveda.js
// 🔐 Bóveda de Servicios Cifrada (AES-256 GCM vía @widev/cifrar.js + Firestore 'seguridad')
// 100% Lazy Firebase (vía firebaseLoader.js + AppCheck) · Cero imports al barril @widev

import { cifrar, descifrar, hashPin } from '@widev/cifrar.js';
import { getls, savels, removels } from '@widev/storage.js';
import { loadAuth, loadDb } from '@feature/auth/firebaseLoader.js';

const STORAGE_PIN = 'wi_seguridad_pin';
const STORAGE_SERVICIOS_CACHE = 'wi_seguridad_servicios_cache';
const MAX_INTENTOS = 5;

export const SERVICIOS_PRESETS = {
  gemini: {
    id: 'gemini',
    nombre: 'Google Gemini (IA)',
    descripcion: 'Traducción batch 10 idiomas en App y Blogs',
    icono: 'fa-solid fa-wand-magic-sparkles',
    tono: 'gemini',
    placeholder: 'AIzaSy...',
    permiteTest: true
  },
  cloudflare: {
    id: 'cloudflare',
    nombre: 'Cloudflare Deploy Hook',
    descripcion: 'Redeploy automático SSG en Pages al guardar',
    icono: 'fa-solid fa-rocket',
    tono: 'cf',
    placeholder: 'https://api.cloudflare.com/client/v4/pages/webhooks/deploy_hooks/...',
    permiteTest: true
  },
  r2: {
    id: 'r2',
    nombre: 'Cloudflare R2 (Media)',
    descripcion: 'Almacenamiento WebP para Hero, Logo y Galería',
    icono: 'fa-solid fa-cloud-arrow-up',
    tono: 'r2',
    placeholder: '{"accountId":"...","accessKeyId":"...","secretAccessKey":"...","bucket":"..."}',
    permiteTest: false
  },
  resend: {
    id: 'resend',
    nombre: 'Resend (Correos)',
    descripcion: 'Correos transaccionales y reservas',
    icono: 'fa-solid fa-envelope-circle-check',
    tono: 'resend',
    placeholder: 're_...',
    permiteTest: false
  },
  custom: {
    id: 'custom',
    nombre: 'Otro Servicio',
    descripcion: 'Credencial privada personalizada',
    icono: 'fa-solid fa-key',
    tono: 'custom',
    placeholder: 'Clave o token de acceso...',
    permiteTest: false
  }
};

async function obtenerUidSeguro() {
  try {
    const { auth } = await loadAuth();
    if (auth?.currentUser?.uid) return auth.currentUser.uid;
  } catch {}
  return getls('wismile')?.uid || '';
}

function enriquecerServicio(id, data = {}, keyDescifrada = '') {
  const preset = SERVICIOS_PRESETS[id] || SERVICIOS_PRESETS.custom;
  return {
    id,
    servicio: data.servicio || preset.nombre,
    nombre: data.nombre || data.servicio || preset.nombre,
    descripcion: data.descripcion || preset.descripcion,
    icono: data.icono || preset.icono,
    tono: preset.tono,
    placeholder: preset.placeholder,
    permiteTest: Boolean(preset.permiteTest),
    keyServicio: keyDescifrada,
    activo: data.activo !== false
  };
}

// ─── 1. PIN MAESTRO (seguridad/pin) ───

export async function obtenerEstadoPin() {
  const cached = getls(STORAGE_PIN);
  if (cached && typeof cached === 'object' && 'tienePin' in cached) {
    return {
      tienePin: Boolean(cached.tienePin && cached.hash),
      hash: cached.hash || '',
      intentosFallidos: Number(cached.intentosFallidos || 0),
      bloqueado: Number(cached.intentosFallidos || 0) >= MAX_INTENTOS
    };
  }

  try {
    const { db, doc, getDoc } = await loadDb();
    const snap = await getDoc(doc(db, 'seguridad', 'pin'));
    if (snap.exists()) {
      const data = snap.data();
      const estado = {
        tienePin: Boolean(data.pinSeguridad),
        hash: data.pinSeguridad || '',
        intentosFallidos: Number(data.intentosFallidos || 0),
        bloqueado: Number(data.intentosFallidos || 0) >= MAX_INTENTOS
      };
      savels(STORAGE_PIN, estado, null);
      return estado;
    }
  } catch (err) {
    console.warn('[boveda] Lectura PIN Firestore:', err?.message || err);
  }

  return { tienePin: false, hash: '', intentosFallidos: 0, bloqueado: false };
}

export async function validarPinMaestro(pinIngresado) {
  const estado = await obtenerEstadoPin();
  if (!estado.tienePin) return { ok: true, mensaje: 'Sin PIN configurado' };
  if (estado.bloqueado) {
    return { ok: false, bloqueado: true, mensaje: 'Bóveda bloqueada por intentos fallidos. Restablécela verificando tu cuenta.' };
  }

  const hashIngresado = await hashPin(pinIngresado);
  if (hashIngresado === estado.hash) {
    const limpio = { ...estado, intentosFallidos: 0, bloqueado: false };
    savels(STORAGE_PIN, limpio, null);
    try {
      const { db, doc, updateDoc, serverTimestamp } = await loadDb();
      await updateDoc(doc(db, 'seguridad', 'pin'), { intentosFallidos: 0, actualizado: serverTimestamp() });
    } catch {}
    return { ok: true, mensaje: 'PIN correcto' };
  }

  const intentos = (estado.intentosFallidos || 0) + 1;
  const bloqueado = intentos >= MAX_INTENTOS;
  savels(STORAGE_PIN, { ...estado, intentosFallidos: intentos, bloqueado }, null);
  try {
    const { db, doc, updateDoc, serverTimestamp } = await loadDb();
    await updateDoc(doc(db, 'seguridad', 'pin'), { intentosFallidos: intentos, actualizado: serverTimestamp() });
  } catch {}

  const restantes = Math.max(0, MAX_INTENTOS - intentos);
  return {
    ok: false,
    bloqueado,
    mensaje: bloqueado
      ? 'Bóveda bloqueada tras 5 intentos. Verifícate con tu cuenta para crear un nuevo PIN.'
      : `PIN incorrecto. Te quedan ${restantes} intento${restantes === 1 ? '' : 's'}.`
  };
}

export async function guardarPinMaestro(nuevoPin) {
  const pinStr = String(nuevoPin || '').trim();
  if (!/^\d{4}$/.test(pinStr)) {
    throw new Error('El PIN debe tener exactamente 4 dígitos numéricos.');
  }

  const hash = await hashPin(pinStr);
  const userId = await obtenerUidSeguro();
  const estado = { tienePin: true, hash, intentosFallidos: 0, bloqueado: false };

  savels(STORAGE_PIN, estado, null);
  const { db, doc, setDoc, serverTimestamp } = await loadDb();
  await setDoc(doc(db, 'seguridad', 'pin'), {
    id: 'pin',
    pinSeguridad: hash,
    intentosFallidos: 0,
    userId,
    actualizado: serverTimestamp()
  }, { merge: true });

  return true;
}

export async function restablecerPinVerificandoAuth(password = '') {
  const {
    auth,
    googleProvider,
    EmailAuthProvider,
    reauthenticateWithCredential,
    reauthenticateWithPopup
  } = await loadAuth();
  const user = auth?.currentUser;
  if (!user) return { ok: false, mensaje: 'Tu sesión de Firebase expiró. Vuelve a iniciar sesión.' };

  const usaPassword = user.providerData?.some((p) => p.providerId === 'password');
  try {
    if (usaPassword) {
      if (!password || password.length < 6) {
        return { ok: false, mensaje: 'Ingresa la contraseña actual de tu cuenta.' };
      }
      const cred = EmailAuthProvider.credential(user.email, password);
      await reauthenticateWithCredential(user, cred);
    } else {
      await reauthenticateWithPopup(user, googleProvider);
    }
  } catch (err) {
    console.warn('[boveda reauth]', err?.code || err);
    return {
      ok: false,
      mensaje: usaPassword ? 'Contraseña de cuenta incorrecta.' : 'No se pudo verificar tu cuenta Google.'
    };
  }

  const userId = user.uid;
  savels(STORAGE_PIN, { tienePin: false, hash: '', intentosFallidos: 0, bloqueado: false }, null);
  try {
    const { db, doc, setDoc, serverTimestamp } = await loadDb();
    await setDoc(doc(db, 'seguridad', 'pin'), {
      id: 'pin',
      pinSeguridad: '',
      intentosFallidos: 0,
      userId,
      actualizado: serverTimestamp()
    }, { merge: true });
  } catch {}

  return { ok: true, mensaje: 'Identidad verificada. Ahora crea tu nuevo PIN de 4 dígitos.' };
}

// ─── 2. LECTURA Y GESTIÓN DE CREDENCIALES (seguridad/{id}) ───

export async function obtenerSecretoServicio(idServicio, envFallback = '') {
  const cleanId = String(idServicio || '').trim().toLowerCase();
  if (!cleanId) return envFallback;

  const localCifrada = getls(`wi_seguridad_${cleanId}`);
  if (localCifrada && typeof localCifrada === 'string') {
    const dec = (await descifrar(localCifrada)).trim();
    if (dec) return dec;
  }

  const ses = getls('wismile');
  if (ses?.rol && ['personal', 'gestor', 'admin'].includes(ses.rol)) {
    try {
      const { db, doc, getDoc } = await loadDb();
      const snap = await getDoc(doc(db, 'seguridad', cleanId));
      if (snap.exists()) {
        const data = snap.data();
        if (data.activo !== false && data.keyServicio) {
          const dec = (await descifrar(data.keyServicio)).trim();
          if (dec) {
            savels(`wi_seguridad_${cleanId}`, data.keyServicio, null);
            return dec;
          }
        }
      }
    } catch (err) {
      console.warn(`[boveda] Lectura servicio ${cleanId}:`, err?.message || err);
    }
  }

  return envFallback || '';
}

export async function listarServicios() {
  const mapa = new Map();

  const cached = getls(STORAGE_SERVICIOS_CACHE);
  if (Array.isArray(cached)) {
    for (const item of cached) {
      if (!item?.id || item.id === 'pin') continue;
      const localKey = getls(`wi_seguridad_${item.id}`);
      const dec = localKey && typeof localKey === 'string' ? await descifrar(localKey) : '';
      mapa.set(item.id, enriquecerServicio(item.id, item, dec));
    }
  }

  try {
    const { db, collection, getDocs } = await loadDb();
    const snap = await getDocs(collection(db, 'seguridad'));
    snap.forEach((d) => {
      if (d.id === 'pin') return;
      mapa.set(d.id, { _raw: d.data(), id: d.id });
    });

    for (const [id, entry] of mapa.entries()) {
      if (entry._raw) {
        const data = entry._raw;
        const dec = data.keyServicio ? await descifrar(data.keyServicio) : '';
        if (data.activo !== false && data.keyServicio) {
          savels(`wi_seguridad_${id}`, data.keyServicio, null);
        } else {
          removels(`wi_seguridad_${id}`);
        }
        mapa.set(id, enriquecerServicio(id, data, dec));
      }
    }
  } catch (err) {
    console.warn('[boveda] Listado Firestore:', err?.message || err);
  }

  if (mapa.size === 0) {
    mapa.set('gemini', enriquecerServicio('gemini', { activo: true }, ''));
  }

  const lista = Array.from(mapa.values());
  savels(
    STORAGE_SERVICIOS_CACHE,
    lista.map(({ id, servicio, nombre, descripcion, icono, activo }) => ({
      id,
      servicio,
      nombre,
      descripcion,
      icono,
      activo
    })),
    null
  );
  return lista;
}

export async function guardarServicio(idServicio, { keyPlana = '', activo = true, nombre = '', descripcion = '', icono = '' } = {}) {
  const cleanId = String(idServicio || 'custom').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '_');
  const userId = await obtenerUidSeguro();
  const trimmedKey = String(keyPlana || '').trim();
  const keyCifrada = trimmedKey ? await cifrar(trimmedKey) : '';

  if (activo && keyCifrada) savels(`wi_seguridad_${cleanId}`, keyCifrada, null);
  else removels(`wi_seguridad_${cleanId}`);

  const preset = SERVICIOS_PRESETS[cleanId] || SERVICIOS_PRESETS.custom;
  const { db, doc, getDoc, setDoc, serverTimestamp } = await loadDb();
  const docRef = doc(db, 'seguridad', cleanId);
  const existe = await getDoc(docRef);

  const payload = {
    id: cleanId,
    servicio: nombre || preset.nombre || cleanId,
    nombre: nombre || preset.nombre || cleanId,
    descripcion: descripcion || preset.descripcion,
    icono: icono || preset.icono,
    keyServicio: keyCifrada,
    activo: Boolean(activo),
    userId,
    actualizado: serverTimestamp()
  };
  if (!existe.exists()) payload.creado = serverTimestamp();

  await setDoc(docRef, payload, { merge: true });
  removels(STORAGE_SERVICIOS_CACHE);
  return { ok: true, id: cleanId };
}

export async function eliminarServicio(idServicio) {
  if (!idServicio || idServicio === 'pin') return false;
  removels(`wi_seguridad_${idServicio}`, STORAGE_SERVICIOS_CACHE);
  const { db, doc, deleteDoc } = await loadDb();
  await deleteDoc(doc(db, 'seguridad', idServicio));
  return true;
}

// ─── 3. PRUEBA DE CREDENCIALES ───

export async function probarServicio(idServicio, valor) {
  const val = String(valor || '').trim();
  if (!val) throw new Error('Ingresa la credencial antes de probar.');

  if (idServicio === 'cloudflare') {
    let url;
    try { url = new URL(val); } catch { throw new Error('URL de Webhook inválida.'); }
    if (url.protocol !== 'https:' || !url.pathname.includes('deploy_hooks')) {
      throw new Error('Debe ser una URL HTTPS de Deploy Hook de Cloudflare Pages.');
    }
    return { ok: true, mensaje: 'Formato de Deploy Hook Cloudflare válido y listo.' };
  }

  if (idServicio === 'gemini') {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${val}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: 'ping' }] }],
        generationConfig: { maxOutputTokens: 2, temperature: 0 }
      })
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(`Google API (${res.status}): ${errData?.error?.message || res.statusText}`);
    }
    return { ok: true, mensaje: '¡Conexión Gemini OK! API Key válida y activa.' };
  }

  return { ok: true, mensaje: 'Formato de credencial válido.' };
}
