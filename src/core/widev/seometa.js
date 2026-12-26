// src/core/widev/seometa.js
// seometa v12.0: Generador agnóstico SSG de Schema @graph (TouristTrip+Product, Offer+StrikethroughPrice, MerchantReturnPolicy, Reviews D1, FAQPage)

import { buildRuta } from '@idioma';

const abs = (p = '/', site = '') => (p.startsWith('http') ? p : new URL(p.startsWith('/') ? p : `/${p}`, site).href);

const buildReturnPolicy = (pol = {}) => {
  const days = Number(pol?.days || 0);
  if (days <= 0) return null;
  return {
    '@type': 'MerchantReturnPolicy',
    ...(pol.country ? { applicableCountry: pol.country } : {}),
    returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
    merchantReturnDays: days,
    returnFees: 'https://schema.org/FreeReturn'
  };
};

const buildOffers = ({ tour = {}, url = '', validUntil = '', politica = {} } = {}) => {
  const usd = Number(tour.precios?.usd || 0);
  const pen = Number(tour.precios?.pen || 0);
  const days = tour.cancelHoras !== undefined
    ? (Number(tour.cancelHoras) > 0 ? Math.max(1, Math.round(Number(tour.cancelHoras) / 24)) : 0)
    : Number(politica?.days || 0);
  const policy = buildReturnPolicy({ ...politica, days });
  const maxRefUsd = (Array.isArray(tour.plataformas) ? tour.plataformas : [])
    .filter((p) => p && p.activo !== false && p.url && Number(p.precioRef) > usd)
    .reduce((mx, p) => Math.max(mx, Number(p.precioRef)), Number(tour.precioBaseUsd || 0));

  return [
    ['USD', usd],
    ['PEN', pen]
  ]
    .filter(([, p]) => p > 0)
    .map(([curr, p]) => {
      const strike =
        curr === 'USD' && maxRefUsd > p
          ? maxRefUsd
          : curr === 'PEN' && Number(tour.precioBasePen || 0) > p
            ? Number(tour.precioBasePen)
            : curr === 'PEN' && maxRefUsd > usd && usd > 0
              ? Math.round((maxRefUsd * p) / usd)
              : 0;
      return {
        '@type': 'Offer',
        price: p,
        priceCurrency: curr,
        availability: tour.agotado ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
        url,
        priceValidUntil: tour.promoFin || validUntil,
        ...(policy ? { hasMerchantReturnPolicy: policy } : {}),
        ...(strike > p
          ? { priceSpecification: { '@type': 'PriceSpecification', priceType: 'https://schema.org/StrikethroughPrice', price: strike, priceCurrency: curr } }
          : {})
      };
    });
};

const buildReviewNodes = (reviews = []) =>
  (Array.isArray(reviews) ? reviews : [])
    .filter((r) => r?.autorNombre && r?.comentario)
    .slice(0, 3)
    .map((r) => ({
      '@type': 'Review',
      author: { '@type': 'Person', name: r.autorNombre },
      ...(r.creado ? { datePublished: String(r.creado).slice(0, 10) } : {}),
      reviewBody: r.comentario,
      reviewRating: { '@type': 'Rating', ratingValue: Number(r.rating || 5), bestRating: 5, worstRating: 1 }
    }));

const buildTripProduct = ({ tour = {}, tl = {}, url = '', idioma = 'es', siteUrl = '', imgs = [], validUntil = '', politica = {}, resRev = null, reviews = [], touristType = '', itinerary = [] } = {}) => {
  const det = tl.detalle || {};
  const desc = det.seo?.descripcion || tl.resumen || '';
  const offers = buildOffers({ tour, url, validUntil, politica });
  const revTotal = Number(resRev?.total || 0);
  const revProm = Number(resRev?.promedio || 0);
  const revNodes = revTotal > 0 ? buildReviewNodes(reviews) : [];
  const durM = String(tour.duracion || '').match(/(?:(\d+)\s*h)?\s*(?:(\d+)\s*m)?/i);
  const durIso = durM && (durM[1] || durM[2])
    ? `PT${durM[1] ? `${durM[1]}H` : ''}${durM[2] ? `${durM[2]}M` : ''}`
    : '';

  return {
    '@type': ['TouristTrip', 'Product'],
    '@id': `${url}#trip`,
    url,
    inLanguage: idioma,
    name: det.tituloLargo || tl.titulo || tour.slug,
    ...(desc ? { description: desc } : {}),
    ...(tour.slug ? { sku: tour.slug } : {}),
    ...(durIso ? { duration: durIso } : {}),
    ...(imgs.length > 1 ? { image: imgs } : imgs[0] ? { image: imgs[0] } : {}),
    ...(touristType ? { touristType } : {}),
    brand: { '@id': `${siteUrl}#organization` },
    provider: { '@id': `${siteUrl}#organization` },
    ...(itinerary.length ? { itinerary: { '@type': 'ItemList', numberOfItems: itinerary.length, itemListElement: itinerary.map((s, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'TouristAttraction', name: s.titulo || s.fase, ...(s.desc ? { description: s.desc } : {}) } })) } } : {}),
    ...(offers.length > 1 ? { offers } : offers[0] ? { offers: offers[0] } : {}),
    ...(revTotal > 0 && revProm > 0 ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: revProm, reviewCount: revTotal, bestRating: 5, worstRating: 1 } } : {}),
    ...(revNodes.length ? { review: revNodes } : {})
  };
};

