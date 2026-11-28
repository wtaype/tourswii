// src/feature/auth/firebaseLoader.js
// ⚡ Nivel 3: Carga diferida del SDK de Firebase SOLO al intentar autenticar o entrar a /personal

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
    ...fbAuth
  };
};

export const loadDb = async () => {
  const [core, fbDb] = await Promise.all([fb(), import('firebase/firestore')]);
  return { db: core.db, ...fbDb };
};
