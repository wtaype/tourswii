// src/feature/acercas/lib/reclamoPdf.js
// Generador PDF Vectorial Legal INDECOPI (Ley N.° 29571 · D.S. N.° 011-2011-PCM · Ley N.° 31435)
// Carga diferida de pdfMake 0.2.7 + vfs_fonts.js desde CDN (0 KB en bundle inicial) · Patrón workwii-web

const PDFMAKE_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.2.7/pdfmake.min.js';
const VFS_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.2.7/vfs_fonts.js';

let _pdfLoader = null;
let _logoCache = null;

function cargarScript(src) {
  return new Promise((resolve, reject) => {
    const prev = document.querySelector(`script[src="${src}"]`);
    if (prev && prev.dataset.loaded === '1') return resolve();
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.crossOrigin = 'anonymous';
    s.onload = () => { s.dataset.loaded = '1'; resolve(); };
    s.onerror = () => reject(new Error(`No se pudo cargar ${src}`));
    document.head.appendChild(s);
  });
}

async function asegurarPdfMake() {
  if (window.pdfMake?.createPdf && window.pdfMake?.vfs) return window.pdfMake;
  if (!_pdfLoader) {
    _pdfLoader = cargarScript(PDFMAKE_URL)
      .then(() => cargarScript(VFS_URL))
      .then(() => {
        if (!window.pdfMake?.createPdf) throw new Error('pdfMake no disponible');
        return window.pdfMake;
      })
      .catch((err) => {
        _pdfLoader = null;
        throw err;
      });
  }
  return _pdfLoader;
}

async function cargarLogoPng(url = '/repowii/logo_full.webp') {
  if (_logoCache) return _logoCache;
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.crossOrigin = 'anonymous';
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = url;
    });
    const maxW = 420;
    const scale = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = '#fdf5e7';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    _logoCache = canvas.toDataURL('image/png');
    return _logoCache;
  } catch {
    return null;
  }
}

function formatearFechaLima(iso = '', isEn = false) {
  const dt = iso ? new Date(iso) : new Date();
  if (Number.isNaN(dt.getTime())) return String(iso || '').slice(0, 10);
  try {
    const f = new Intl.DateTimeFormat(isEn ? 'en-US' : 'es-PE', {
      day: '2-digit', month: 'long', year: 'numeric',
      hour: '2-digit', minute: '2-digit', hour12: true,
      timeZone: 'America/Lima'
    });
    return `${f.format(dt)} (Lima)`;
  } catch {
    return dt.toISOString().slice(0, 16).replace('T', ' ');
  }
}

const clean = (v, fb = '—') => {
  const s = String(v ?? '').trim();
  return s || fb;
};

const kvTable = (pairs) => ({
  table: {
    widths: ['34%', '66%'],
    body: pairs
      .filter(Boolean)
      .map(([k, v], i) => [
        { text: k, bold: true, fontSize: 8.5, color: '#64748b', fillColor: i % 2 ? '#fafbfc' : '#ffffff', margin: [8, 3.5, 6, 3.5] },
        { text: v, fontSize: 8.8, color: '#0f2537', fillColor: i % 2 ? '#fafbfc' : '#ffffff', margin: [6, 3.5, 8, 3.5] }
      ])
  },
  layout: {
    hLineWidth: (i, node) => (i === 0 || i === node.table.body.length ? 0.6 : 0.4),
    vLineWidth: (i, node) => (i === 0 || i === node.table.widths.length ? 0.6 : 0),
    hLineColor: () => '#e2e8f0',
    vLineColor: () => '#e2e8f0'
  }
});

const sectionTitle = (txt) => ({
  text: String(txt).toUpperCase(),
  fontSize: 8,
  bold: true,
  color: '#0f2537',
  characterSpacing: 0.7,
  margin: [0, 9, 0, 3]
});

