// src/semillas/tourswii.js
// 🏜️ Semilla Única White-Label (10 Idiomas Completos) — Sand Board Evolution Huacachina
// Único punto donde vive toda la información inicial del negocio: marca, redes, redesBio,
// tarifas, portada, contacto, ajustes e idiomas (es..ko).
// Cascada en web y panel: 1. Firebase/localStorage -> 2. Esta semilla -> 3. ""

import { id, app, slogan, by, version, linkweb } from '../wii.js';
import {
  STORAGE_KEY,
  EVENTO_APP_ACTUALIZADO,
  WHATSAPP_DEFECTO,
  formatearTarifa,
  buildWaUrl
} from './configurar.js';

export const COLECCION_APP = 'tourswii';
export const DOC_APP_ID = 'principal';
export { STORAGE_KEY, EVENTO_APP_ACTUALIZADO, formatearTarifa, buildWaUrl };

export const CATALOGO_REDES = [
  { id: 'whatsapp', nombre: 'WhatsApp', icono: 'fa-brands fa-whatsapp', prefix: 'https://wa.me/', placeholder: 'https://wa.me/519...' },
  { id: 'instagram', nombre: 'Instagram', icono: 'fa-brands fa-instagram', prefix: 'https://instagram.com/', placeholder: '@usuario o URL' },
  { id: 'tiktok', nombre: 'TikTok', icono: 'fa-brands fa-tiktok', prefix: 'https://tiktok.com/@', placeholder: '@usuario o URL' },
  { id: 'facebook', nombre: 'Facebook', icono: 'fa-brands fa-facebook-f', prefix: 'https://facebook.com/', placeholder: 'pagina o URL' },
  { id: 'youtube', nombre: 'YouTube', icono: 'fa-brands fa-youtube', prefix: 'https://youtube.com/@', placeholder: '@canal o URL' },
  { id: 'maps', nombre: 'Google Maps', icono: 'fa-solid fa-location-dot', prefix: 'https://', placeholder: 'https://maps.google.com/...' },
  { id: 'web', nombre: 'Web Oficial', icono: 'fa-solid fa-globe', prefix: 'https://', placeholder: 'https://...' },
  { id: 'email', nombre: 'Correo', icono: 'fa-solid fa-envelope', prefix: 'mailto:', placeholder: 'contacto@...' }
];

const WHATSAPP = WHATSAPP_DEFECTO;
const CORREO = 'contacto@sandboardhuacachinaevolution.com';
const DIRECCION = 'Av. Ángela Perotti s/n, Balneario de Huacachina 11000, Ica, Perú';
const REFERENCIA = 'Hospedaje Hawka';
const REFERENCIA_IMG = '/repowii/Hawka.webp';
const CHECKIN_HORARIO = '2:50 PM – 3:20 PM';
const MAPS_URL = 'https://maps.google.com/?q=Hospedaje+Hawka+Huacachina+Ica+Peru';
const MAPS_EMBED = 'https://www.google.com/maps?q=Hospedaje+Hawka+Huacachina+Ica+Peru&output=embed';

// Configuración estática de presentación visual del Hero (no viaja a Firestore)
export const HERO_UI = {
  pos: 'center 35%',
  width: 620,
  height: 440,
  perks: [
    { id: 'fogata', icono: 'fa-solid fa-fire' },
    { id: 'coctel', icono: 'fa-solid fa-martini-glass-citrus' },
    { id: 'fotos', icono: 'fa-solid fa-camera' },
    { id: 'grupo', icono: 'fa-solid fa-users' }
  ],
  tarjetas: [
    {
      id: 'diaria',
      tono: 'green',
      badgeIco: 'fa-solid fa-bolt',
      icono: 'fa-brands fa-whatsapp',
      btnCls: 'sb-btn-wa',
      btnIco: 'fa-brands fa-whatsapp'
    },
    {
      id: 'vip',
      tono: 'gold',
      badgeIco: 'fa-solid fa-crown',
      icono: 'fa-solid fa-gem',
      btnCls: 'sb-btn-gold',
      btnIco: 'fa-regular fa-comments'
    }
  ],
  kpis: [
    { id: 'rating', valor: '4.9 / 5.0', icono: 'fa-solid fa-star' },
    { id: 'hd', valor: '100% HD', icono: 'fa-solid fa-camera' },
    { id: 'directo', valor: '0%', icono: 'fa-solid fa-handshake' }
  ]
};