const buildFaqNode = (faqs = [], id = '', idioma = 'es') => {
  const valid = (Array.isArray(faqs) ? faqs : []).filter((f) => f?.q && f?.a);
  if (!valid.length) return null;
  return {
    '@type': 'FAQPage',
    '@id': id,
    inLanguage: idioma,
    mainEntity: valid.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
  };
};

/** @param {{ tours?: any[]; getTourLang?: Function; idioma?: string; ruta?: string; siteUrl?: string; datosApp?: any; appLang?: any; reviewsResumen?: Record<string, any>; faqs?: any[]; politica?: any; touristType?: string }} [opts] */
export function buildInicioSeo({ tours = [], getTourLang = () => ({}), idioma = 'es', ruta = '/', siteUrl = '', datosApp = {}, appLang = {}, reviewsResumen = {}, faqs = [], politica = {}, touristType = '' } = {}) {
  const homeUrl = abs(ruta, siteUrl);
  const validUntil = `${new Date().getFullYear() + 1}-12-31`;
  const activos = (tours || []).filter((x) => x?.activo !== false && x?.slug);
  const nodes = [];

  if (activos.length) {
    nodes.push({
      '@type': 'ItemList',
      '@id': `${homeUrl}#tours-list`,
      name: datosApp.marca?.nombreComercial || '',
      url: homeUrl,
      itemListOrder: 'https://schema.org/ItemListOrderAscending',
      numberOfItems: activos.length,
      itemListElement: activos.map((tour, i) => {
        const tl = getTourLang(tour, idioma, true) || {};
        const u = abs(buildRuta(`/${tour.slug}`, idioma), siteUrl);
        const img = abs(tour.imagen || datosApp.portada?.imagen || '/favicon.ico', siteUrl);
        return {
          '@type': 'ListItem',
          position: i + 1,
          url: u,
          item: buildTripProduct({ tour, tl, url: u, idioma, siteUrl, imgs: [img], validUntil, politica, resRev: reviewsResumen[tour.slug], touristType })
        };
      })
    });
  }

  const faqNode = buildFaqNode(faqs, `${homeUrl}#faq`, idioma);
  if (faqNode) nodes.push(faqNode);

  return {
    imgLcp: datosApp.portada?.imagen || '',
    imagenAlt: appLang.hero?.showcaseTitle || datosApp.marca?.nombreComercial || '',
    schemaExtra: nodes.length ? nodes : null
  };
}