export async function descargarReclamoPdf(entry = {}, prov = {}) {
  const pdfMake = await asegurarPdfMake();
  const logoData = await cargarLogoPng('/repowii/logo_full.webp');
  const isEn = prov.idioma === 'en';
  const codigo = clean(entry.codigo, `REC-${new Date().getFullYear()}`);
  const tipo = String(entry.tipoReclamo || 'Reclamo').toUpperCase();
  const fechaTxt = formatearFechaLima(entry.fecha, isEn);
  const montoTxt = entry.monto ? `${clean(entry.moneda, 'USD')} ${Number(entry.monto).toFixed(2)}` : (isEn ? 'Not specified' : 'No especificado');

  const L = isEn ? {
    sheet: 'COMPLAINT SHEET',
    legalBar: 'VIRTUAL COMPLAINTS BOOK  ·  PERU LAW NO. 29571  ·  D.S. NO. 011-2011-PCM  ·  LAW NO. 31435',
    s1: '1. Provider Identification',
    brand: 'Brand / Trade Name', addr: 'Virtual Address', mail: 'Official Email', phone: 'Direct Support',
    s2: '2. Consumer Identification',
    name: 'Full Name / Company', doc: 'ID Document', contact: 'Phone / Email', dom: 'Home Address', tutor: 'Parent / Guardian',
    s3: '3. Contracted Tour or Service',
    kind: 'Service Type', serv: 'Tour / Experience', amount: 'Claimed Amount',
    s4: '4. Claim / Grievance Details',
    recType: 'Record Type', detail: 'Description of Events', req: 'Requested Resolution',
    deadlineT: 'STATUTORY RESPONSE DEADLINE',
    deadlineB: 'In accordance with Law No. 31435, the provider must deliver a reasoned reply within a maximum of 15 non-extendable business days from the date of submission.',
    decl: 'The consumer confirms that the declared information is accurate and authorizes notification through the registered contact channels. Keep this PDF as your official receipt.',
    foot: `Official receipt · ${codigo} · Generated by ${clean(prov.nombre, 'Sand Board Evolution')}`,
    page: (p, c) => `Page ${p} of ${c}`
  } : {
    sheet: 'HOJA DE RECLAMACIÓN',
    legalBar: 'LIBRO DE RECLAMACIONES VIRTUAL  ·  LEY N.° 29571  ·  D.S. N.° 011-2011-PCM  ·  LEY N.° 31435',
    s1: '1. Identificación del Proveedor',
    brand: 'Razón / Nombre Comercial', addr: 'Domicilio / Base Oficial', mail: 'Correo Oficial', phone: 'Atención Directa',
    s2: '2. Identificación del Consumidor Reclamante',
    name: 'Nombre Completo / Razón Social', doc: 'Documento de Identidad', contact: 'Teléfono / Correo', dom: 'Domicilio Actual', tutor: 'Padre, Madre o Tutor',
    s3: '3. Identificación del Bien o Servicio Contratado',
    kind: 'Tipo de Servicio', serv: 'Tour / Experiencia', amount: 'Monto Reclamado',
    s4: '4. Detalle de la Reclamación o Queja',
    recType: 'Tipo de Registro', detail: 'Detalle de los hechos', req: 'Pedido concreto del consumidor',
    deadlineT: 'PLAZO LEGAL DE RESPUESTA',
    deadlineB: 'Conforme a la Ley N.° 31435, el proveedor emitirá una respuesta motivada en un plazo máximo de 15 días hábiles improrrogables contados desde la fecha de registro.',
    decl: 'El consumidor declara que los datos consignados son veraces y autoriza la comunicación por los canales indicados. Conserve este PDF como constancia oficial de recepción.',
    foot: `Constancia oficial · ${codigo} · ${clean(prov.nombre, 'Sand Board Evolution')}`,
    page: (p, c) => `Página ${p} de ${c}`
  };

  const headerLeft = logoData
    ? { image: logoData, fit: [152, 48], margin: [0, 2, 0, 0] }
    : { text: clean(prov.nombre, 'Sand Board Evolution'), bold: true, fontSize: 16, color: '#0f2537', margin: [0, 10, 0, 0] };

  const content = [
    // Banda superior sólida naranja
    { canvas: [{ type: 'rect', x: 0, y: 0, w: 515, h: 4, color: '#e07b00' }], margin: [0, 0, 0, 0] },
    // Cabecera crema arena sin bordes visibles con logo_full.webp
    {
      table: {
        widths: ['*', 190],
        body: [[
          { stack: [headerLeft], fillColor: '#fdf5e7', margin: [14, 9, 10, 9] },
          {
            stack: [
              { text: L.sheet, fontSize: 7.5, bold: true, color: '#9a3412', characterSpacing: 0.9, alignment: 'right' },
              { text: codigo, fontSize: 15, bold: true, color: '#0f2537', alignment: 'right', margin: [0, 2, 0, 2] },
              { text: fechaTxt, fontSize: 7.5, color: '#64748b', alignment: 'right' }
            ],
            fillColor: '#fdf5e7',
            margin: [8, 9, 14, 9]
          }
        ]]
      },
      layout: {
        hLineWidth: (i) => (i === 1 ? 0.8 : 0),
        vLineWidth: () => 0,
        hLineColor: () => '#efe2cb'
      }
    },
    // Banda normativa INDECOPI
    {
      table: {
        widths: ['*'],
        body: [[{ text: L.legalBar, fontSize: 6.8, bold: true, color: '#ffffff', characterSpacing: 0.4, alignment: 'center', fillColor: '#0f2537', margin: [8, 5, 8, 5] }]]
      },
      layout: 'noBorders',
      margin: [0, 0, 0, 6]
    },
    // Sección 1: Proveedor
    sectionTitle(L.s1),
    kvTable([
      [L.brand, clean(prov.nombre, 'Sand Board Evolution')],
      [L.addr, clean(prov.dir, 'Hospedaje Hawka · Huacachina, Ica, Perú')],
      prov.correo ? [L.mail, clean(prov.correo)] : null,
      [L.phone, prov.wa ? `+${String(prov.wa).replace(/^\+/, '')}` : 'WhatsApp Oficial']
    ]),
    // Sección 2: Consumidor
    sectionTitle(L.s2),
    kvTable([
      [L.name, clean(entry.nombre)],
      [L.doc, `${clean(entry.tipoDoc, 'DNI')} ${clean(entry.documento)}`],
      [L.contact, `${clean(entry.telefono)}  ·  ${clean(entry.correo)}`],
      [L.dom, clean(entry.direccion)],
      (entry.esMenor && entry.tutor) ? [L.tutor, clean(entry.tutor)] : null
    ]),
    // Sección 3: Servicio
    sectionTitle(L.s3),
    kvTable([
      [L.kind, clean(entry.bienTipo)],
      [L.serv, clean(entry.servicio)],
      [L.amount, montoTxt]
    ]),
    // Sección 4: Detalle y pedido
    sectionTitle(L.s4),
    {
      table: {
        widths: ['34%', '66%'],
        body: [[
          { text: L.recType, bold: true, fontSize: 8.5, color: '#64748b', fillColor: '#fef2f2', margin: [8, 5, 6, 5] },
          { text: tipo, bold: true, fontSize: 9.5, color: '#991b1b', fillColor: '#fef2f2', margin: [6, 5, 8, 5] }
        ]]
      },
      layout: {
        hLineWidth: () => 0.6,
        vLineWidth: (i) => (i === 0 || i === 2 ? 0.6 : 0),
        hLineColor: () => '#fecaca',
        vLineColor: () => '#fecaca'
      },
      margin: [0, 0, 0, 6]
    },
    {
      table: {
        widths: ['*'],
        body: [[
          {
            stack: [
              { text: L.detail.toUpperCase(), fontSize: 7.2, bold: true, color: '#64748b', characterSpacing: 0.6, margin: [0, 0, 0, 3] },
              { text: clean(entry.detalle), fontSize: 9, color: '#0f172a', lineHeight: 1.35 }
            ],
            fillColor: '#f8fafc',
            margin: [10, 6, 10, 6]
          }
        ]]
      },
      layout: { hLineWidth: () => 0.6, vLineWidth: () => 0.6, hLineColor: () => '#e2e8f0', vLineColor: () => '#e2e8f0' },
      margin: [0, 0, 0, 5]
    },
    {
      table: {
        widths: ['*'],
        body: [[
          {
            stack: [
              { text: L.req.toUpperCase(), fontSize: 7.2, bold: true, color: '#64748b', characterSpacing: 0.6, margin: [0, 0, 0, 3] },
              { text: clean(entry.pedido), fontSize: 9, color: '#0f172a', lineHeight: 1.35 }
            ],
            fillColor: '#f8fafc',
            margin: [10, 6, 10, 6]
          }
        ]]
      },
      layout: { hLineWidth: () => 0.6, vLineWidth: () => 0.6, hLineColor: () => '#e2e8f0', vLineColor: () => '#e2e8f0' },
      margin: [0, 0, 0, 8]
    },
    // Plazo legal 15 días hábiles
    {
      table: {
        widths: [4, '*'],
        body: [[
          { text: '', fillColor: '#16a34a' },
          {
            stack: [
              { text: L.deadlineT, fontSize: 7.5, bold: true, color: '#15803d', characterSpacing: 0.6, margin: [0, 0, 0, 2] },
              { text: L.deadlineB, fontSize: 8.5, color: '#064e3b', lineHeight: 1.3 }
            ],
            fillColor: '#ecfdf5',
            margin: [10, 6, 10, 6]
          }
        ]]
      },
      layout: {
        hLineWidth: () => 0.6,
        vLineWidth: (i) => (i === 0 || i === 2 ? 0.6 : 0),
        hLineColor: () => '#86efac',
        vLineColor: () => '#86efac'
      },
      margin: [0, 0, 0, 8]
    },
    { text: L.decl, fontSize: 7.3, color: '#64748b', italics: true, lineHeight: 1.3 }
  ];

  const docDefinition = {
    pageSize: 'A4',
    pageMargins: [40, 26, 40, 34],
    info: {
      title: `${L.sheet} ${codigo}`,
      author: clean(prov.nombre, 'Sand Board Evolution'),
      subject: L.legalBar
    },
    defaultStyle: { font: 'Roboto', lineHeight: 1.25 },
    footer: (currentPage, pageCount) => ({
      columns: [
        { text: L.foot, fontSize: 7.2, color: '#94a3b8' },
        { text: L.page(currentPage, pageCount), fontSize: 7.2, color: '#94a3b8', alignment: 'right' }
      ],
      margin: [40, 10, 40, 0]
    }),
    content
  };

  const safeName = codigo.replace(/[^A-Za-z0-9-]+/g, '-');
  pdfMake.createPdf(docDefinition).download(`Hoja-Reclamacion-${safeName}.pdf`);
}