export const tourswii = {
  id: DOC_APP_ID,
  appId: id,
  app,
  nombre: 'Sand Board Evolution',
  subtitulo: 'HUACACHINA · ICA',
  slogan,
  by,
  version,
  linkweb,
  langPrincipal: 'es',
  langs: ['es', 'en', 'pt', 'fr', 'de', 'nl', 'it', 'ja', 'zh', 'ko'],

  // Tab 1 · Fotos & Identidad
  marca: {
    nombreComercial: 'Sand Board Evolution',
    sede: 'HUACACHINA · ICA',
    nombreHeader: 'Sand Board Evolution',
    etiquetaHeader: 'HUACACHINA · ICA',
    nombre: 'Sand Board Evolution',
    subtitulo: 'HUACACHINA · ICA',
    linkweb,
    fechaLanzamiento: '2019-01-11',
    logo: '/repowii/logo.webp',
    logoFull: '/repowii/logo_full.webp',
    favicon: '/favicon.ico',
    icono: 'fa-solid fa-person-snowboarding'
  },

  // Tab 2 · Redes Sociales
  redes: [
    { id: 'whatsapp', nombre: 'WhatsApp', url: `https://wa.me/${WHATSAPP}`, visible: true },
    { id: 'instagram', nombre: 'Instagram', url: 'https://www.instagram.com/sandboard.huacachina.evolution/', visible: true },
    { id: 'maps', nombre: 'Google Maps', url: MAPS_URL, visible: true }
  ],

  // Tab 2 · Tarjeta Link-in-Bio (/redes) únicamente en inglés
  redesBio: {
    img: '/repowii/logo.webp',
    usuario: '@sandboardevolution',
    bio: 'Official sandboard & dune buggy sunset tours in Huacachina, Ica - Peru.',
    metricas: ['4.9★ Google', 'Direct Operator', 'Huacachina, Peru']
  },

  // Tab 3 · Tarifas y Reputación
  tarifas: {
    monedaPrincipal: 'usd',
    usd: 20,
    pen: 70,
    rating: 4.9,
    reservasQ: 688
  },

  // Tab 1 · Portada Principal
  portada: {
    imagen: '/repowii/01_portada_bodyboarding.webp'
  },

  // Tab 4 · Contacto
  contacto: {
    whatsapp: WHATSAPP,
    correo: CORREO,
    direccion: DIRECCION,
    referencia: REFERENCIA,
    referenciaImg: REFERENCIA_IMG,
    checkinHorario: CHECKIN_HORARIO,
    mapsUrl: MAPS_URL,
    mapsEmbed: MAPS_EMBED,
    tripAdvisorUrl: ''
  },
  pagos: 'Yape,Plin,Transferencia,Tarjeta,PayPal,Efectivo USD / S/',

  // Tab 5 · Ajustes (booleanos)
  ajustes: {
    usarIconoHeader: true
  },

  monedas: {
    defecto: 'usd',
    storageKey: 'wimoneda',
    lista: [
      { id: 'usd', label: 'USD', simbolo: '$' },
      { id: 'pen', label: 'S/', simbolo: 'S/' }
    ]
  },

  // 10 Idiomas Completos en Semilla Única (respaldo total 0-dependencias)
  idiomas: {
    es: {
      seo: {
        titulo: 'Sand Board Evolution | Sandboard y Buggy en Huacachina',
        descripcion: 'Reserva directa sin comisiones en Huacachina: bodyboard, sandboard con botas, buggy 4x4 y pícnic al atardecer con fogata, cócteles y fotos HD gratis.',
        keywords: 'sandboard huacachina, buggy huacachina, tubulares ica, tour atardecer huacachina'
      },
      marca: { slogan: 'Tours with you' },
      contacto: {
        horario: 'Lunes a Domingo: 3:00 p.m. (Turno Sunset)',
        direccionNota: 'Al lado de Jaku Coffee · En recepción o dentro de Hawka Café.',
        waMsg: 'Hola Sand Board Evolution, quiero reservar el Tour Bodyboard 3:00 PM'
      },
      hero: {
        badge: 'EXPERIENCIA SUNSET EN HUACACHINA · ICA',
        h1Start: 'Tu Mejor Aventura en Huacachina:',
        h1Highlight: 'Dunas Gigantes & Atardecer Dorado',
        lead1: 'Más de 15,000 viajeros exploraron Huacachina con nosotros: 6 descensos de sandboard y bodyboard en dunas de 120 metros, en tubulares 4x4 con pilotos locales de 10+ años de experiencia.',
        lead2: 'Salida única 3:00 PM para disfrutar el atardecer dorado con buena compañía, música chill, fogata bajo las estrellas, cócteles de cortesía y fotos HD entregadas en el día 100% gratis.',
        showcaseTitle: 'Tour Bodyboard en Dunas',
        showcaseSub: 'Fotos HD y videos incluidos · Fogata & cóctel',
        floatTopLeft: '#1 en Huacachina · Operador Oficial',
        floatTopRight: 'Atardecer 3:00 PM',
        perks: {
          fogata: 'Fogata Nocturna & Música',
          coctel: 'Cócteles de Cortesía (+18)',
          fotos: 'Fotos & Videos HD Gratis',
          grupo: 'Buena Compañía & Tablas Pro'
        },
        tarjetas: {
          diaria: {
            tag: 'TODOS LOS DÍAS · 3:00 PM',
            titulo: 'Salidas Diarias 3:00 PM',
            sub: 'Turno Cumbre Atardecer · Dunas + Sandboard',
            btn: 'Reservar Cupos 3:00 PM',
            waMsg: 'Hola, quiero reservar cupos para la salida de las 3:00 PM'
          },
          vip: {
            tag: 'TOUR PRIVADO · VIP',
            titulo: 'Tour Privado VIP',
            sub: 'Horario flexible a tu medida · Tubular exclusivo',
            btn: 'Cotizar Tour Privado',
            waMsg: 'Hola, deseo cotizar un Tour Privado VIP en Huacachina'
          }
        }
      }
    },

    en: {
      seo: {
        titulo: 'Sand Board Evolution Huacachina — Sunset Buggy & Tours',
        descripcion: 'Official operator in the Huacachina dunes: bodyboard, pro sandboard with boots, sunset glamping, and free HD photos.',
        keywords: 'sandboard huacachina, buggy huacachina, ica desert tour, sunset dunes peru'
      },
      marca: { slogan: 'Tours with you' },
      contacto: {
        horario: 'Monday to Sunday: 3:00 p.m. (Sunset Shift)',
        direccionNota: 'Next to Jaku Coffee · At reception or inside Hawka Café.',
        waMsg: 'Hello Sand Board Evolution, I want to book the 3:00 PM Bodyboard Tour'
      },
      hero: {
        badge: 'SUNSET EXPERIENCE IN HUACACHINA · ICA',
        h1Start: 'Your Best Adventure in Huacachina:',
        h1Highlight: 'Giant Dunes & Golden Sunset',
        lead1: 'Over 15,000 travelers explored Huacachina with us: 6 sandboard and bodyboard descents down 120-meter dunes in 4x4 buggies with local drivers with 10+ years of experience.',
        lead2: 'Single 3:00 PM departure to enjoy the golden sunset with great company, chill music, a desert bonfire under the stars, complimentary cocktails, and same-day HD photos 100% free.',
        showcaseTitle: 'Dune Bodyboard Tour',
        showcaseSub: 'Free HD photos & videos · Bonfire & cocktail',
        floatTopLeft: '#1 in Huacachina · Official Operator',
        floatTopRight: 'Sunset 3:00 PM',
        perks: {
          fogata: 'Night Bonfire & Chill Music',
          coctel: 'Complimentary Cocktails (+18)',
          fotos: 'Free HD Photos & Videos',
          grupo: 'Great Company & Pro Boards'
        },
        tarjetas: {
          diaria: {
            tag: 'EVERY DAY · 3:00 PM',
            titulo: 'Daily Departures 3:00 PM',
            sub: 'Sunset Summit Shift · Dunes + Sandboard',
            btn: 'Book 3:00 PM Spots',
            waMsg: 'Hello, I want to book spots for the 3:00 PM departure'
          },
          vip: {
            tag: 'PRIVATE TOUR · VIP',
            titulo: 'Private VIP Tour',
            sub: 'Flexible schedule · Exclusive private buggy',
            btn: 'Quote Private Tour',
            waMsg: 'Hello, I would like a quote for a Private VIP Tour in Huacachina'
          }
        }
      }
    },

    pt: {
      seo: {
        titulo: 'Sand Board Evolution Huacachina — Buggy e Pôr do Sol',
        descripcion: 'Operadora oficial nas dunas de Huacachina: bodyboard, sandboard pro com botas, glamping no pôr do sol e fotos HD grátis.',
        keywords: 'sandboard huacachina, buggy huacachina, passeio dunas ica, peru'
      },
      marca: { slogan: 'Tours com você' },
      contacto: {
        horario: 'Segunda a Domingo: 15:00 (Turno Sunset)',
        direccionNota: 'Ao lado do Jaku Coffee · Na recepção ou dentro do Hawka Café.',
        waMsg: 'Olá Sand Board Evolution, quero reservar o Tour Bodyboard das 15h00'
      },
      hero: {
        badge: 'EXPERIÊNCIA SUNSET EM HUACACHINA · ICA',
        h1Start: 'Sua Melhor Aventura em Huacachina:',
        h1Highlight: 'Dunas Gigantes & Pôr do Sol Dourado',
        lead1: 'Mais de 15.000 viajantes exploraram Huacachina conosco: 6 descidas de sandboard e bodyboard em dunas de 120 metros, em buggies 4x4 com pilotos locais com mais de 10 anos de experiência.',
        lead2: 'Saída única às 15h00 para curtir o pôr do sol dourado com boa companhia, música chill, fogueira sob as estrelas, drinques de cortesia e fotos HD entregues no mesmo dia 100% grátis.',
        showcaseTitle: 'Tour Bodyboard nas Dunas',
        showcaseSub: 'Fotos HD e vídeos inclusos · Fogueira & drinque',
        floatTopLeft: '#1 em Huacachina · Operador Oficial',
        floatTopRight: 'Pôr do Sol 15h',
        perks: {
          fogata: 'Fogueira Noturna & Música',
          coctel: 'Drinques de Cortesia (+18)',
          fotos: 'Fotos & Vídeos HD Grátis',
          grupo: 'Boa Companhia & Pranchas Pro'
        },
        tarjetas: {
          diaria: {
            tag: 'TODOS OS DIAS · 15:00',
            titulo: 'Saídas Diárias 15:00',
            sub: 'Turno Pôr do Sol · Dunas + Sandboard',
            btn: 'Reservar Vagas 15:00',
            waMsg: 'Olá, quero reservar vagas para a saída das 15h00'
          },
          vip: {
            tag: 'TOUR PRIVADO · VIP',
            titulo: 'Tour Privado VIP',
            sub: 'Horário flexível sob medida · Buggy exclusivo',
            btn: 'Orçar Tour Privado',
            waMsg: 'Olá, gostaria de orçar um Tour Privado VIP em Huacachina'
          }
        }
      }
    },

    fr: {
      seo: {
        titulo: 'Sand Board Evolution Huacachina — Buggy & Dunes',
        descripcion: 'Opérateur officiel dans les dunes de Huacachina : bodyboard, sandboard pro avec bottes, glamping et photos HD gratuites.',
        keywords: 'sandboard huacachina, buggy huacachina, dunes ica, excursion coucher soleil pérou'
      },
      marca: { slogan: 'Tours avec vous' },
      contacto: {
        horario: 'Lundi à Dimanche : 15h00 (Coucher du soleil)',
        direccionNota: 'À côté de Jaku Coffee · À la réception ou dans Hawka Café.',
        waMsg: 'Bonjour Sand Board Evolution, je souhaite réserver le Tour Bodyboard de 15h00'
      },
      hero: {
        badge: 'EXPÉRIENCE SUNSET À HUACACHINA · ICA',
        h1Start: 'Votre Meilleure Aventure à Huacachina :',
        h1Highlight: 'Dunes Géantes & Coucher de Soleil Doré',
        lead1: "Plus de 15 000 voyageurs ont exploré Huacachina avec nous : 6 descentes en sandboard et bodyboard sur des dunes de 120 mètres, en buggy 4x4 avec des pilotes locaux comptant plus de 10 ans d'expérience.",
        lead2: 'Départ unique à 15h00 pour profiter du coucher de soleil doré en bonne compagnie, musique chill, feu de camp sous les étoiles, cocktails offerts et photos HD le jour même 100 % gratuites.',
        showcaseTitle: 'Tour Bodyboard dans les Dunes',
        showcaseSub: 'Photos HD et vidéos incluses · Feu de camp & cocktail',
        floatTopLeft: '#1 à Huacachina · Opérateur Officiel',
        floatTopRight: 'Coucher de soleil 15h',
        perks: {
          fogata: 'Feu de Camp & Musique',
          coctel: 'Cocktails Offerts (+18)',
          fotos: 'Photos & Vidéos HD Gratuites',
          grupo: 'Bonne Ambiance & Planches Pro'
        },
        tarjetas: {
          diaria: {
            tag: 'TOUS LES JOURS · 15h00',
            titulo: 'Départs Quotidiens 15h00',
            sub: 'Créneau Coucher du Soleil · Dunes + Sandboard',
            btn: 'Réserver 15h00',
            waMsg: 'Bonjour, je veux réserver des places pour le départ de 15h00'
          },
          vip: {
            tag: 'CIRCUIT PRIVÉ · VIP',
            titulo: 'Circuit Privé VIP',
            sub: 'Horaire flexible sur mesure · Buggy exclusif',
            btn: 'Devis Circuit Privé',
            waMsg: 'Bonjour, je souhaite un devis pour un Circuit Privé VIP à Huacachina'
          }
        }
      }
    },

    de: {
      seo: {
        titulo: 'Sand Board Evolution Huacachina — Buggy & Sunset',
        descripcion: 'Offizieller Anbieter in den Dünen von Huacachina: Bodyboard, Pro-Sandboard mit Boots, Sunset-Glamping und kostenlose HD-Fotos.',
        keywords: 'sandboard huacachina, buggy huacachina, dünen ica, sonnenuntergang tour peru'
      },
      marca: { slogan: 'Touren mit dir' },
      contacto: {
        horario: 'Montag bis Sonntag: 15:00 Uhr (Sunset-Tour)',
        direccionNota: 'Direkt neben Jaku Coffee · An der Rezeption oder im Hawka Café.',
        waMsg: 'Hallo Sand Board Evolution, ich möchte die Bodyboard-Tour um 15:00 Uhr buchen'
      },
      hero: {
        badge: 'SUNSET-ERLEBNIS IN HUACACHINA · ICA',
        h1Start: 'Dein Bestes Abenteuer in Huacachina:',
        h1Highlight: 'Riesendünen & Goldener Sonnenuntergang',
        lead1: 'Über 15.000 Reisende haben Huacachina mit uns entdeckt: 6 Sandboard- und Bodyboard-Abfahrten auf 120-Meter-Dünen im 4x4-Buggy mit lokalen Fahrern und über 10 Jahren Erfahrung.',
        lead2: 'Einzige Abfahrt um 15:00 Uhr für den goldenen Sonnenuntergang in toller Gesellschaft, Chill-Musik, Lagerfeuer unterm Sternenhimmel, Gratis-Cocktails und kostenlosen HD-Fotos am selben Tag.',
        showcaseTitle: 'Bodyboard-Tour in den Dünen',
        showcaseSub: 'HD-Fotos & Videos inklusive · Lagerfeuer & Cocktail',
        floatTopLeft: '#1 in Huacachina · Offizieller Anbieter',
        floatTopRight: 'Sunset 15:00 Uhr',
        perks: {
          fogata: 'Lagerfeuer & Chill-Musik',
          coctel: 'Gratis-Cocktails (+18)',
          fotos: 'Kostenlose HD-Fotos & Videos',
          grupo: 'Tolle Gruppe & Pro-Boards'
        },
        tarjetas: {
          diaria: {
            tag: 'TÄGLICH · 15:00 UHR',
            titulo: 'Tägliche Abfahrt 15:00 Uhr',
            sub: 'Sonnenuntergangstour · Dünen + Sandboard',
            btn: '15:00 Uhr Buchen',
            waMsg: 'Hallo, ich möchte Plätze für die Abfahrt um 15:00 Uhr reservieren'
          },
          vip: {
            tag: 'PRIVATE TOUR · VIP',
            titulo: 'Private VIP-Tour',
            sub: 'Flexible Uhrzeit · Exklusiver Privat-Buggy',
            btn: 'VIP-Tour Anfragen',
            waMsg: 'Hallo, ich möchte ein Angebot für eine Private VIP-Tour in Huacachina'
          }
        }
      }
    },

    nl: {
      seo: {
        titulo: 'Sand Board Evolution Huacachina — Buggy & Duinen',
        descripcion: "Officiële aanbieder in de duinen van Huacachina: bodyboard, pro sandboard met schoenen, sunset glamping en gratis HD-foto's.",
        keywords: 'sandboard huacachina, buggy huacachina, ica duinen, sunset tour peru'
      },
      marca: { slogan: 'Tours met jou' },
      contacto: {
        horario: 'Maandag t/m zondag: 15:00 uur (Sunset)',
        direccionNota: 'Naast Jaku Coffee · Bij de receptie of in Hawka Café.',
        waMsg: 'Hallo Sand Board Evolution, ik wil de Bodyboard Tour van 15:00 uur boeken'
      },
      hero: {
        badge: 'SUNSET ERVARING IN HUACACHINA · ICA',
        h1Start: 'Jouw Beste Avontuur in Huacachina:',
        h1Highlight: 'Reuzenduinen & Gouden Zonsondergang',
        lead1: "Meer dan 15.000 reizigers verkenden Huacachina met ons: 6 afdalingen met sandboard en bodyboard op duinen van 120 meter in 4x4 buggy's met lokale chauffeurs met 10+ jaar ervaring.",
        lead2: "Enkele afvaart om 15:00 uur voor de gouden zonsondergang met goed gezelschap, chill muziek, kampvuur onder de sterren, gratis cocktails en HD-foto's dezelfde dag 100% gratis.",
        showcaseTitle: 'Duin Bodyboard Tour',
        showcaseSub: "Gratis HD-foto's & video's · Kampvuur & cocktail",
        floatTopLeft: '#1 in Huacachina · Officiële Aanbieder',
        floatTopRight: 'Sunset 15:00',
        perks: {
          fogata: 'Kampvuur & Chill Muziek',
          coctel: 'Gratis Cocktails (+18)',
          fotos: "Gratis HD-Foto's & Video's",
          grupo: 'Gezellige Groep & Pro Boards'
        },
        tarjetas: {
          diaria: {
            tag: 'ELKE DAG · 15:00 UUR',
            titulo: 'Dagelijkse Vertrek 15:00',
            sub: 'Sunset-shift · Duinen + Sandboard',
            btn: 'Boek 15:00 Plekken',
            waMsg: 'Hallo, ik wil plekken reserveren voor het vertrek van 15:00 uur'
          },
          vip: {
            tag: 'PRIVÉTOUR · VIP',
            titulo: 'Privé VIP Tour',
            sub: 'Flexibele tijd op maat · Exclusieve buggy',
            btn: 'Privé Tour Offerte',
            waMsg: 'Hallo, ik wil graag een offerte voor een Privé VIP Tour in Huacachina'
          }
        }
      }
    },

    it: {
      seo: {
        titulo: 'Sand Board Evolution Huacachina — Buggy & Tramonto',
        descripcion: 'Operatore ufficiale tra le dune di Huacachina: bodyboard, sandboard pro con scarponi, glamping al tramonto e foto HD gratuite.',
        keywords: 'sandboard huacachina, buggy huacachina, dune ica, tour tramonto perù'
      },
      marca: { slogan: 'Tour con te' },
      contacto: {
        horario: 'Lunedì a Domenica: 15:00 (Tramonto)',
        direccionNota: 'Accanto a Jaku Coffee · Alla reception o dentro Hawka Café.',
        waMsg: 'Ciao Sand Board Evolution, vorrei prenotare il Tour Bodyboard delle 15:00'
      },
      hero: {
        badge: 'ESPERIENZA TRAMONTO A HUACACHINA · ICA',
        h1Start: 'La Tua Migliore Avventura a Huacachina:',
        h1Highlight: 'Dune Giganti & Tramonto Dorato',
        lead1: 'Oltre 15.000 viaggiatori hanno esplorato Huacachina con noi: 6 discese in sandboard e bodyboard su dune di 120 metri, in buggy 4x4 con piloti locali con più di 10 anni di esperienza.',
        lead2: 'Partenza unica alle 15:00 per godersi il tramonto dorato in ottima compagnia, musica chill, falò sotto le stelle, cocktail in omaggio e foto HD consegnate in giornata 100% gratis.',
        showcaseTitle: 'Tour Bodyboard sulle Dune',
        showcaseSub: 'Foto HD e video inclusi · Falò & cocktail',
        floatTopLeft: '#1 a Huacachina · Operatore Ufficiale',
        floatTopRight: 'Tramonto 15:00',
        perks: {
          fogata: 'Falò Notturno & Musica',
          coctel: 'Cocktail in Omaggio (+18)',
          fotos: 'Foto & Video HD Gratis',
          grupo: 'Ottima Compagnia & Tavole Pro'
        },
        tarjetas: {
          diaria: {
            tag: 'TUTTI I GIORNI · 15:00',
            titulo: 'Partenze Giornaliere 15:00',
            sub: 'Turno Tramonto · Dune + Sandboard',
            btn: 'Prenota Posti 15:00',
            waMsg: 'Ciao, vorrei prenotare dei posti per la partenza delle 15:00'
          },
          vip: {
            tag: 'TOUR PRIVATO · VIP',
            titulo: 'Tour Privato VIP',
            sub: 'Orario flessibile su misura · Buggy esclusivo',
            btn: 'Preventivo Tour Privato',
            waMsg: 'Ciao, vorrei un preventivo per un Tour Privato VIP a Huacachina'
          }
        }
      }
    },

    ja: {
      seo: {
        titulo: 'Sand Board Evolution ワカチナ — 公式サンドボード＆バギー',
        descripcion: 'ワカチナ砂丘の公式ツアー催行会社：ボディボード、プロ仕様ブーツ付きサンドボード、夕日グランピング、HD写真無料。',
        keywords: 'ワカチナ サンドボード, イカ 砂丘バギー, ワカチナ 夕日ツアー, ペルー砂漠'
      },
      marca: { slogan: 'あなたと旅する砂丘ツアー' },
      contacto: {
        horario: '毎日 15:00 出発（サンセットツアー）',
        direccionNota: 'Jaku Coffeeの隣・受付またはHawka Café店内でお尋ねください。',
        waMsg: 'こんにちは、Sand Board Evolutionの15:00ボディボードツアーを予約したいです'
      },
      hero: {
        badge: 'ワカチナ・イカ サンセット体験',
        h1Start: 'ワカチナ最高の砂漠アドベンチャー：',
        h1Highlight: '巨大砂丘＆黄金色のサンセット',
        lead1: 'これまでに15,000人以上の旅行者が参加！経験10年以上の地元ドライバーが運転する4WDバギーで、高さ120mの砂丘をサンドボードとボディボードで6回滑走します。',
        lead2: '15:00発のサンセット限定ツアー。最高の仲間、チルな音楽、星空の下の焚き火、ウェルカムカクテル、当日届くHD写真＆動画がすべて100%無料です。',
        showcaseTitle: '砂丘ボディボードツアー',
        showcaseSub: 'HD写真＆動画無料 · 焚き火＆カクテル付き',
        floatTopLeft: 'ワカチナ No.1 · 公式催行会社',
        floatTopRight: 'サンセット 15:00',
        perks: {
          fogata: '夜の焚き火＆音楽',
          coctel: 'カクテル無料サービス (+18)',
          fotos: 'HD写真＆動画 無料',
          grupo: '楽しい仲間＆プロ仕様ボード'
        },
        tarjetas: {
          diaria: {
            tag: '毎日催行 · 15:00出発',
            titulo: '毎日15:00サンセット便',
            sub: '夕日の絶景コース · 砂丘バギー＋滑走',
            btn: '15:00の席を予約',
            waMsg: 'こんにちは、15:00発のツアーを予約したいです'
          },
          vip: {
            tag: 'プライベート · VIP',
            titulo: 'VIP 貸切ツアー',
            sub: '自由な出発時間 · 専用バギー貸切',
            btn: '貸切ツアーを見積もる',
            waMsg: 'こんにちは、ワカチナのVIP貸切ツアーの見積もりをお願いします'
          }
        }
      }
    },

    zh: {
      seo: {
        titulo: 'Sand Board Evolution 瓦卡奇纳 — 滑沙与日落越野',
        descripcion: '瓦卡奇纳沙丘官方运营团队：趴板滑沙、专业雪地靴立式滑沙、日落沙漠露营及免费高清跟拍。',
        keywords: '瓦卡奇纳 滑沙, 伊卡 越野车, 秘鲁 沙漠日落团, Sand Board Evolution'
      },
      marca: { slogan: '与您同行的沙漠之旅' },
      contacto: {
        horario: '周一至周日：15:00（日落班次）',
        direccionNota: '位于 Jaku Coffee 旁 · 前台或 Hawka Café 店内。',
        waMsg: '您好 Sand Board Evolution，我想预订 15:00 的沙丘趴板滑沙之旅'
      },
      hero: {
        badge: '伊卡 · 瓦卡奇纳金色日落体验',
        h1Start: '您在瓦卡奇纳的终极冒险：',
        h1Highlight: '百米巨型沙丘与金色日落',
        lead1: '超过 15,000 名全球旅行者选择与我们同行：由拥有 10 年以上沙漠驾驶经验的本地向导驾驶四驱越野沙丘车，在 120 米沙丘体验 6 次立式与趴板滑沙。',
        lead2: '每天 15:00 准时发车捕捉绝美金色日落，欢聚伙伴、舒缓音乐、星空篝火晚会、免费迎宾鸡尾酒及当天免费发送的高清旅拍照片。',
        showcaseTitle: '沙丘趴板滑沙之旅',
        showcaseSub: '含免费高清照片视频 · 篝火 & 特调鸡尾酒',
        floatTopLeft: '瓦卡奇纳口碑 #1 · 官方直营',
        floatTopRight: '日落场 15:00',
        perks: {
          fogata: '星空篝火 & 音乐',
          coctel: '免费迎宾鸡尾酒 (+18)',
          fotos: '免费高清照片 & 视频',
          grupo: '优质旅伴 & 专业滑沙板'
        },
        tarjetas: {
          diaria: {
            tag: '每日发团 · 15:00',
            titulo: '每日 15:00 日落团',
            sub: '山顶金色日落 · 越野车 + 滑沙',
            btn: '预订 15:00 名额',
            waMsg: '您好，我想预订今天 15:00 出发的日落团名额'
          },
          vip: {
            tag: '私人定制 · VIP',
            titulo: 'VIP 私人包车团',
            sub: '时间灵活定制 · 专属四驱沙丘车',
            btn: '咨询私人团报价',
            waMsg: '您好，我想咨询瓦卡奇纳 VIP 私人包车团的报价'
          }
        }
      }
    },

    ko: {
      seo: {
        titulo: 'Sand Board Evolution 와카치나 — 샌드보드 & 버기투어',
        descripcion: '와카치나 사막 공식 투어 운영사: 바디보드, 프로 부츠 샌드보딩, 선셋 글램핑 및 무료 HD 사진 촬영.',
        keywords: '와카치나 샌드보드, 이카 버기투어, 페루 사막 일몰 투어, Sand Board Evolution'
      },
      marca: { slogan: '당신과 함께하는 사막 투어' },
      contacto: {
        horario: '월~일요일: 오후 3:00 (선셋 투어)',
        direccionNota: 'Jaku Coffee 바로 옆 · 리셉션 또는 Hawka Café 내부.',
        waMsg: '안녕하세요 Sand Board Evolution, 오후 3시 바디보드 투어를 예약하고 싶습니다'
      },
      hero: {
        badge: '와카치나 · 이카 선셋 어드벤처',
        h1Start: '와카치나 최고의 사막 모험:',
        h1Highlight: '거대 사구 & 황금빛 일몰',
        lead1: '15,000명 이상의 여행자가 우리와 함께 와카치나를 누볐습니다. 10년 이상 경력의 현지 전문 드라이버가 모는 4x4 버기카를 타고 120m 사구에서 6번의 샌드보딩·바디보딩을 즐겨보세요.',
        lead2: '오후 3:00 단독 출발로 만나는 황금빛 노을, 좋은 동행과 칠(Chill)한 음악, 별빛 아래 캠프파이어, 무료 웰컴 칵테일과 당일 무료 HD 사진까지 모두 포함입니다.',
        showcaseTitle: '사막 바디보드 투어',
        showcaseSub: 'HD 사진·영상 무료 포함 · 모닥불 & 칵테일',
        floatTopLeft: '와카치나 #1 · 공식 운영사',
        floatTopRight: '선셋 오후 3:00',
        perks: {
          fogata: '별빛 모닥불 & 음악',
          coctel: '무료 웰컴 칵테일 (+18)',
          fotos: 'HD 사진 & 영상 무료',
          grupo: '최고의 동행 & 프로 보드'
        },
        tarjetas: {
          diaria: {
            tag: '매일 출발 · 오후 3:00',
            titulo: '매일 오후 3:00 출발',
            sub: '정상 일몰 코스 · 버기카 + 샌드보드',
            btn: '3:00 PM 자리 예약',
            waMsg: '안녕하세요, 오후 3시 선셋 투어 자리를 예약하고 싶습니다'
          },
          vip: {
            tag: '프라이빗 · VIP',
            titulo: '프라이빗 VIP 투어',
            sub: '맞춤형 일정 조율 · 단독 전용 버기카',
            btn: '프라이빗 투어 문의',
            waMsg: '안녕하세요, 와카치나 프라이빗 VIP 투어 견적을 문의합니다'
          }
        }
      }
    }
  }
};

export default tourswii;
