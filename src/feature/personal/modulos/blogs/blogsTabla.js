// src/feature/personal/modulos/blogs/blogsTabla.js
// 📋 Lista de Publicaciones (/personal/blogs): Filtros Idioma/Categoría, Cluster, Pin, Export JSON
import { Notificacion } from '@widev/mensajes.js';
import { wiConfirmar } from '@widev/confirmar.js';
import { wiSpin } from '@widev/spin.js';
import {
  CATEGORIAS_BLOG,
  IDIOMAS_BLOG,
  eliminarBlog,
  guardarBlog,
  obtenerBlogsLocal,
  sincronizarBlogsD1
} from './dataBlogs.js';

const $ = (id) => document.getElementById(id);
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function createTablaController({ onEditPost }) {
  let langFiltro = 'todos';

  const renderLangPills = (lista) => {
    const wrap = $('blLangPills');
    if (!wrap) return;
    const langsConPosts = Array.from(new Set(lista.map((b) => b.lang)));
    const pills = [
      `<button type="button" class="bl-lang-pill ${langFiltro === 'todos' ? 'is-on' : ''}" data-lang-f="todos">Todos (${lista.length})</button>`,
      ...IDIOMAS_BLOG
        .filter((l) => langsConPosts.includes(l.code))
        .map((l) => {
          const n = lista.filter((b) => b.lang === l.code).length;
          return `<button type="button" class="bl-lang-pill ${langFiltro === l.code ? 'is-on' : ''}" data-lang-f="${l.code}"><span class="bl-flag">${l.banderaSvg || ''}</span><span>${esc(l.label)} (${n})</span></button>`;
        })
    ];
    wrap.innerHTML = pills.join('');
  };

  const renderTabla = () => {
    const lista = obtenerBlogsLocal();
    renderLangPills(lista);

    const tabCnt = $('blTabCount');
    if (tabCnt) tabCnt.textContent = String(lista.length);

    const q = ($('blSearch') instanceof HTMLInputElement ? $('blSearch').value : '').trim().toLowerCase();
    const catSel = $('blCatFilter');
    let cat = catSel instanceof HTMLSelectElement ? catSel.value : 'todas';
    if (catSel instanceof HTMLSelectElement) {
      const cats = [...new Set([...CATEGORIAS_BLOG, ...lista.map((b) => b.categoria).filter(Boolean)])];
      const optsHtml = `<option value="todas">Todas las categorías</option>` + cats.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
      if (catSel.dataset.cats !== cats.join('|')) {
        catSel.dataset.cats = cats.join('|');
        catSel.innerHTML = optsHtml;
        catSel.value = cats.includes(cat) ? cat : 'todas';
        cat = catSel.value;
      }
    }

    const filtrados = lista.filter((b) => {
      if (langFiltro !== 'todos' && b.lang !== langFiltro) return false;
      if (cat !== 'todas' && b.categoria !== cat) return false;
      if (q) {
        const hay = `${b.titulo} ${b.postId} ${b.slug} ${b.categoria}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const badge = $('blListaBadge');
    if (badge) badge.textContent = `${filtrados.length} ${filtrados.length === 1 ? 'publicación' : 'publicaciones'}`;

    const tbody = $('blTablaBody');
    if (!tbody) return;

    if (!filtrados.length) {
      tbody.innerHTML = `<tr><td colspan="7" class="bl-empty-td">Sin artículos con este filtro.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtrados.map((b) => {
      const url = `/${b.lang === 'es' ? '' : `${b.lang}/`}${b.slug}/`;
      const langMeta = IDIOMAS_BLOG.find((l) => l.code === b.lang);
      const langTxt = langMeta ? `${langMeta.nombre} (${langMeta.label})` : b.lang.toUpperCase();
      const rawTs = b.actualizado || b.creado;
      const dObj = rawTs ? new Date(/^\d+$/.test(String(rawTs)) ? Number(rawTs) : String(rawTs)) : null;
      const horaTxt = dObj && !Number.isNaN(dObj.getTime()) ? dObj.toTimeString().slice(0, 8) : '';
      const hermanos = lista.filter((h) => h.langId === b.langId && h.id !== b.id);
      const clHtml = hermanos.length
        ? hermanos.map((h) => {
            const hm = IDIOMAS_BLOG.find((l) => l.code === h.lang);
            return `<button type="button" class="bl-cl-chip" data-bl-act="edit" data-id="${esc(h.id)}"><span class="bl-flag">${hm?.banderaSvg || ''}</span><span>${esc(h.lang.toUpperCase())} #${h.postId}</span></button>`;
          }).join('')
        : '<span class="bl-muted-xs">Sin enlaces</span>';

      return `<tr>
        <td>
          <div class="bl-row-art">
            <img src="${esc(b.imagen)}" alt="" width="58" height="40" loading="lazy" />
            <div>
              <strong>${esc(b.titulo)}</strong>
              <div class="bl-row-sub">
                <span class="bl-id-tag">#${b.postId}</span>
                ${!b.actualizado ? '<span class="bl-id-tag">Semilla</span>' : ''}
                ${b.tourId ? `<span class="bl-id-tag">Tour #${b.tourId}</span>` : ''}
                <code>${esc(url)}</code>
              </div>
            </div>
          </div>
        </td>
        <td>
          <div class="bl-row-langs">
            <span class="bl-lang-chip is-${esc(b.lang)}"><span class="bl-flag">${langMeta?.banderaSvg || ''}</span><span>${esc(langTxt)}</span></span>
            <div class="bl-cluster-row">${clHtml}</div>
          </div>
        </td>
        <td>
          <div class="bl-fecha-col bl-mono">
            <span><i class="fa-regular fa-calendar" aria-hidden="true"></i> ${esc(b.fecha)}</span>
            ${horaTxt ? `<small><i class="fa-regular fa-clock" aria-hidden="true"></i> ${esc(horaTxt)}</small>` : ''}
          </div>
        </td>
        <td>
          <span class="bl-metric-td" data-views-slug="${esc(b.slug)}"><i class="fa-solid fa-eye" aria-hidden="true"></i> <b>${Number(b.vistas || 0)}</b></span>
        </td>
        <td>
          <span class="bl-metric-td is-like" data-likes-slug="${esc(b.slug)}"><i class="fa-solid fa-heart" aria-hidden="true"></i> <b>${Number(b.likes || 0)}</b></span>
        </td>
        <td>
          <span class="bl-st-pill ${b.activo ? 'is-pub' : 'is-draft'}">${b.activo ? 'publicado' : 'borrador'}</span>
        </td>
        <td>
          <div class="bl-row-acts">
            <button type="button" class="bl-act is-edit" data-bl-act="edit" data-id="${esc(b.id)}">
              <i class="fa-solid fa-pen-to-square" aria-hidden="true"></i>
              <span>Editar</span>
            </button>
            <button type="button" class="bl-act ${b.pin ? 'is-pin' : ''}" data-bl-act="pin" data-id="${esc(b.id)}" data-witip="Fijar arriba"><i class="fa-solid fa-thumbtack" aria-hidden="true"></i></button>
            <button type="button" class="bl-act is-del" data-bl-act="del" data-id="${esc(b.id)}" data-witip="Eliminar artículo"><i class="fa-solid fa-trash" aria-hidden="true"></i></button>
          </div>
        </td>
      </tr>`;
    }).join('');
  };

  $('blSearch')?.addEventListener('input', renderTabla);
  $('blCatFilter')?.addEventListener('change', renderTabla);
  $('blLangPills')?.addEventListener('click', (e) => {
    const b = e.target instanceof Element ? e.target.closest('[data-lang-f]') : null;
    if (!b) return;
    langFiltro = b.getAttribute('data-lang-f') || 'todos';
    renderTabla();
  });

  $('blTablaBody')?.addEventListener('click', async (e) => {
    const btn = e.target instanceof Element ? e.target.closest('[data-bl-act]') : null;
    if (!btn) return;
    const act = btn.getAttribute('data-bl-act');
    const id = btn.getAttribute('data-id') || '';
    const lista = obtenerBlogsLocal();
    const post = lista.find((x) => x.id === id);
    if (!post) return;

    if (act === 'edit') {
      onEditPost?.(post);
      return;
    }
    if (act === 'pin') {
      await guardarBlog({ ...post, pin: !post.pin }, { redeploy: true });
      renderTabla();
      return;
    }
    if (act === 'del') {
      const ok = await wiConfirmar(`¿Eliminar "#${post.postId} ${post.titulo}"?`, {
        titulo: 'Eliminar artículo',
        tipo: 'danger',
        siTexto: 'Sí, eliminar',
        noTexto: 'Cancelar'
      });
      if (ok) {
        await eliminarBlog(post.id, { redeploy: true });
        renderTabla();
      }
    }
  });

  $('blBtnSync')?.addEventListener('click', async () => {
    const btn = $('blBtnSync');
    wiSpin(btn, true, 'Sincronizando...');
    try {
      await sincronizarBlogsD1(true);
      renderTabla();
      Notificacion('Blogs sincronizados desde D1.', 'success');
    } catch {
      Notificacion('Error sincronizando con D1.', 'error');
    } finally {
      wiSpin(btn, false);
    }
  });

  $('blBtnExport')?.addEventListener('click', () => {
    const map = {};
    obtenerBlogsLocal().forEach((b) => { map[b.id] = b; });
    const blob = new Blob([JSON.stringify(map, null, 2)], { type: 'application/json' });
    const a = Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(blob),
      download: 'blogs.json'
    });
    a.click();
    URL.revokeObjectURL(a.href);
    Notificacion('Semilla blogs.json descargada.', 'success');
  });

  return { renderTabla };
}
