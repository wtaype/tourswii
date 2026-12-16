// src/feature/auth/firebaseLoader.js
// Carga diferida de Firebase Auth y Firestore Lite (~71% menos JS en cliente)

let _fb = null;
const fb = () => (_fb ||= import('@servicios/firebase.js').then((core) => {
  core.initAppCheck();
  return core;
}));

export const loadAuth = async () => {
  const [core, fbAuth] = await Promise.all([fb(), import('firebase/auth')]);
  return {
    auth: core.auth,
    googleProvider: core.googleProvider,
    hasFirebaseConfig: core.hasFirebaseConfig,
    obtenerHeadersGestor: core.obtenerHeadersGestor,
    ...fbAuth
  };
};

export const loadDb = async () => {
  const [core, fbDb] = await Promise.all([fb(), import('firebase/firestore/lite')]);
  return { db: await core.getDb(), ...fbDb };
};
