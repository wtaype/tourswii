// src/feature/personal/modulos/blogs/blogsEditor.js
// ✍️ Controlador del Redactor Markdown, Slug Anti-Colisión, R2 WebP e IA Gemini
import { Notificacion } from '@widev/mensajes.js';
import { wiSpin } from '@widev/spin.js';
import { countWords, mdToHtml, slugifyBlog } from '@feature/blog/lib/procesarmd.js';
import {
  IDIOMAS_BLOG,
  fechaHoyBlog,
  guardarBlog,
  guardarLoteBlogs,
  obtenerAjustesBlogLocal,
  obtenerBlogsLocal,
  siguientePostId,
  validarPostIdBlog,
  validarSlugBlog
} from './dataBlogs.js';

const $ = (id) => document.getElementById(id);

const MD_SNIPPETS = {
  bold: ['**', '**', 'texto en negrita'],
  italic: ['*', '*', 'texto en cursiva'],
  h2: ['\n## ', '', 'Título de Sección'],
  h3: ['\n### ', '', 'Subtítulo'],
  link: ['[', '](https://tourswii.com)', 'texto del enlace'],
  quote: ['\n> ', '', 'Cita destacada del tour'],
  table: ['\n| Aspecto | Detalle |\n|---|---|\n| Horario | 3:00 PM Sunset |\n', '', ''],
  img: ['\n![Descripción de foto](', ')\n', '/repowii/02_sandboard_en_accion.webp'],
  note: ['\n> [!NOTE]\n> ', '', 'Dato clave para el viajero en Huacachina.'],
  tip: ['\n> [!TIP]\n> ', '', 'Consejo práctico de nuestros guías.'],
  warn: ['\n> [!WARNING]\n> ', '', 'Recomendación importante de seguridad.']
};

