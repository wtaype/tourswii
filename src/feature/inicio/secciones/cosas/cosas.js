// src/feature/inicio/secciones/cosas/cosas.js
// 🎒 Animación diferida y carga lazy de imagen para #que-llevar
import { wiVista } from '@widev/animacion.js';
import { imgwii } from '@widev/imgwii.js';

export function initCosas() {
  const sec = document.getElementById('que-llevar');
  if (!sec || sec.dataset.ready === '1') return;
  sec.dataset.ready = '1';

  imgwii?.ver(sec);
  wiVista('#que-llevar .sb-mini-card', null, { anim: 'wi_fadeUp', stagger: 70 });
}
