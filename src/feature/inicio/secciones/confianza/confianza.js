// src/feature/inicio/secciones/confianza/confianza.js
// 🛡️ Animación diferida y carga lazy de imagen para #confianza
import { wiVista } from '@widev/animacion.js';
import { imgwii } from '@widev/imgwii.js';

export function initConfianza() {
  const sec = document.getElementById('confianza');
  if (!sec || sec.dataset.ready === '1') return;
  sec.dataset.ready = '1';

  imgwii?.ver(sec);
  wiVista('#confianza .sb-mini-card', null, { anim: 'wi_fadeUp', stagger: 70 });
}