/** @param {{ tour?: any; getTourLang?: Function; idioma?: string; ruta?: string; siteUrl?: string; datosApp?: any; t?: any; reviewsResumen?: Record<string, any>; reviewsPublicas?: Record<string, any[]>; politica?: any; touristType?: string }} [opts] */
export function buildTourSeo({ tour = {}, getTourLang = () => ({}), idioma = 'es', ruta = '/', siteUrl = '', datosApp = {}, t = {}, reviewsResumen = {}, reviewsPublicas = {}, politica = {}, touristType = '' } = {}) {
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
  const pasos = Array.isArray(det.itinerario) ? det.itinerario.filter((s) => s?.titulo || s?.fase) : [];

  const nodes = [
    buildTripProduct({
      tour,
      tl,
      url: tripUrl,
      idioma,
      siteUrl,
      imgs,
      validUntil,
      politica,
      resRev: reviewsResumen[tour.slug],
      reviews: reviewsPublicas[tour.slug],
      touristType,
      itinerary: pasos
    }),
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

  const faqNode = buildFaqNode(det.faqs, `${tripUrl}#faq`, idioma);
  if (faqNode) nodes.push(faqNode);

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

export function buildReservarSeo({ idioma = 'es', ruta = '/reservar/', siteUrl = '', datosApp = {}, t = {}, titulo = '', descripcion = '' } = {}) {
  const url = abs(ruta, siteUrl);
  const homeUrl = abs(buildRuta('/', idioma), siteUrl);
  const brand = datosApp.marca?.nombreComercial || '';
  return {
    titulo: brand ? `${titulo} | ${brand}` : titulo,
    descripcion,
    imagen: datosApp.portada?.imagen || '',
    imgLcp: datosApp.portada?.imagen || '',
    schemaExtra: [
      { '@type': 'WebPage', '@id': `${url}#webpage`, url, inLanguage: idioma, name: titulo, description: descripcion, isPartOf: { '@id': `${siteUrl}#website` } },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t.nav?.inicio?.label || 'Inicio', item: homeUrl },
          { '@type': 'ListItem', position: 2, name: t.cta?.reservar || titulo, item: url }
        ]
      }
    ]
  };
}

export function buildBlogSeo({ post = {}, idioma = 'es', ruta = '/', siteUrl = '', datosApp = {}, t = {} } = {}) {
  const url = abs(ruta, siteUrl);
  const homeUrl = abs(buildRuta('/', idioma), siteUrl);
  const brand = datosApp.marca?.nombreComercial || '';
  const tituloBase = String(post.titulo || post.slug || '').trim();
  const titulo = brand ? `${tituloBase} | ${brand}` : tituloBase;
  const descripcion = String(post.descripcion || '').trim();
  const keywords = Array.isArray(post.keywords) ? post.keywords.join(', ') : String(post.keywords || '');
  const imagen = String(post.imagen || datosApp.portada?.imagen || '').trim();
  const imagenAlt = String(post.imagenAlt || tituloBase).trim();
  const imgAbs = imagen ? abs(imagen, siteUrl) : '';
  const fechaPub = String(post.fecha || '').replace(/\//g, '-').slice(0, 10);
  const fechaMod = String(post.actualizado || fechaPub).slice(0, 10);
  const autor = String(post.autor || brand || '').trim();
  const wordCount = Number(post.palabras) || String(post.md || '').replace(/<[^>]*>|```[\s\S]*?```|[#*_~`>[\]()!|]/g, ' ').trim().split(/\s+/).filter(Boolean).length;
  const lecturaMin = Math.max(1, Number(post.lecturaMin || Math.ceil(wordCount / 200)) || 1);

  return {
    titulo,
    descripcion,
    keywords,
    imagen,
    imagenAlt,
    imgLcp: imagen,
    ogType: 'article',
    metaArticulo: {
      publishedTime: fechaPub,
      modifiedTime: fechaMod,
      section: post.categoria || ''
    },
    schemaExtra: [
      {
        '@type': 'BlogPosting',
        '@id': `${url}#article`,
        mainEntityOfPage: { '@type': 'WebPage', '@id': url },
        url,
        inLanguage: idioma,
        headline: tituloBase,
        ...(descripcion ? { description: descripcion } : {}),
        ...(wordCount > 0 ? { wordCount, timeRequired: `PT${lecturaMin}M` } : {}),
        ...(imgAbs ? { image: { '@type': 'ImageObject', url: imgAbs, caption: imagenAlt, width: 1200, height: 675 } } : {}),
        ...(fechaPub ? { datePublished: fechaPub } : {}),
        ...(fechaMod ? { dateModified: fechaMod } : {}),
        ...(post.categoria ? { articleSection: post.categoria } : {}),
        ...(Array.isArray(post.tags) && post.tags.length ? { keywords: post.tags.join(', ') } : {}),
        ...(autor ? { author: { '@type': 'Person', name: autor } } : {}),
        publisher: { '@id': `${siteUrl}#organization` }
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t.nav?.inicio?.label || 'Inicio', item: homeUrl },
          { '@type': 'ListItem', position: 2, name: t.nav?.blogs?.label || 'Blogs', item: abs(buildRuta('/blogs', idioma), siteUrl) },
          { '@type': 'ListItem', position: 3, name: tituloBase, item: url }
        ]
      }
    ]
  };
}

export const setMeta = () => {};