export function createEditorController({ onSaved, onSelectTab, onPostChange }) {
  let slugManual = false;
  let traduciendoBatch = false;
  const seleccionCluster = new Set();

  const setVal = (id, v) => {
    const el = $(id);
    if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) {
      el.value = String(v ?? '');
    }
  };

  const getVal = (id) => {
    const el = $(id);
    return el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement
      ? el.value
      : '';
  };

  const actualizarContadores = () => {
    const tit = getVal('blTitulo').trim().length;
    const slugLen = getVal('blSlug').trim().length;
    const desc = getVal('blDesc').trim().length;
    const key = getVal('blKeywords').trim().length;
    const md = getVal('blMd');
    const { words, min } = countWords(md);

    const setCnt = (id, cur, max) => {
      const el = $(id);
      if (!el) return;
      el.textContent = `${cur}/${max}`;
      el.classList.toggle('is-over', cur > max);
    };
    setCnt('blTitCnt', tit, 60);
    setCnt('blSlugCnt', slugLen, 70);
    setCnt('blDescCnt', desc, 200);
    setCnt('blKeyCnt', key, 160);
    if ($('blMdStats')) $('blMdStats').textContent = `${words} palabras · ${min} min`;
  };

  const validarCamposClave = () => {
    const lista = obtenerBlogsLocal();
    const docId = getVal('blDocId');
    const lang = getVal('blLang') || 'es';

    const rSlug = validarSlugBlog(getVal('blSlug'), lang, docId, lista);
    const sEl = $('blSlugStat');
    if (sEl) {
      sEl.setAttribute('data-witip', rSlug.msg);
      sEl.classList.toggle('is-ok', rSlug.ok);
      sEl.classList.toggle('is-err', !rSlug.ok);
      const ico = sEl.querySelector('i');
      if (ico) ico.className = rSlug.ok ? 'fa-solid fa-circle-check' : 'fa-solid fa-circle-exclamation';
    }

    const rId = validarPostIdBlog(getVal('blPostId'), docId, lista);
    const ico = $('blPostIdIco');
    const stat = $('blPostIdStat');
    const msg = $('blPostIdMsg');
    if (ico) ico.className = rId.ok ? 'fa-solid fa-circle-check is-ok' : 'fa-solid fa-circle-exclamation is-err';
    if (stat) stat.setAttribute('data-witip', rId.msg);
    if (msg) {
      msg.textContent = rId.ok ? '' : rId.msg;
      msg.classList.toggle('is-err', !rId.ok);
    }
    return { rSlug, rId };
  };

  const renderPreview = () => {
    const prev = $('blPreview');
    if (!prev || prev.hidden) return;
    const html = mdToHtml(getVal('blMd'), getVal('blLang') || 'es', { preview: true });
    prev.innerHTML = html || '<p class="bl-prev-empty">Escribe Markdown para ver la vista previa en vivo.</p>';
  };

  const setEditorMode = (mode = 'md') => {
    const isPrev = mode === 'prev';
    document.querySelectorAll('[data-bl-mode]').forEach((b) =>
      b.classList.toggle('is-on', b.getAttribute('data-bl-mode') === mode)
    );
    if ($('blMd')) $('blMd').hidden = isPrev;
    if ($('blMdBar')) $('blMdBar').classList.toggle('is-dim', isPrev);
    if ($('blPreview')) $('blPreview').hidden = !isPrev;
    if (isPrev) renderPreview();
  };

  const obtenerMapaCluster = () => {
    const lista = obtenerBlogsLocal();
    const docId = getVal('blDocId');
    const langId = getVal('blLangId');
    const curLang = getVal('blLang') || 'es';
    const porLang = new Map();
    if (langId) {
      for (const b of lista) {
        if (b.langId === langId && b.id !== docId && !porLang.has(b.lang)) {
          porLang.set(b.lang, b);
        }
      }
    }
    const faltantes = IDIOMAS_BLOG.filter((l) => l.code !== curLang && !porLang.has(l.code));
    return { lista, docId, langId, curLang, porLang, faltantes };
  };

  const refreshClusterUI = () => {
    const inp = $('blLinkSearch');
    if (inp instanceof HTMLInputElement) inp.value = '';
    if ($('blLinkBox')) $('blLinkBox').hidden = true;
    $('blBtnToggleLink')?.classList.remove('is-on');

    const { curLang, porLang, faltantes } = obtenerMapaCluster();
    const curPostId = getVal('blPostId') || '20001';
    for (const c of [...seleccionCluster]) {
      if (c === curLang || porLang.has(c)) seleccionCluster.delete(c);
    }

    document.querySelectorAll('#blClusterGrid [data-cl-lang]').forEach((slot) => {
      const code = slot.getAttribute('data-cl-lang') || '';
      const meta = IDIOMAS_BLOG.find((l) => l.code === code);
      const sub = slot.querySelector('.bl-cl-sub');
      const mark = slot.querySelector('.bl-cl-mark i');
      slot.classList.remove('is-cur', 'is-ready', 'is-pick', 'is-run', 'is-err');

      if (code === curLang) {
        slot.classList.add('is-cur');
        if (sub) sub.textContent = `#${curPostId}`;
        if (mark) mark.className = 'fa-solid fa-pen';
        slot.setAttribute('data-witip', `Editando ${meta?.nombre || code.toUpperCase()} (#${curPostId})`);
      } else if (porLang.has(code)) {
        const hit = porLang.get(code);
        slot.classList.add('is-ready');
        if (sub) sub.textContent = `#${hit.postId}`;
        if (mark) mark.className = 'fa-solid fa-check';
        slot.setAttribute('data-witip', `Abrir ${hit.lang.toUpperCase()} #${hit.postId} (${hit.estado}): ${hit.titulo}`);
      } else if (seleccionCluster.has(code)) {
        slot.classList.add('is-pick');
        if (sub) sub.textContent = 'En cola';
        if (mark) mark.className = 'fa-solid fa-wand-magic-sparkles';
        slot.setAttribute('data-witip', `Quitar ${meta?.nombre || code.toUpperCase()} del lote IA`);
      } else {
        if (sub) sub.textContent = 'Falta';
        if (mark) mark.className = 'fa-solid fa-plus';
        slot.setAttribute('data-witip', `Seleccionar ${meta?.nombre || code.toUpperCase()} para traducir con IA`);
      }
    });

    const totalPresentes = new Set([curLang, ...porLang.keys()]).size;
    if ($('blClusterBadge')) $('blClusterBadge').textContent = `${totalPresentes}/${IDIOMAS_BLOG.length}`;

    const clSt = $('blClusterStatus');
    if (clSt) {
      const vinculados = [...porLang.keys()].map((c) => c.toUpperCase());
      clSt.classList.toggle('is-linked', vinculados.length > 0);
      clSt.innerHTML = vinculados.length
        ? `<i class="fa-solid fa-link" aria-hidden="true"></i> Vinculado: ${[curLang.toUpperCase(), ...vinculados].join(' · ')}`
        : `<i class="fa-solid fa-circle-nodes" aria-hidden="true"></i> Artículo único (1/${IDIOMAS_BLOG.length})`;
    }

    const btnFalt = $('blBtnSelFalt');
    if (btnFalt instanceof HTMLButtonElement) {
      const todosMarcados = faltantes.length > 0 && faltantes.every((f) => seleccionCluster.has(f.code));
      btnFalt.disabled = faltantes.length === 0;
      btnFalt.classList.toggle('is-on', todosMarcados);
    }

    const objetivos = seleccionCluster.size ? [...seleccionCluster] : faltantes.map((f) => f.code);
    const btnTrad = $('blBtnTradIA');
    const txtTrad = $('blBtnTradTxt');
    if (btnTrad instanceof HTMLButtonElement && !traduciendoBatch) {
      btnTrad.disabled = objetivos.length === 0;
      if (txtTrad) {
        if (!objetivos.length) txtTrad.textContent = `Cluster completo (${IDIOMAS_BLOG.length}/${IDIOMAS_BLOG.length})`;
        else if (seleccionCluster.size === 1) txtTrad.textContent = `Traducir ${objetivos[0].toUpperCase()} con IA`;
        else if (seleccionCluster.size > 1) txtTrad.textContent = `Traducir (${objetivos.length}) con IA`;
        else txtTrad.textContent = `Traducir Faltantes (${objetivos.length})`;
      }
    }
  };

  const pintarEstadoUI = (estado = 'publicado', enEdicion = Boolean(getVal('blDocId'))) => {
    const est = estado === 'borrador' ? 'borrador' : 'publicado';
    const enBorrador = enEdicion && est === 'borrador';
    setVal('blEstado', est);

    if ($('blBtnGuardarTxt')) $('blBtnGuardarTxt').textContent = enEdicion && est === 'publicado' ? 'Actualizar' : 'Publicar';
    const btnBorr = $('blBtnBorrador');
    if (btnBorr) {
      btnBorr.classList.toggle('is-draft-on', enBorrador);
      btnBorr.setAttribute('data-witip', enEdicion && est === 'publicado' ? 'Mover a borrador' : 'Guardar como borrador');
    }
    if ($('blBtnBorradorTxt')) $('blBtnBorradorTxt').textContent = enBorrador ? 'Borrador ✓' : 'Borrador';
    const hint = $('blEstadoHint');
    if (hint) {
      hint.hidden = !enBorrador;
      if (enBorrador) hint.innerHTML = '<i class="fa-solid fa-circle-dot" aria-hidden="true"></i> Guardado en borrador · Pulsa Publicar al terminar';
    }
  };

  const cargarPost = (post = null, { pushUrl = true } = {}) => {
    const aj = obtenerAjustesBlogLocal();
    const lista = obtenerBlogsLocal();
    const nuevoId = siguientePostId(lista);
    const base = post || {
      id: '',
      postId: nuevoId,
      lang: 'es',
      langId: `cl${nuevoId}`,
      tourId: null,
      titulo: '',
      slug: '',
      descripcion: '',
      keywords: [],
      md: '',
      imagen: '/repowii/02_sandboard_en_accion.webp',
      imagenAlt: '',
      categoria: aj.categoriaDefecto,
      tags: [],
      autor: aj.autorDefecto,
      fecha: fechaHoyBlog(),
      estado: 'publicado',
      pin: false
    };
    const esNuevo = !base.id;

    slugManual = Boolean(post?.slug);
    seleccionCluster.clear();
    setVal('blDocId', base.id || '');
    setVal('blLangId', base.langId || `cl${base.postId}`);
    setVal('blTourId', base.tourId ? String(base.tourId) : '');
    setVal('blPinVal', base.pin ? '1' : '0');
    setVal('blTitulo', base.titulo);
    setVal('blSlug', base.slug);
    setVal('blDesc', base.descripcion);
    setVal('blKeywords', Array.isArray(base.keywords) ? base.keywords.join(', ') : '');
    setVal('blMd', base.md);
    setVal('blPostId', base.postId);
    setVal('blLang', base.lang);
    setVal('blCategoria', base.categoria);
    setVal('blTags', Array.isArray(base.tags) ? base.tags.join(', ') : '');
    setVal('blImagen', base.imagen);
    setVal('blImagenAlt', base.imagenAlt || '');
    setVal('blAutor', base.autor || aj.autorDefecto);
    setVal('blFecha', String(base.fecha || fechaHoyBlog()).replace(/\//g, '-'));
    if ($('blImgPrev')) $('blImgPrev').setAttribute('src', base.imagen || '/repowii/02_sandboard_en_accion.webp');
    pintarEstadoUI(base.estado || (esNuevo ? 'publicado' : 'borrador'), !esNuevo);

    setEditorMode('md');
    actualizarContadores();
    validarCamposClave();
    refreshClusterUI();
    if (pushUrl) onPostChange?.(post?.id ? Number(base.postId) : 0);
  };

  const insertarMd = (tipo) => {
    const area = $('blMd');
    const cfg = MD_SNIPPETS[tipo];
    if (!(area instanceof HTMLTextAreaElement) || !cfg) return;
    const [pre, post, def] = cfg;
    const s = area.selectionStart ?? area.value.length;
    const e = area.selectionEnd ?? area.value.length;
    const selTxt = area.value.slice(s, e) || def;
    const rep = `${pre}${selTxt}${post}`;
    area.setRangeText(rep, s, e, 'end');
    area.focus();
    actualizarContadores();
  };

  const initR2Upload = () => {
    const wireUpload = (btnId, inpId, onUrl) => {
      const btn = $(btnId);
      const inp = $(inpId);
      if (!btn || !(inp instanceof HTMLInputElement)) return;
      btn.hidden = false;
      btn.addEventListener('click', () => inp.click());
      inp.addEventListener('change', async () => {
        const file = inp.files?.[0];
        if (!file) return;
        wiSpin(btn, true);
        try {
          const { subirImagenR2 } = await import('@core/servicios/r2Storage.js');
          const res = await subirImagenR2(file, 'blogs');
          onUrl(res.url);
          Notificacion(`WebP subido (${res.pesoKb} KB).`, 'success');
        } catch (err) {
          Notificacion(err?.message || 'Error subiendo a R2.', 'error');
        } finally {
          inp.value = '';
          wiSpin(btn, false);
        }
      });
    };

    wireUpload('blBtnR2Cover', 'blFileR2Cover', (url) => {
      setVal('blImagen', url);
      if ($('blImgPrev')) $('blImgPrev').setAttribute('src', url);
    });
    wireUpload('blBtnR2Md', 'blFileR2Md', (url) => {
      const area = $('blMd');
      if (area instanceof HTMLTextAreaElement) {
        area.setRangeText(`\n![Huacachina Sand Board Evolution](${url})\n`, area.selectionStart ?? area.value.length, area.selectionEnd ?? area.value.length, 'end');
        actualizarContadores();
      }
    });
  };

  const guardarActual = async (estadoOverride = null) => {
    const titulo = getVal('blTitulo').trim();
    const md = getVal('blMd').trim();
    if (titulo.length < 5 || md.length < 30) {
      Notificacion('Completa un título (5+ chars) y contenido Markdown (30+ chars).', 'warning');
      return;
    }
    const { rSlug, rId } = validarCamposClave();
    if (!rSlug.ok) return Notificacion(rSlug.msg, 'warning');
    if (!rId.ok) return Notificacion(rId.msg, 'warning');

    const estadoFinal = estadoOverride === 'borrador' || estadoOverride === 'publicado'
      ? estadoOverride
      : (getVal('blEstado') || 'publicado');
    const btn = estadoOverride === 'borrador' ? $('blBtnBorrador') : $('blBtnGuardar');
    wiSpin(btn, true, estadoFinal === 'borrador' ? 'Guardando...' : 'Publicando...');
    try {
      const payload = {
        id: String(rId.num),
        postId: rId.num,
        lang: getVal('blLang') || 'es',
        langId: getVal('blLangId') || `cl${rId.num}`,
        tourId: getVal('blTourId') ? Number(getVal('blTourId')) : null,
        titulo,
        slug: rSlug.slug,
        descripcion: getVal('blDesc').trim(),
        keywords: getVal('blKeywords'),
        md,
        imagen: getVal('blImagen').trim() || '/repowii/02_sandboard_en_accion.webp',
        imagenAlt: getVal('blImagenAlt').trim(),
        categoria: getVal('blCategoria'),
        tags: getVal('blTags'),
        autor: getVal('blAutor').trim(),
        fecha: getVal('blFecha').trim(),
        estado: estadoFinal,
        pin: getVal('blPinVal') === '1'
      };
      const res = await guardarBlog(payload, { redeploy: true });
      if (res?.ok) {
        setVal('blDocId', payload.id);
        setVal('blLangId', payload.langId);
        setVal('blEstado', estadoFinal);
        refreshClusterUI();
        onPostChange?.(Number(payload.postId));
        onSaved?.();
      }
    } finally {
      wiSpin(btn, false);
      pintarEstadoUI(getVal('blEstado') || 'publicado', Boolean(getVal('blDocId')));
    }
  };

    const resolverSlugUnico = (rawSlug, lang, lista, ocupados) => {
      let base = slugifyBlog(rawSlug) || `post-${lang}`;
      if (base.length < 4) base = `${base}-blog`;
      const libre = (s) => !ocupados.has(`${lang}:${s}`) && validarSlugBlog(s, lang, '', lista).ok;
      let fin = base.slice(0, 70);
      if (!libre(fin)) fin = `${base.slice(0, 65)}-${lang}`;
      if (!libre(fin)) fin = `${base.slice(0, 58)}-${Date.now().toString(36).slice(-5)}`;
      ocupados.add(`${lang}:${fin}`);
      return fin;
    };

    const marcarSlotBatch = (code, fase) => {
      const slot = document.querySelector(`#blClusterGrid [data-cl-lang="${code}"]`);
      if (!slot) return;
      const sub = slot.querySelector('.bl-cl-sub');
      const mark = slot.querySelector('.bl-cl-mark i');
      slot.classList.remove('is-cur', 'is-ready', 'is-pick', 'is-run', 'is-err');
      if (fase === 'run') {
        slot.classList.add('is-run');
        if (sub) sub.textContent = 'IA...';
        if (mark) mark.className = 'fa-solid fa-spinner fa-spin';
      } else if (fase === 'ok') {
        slot.classList.add('is-ready');
        if (sub) sub.textContent = 'Listo ✓';
        if (mark) mark.className = 'fa-solid fa-check';
      } else {
        slot.classList.add('is-err');
        if (sub) sub.textContent = 'Error';
        if (mark) mark.className = 'fa-solid fa-triangle-exclamation';
      }
    };

    const traducirActualIA = async () => {
      if (traduciendoBatch) return;
      const titulo = getVal('blTitulo').trim();
      const md = getVal('blMd').trim();
      const { curLang: origenLang, faltantes } = obtenerMapaCluster();
      const objetivos = seleccionCluster.size ? [...seleccionCluster] : faltantes.map((f) => f.code);

      if (titulo.length < 5 || md.length < 30) {
        return Notificacion('Completa un título (5+ chars) y contenido Markdown (30+ chars) antes de traducir.', 'warning');
      }
      if (!objetivos.length) {
        return Notificacion('Todos los idiomas del cluster ya están creados.', 'info');
      }

      const origenBlog = {
        titulo,
        slug: getVal('blSlug'),
        descripcion: getVal('blDesc'),
        keywords: getVal('blKeywords').split(',').map((s) => s.trim()).filter(Boolean),
        categoria: getVal('blCategoria'),
        tags: getVal('blTags').split(',').map((s) => s.trim()).filter(Boolean),
        md
      };
      const grupoLangId = getVal('blLangId') || `cl${getVal('blPostId') || '20001'}`;
      setVal('blLangId', grupoLangId);

      // Asegura base guardada primero para que el grupo de idiomas quede vinculado en D1
      if (!getVal('blDocId')) {
        await guardarActual();
        if (!getVal('blDocId')) return;
      }

      const tourIdActual = getVal('blTourId') ? Number(getVal('blTourId')) : null;
      const pinActual = getVal('blPinVal') === '1';
      const altActual = getVal('blImagenAlt').trim();

      // Si es 1 solo idioma: traduce, guarda vinculado como borrador y abre directo en Redactor
      if (objetivos.length === 1) {
        const destinoLang = objetivos[0];
        const btn = $('blBtnTradIA');
        traduciendoBatch = true;
        wiSpin(btn, true, `Traduciendo ${destinoLang.toUpperCase()}...`);
        try {
          const { traducirBlogIA } = await import('@core/servicios/traductor.js');
          const trad = await traducirBlogIA(origenBlog, { origenLang, destinoLang, timeoutMs: 55000 });
          const lista = obtenerBlogsLocal();
          const baseIdActual = getVal('blLangId') || grupoLangId;
          const assignedId = siguientePostId(lista);
          const nuevoPost = {
            id: String(assignedId),
            postId: assignedId,
            lang: destinoLang,
            langId: baseIdActual,
            tourId: tourIdActual,
            titulo: trad.titulo || titulo,
            slug: resolverSlugUnico(trad.slug || `${getVal('blSlug')}-${destinoLang}`, destinoLang, lista, new Set()),
            descripcion: trad.descripcion || '',
            keywords: trad.keywords || [],
            md: trad.md || md,
            imagen: getVal('blImagen') || '/repowii/02_sandboard_en_accion.webp',
            imagenAlt: trad.titulo || altActual,
            categoria: trad.categoria || getVal('blCategoria'),
            tags: trad.tags || [],
            autor: getVal('blAutor'),
            fecha: getVal('blFecha') || fechaHoyBlog(),
            estado: 'borrador',
            pin: pinActual
          };
          const resSave = await guardarBlog(nuevoPost, { redeploy: true });
          const saved = resSave?.datos || nuevoPost;
          cargarPost({ ...nuevoPost, ...saved, id: String(saved.id ?? assignedId), postId: Number(saved.postId ?? assignedId) });
          onSaved?.();
          Notificacion(`[${destinoLang.toUpperCase()}] traducido, vinculado (#${assignedId}) y guardado en borrador.`, 'success');
        } catch (err) {
          Notificacion(err?.message || 'Error al traducir con Gemini IA.', 'error');
        } finally {
          traduciendoBatch = false;
          wiSpin(btn, false);
          refreshClusterUI();
        }
        return;
      }

      // Lote de 2 a 9 idiomas: correr Cola Paralela 3 en 3

      const btn = $('blBtnTradIA');
      traduciendoBatch = true;
      wiSpin(btn, true, `Batch 0/${objetivos.length}...`);
      let hechos = 0;

      try {
        const { traducirBlogBatchIA } = await import('@core/servicios/traductor.js');
        const { resultados, errores } = await traducirBlogBatchIA(origenBlog, objetivos, {
          origenLang,
          concurrencia: 3,
          onProgreso: (code, fase) => {
            marcarSlotBatch(code, fase);
            if (fase === 'ok' || fase === 'err') {
              hechos += 1;
              wiSpin(btn, true, `Batch ${hechos}/${objetivos.length}...`);
            }
          }
        });

        const listaActual = obtenerBlogsLocal();
        let nextId = siguientePostId(listaActual);
        const ocupados = new Set();
        const nuevos = [];
        const baseIdActual = getVal('blLangId') || grupoLangId;

        for (const [code, trad] of Object.entries(resultados)) {
          const assignedId = nextId++;
          nuevos.push({
            id: String(assignedId),
            postId: assignedId,
            lang: code,
            langId: baseIdActual,
            tourId: tourIdActual,
            titulo: trad.titulo || `${titulo} (${code.toUpperCase()})`,
            slug: resolverSlugUnico(trad.slug || `${getVal('blSlug')}-${code}`, code, listaActual, ocupados),
            descripcion: trad.descripcion || '',
            keywords: trad.keywords || [],
            md: trad.md || md,
            imagen: getVal('blImagen') || '/repowii/02_sandboard_en_accion.webp',
            imagenAlt: trad.titulo || altActual,
            categoria: trad.categoria || getVal('blCategoria'),
            tags: trad.tags || [],
            autor: getVal('blAutor'),
            fecha: getVal('blFecha') || fechaHoyBlog(),
            estado: 'borrador',
            pin: pinActual
          });
        }

        if (nuevos.length) {
          await guardarLoteBlogs(nuevos, { redeploy: true });
          seleccionCluster.clear();
          onSaved?.();
        }
        const fallos = Object.keys(errores);
        if (fallos.length) {
          Notificacion(`Fallaron: ${fallos.map((c) => c.toUpperCase()).join(', ')}. Puedes reintentar solo esos.`, 'warning');
        }
      } catch (err) {
        Notificacion(err?.message || 'Error en traducción por lotes IA.', 'error');
      } finally {
        traduciendoBatch = false;
        wiSpin(btn, false);
        refreshClusterUI();
      }
    };

  // Enlazar eventos del Redactor
  $('blTitulo')?.addEventListener('input', () => {
    if (!slugManual) setVal('blSlug', slugifyBlog(getVal('blTitulo')));
    actualizarContadores();
    validarCamposClave();
  });
  $('blSlug')?.addEventListener('input', () => {
    slugManual = true;
    actualizarContadores();
    validarCamposClave();
  });
  $('blSlugAuto')?.addEventListener('click', () => {
    slugManual = false;
    setVal('blSlug', slugifyBlog(getVal('blTitulo')));
    actualizarContadores();
    validarCamposClave();
  });
  ['blDesc', 'blKeywords', 'blMd'].forEach((id) => $(id)?.addEventListener('input', actualizarContadores));
  $('blPostId')?.addEventListener('input', () => {
    const inp = $('blPostId');
    if (inp instanceof HTMLInputElement) {
      const limpio = inp.value.replace(/\D/g, '').slice(0, 8);
      if (inp.value !== limpio) inp.value = limpio;
    }
    validarCamposClave();
    refreshClusterUI();
  });
  $('blLang')?.addEventListener('change', () => {
    seleccionCluster.delete(getVal('blLang'));
    validarCamposClave();
    refreshClusterUI();
  });
  $('blImagen')?.addEventListener('input', () => {
    if ($('blImgPrev')) $('blImgPrev').setAttribute('src', getVal('blImagen').trim() || '/repowii/02_sandboard_en_accion.webp');
  });

  document.querySelectorAll('[data-bl-mode]').forEach((btn) =>
    btn.addEventListener('click', () => setEditorMode(btn.getAttribute('data-bl-mode') || 'md'))
  );
  $('blMdBar')?.addEventListener('click', (e) => {
    const b = e.target instanceof Element ? e.target.closest('[data-md]') : null;
    if (b) insertarMd(b.getAttribute('data-md'));
  });
  $('blBtnNuevo')?.addEventListener('click', () => {
    cargarPost(null);
    onSelectTab?.('redactor');
  });
  $('blBtnBorrador')?.addEventListener('click', () => guardarActual('borrador'));
  $('blBtnToggleLink')?.addEventListener('click', () => {
    const box = $('blLinkBox');
    const btn = $('blBtnToggleLink');
    if (!box) return;
    const abrir = box.hidden;
    box.hidden = !abrir;
    btn?.classList.toggle('is-on', abrir);
    if (abrir) $('blLinkSearch')?.focus();
  });
  $('blBtnTradIA')?.addEventListener('click', traducirActualIA);
  $('blBtnSelFalt')?.addEventListener('click', () => {
    if (traduciendoBatch) return;
    const { faltantes } = obtenerMapaCluster();
    if (!faltantes.length) return;
    const todosMarcados = faltantes.every((f) => seleccionCluster.has(f.code));
    seleccionCluster.clear();
    if (!todosMarcados) faltantes.forEach((f) => seleccionCluster.add(f.code));
    refreshClusterUI();
  });
  $('blClusterGrid')?.addEventListener('click', (e) => {
    if (traduciendoBatch) return;
    const slot = e.target instanceof Element ? e.target.closest('[data-cl-lang]') : null;
    const code = slot?.getAttribute('data-cl-lang') || '';
    if (!code) return;
    const { curLang, porLang } = obtenerMapaCluster();
    if (code === curLang) return;
    if (porLang.has(code)) {
      cargarPost(porLang.get(code));
      onSelectTab?.('redactor');
      return;
    }
    if (seleccionCluster.has(code)) seleccionCluster.delete(code);
    else seleccionCluster.add(code);
    refreshClusterUI();
  });
  $('blBtnVincular')?.addEventListener('click', () => {
    const txt = getVal('blLinkSearch').trim();
    const postNum = Number(txt.match(/#?(\d{5,})/)?.[1] || 0);
    const docId = getVal('blDocId');
    const q = txt.toLowerCase();
    const target = obtenerBlogsLocal().find((b) =>
      b.id !== docId && (postNum ? Number(b.postId) === postNum : b.titulo.toLowerCase().includes(q))
    );
    if (!target) return Notificacion('Elige un artículo de las sugerencias para vincular.', 'info');
    setVal('blLangId', target.langId);
    refreshClusterUI();
    Notificacion(`Vinculado al cluster #${target.postId} (${target.lang.toUpperCase()}).`, 'success');
  });

  $('blLinkSearch')?.addEventListener('focus', async () => {
    const inp = $('blLinkSearch');
    if (!(inp instanceof HTMLInputElement) || inp.dataset.sug === '1') return;
    inp.dataset.sug = '1';
    try {
      const { wiSugerencias } = await import('@widev/sugerencias.js');
      wiSugerencias(inp, {
        sugerencias: () => {
          const docId = getVal('blDocId');
          return obtenerBlogsLocal()
            .filter((b) => b.id !== docId)
            .map((b) => {
              const corto = b.titulo.length > 14 ? `${b.titulo.slice(0, 12).trim()}...` : b.titulo;
              return `#${b.postId} · [${b.lang.toUpperCase()}] ${corto}`;
            });
        },
        maxResultados: 6
      });
    } catch {}
  }, { once: true });
  $('blPanelRedactor')?.addEventListener('submit', (e) => { e.preventDefault(); guardarActual('publicado'); });

  $('blCategoria')?.addEventListener('focus', async () => {
    const inp = $('blCategoria');
    if (!(inp instanceof HTMLInputElement) || inp.dataset.sug === '1') return;
    inp.dataset.sug = '1';
    try {
      const [{ wiSugerencias }, { CATEGORIAS_BLOG }] = await Promise.all([
        import('@widev/sugerencias.js'),
        import('./dataBlogs.js')
      ]);
      wiSugerencias(inp, {
        sugerencias: () => [...new Set([...CATEGORIAS_BLOG, ...obtenerBlogsLocal().map((b) => b.categoria).filter(Boolean)])],
        maxResultados: 6
      });
    } catch {}
  }, { once: true });

  initR2Upload();
  return { cargarPost, guardarActual, refreshClusterUI };
}
