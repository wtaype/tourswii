// src/feature/auth/lib/smileId.js
// 🎯 Generador correlativo de smileId de 8 dígitos (Base: "70000001"...)
// Compatible con firestore.rules (request.query.limit == 1)

const BASE_SMILE_ID = 70000001;

export async function generarSiguienteSmileId(db, coleccion = 'smiles') {
  try {
    const { collection, query, orderBy, limit, getDocs } = await import('firebase/firestore/lite');
    const q = query(collection(db, coleccion), orderBy('smileId', 'desc'), limit(1));
    const snap = await getDocs(q);

    let siguienteNum = BASE_SMILE_ID;
    if (!snap.empty) {
      const ultimo = snap.docs[0].data();
      const num = parseInt(ultimo?.smileId, 10);
      if (!isNaN(num) && num >= BASE_SMILE_ID) {
        siguienteNum = num + 1;
      }
    }
    return String(siguienteNum);
  } catch (err) {
    console.warn('[SmileId] fallback:', err?.message || err);
    return String(BASE_SMILE_ID);
  }
}
