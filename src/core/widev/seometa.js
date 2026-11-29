// src/core/widev/seometa.js
// seometa v11.0: Generador compacto SSG de Schema @graph (Inicio ItemList, Tours TouristTrip+Breadcrumb+FAQPage, listo para futuro BlogPosting)

import { buildRuta } from '@idioma';

const abs = (p = '/', site = '') => (p.startsWith('http') ? p : new URL(p.startsWith('/') ? p : `/${p}`, site).href);

/** @param {{ tours?: any[]; getTourLang?: Function; idioma?: string; ruta?: string; siteUrl?: string; datosApp?: any; appLang?: any }} [opts] */
export function buildInicioSeo({ tours = [], getTourLang = () => ({}), idioma = 'es', ruta = '/', siteUrl = '', datosApp = {}, appLang = {} } = {}) {
  const homeUrl = abs(ruta, siteUrl);
  const activos = (tours || []).filter((x) => x?.activo !== false && x?.slug);
  const itemList = activos.length
    ? {
        '@type': 'ItemList',
        '@id': `${homeUrl}#tours-list`,
        name: datosApp.marca?.nombreComercial || '',
        url: homeUrl,
        itemListOrder: 'https://schema.org/ItemListOrderAscending',
        numberOfItems: activos.length,
        itemListElement: activos.map((tour, i) => {
          const tl = getTourLang(tour, idioma, true) || {};
          const u = abs(buildRuta(`/${tour.slug}`, idioma), siteUrl);
          return {
            '@type': 'ListItem',
            position: i + 1,
            url: u,
            item: {
              '@type': 'TouristTrip',
              '@id': `${u}#trip`,
              name: tl.detalle?.tituloLargo || tl.titulo || tour.slug,
              url: u,
              image: abs(tour.imagen || datosApp.portada?.imagen || '/favicon.ico', siteUrl),
              ...(Number(tour.precios?.usd) > 0 ? { offers: { '@type': 'Offer', price: Number(tour.precios.usd), priceCurrency: 'USD', url: u } } : {})
            }
          };
        })
      }
    : null;
  return {
    imgLcp: datosApp.portada?.imagen || '',
    imagenAlt: appLang.hero?.showcaseTitle || datosApp.marca?.nombreComercial || '',
    schemaExtra: itemList
  };
}

/** @param {{ tour?: any; getTourLang?: Function; idioma?: string; ruta?: string; siteUrl?: string; datosApp?: any; t?: any }} [opts] */
export function buildTourSeo({ tour = {}, getTourLang = () => ({}), idioma = 'es', ruta = '/', siteUrl = '', datosApp = {}, t = {} } = {}) {
  const tl = getTourLang(tour, idioma, true) || {};
  const det = tl.detalle || {};
  const titulo = det.seo?.titulo || tl.titulo || tour.slug;
  const descripcion = det.seo?.descripcion || tl.resumen || '';
  const imagen = tour.imagen || datosApp.portada?.imagen || '';
  const tripUrl = abs(ruta, siteUrl);
  const homeUrl = abs(buildRuta('/', idioma), siteUrl);
  const gal = Array.isArray(tour.galeria) ? tour.galeria.map((g) => g?.src).filter(Boolean) : [];
  const imgs = [...new Set([imagen, ...gal].map((s) => abs(s, siteUrl)).filter(Boolean))];
  const validUntil = `${new Date().getFullYear() + 1}-12-31`;
  const offers = [
    ['USD', tour.precios?.usd],
    ['PEN', tour.precios?.pen]
  ]
    .filter(([, p]) => Number(p) > 0)
    .map(([curr, p]) => ({ '@type': 'Offer', price: Number(p), priceCurrency: curr, availability: 'https://schema.org/InStock', url: tripUrl, priceValidUntil: validUntil }));
  const pasos = Array.isArray(det.itinerario) ? det.itinerario.filter((s) => s?.titulo || s?.fase) : [];
  const faqs = Array.isArray(det.faqs) ? det.faqs.filter((f) => f?.q && f?.a) : [];
  const horas = String(tour.duracion || '').match(/(\d+)\s*h/i)?.[1];

  const nodes = [
    {
      '@type': 'TouristTrip',
      '@id': `${tripUrl}#trip`,
      url: tripUrl,
      inLanguage: idioma,
      name: det.tituloLargo || tl.titulo || tour.slug,
      description: descripcion,
      ...(horas ? { duration: `PT${horas}H` } : {}),
      ...(imgs.length > 1 ? { image: imgs } : imgs[0] ? { image: imgs[0] } : {}),
      touristType: 'Adventure travelers',
      provider: { '@id': `${siteUrl}#organization` },
      ...(pasos.length ? { itinerary: { '@type': 'ItemList', numberOfItems: pasos.length, itemListElement: pasos.map((s, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'TouristAttraction', name: s.titulo || s.fase, ...(s.desc ? { description: s.desc } : {}) } })) } } : {}),
      ...(offers.length > 1 ? { offers } : offers[0] ? { offers: offers[0] } : {}),
      ...(Number(tour.rating) > 0 && Number(tour.reservasQ) > 0 ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: Number(tour.rating), reviewCount: Number(tour.reservasQ) } } : {})
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${tripUrl}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: t.nav?.inicio?.label || 'Inicio', item: homeUrl },
        { '@type': 'ListItem', position: 2, name: t.nav?.tours?.label || 'Tours', item: `${homeUrl}#tours` },
        { '@type': 'ListItem', position: 3, name: tl.titulo || titulo, item: tripUrl }
      ]
    }
  ];
  if (faqs.length) {
    nodes.push({
      '@type': 'FAQPage',
      '@id': `${tripUrl}#faq`,
      inLanguage: idioma,
      mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
    });
  }

  return {
    titulo,
    descripcion,
    keywords: det.seo?.keywords || '',
    imagen,
    imagenAlt: tour.galeria?.[0]?.alt || tl.titulo || titulo,
    imgLcp: gal[0] || imagen,
    schemaExtra: nodes
  };
}

export const setMeta = () => {};
