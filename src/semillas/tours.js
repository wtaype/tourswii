// src/semillas/tours.js
// 🏜️ Semilla Maestra de Tours & Ajustes WhatsApp (10 Idiomas) — Sand Board Evolution Huacachina
// Cascada: 1. Firestore tours/{uid} & tours/ajustes (o caché local) -> 2. Esta semilla -> 3. ""

export const COLECCION_TOURS = 'tours';
export const DOC_AJUSTES_ID = 'ajustes';
export const STORAGE_KEY_TOURS = 'tw_tours_cache';
export const STORAGE_KEY_TOURS_AJUSTES = 'tw_tours_ajustes_cache';
export const EVENTO_TOURS_ACTUALIZADO = 'wi:tours-actualizado';
export const EVENTO_TOURS_AJUSTES_ACTUALIZADO = 'wi:tours-ajustes-actualizado';

export const CATEGORIAS_TOUR = [
  { id: 'grupal', label: 'Grupal · Sunset', icono: 'fa-solid fa-buggy' },
  { id: 'pro', label: 'Pro · Botas', icono: 'fa-solid fa-person-snowboarding' },
  { id: 'glamping', label: 'Glamping · Noche', icono: 'fa-solid fa-campground' },
  { id: 'vip', label: 'Privado · VIP', icono: 'fa-solid fa-crown' }
];

export const HORARIOS_SUGERIDOS = [
  '3:00 PM (Atardecer & Fogata)',
  '3:30 PM (Turno Cumbre Sunset)',
  '10:30 AM (Mañana Soleada)',
  '4:00 PM (Golden Hour)',
  'Horario Privado Flexible'
];

export const PLATAFORMAS_RESERVA = [
  { id: 'getyourguide', nombre: 'GetYourGuide', color: '#ff5533', icono: 'fa-solid fa-compass', img: '/repowii/marcas/getyourguide.webp' },
  { id: 'viator', nombre: 'Viator', color: '#00aa6c', icono: 'fa-solid fa-compass', img: '/repowii/marcas/viator.webp' },
  { id: 'civitatis', nombre: 'Civitatis', color: '#f2056a', icono: 'fa-solid fa-globe', img: '/repowii/marcas/civitatis.webp' },
  { id: 'airbnb', nombre: 'Airbnb', color: '#ff385c', icono: 'fa-solid fa-star', img: '/repowii/marcas/airbnb.webp' },
  { id: 'tripadvisor', nombre: 'Tripadvisor', color: '#00af87', icono: 'fa-solid fa-earth-americas', img: '/repowii/marcas/tripadvisor.webp' },
  { id: 'otra', nombre: 'Otra Plataforma', color: '#334155', icono: 'fa-solid fa-globe', img: '' }
];

// Iconografía estática de UI (cero CSS guardado en Firestore)
export const TOURS_UI = {
  chipsIconos: {
    duracion: 'fa-regular fa-clock',
    modalidad: 'fa-solid fa-person-snowboarding',
    transporte: 'fa-solid fa-car-burst',
    edad: 'fa-solid fa-users'
  },
  pasoIconos: ['fa-location-dot', 'fa-car-burst', 'fa-camera', 'fa-fire']
};

export const AJUSTES_TOURS_SEED = {
  id: DOC_AJUSTES_ID,
  whatsappOverride: '',
  horariosDefecto: ['3:00 PM (Atardecer & Fogata)', '10:30 AM (Mañana Soleada)'],
  mostrarVerMas: true,
  mostrarReservaRapida: true,
  idiomas: {
    es: {
      btnReservar: 'Reservar',
      btnVerMas: 'Ver más',
      btnDetalleWa: 'Reservar por WhatsApp',
      waPlantillaCard: 'Hola Sand Board Evolution, quiero reservar el tour "{tour}" ({precio}).',
      waPlantillaDetalle: 'Hola Sand Board Evolution, quiero reservar "{tour}" | Fecha: {fecha} | Viajeros: {pax} | Horario: {horario} | Total ref: {total}',
      tasaAcrNota: 'El boleto turístico al Área de Conservación Regional (ACR Laguna de Huacachina: S/ 3.70 - S/ 8.00) se abona directamente al ingresar.',
      garantias: [
        'Reserva directa sin comisiones ocultas',
        'Cancelación sin cargo hasta 24h antes',
        'Confirmación inmediata en 5 minutos'
      ]
    },
    en: {
      btnReservar: 'Book Now',
      btnVerMas: 'See More',
      btnDetalleWa: 'Book via WhatsApp',
      waPlantillaCard: 'Hello Sand Board Evolution, I want to book "{tour}" ({precio}).',
      waPlantillaDetalle: 'Hello Sand Board Evolution, I want to book "{tour}" | Date: {fecha} | Travelers: {pax} | Time: {horario} | Est. total: {total}',
      tasaAcrNota: 'The Huacachina Regional Conservation municipal entrance ticket (S/ 3.70 - S/ 8.00) is paid directly at entrance.',
      garantias: [
        'Direct operator booking with zero hidden fees',
        'Free cancellation up to 24h in advance',
        'Instant confirmation within 5 minutes'
      ]
    },
    pt: {
      btnReservar: 'Reservar',
      btnVerMas: 'Ver mais',
      btnDetalleWa: 'Reservar pelo WhatsApp',
      waPlantillaCard: 'Olá Sand Board Evolution, quero reservar o tour "{tour}" ({precio}).',
      waPlantillaDetalle: 'Olá Sand Board Evolution, quero reservar "{tour}" | Data: {fecha} | Viajantes: {pax} | Horário: {horario} | Total ref: {total}',
      tasaAcrNota: 'A taxa municipal de conservação de Huacachina (S/ 3.70 - S/ 8.00) é paga diretamente na entrada.',
      garantias: [
        'Reserva direta sem taxas ocultas',
        'Cancelamento gratuito até 24h antes',
        'Confirmação imediata em 5 minutos'
      ]
    },
    fr: {
      btnReservar: 'Réserver',
      btnVerMas: 'Voir plus',
      btnDetalleWa: 'Réserver via WhatsApp',
      waPlantillaCard: 'Bonjour Sand Board Evolution, je souhaite réserver "{tour}" ({precio}).',
      waPlantillaDetalle: 'Bonjour Sand Board Evolution, réservation "{tour}" | Date : {fecha} | Voyageurs : {pax} | Horaire : {horario} | Total : {total}',
      tasaAcrNota: 'La taxe touristique municipale de Huacachina (S/ 3.70 - S/ 8.00) est réglée directement à l’entrée.',
      garantias: [
        'Réservation directe sans frais cachés',
        'Annulation gratuite jusqu’à 24h avant',
        'Confirmation immédiate en 5 minutes'
      ]
    },
    de: {
      btnReservar: 'Buchen',
      btnVerMas: 'Mehr sehen',
      btnDetalleWa: 'Per WhatsApp buchen',
      waPlantillaCard: 'Hallo Sand Board Evolution, ich möchte "{tour}" ({precio}) buchen.',
      waPlantillaDetalle: 'Hallo Sand Board Evolution, Buchung "{tour}" | Datum: {fecha} | Personen: {pax} | Zeit: {horario} | Gesamt: {total}',
      tasaAcrNota: 'Die kommunale Eintrittsgebühr in Huacachina (S/ 3.70 - S/ 8.00) wird direkt vor Ort bezahlt.',
      garantias: [
        'Direktbuchung ohne versteckte Gebühren',
        'Kostenlose Stornierung bis 24h vorher',
        'Sofortige Bestätigung in 5 Minuten'
      ]
    },
    nl: {
      btnReservar: 'Boeken',
      btnVerMas: 'Meer zien',
      btnDetalleWa: 'Boek via WhatsApp',
      waPlantillaCard: 'Hallo Sand Board Evolution, ik wil "{tour}" ({precio}) boeken.',
      waPlantillaDetalle: 'Hallo Sand Board Evolution, boeking "{tour}" | Datum: {fecha} | Personen: {pax} | Tijd: {horario} | Totaal: {total}',
      tasaAcrNota: 'De gemeentelijke toegangstaks in Huacachina (S/ 3.70 - S/ 8.00) wordt ter plaatse betaald.',
      garantias: [
        'Directe boeking zonder verborgen kosten',
        'Gratis annuleren tot 24u vooraf',
        'Directe bevestiging binnen 5 minuten'
      ]
    },
    it: {
      btnReservar: 'Prenota',
      btnVerMas: 'Scopri di più',
      btnDetalleWa: 'Prenota su WhatsApp',
      waPlantillaCard: 'Ciao Sand Board Evolution, vorrei prenotare "{tour}" ({precio}).',
      waPlantillaDetalle: 'Ciao Sand Board Evolution, prenotazione "{tour}" | Data: {fecha} | Persone: {pax} | Orario: {horario} | Totale: {total}',
      tasaAcrNota: 'La tassa turistica locale di Huacachina (S/ 3.70 - S/ 8.00) si paga direttamente all’ingresso.',
      garantias: [
        'Prenotazione diretta senza commissioni',
        'Cancellazione gratuita fino a 24h prima',
        'Conferma immediata in 5 minuti'
      ]
    },
    ja: {
      btnReservar: '予約する',
      btnVerMas: '詳細を見る',
      btnDetalleWa: 'WhatsAppで予約する',
      waPlantillaCard: 'Sand Board Evolution様、「{tour}」（{precio}）を予約したいです。',
      waPlantillaDetalle: 'Sand Board Evolution様、予約希望「{tour}」| 日程: {fecha} | 人数: {pax} | 時間: {horario} | 合計参考: {total}',
      tasaAcrNota: 'ワカチナ自然保護区入場料（S/ 3.70 - S/ 8.00）は現地でお支払いください。',
      garantias: [
        '仲介手数料なしの公式直予約',
        '24時間前まで無料キャンセル可能',
        '5分以内の即時予約確定'
      ]
    },
    zh: {
      btnReservar: '立即预订',
      btnVerMas: '查看详情',
      btnDetalleWa: 'WhatsApp 立即预订',
      waPlantillaCard: '您好 Sand Board Evolution，我想预订“{tour}”（{precio}）。',
      waPlantillaDetalle: '您好 Sand Board Evolution，预订“{tour}” | 日期: {fecha} | 人数: {pax} | 场次: {horario} | 参考总价: {total}',
      tasaAcrNota: '瓦卡奇纳保护区市政门票（S/ 3.70 - S/ 8.00）需在入场时直接缴纳。',
      garantias: [
        '官方直订无任何隐藏手续费',
        '出发前24小时可免费取消',
        '5分钟内快速确认名额'
      ]
    },
    ko: {
      btnReservar: '예약하기',
      btnVerMas: '자세히 보기',
      btnDetalleWa: 'WhatsApp으로 예약',
      waPlantillaCard: '안녕하세요 Sand Board Evolution, "{tour}" ({precio}) 예약하고 싶습니다.',
      waPlantillaDetalle: '안녕하세요 Sand Board Evolution, 예약 요청 "{tour}" | 날짜: {fecha} | 인원: {pax} | 시간: {horario} | 예상 합계: {total}',
      tasaAcrNota: '와카치나 보전지역 입장료(S/ 3.70 - S/ 8.00)는 현장 입장 시 별도 납부입니다.',
      garantias: [
        '수수료 없는 공식 직영 예약',
        '출발 24시간 전까지 무료 취소',
        '5분 이내 빠른 예약 확정'
      ]
    }
  }
};

// Semilla completa inicial (Los 3 Tours completos en los 10 idiomas es..ko)
export const TOURS_SEMILLA = [
  {
    docId: 10001,
    id: 10001,
    slug: 'bodyboard-buggy-tour-huacachina-fogata-cocteles',
    categoria: 'grupal',
    activo: false,
    agotado: false,
    pin: false,
    orden: 1,
    imagen: '/repowii/01_portada_bodyboarding.webp',
    galeria: [
      { src: '/repowii/01_portada_bodyboarding.webp', alt: 'Bodyboard boca abajo en dunas de Huacachina con casco y equipo completo' },
      { src: '/repowii/02_bodyboarding_accion.webp', alt: 'Descenso guiado en tabla de bodyboard por pendientes de arena en Ica' },
      { src: '/repowii/03_bodyboarding_descenso.webp', alt: 'Más de 5 bajadas progresivas de bodyboard seguras en Huacachina' },
      { src: '/repowii/04_grupo_fogata_atardecer.webp', alt: 'Paseo en buggy por las dunas y encuentro al atardecer en Huacachina' },
      { src: '/repowii/05_brindis_atardecer.webp', alt: 'Brindis con Pisco Sour y cócteles incluidos frente al sunset' },
      { src: '/repowii/06_encuentro_fogata.webp', alt: 'Fogata nocturna con música y nubes de azúcar bajo las estrellas' },
      { src: '/repowii/08_grupo_al_atardecer.webp', alt: 'Parada panorámica dorada en las crestas del desierto de Huacachina' },
      { src: '/repowii/10_recuerdo_en_las_dunas.webp', alt: 'Fotos y videos HD incluidos durante todo el tour de bodyboard' }
    ],
    precios: { usd: 40, pen: 140 },
    promo: { activa: true, pct: 50, inicio: '', fin: '2026-12-31' },
    plataformas: [
      {
        id: 'getyourguide',
        nombre: 'GetYourGuide',
        url: 'https://www.getyourguide.com/es-es/ica-l1608/huacachina-tour-en-buggy-con-bodyboard-hoguera-y-cocteles-t1515829/',
        precioRef: 40,
        iconoUrl: '/repowii/marcas/getyourguide.webp',
        activo: true
      }
    ],
    cupoDia: 40,
    cancelHoras: 24,
    duracion: '6h aprox.',
    horaSalida: '3:00 PM',
    fecha: '2026/11/29',
    horarios: ['3:00 PM (Atardecer & Fogata)', '10:30 AM (Mañana Soleada)'],
    idiomas: {
      es: {
        tag: 'Más Popular · Equipo Completo',
        badgeIzq: 'Turno Sunset 3:00 PM',
        badgeDer: 'Fotos HD + Pisco Sour',
        titulo: 'Bodyboard & Buggy Tour en Huacachina con Fogata y Cócteles',
        resumen: 'Deslízate boca abajo en tabla de bodyboard con equipo completo de seguridad y recorre las dunas en buggy. Cierra con atardecer dorado, fotos HD, fogata nocturna y Pisco Sour.',
        incluye: [
          'Tabla de bodyboard profesional encerada para cada participante.',
          'Más de 5 descensos progresivos de bodyboard por pendientes seguras.',
          'Casco de seguridad, gafas de protección (antiparras) y pañuelo para la arena.',
          'Guía y monitor local de bodyboard con orientación continua.',
          'Paseo en buggy por las dunas gigantes del desierto de Huacachina.',
          'Parada panorámica al atardecer con fotos y videos HD incluidos gratis.',
          'Fogata nocturna con música, nubes de azúcar y Pisco Sour de cortesía.'
        ],
        detalle: {
          tituloLargo: 'Bodyboard & Buggy en Huacachina: +5 Descensos, Atardecer, Fogata & Cócteles',
          sobreExperiencia: [
            'Nos reunimos en el punto de encuentro céntrico de Huacachina (Hospedaje Hawka, Av. Ángela Perotti s/n, al costado de Jaku Coffee), donde recibes tu tabla bodyboard encerada, casco, gafas protectoras y pañuelo para la arena junto a una charla rápida de seguridad.',
            'Exploramos las dunas gigantes en buggy para disfrutar más de 5 descensos progresivos boca abajo en tabla de bodyboard. El monitor te enseña la postura ideal en cada pendiente para que disfrutes con total control desde la primera bajada.',
            'Al caer la tarde hacemos parada en la cima para capturar el atardecer en fotos y videos HD gratis, cerrando en torno a una fogata encendida bajo las estrellas con música, nubes de azúcar y Pisco Sour servido tras finalizar los descensos.'
          ],
          chips: { duracion: '6 Horas aprox.', modalidad: 'Bodyboard Boca Abajo', transporte: 'Buggy de Dunas', edad: 'Desde 15 años' },
          itinerario: [
            { hora: '3:00 PM - 3:20 PM', fase: 'Paso 01', titulo: 'Check-in & Equipo de Bodyboard', desc: 'Encuentro en Hospedaje Hawka, Av. Ángela Perotti s/n, entrega de tabla bodyboard, casco, antiparras, pañuelo y charla técnica.' },
            { hora: '3:20 PM - 5:15 PM', fase: 'Paso 02', titulo: '+5 Descensos Bodyboard & Paseo en Buggy', desc: 'Bajadas progresivas tumbado boca abajo con monitor local y recorrido en buggy por las crestas del desierto.' },
            { hora: '5:15 PM - 6:00 PM', fase: 'Paso 03', titulo: 'Atardecer Dorado & Fotos HD', desc: 'Parada panorámica en la cima para contemplar el ocaso y registrar fotos y videos profesionales gratis.' },
            { hora: '6:00 PM - 8:45 PM', fase: 'Paso 04', titulo: 'Fogata Nocturna & Pisco Sour', desc: 'Cierre social junto al fuego bajo las estrellas con música, marshmallows y cócteles de cortesía al finalizar.' }
          ],
          noIncluye: [
            'Tasa turística del Área de Conservación Regional (ACR Huacachina): S/ 8.00 por persona.',
            'Propinas opcionales para guías y conductor.'
          ],
          faqs: [
            { q: '¿Necesito experiencia previa para el bodyboard?', a: 'No, ir tumbado boca abajo hace que frenar y dirigir la tabla sea muy intuitivo y seguro. Nuestro monitor te asiste en los más de 5 descensos.' },
            { q: '¿Qué equipo se entrega y qué debo llevar?', a: 'Incluimos tabla de bodyboard, casco, gafas protectoras y pañuelo. Te recomendamos traer calzado cómodo cerrado, protector solar, agua y una casaca ligera para la fogata.' },
            { q: '¿Dónde es el punto de encuentro y hay restricciones?', a: 'Partimos desde Hospedaje Hawka, Av. Ángela Perotti s/n, Huacachina (al costado de Jaku Coffee). Por seguridad, no es apto para embarazadas, menores de 15 años, lesiones de espalda o cirugía reciente.' },
            { q: '¿Cuándo sirven los cócteles y cómo entregan las fotos?', a: 'Las fotos y videos HD se comparten gratis el mismo día. Los cócteles (Pisco Sour) se sirven únicamente junto a la fogata, tras terminar el buggy y los descensos.' },
            { q: '¿Puedo cancelar o reprogramar si cambian mis planes?', a: 'Sí, cuentas con cancelación y reprogramación gratuita avisando por WhatsApp con 24 horas de anticipación.' }
          ],
          seo: {
            titulo: 'Bodyboard & Buggy Huacachina + Fogata | Sand Board Evolution',
            descripcion: 'Reserva directa: bodyboard guiado boca abajo con casco y antiparras, paseo en buggy por Huacachina, fotos HD gratis, atardecer y fogata con Pisco Sour.',
            keywords: 'bodyboard buggy tour huacachina, bodyboard huacachina, buggy fogata cocteles, hoguera huacachina pisco sour, sand board evolution'
          }
        }
      },
      en: {
        tag: 'Most Popular · Full Gear',
        badgeIzq: 'Sunset Shift 3:00 PM',
        badgeDer: 'Free HD Photos + Cocktail',
        titulo: 'Huacachina Bodyboard & Buggy Tour with Bonfire & Cocktails',
        resumen: 'Ride belly-down on a waxed bodyboard with full safety gear and explore the dunes by buggy. End with sunset views, free HD photos, a starry bonfire & Pisco Sour.',
        incluye: [
          'Personal waxed professional bodyboard for each participant.',
          '5+ progressive belly-down bodyboard descents on graded dunes.',
          'Safety helmet, protective goggles and desert bandana included.',
          'Local bilingual guide and bodyboard instructor throughout the tour.',
          'Dune buggy ride across the giant sand dunes of Huacachina.',
          'Golden hour sunset summit stop with free HD photos and videos.',
          'Night bonfire with music, marshmallows and complimentary Pisco Sour.'
        ],
        detalle: {
          tituloLargo: 'Huacachina Bodyboard & Buggy Tour: 5+ Runs, Sunset, Bonfire & Cocktails',
          sobreExperiencia: [
            'Meet our crew in central Huacachina (Hospedaje Hawka, Av. Ángela Perotti s/n, next to Jaku Coffee), get fitted with your waxed bodyboard, helmet, protective goggles and sand bandana, plus a clear safety briefing.',
            'Head into the desert dunes by buggy for 5+ progressive belly-down bodyboard runs. Your local instructor coaches your body position at every slope so you ride with confidence from run one.',
            'Pause on the crest for sunset panoramas and complimentary HD action photos, then gather around a cozy campfire under the stars with music, marshmallows and Pisco Sour served safely after all rides.'
          ],
          chips: { duracion: 'Approx. 6 Hours', modalidad: 'Belly Bodyboard (Easy)', transporte: 'Dune Buggy', edad: 'Ages 15+' },
          itinerario: [
            { hora: '3:00 PM - 3:20 PM', fase: 'Step 01', titulo: 'Check-in & Bodyboard Gear Fitting', desc: 'Meet at Hospedaje Hawka, Av. Ángela Perotti s/n for board waxing, helmet, goggles, bandana and quick safety instructions.' },
            { hora: '3:20 PM - 5:15 PM', fase: 'Step 02', titulo: '5+ Bodyboard Runs & Dune Buggy Ride', desc: '5+ guided belly-down bodyboard descents paired with an exciting dune buggy ride across desert crests.' },
            { hora: '5:15 PM - 6:00 PM', fase: 'Step 03', titulo: 'Sunset Summit & HD Photos', desc: 'Golden hour panoramic stop with complimentary HD photos and video clips.' },
            { hora: '6:00 PM - 8:45 PM', fase: 'Step 04', titulo: 'Starry Bonfire & Pisco Sour', desc: 'Relax around the desert campfire with music, marshmallows and included cocktails before return.' }
          ],
          noIncluye: [
            'Huacachina Regional Conservation municipal entrance ticket: S/ 8.00 per person.',
            'Optional tips for guides and driver.'
          ],
          faqs: [
            { q: 'Do I need previous experience for bodyboarding?', a: 'No prior experience is needed! Lying belly-down makes steering and stopping effortless while your instructor guides every descent.' },
            { q: 'What gear is provided and what should I bring?', a: 'Bodyboard, helmet, goggles and bandana are included. Bring closed-toe shoes, sunscreen, water and a light jacket for the evening bonfire.' },
            { q: 'Where is the meeting point and who should skip this tour?', a: 'Check-in is at Hospedaje Hawka, Av. Ángela Perotti s/n, Huacachina. Not suitable for travelers under 15, pregnant guests, or people with back injuries or recent surgery.' },
            { q: 'When are cocktails served and how do I get my photos?', a: 'HD photos and videos are shared free the same day. Cocktails are only served after finishing all buggy and bodyboard runs.' },
            { q: 'Can I cancel or reschedule?', a: 'Yes, enjoy 100% free cancellation or rescheduling up to 24 hours in advance via WhatsApp.' }
          ],
          seo: {
            titulo: 'Bodyboard & Buggy Huacachina Bonfire Tour | Sand Board Evolution',
            descripcion: 'Direct booking: guided Huacachina bodyboard + dune buggy ride with helmet, goggles & bandana, 5+ sand runs, free HD photos, bonfire & Pisco Sour.',
            keywords: 'huacachina bodyboard buggy tour, bodyboarding huacachina, buggy bonfire cocktails ica, sand board evolution'
          }
        }
      },
      pt: {
        tag: 'Mais Popular · Equipo Completo',
        badgeIzq: 'Turno Sunset 3:00 PM',
        badgeDer: 'Fotos HD + Pisco Sour',
        titulo: 'Bodyboard & Buggy Tour em Huacachina com Fogueira e Coquetéis',
        resumen: 'Deslize de barriga para baixo em prancha de bodyboard com equipamento completo e passeio de buggy pelas dunas. Termine com pôr do sol, fotos HD, fogueira sob as estrelas e Pisco Sour.',
        incluye: [
          'Prancha profissional de bodyboard encerada para cada participante.',
          'Mais de 5 descidas progressivas de bodyboard por dunas seguras.',
          'Capacete de segurança, óculos de proteção e lenço contra a areia.',
          'Guia e instrutor local de bodyboard com orientação contínua.',
          'Passeio de buggy pelas dunas gigantes do deserto de Huacachina.',
          'Parada panorâmica no pôr do sol com fotos e vídeos HD gratuitos.',
          'Fogueira noturna com música, marshmallows e Pisco Sour de cortesia.'
        ],
        detalle: {
          tituloLargo: 'Bodyboard & Buggy em Huacachina: +5 Descidas, Pôr do Sol, Fogueira & Coquetéis',
          sobreExperiencia: [
            'Nos encontramos no ponto central em Huacachina (Hospedaje Hawka, Av. Ángela Perotti s/n, ao lado do Jaku Coffee), onde você recebe prancha encerada, capacete, óculos e lenço de proteção.',
            'Explore as grandes dunas de buggy para mais de 5 descidas progressivas deitado em bodyboard. O instrutor orienta sua postura para máxima diversão e controle.',
            'No fim da tarde contemplamos o pôr do sol dourado com fotos HD grátis e encerramos ao redor da fogueira com música, marshmallows e Pisco Sour servido após todas as descidas.'
          ],
          chips: { duracion: 'Aprox. 6 Horas', modalidad: 'Bodyboard Deitado', transporte: 'Buggy de Dunas', edad: 'A partir de 15 anos' },
          itinerario: [
            { hora: '3:00 PM - 3:20 PM', fase: 'Passo 01', titulo: 'Check-in & Equipamento', desc: 'Encontro na Hospedaje Hawka, Av. Ángela Perotti s/n com entrega de prancha, capacete, óculos, lenço e briefing.' },
            { hora: '3:20 PM - 5:15 PM', fase: 'Passo 02', titulo: '+5 Descidas Bodyboard & Buggy', desc: 'Mais de 5 descidas progressivas de bodyboard acompanhadas e passeio de buggy nas dunas.' },
            { hora: '5:15 PM - 6:00 PM', fase: 'Passo 03', titulo: 'Pôr do Sol & Fotos HD', desc: 'Parada panorâmica no alto da duna com registro fotográfico e vídeos gratuitos.' },
            { hora: '6:00 PM - 8:45 PM', fase: 'Passo 04', titulo: 'Fogueira Noturna & Pisco Sour', desc: 'Momento social com música, marshmallows e coquetel incluído após o passeio.' }
          ],
          noIncluye: [
            'Taxa de entrada na Área de Conservação Regional de Huacachina: S/ 8.00 por pessoa.',
            'Gorjetas opcionais para guias e motorista.'
          ],
          faqs: [
            { q: 'Preciso de experiência prévia?', a: 'Nenhuma! Descer deitado na prancha de bodyboard torna tudo intuitivo, seguro e muito divertido desde a primeira duna.' },
            { q: 'O que está incluído e o que devo levar?', a: 'Prancha de bodyboard, capacete, óculos e lenço incluídos. Traga tênis confortável fechado, protetor solar, água e um agasalho leve para a fogueira.' },
            { q: 'Onde fica o ponto de encontro e há restrições?', a: 'Saída na Hospedaje Hawka, Av. Ángela Perotti s/n, Huacachina. Não recomendado para menores de 15 anos, gestantes ou pessoas com problemas na coluna ou cirurgia recente.' },
            { q: 'Quando recebo as fotos e quando servem os coquetéis?', a: 'As fotos HD chegam grátis no mesmo dia. O Pisco Sour é servido apenas na fogueira, após finalizar o buggy e o bodyboard.' },
            { q: 'Posso cancelar gratuitamente?', a: 'Sim, cancelamento ou remarcação sem custo avisando pelo WhatsApp até 24 horas antes.' }
          ],
          seo: {
            titulo: 'Bodyboard & Buggy Huacachina Fogueira | Sand Board Evolution',
            descripcion: 'Reserva direta: bodyboard com capacete e óculos em Huacachina, passeio de buggy, +5 descidas, fotos HD grátis, pôr do sol e fogueira com Pisco Sour.',
            keywords: 'bodyboard huacachina, tour buggy fogueira huacachina, sandboard ica pisco sour, sand board evolution'
          }
        }
      },
      fr: {
        tag: 'Plus Populaire · Équipement Complet',
        badgeIzq: 'Départ Sunset 3:00 PM',
        badgeDer: 'Photos HD + Cocktail',
        titulo: 'Tour Bodyboard & Buggy à Huacachina avec Feu de Camp et Cocktails',
        resumen: 'Glissez allongé en bodyboard avec équipement de sécurité complet lors d’une virée en buggy dans les dunes. Terminez au coucher du soleil avec photos HD, feu de camp et Pisco Sour.',
        incluye: [
          'Planche de bodyboard cirée individuelle pour chaque participant.',
          'Plus de 5 descentes progressives en bodyboard sur des pentes adaptées.',
          'Casque de sécurité, lunettes de protection et foulard anti-sable.',
          'Guide et moniteur local de bodyboard tout au long de l’activité.',
          'Excursion en buggy à travers les dunes géantes de Huacachina.',
          'Arrêt panoramique au coucher du soleil avec photos et vidéos HD gratuites.',
          'Feu de camp nocturne avec musique, guimauves et Pisco Sour offert.'
        ],
        detalle: {
          tituloLargo: 'Bodyboard & Buggy à Huacachina : +5 Descentes, Sunset, Feu de Camp & Cocktails',
          sobreExperiencia: [
            'Rendez-vous au point central à Huacachina (Hospedaje Hawka, Av. Ángela Perotti s/n, à côté de Jaku Coffee) pour recevoir votre planche de bodyboard cirée, casque, lunettes et foulard ainsi que les consignes de sécurité.',
            'Explorez les grandes dunes en buggy pour réaliser plus de 5 descentes progressives allongé sur le ventre, guidé étape par étape par votre moniteur.',
            'Admirez le coucher de soleil doré avec photos HD offertes puis détendez-vous autour d’un feu de camp étoilé avec musique, guimauves et cocktails servis une fois les descentes terminées.'
          ],
          chips: { duracion: 'Env. 6 Heures', modalidad: 'Bodyboard Allongé', transporte: 'Buggy des Dunes', edad: 'Dès 15 ans' },
          itinerario: [
            { hora: '3:00 PM - 3:20 PM', fase: 'Étape 01', titulo: 'Accueil & Équipement Bodyboard', desc: 'Rendez-vous Hospedaje Hawka, Av. Ángela Perotti s/n, remise de la planche, casque, lunettes, foulard et briefing.' },
            { hora: '3:20 PM - 5:15 PM', fase: 'Étape 02', titulo: '+5 Descentes Bodyboard & Buggy', desc: 'Plus de 5 descentes progressives accompagnées en bodyboard et parcours en buggy sur les crêtes.' },
            { hora: '5:15 PM - 6:00 PM', fase: 'Étape 03', titulo: 'Coucher de Soleil & Photos HD', desc: 'Pause panoramique au sommet avec séance photo et vidéos HD sans frais supplémentaires.' },
            { hora: '6:00 PM - 8:45 PM', fase: 'Étape 04', titulo: 'Feu de Camp & Pisco Sour', desc: 'Soirée conviviale sous les étoiles avec musique, guimauves et cocktails offerts après l’effort.' }
          ],
          noIncluye: [
            'Taxe municipale de conservation de Huacachina (ACR) : S/ 8.00 par personne.',
            'Pourboires facultatifs pour les guides et le chauffeur.'
          ],
          faqs: [
            { q: 'Faut-il de l’expérience pour faire du bodyboard sur sable ?', a: 'Pas du tout ! Glisser allongé rend le freinage et la direction très faciles, avec un moniteur à chaque descente.' },
            { q: 'Quel équipement est fourni et que faut-il apporter ?', a: 'Planche de bodyboard, casque, lunettes et foulard sont fournis. Prévoyez des chaussures fermées confortables, crème solaire, eau et un vêtement chaud pour le soir.' },
            { q: 'Où est le point de rendez-vous et quelles sont les restrictions ?', a: 'Départ Hospedaje Hawka, Av. Ángela Perotti s/n, Huacachina. Déconseillé aux moins de 15 ans, femmes enceintes et personnes souffrant du dos ou récemment opérées.' },
            { q: 'Quand sont servis les cocktails et les photos ?', a: 'Les photos et vidéos HD sont envoyées le jour même gratuitement. Les cocktails sont servis uniquement après le buggy et le bodyboard.' },
            { q: 'Puis-je annuler ou reporter gratuitement ?', a: 'Oui, annulation ou modification gratuite jusqu’à 24 heures avant via WhatsApp.' }
          ],
          seo: {
            titulo: 'Bodyboard & Buggy Huacachina Soirée | Sand Board Evolution',
            descripcion: 'Réservation directe : bodyboard guidé avec casque et lunettes, tour en buggy à Huacachina, +5 descentes, photos HD gratuites, feu de camp et Pisco Sour.',
            keywords: 'bodyboard buggy huacachina, tour huacachina feu de camp, sandboard pisco sour ica, sand board evolution'
          }
        }
      },
      de: {
        tag: 'Beliebteste Tour · Komplettes Set',
        badgeIzq: 'Sunset-Tour 3:00 PM',
        badgeDer: 'Gratis HD-Fotos + Cocktail',
        titulo: 'Huacachina Bodyboard- & Buggy-Tour mit Lagerfeuer & Cocktails',
        resumen: 'Gleite bäuchlings auf dem Bodyboard mit voller Sicherheitsausrüstung und erkunde die Dünen im Buggy. Mit Sonnenuntergang, gratis HD-Fotos, Lagerfeuer & Pisco Sour.',
        incluye: [
          'Gewachstes Profi-Bodyboard für jeden Teilnehmer.',
          'Mehr als 5 progressive Bodyboard-Abfahrten auf sicheren Dünenhängen.',
          'Schutzhelm, Schutzbrille und Halstuch gegen den Sand.',
          'Lokaler Guide und Bodyboard-Lehrer während der gesamten Tour.',
          'Dünenbuggy-Fahrt durch die riesigen Sanddünen von Huacachina.',
          'Sonnenuntergangsstopp am Gipfel mit kostenlosen HD-Fotos und Videos.',
          'Lagerfeuer am Abend mit Musik, Marshmallows und gratis Pisco Sour.'
        ],
        detalle: {
          tituloLargo: 'Bodyboard & Buggy in Huacachina: 5+ Abfahrten, Sunset, Lagerfeuer & Cocktails',
          sobreExperiencia: [
            'Treffpunkt ist zentral in Huacachina (Hospedaje Hawka, Av. Ángela Perotti s/n, neben Jaku Coffee), wo du dein gewachstes Bodyboard, Helm, Schutzbrille und Sandtuch samt Sicherheitseinweisung erhältst.',
            'Mit dem Dünenbuggy geht es zu über 5 geführten Bodyboard-Abfahrten im Liegen. Dein Guide erklärt dir die optimale Haltung für volle Kontrolle bei jeder Fahrt.',
            'Genieße den goldenen Sonnenuntergang mit gratis HD-Erinnerungsfotos und lasse den Abend am Lagerfeuer unter Sternen mit Musik, Marshmallows und Cocktails nach allen Fahrten ausklingen.'
          ],
          chips: { duracion: 'Ca. 6 Stunden', modalidad: 'Bodyboard (Leicht)', transporte: 'Dünenbuggy', edad: 'Ab 15 Jahren' },
          itinerario: [
            { hora: '3:00 PM - 3:20 PM', fase: 'Schritt 01', titulo: 'Check-in & Bodyboard-Set', desc: 'Treffen Hospedaje Hawka, Av. Ángela Perotti s/n, Übergabe von Bodyboard, Helm, Brille, Tuch und Einweisung.' },
            { hora: '3:20 PM - 5:15 PM', fase: 'Schritt 02', titulo: '5+ Bodyboard-Abfahrten & Buggy', desc: 'Über 5 progressive Abfahrten bäuchlings unter Anleitung sowie Dünenfahrt im Buggy.' },
            { hora: '5:15 PM - 6:00 PM', fase: 'Schritt 03', titulo: 'Sonnenuntergang & HD-Fotos', desc: 'Panoramastopp auf dem Dünenkamm inklusive kostenloser HD-Fotos und Actionclips.' },
            { hora: '6:00 PM - 8:45 PM', fase: 'Schritt 04', titulo: 'Lagerfeuer & Pisco Sour', desc: 'Entspannter Ausklang am Feuer mit Musik, Marshmallows und Cocktails vor der Rückfahrt.' }
          ],
          noIncluye: [
            'Kommunale Schutzgebietsgebühr (ACR Huacachina): S/ 8.00 pro Person.',
            'Optionale Trinkgelder für Guides und Fahrer.'
          ],
          faqs: [
            { q: 'Brauche ich Vorerfahrung im Bodyboarding?', a: 'Nein! Im Liegen lässt sich das Bodyboard kinderleicht lenken und bremsen, und unser Guide hilft bei jeder Abfahrt.' },
            { q: 'Was wird gestellt und was sollte ich mitbringen?', a: 'Bodyboard, Helm, Schutzbrille und Tuch sind inklusive. Bitte feste Schuhe, Sonnenschutz, Wasser und eine leichte Jacke fürs Lagerfeuer mitbringen.' },
            { q: 'Wo ist der Treffpunkt und wer sollte nicht teilnehmen?', a: 'Treffpunkt ist Hospedaje Hawka, Av. Ángela Perotti s/n, Huacachina. Nicht geeignet für Kinder unter 15, Schwangere oder Personen mit Rückenproblemen oder frischen OPs.' },
            { q: 'Wann gibt es Cocktails und die Fotos?', a: 'HD-Fotos erhältst du kostenlos noch am selben Tag. Alkoholische Cocktails werden erst nach den Buggy- und Board-Abfahrten gereicht.' },
            { q: 'Kann ich kostenlos stornieren?', a: 'Ja, kostenlose Stornierung oder Umbuchung bis 24 Stunden vor Start per WhatsApp.' }
          ],
          seo: {
            titulo: 'Bodyboard & Buggy Huacachina + Feuer | Sand Board Evolution',
            descripcion: 'Direktbuchung: geführtes Bodyboarden inkl. Helm & Brille, Dünenbuggy-Tour in Huacachina, 5+ Abfahrten, gratis HD-Fotos, Lagerfeuer & Pisco Sour.',
            keywords: 'bodyboard buggy tour huacachina, sandboard lagerfeuer huacachina, pisco sour ica, sand board evolution'
          }
        }
      },
      nl: {
        tag: 'Meest Populair · Volledige Uitrusting',
        badgeIzq: 'Sunset Tour 3:00 PM',
        badgeDer: 'Gratis HD Foto’s + Cocktail',
        titulo: 'Huacachina Bodyboard- & Buggytour met Kampvuur & Cocktails',
        resumen: 'Glijd op je buik van de duinen op een bodyboard met volledige veiligheidsuitrusting en verken het zand per buggy. Sluit af met zonsondergang, gratis HD-foto’s, kampvuur & Pisco Sour.',
        incluye: [
          'Eigen gewaxt professioneel bodyboard voor elke deelnemer.',
          'Meer dan 5 progressieve bodyboard-afdalingen op veilige duinhellingen.',
          'Veiligheidshelm, beschermbril en sjaaltje tegen het zand.',
          'Lokale gids en bodyboard-instructeur tijdens de hele tour.',
          'Duinbuggyrit over de enorme zandduinen van Huacachina.',
          'Panoramische zonsondergangstop met gratis HD-foto’s en video’s.',
          'Avondkampvuur met muziek, marshmallows en gratis Pisco Sour.'
        ],
        detalle: {
          tituloLargo: 'Bodyboard & Buggy in Huacachina: 5+ Runs, Sunset, Kampvuur & Cocktails',
          sobreExperiencia: [
            'We verzamelen centraal in Huacachina (Hospedaje Hawka, Av. Ángela Perotti s/n, naast Jaku Coffee), waar je een gewaxt bodyboard, helm, beschermbril en zandsjaal plus veiligheidsinstructies krijgt.',
            'We trekken per buggy de duinen in voor ruim 5 progressieve buikafdalingen op je bodyboard. Je gids begeleidt je houding bij elke helling voor volledige controle.',
            'Geniet op de top van een gouden zonsondergang met gratis HD-foto’s en ontspan daarna rond het kampvuur onder de sterren met muziek, marshmallows en Pisco Sour na afloop van alle ritten.'
          ],
          chips: { duracion: 'Ca. 6 Uur', modalidad: 'Bodyboard (Makkelijk)', transporte: 'Duinbuggy', edad: 'Vanaf 15 jaar' },
          itinerario: [
            { hora: '3:00 PM - 3:20 PM', fase: 'Stap 01', titulo: 'Check-in & Bodyboard Kit', desc: 'Verzamelen bij Hospedaje Hawka, Av. Ángela Perotti s/n voor board, helm, bril, bandana en instructie.' },
            { hora: '3:20 PM - 5:15 PM', fase: 'Stap 02', titulo: '5+ Bodyboard Runs & Buggytocht', desc: 'Meer dan 5 begeleide afdalingen op de zandduinen en een buggyrit langs de duintoppen.' },
            { hora: '5:15 PM - 6:00 PM', fase: 'Stap 03', titulo: 'Zonsondergang & HD Foto’s', desc: 'Fotostop op de hoogste duintop met gratis professionele foto’s en video’s.' },
            { hora: '6:00 PM - 8:45 PM', fase: 'Stap 04', titulo: 'Kampvuur & Pisco Sour', desc: 'Gezellig afsluiten bij het vuur onder de sterren met muziek, marshmallows en cocktails.' }
          ],
          noIncluye: [
            'Gemeentelijke toegangsheffing natuurreservaat Huacachina (ACR): S/ 8.00 per persoon.',
            'Optionele fooien voor gidsen en chauffeur.'
          ],
          faqs: [
            { q: 'Heb ik ervaring nodig voor sand bodyboarden?', a: 'Nee! Liggend op een bodyboard is sturen en remmen heel eenvoudig, met begeleiding bij iedere duin.' },
            { q: 'Welke spullen zijn inbegrepen en wat neem ik mee?', a: 'Bodyboard, helm, bril en sjaal zijn inbegrepen. Neem dichte sportschoenen, zonnebrand, water en een licht vestje voor bij het vuur mee.' },
            { q: 'Waar is het trefpunt en voor wie is het niet geschikt?', a: 'Hospedaje Hawka, Av. Ángela Perotti s/n, Huacachina. Niet geschikt onder 15 jaar, tijdens zwangerschap of bij rugklachten / recente operaties.' },
            { q: 'Wanneer krijgen we foto’s en cocktails?', a: 'HD-foto’s ontvang je gratis dezelfde dag. Cocktails worden pas geschonken na de buggy- en boardritten.' },
            { q: 'Kan ik gratis annuleren?', a: 'Ja, gratis annuleren of verplaatsen tot 24 uur vooraf via WhatsApp.' }
          ],
          seo: {
            titulo: 'Bodyboard & Buggy Huacachina + Kampvuur | Sand Board Evolution',
            descripcion: 'Direct boeken: begeleid bodyboarden met helm & bril, duinbuggy in Huacachina, 5+ runs, gratis HD-foto’s, kampvuur & Pisco Sour.',
            keywords: 'bodyboard buggy huacachina, sandboard kampvuur ica, pisco sour huacachina, sand board evolution'
          }
        }
      },
      it: {
        tag: 'Più Popolare · Kit Completo',
        badgeIzq: 'Turno Tramonto 3:00 PM',
        badgeDer: 'Foto HD + Cocktail Gratis',
        titulo: 'Tour Bodyboard & Buggy a Huacachina con Falò e Cocktail',
        resumen: 'Scivola a pancia in giù con il bodyboard e kit completo di sicurezza durante un tour in buggy tra le dune. Chiudi con tramonto, foto HD gratis, falò sotto le stelle e Pisco Sour.',
        incluye: [
          'Tavola da bodyboard professionale cerata per ogni partecipante.',
          'Oltre 5 discese progressive in bodyboard su pendii sicuri delle dune.',
          'Casco di sicurezza, occhiali protettivi e bandana antisabbia.',
          'Guida e istruttore locale di bodyboard per tutta la durata del tour.',
          'Giro in buggy tra le gigantesche dune del deserto di Huacachina.',
          'Sosta panoramica al tramonto con foto e video HD gratuiti.',
          'Falò serale con musica, marshmallow e Pisco Sour in omaggio.'
        ],
        detalle: {
          tituloLargo: 'Bodyboard & Buggy a Huacachina: +5 Discese, Tramonto, Falò & Cocktail',
          sobreExperiencia: [
            'Ci incontriamo al punto centrale di Huacachina (Hospedaje Hawka, Av. Ángela Perotti s/n, vicino a Jaku Coffee) per consegnarti tavola da bodyboard cerata, casco, occhiali protettivi e bandana con breve briefing.',
            'Raggiungiamo le dune alte in buggy per affrontare più di 5 discese progressive stesi sulla tavola, guidati passo passo dall’istruttore per un divertimento sicuro.',
            'Ammiriamo il tramonto dorato scattando foto HD gratuite e concludiamo attorno al falò sotto le stelle con musica, marshmallow e Pisco Sour serviti solo dopo le attività in duna.'
          ],
          chips: { duracion: 'Circa 6 Ore', modalidad: 'Bodyboard Steso', transporte: 'Buggy delle Dune', edad: 'Dai 15 anni' },
          itinerario: [
            { hora: '3:00 PM - 3:20 PM', fase: 'Passo 01', titulo: 'Check-in & Kit Bodyboard', desc: 'Ritrovo in Hospedaje Hawka, Av. Ángela Perotti s/n con consegna tavola, casco, occhiali, bandana e istruzioni.' },
            { hora: '3:20 PM - 5:15 PM', fase: 'Passo 02', titulo: '+5 Discese Bodyboard & Buggy', desc: 'Oltre 5 discese progressive assistite sulla sabbia e avventura in buggy tra le creste.' },
            { hora: '5:15 PM - 6:00 PM', fase: 'Passo 03', titulo: 'Tramonto in Vetta & Foto HD', desc: 'Sosta panoramica sulla cresta con servizio foto e video HD incluso.' },
            { hora: '6:00 PM - 8:45 PM', fase: 'Passo 04', titulo: 'Falò Notturno & Pisco Sour', desc: 'Relax attorno al fuoco sotto le stelle con musica, marshmallow e cocktail offerti.' }
          ],
          noIncluye: [
            'Tassa municipale dell’Area di Conservazione Regionale di Huacachina: S/ 8.00 a persona.',
            'Mance facoltative per guide e autista.'
          ],
          faqs: [
            { q: 'Serve esperienza per il bodyboard sulla sabbia?', a: 'No, scendere sdraiati sul bodyboard rende tutto facilissimo e sicuro, con l’istruttore sempre al tuo fianco.' },
            { q: 'Cosa fornite e cosa devo portare?', a: 'Bodyboard, casco, occhiali e bandana inclusi. Porta scarpe chiuse comode, crema solare, acqua e una felpa leggera per la sera.' },
            { q: 'Dov’è il ritrovo e quali restrizioni ci sono?', a: 'Hospedaje Hawka, Av. Ángela Perotti s/n, Huacachina. Non adatto a minori di 15 anni, donne in gravidanza o persone con problemi alla schiena o interventi recenti.' },
            { q: 'Quando vengono consegnate foto e cocktail?', a: 'Le foto HD arrivano gratis in giornata. I cocktail si servono al falò dopo la fine dei giri in buggy e tavola.' },
            { q: 'Posso cancellare gratuitamente?', a: 'Sì, cancellazione o modifica gratuita fino a 24 ore prima su WhatsApp.' }
          ],
          seo: {
            titulo: 'Bodyboard & Buggy Huacachina + Falò | Sand Board Evolution',
            descripcion: 'Prenota diretto: bodyboard con casco e occhiali, tour in buggy a Huacachina, +5 discese, foto HD gratis, tramonto e falò con Pisco Sour.',
            keywords: 'bodyboard buggy huacachina, tour falò huacachina pisco sour, sandboard ica, sand board evolution'
          }
        }
      },
      ja: {
        tag: '一番人気・フル装備付き',
        badgeIzq: '夕暮れ回 3:00 PM',
        badgeDer: 'HD写真 + カクテル無料',
        titulo: 'ワカチナ：ボディボード＆バギー＋焚き火＆カクテルツアー',
        resumen: '安全装備一式付きの腹ばいボディボードを主役に、砂丘バギー体験も満喫。黄金の夕日、無料HD写真撮影、星空の下の焚き火とピスコサワーで締めくくります。',
        incluye: [
          '参加者ごとのワックス済みプロ仕様ボディボード。',
          '安全な傾斜で楽しむ5回以上の段階的ボディボード滑走。',
          '安全ヘルメット、保護ゴーグル、砂よけバンダナ付き。',
          '現地ボディボードガイド兼インストラクターによる丁寧な案内。',
          'ワカチナ巨大砂丘を巡る砂漠バギーツアー。',
          '砂丘山頂での夕日観賞＆無料HD写真・動画データ。',
          '音楽・マシュマロ・無料ピスコサワー付きのナイト焚き火。'
        ],
        detalle: {
          tituloLargo: 'ワカチナ・ボディボード＆バギー：5回以上滑走＆夕日・焚き火・カクテル',
          sobreExperiencia: [
            'ワカチナ中心部の集合場所（Hospedaje Hawka, Av. Ángela Perotti s/n、Jaku Coffee隣）に集合後、ワックス済みボディボード・ヘルメット・ゴーグル・バンダナを受け取り安全説明を行います。',
            'バギーで砂漠の尾根へ進み、腹ばい姿勢のボディボードを5本以上体験。初心者でも安心してコントロールできるよう講師がサポートします。',
            '夕暮れ時に山頂で絶景とHD記念写真を撮影し、全滑走の終了後に焚き火を囲んで音楽とマシュマロ、ピスコサワーをお楽しみください。'
          ],
          chips: { duracion: '約6時間', modalidad: '腹ばいボディボード', transporte: '砂丘バギー', edad: '15歳以上' },
          itinerario: [
            { hora: '3:00 PM - 3:20 PM', fase: 'Step 01', titulo: '集合・ボディボード装備配布', desc: 'Hospedaje Hawka, Av. Ángela Perotti s/nでチェックイン。ボード・ヘルメット・ゴーグル・バンダナ配布。' },
            { hora: '3:20 PM - 5:15 PM', fase: 'Step 02', titulo: '5本以上ボディボード＆バギー', desc: 'インストラクター付き段階別ボディボード滑走と砂丘バギードライブ。' },
            { hora: '5:15 PM - 6:00 PM', fase: 'Step 03', titulo: 'サンセット山頂＆HD写真撮影', desc: '夕日スポットで無料の高画質写真・動画撮影タイム。' },
            { hora: '6:00 PM - 8:45 PM', fase: 'Step 04', titulo: '星空焚き火＆ピスコサワー', desc: '滑走後に焚き火・音楽・マシュマロとウェルカムカクテルでリラックス。' }
          ],
          noIncluye: [
            'ワカチナ自然保護区入場税（ACR）：お一人様 S/ 8.00。',
            'ガイド・ドライバーへの任意のチップ。'
          ],
          faqs: [
            { q: '未経験でもボディボードに参加できますか？', a: 'はい！腹ばいで乗るため安定性が高く、初めてでもガイドの指示で安全に楽しめます。' },
            { q: '用意されている装備と持ち物は？', a: 'ボディボード・ヘルメット・ゴーグル・バンダナ付きです。歩きやすい靴、日焼け止め、水、焚き火用の軽い上着をご持参ください。' },
            { q: '集合場所と参加制限を教えてください', a: 'Hospedaje Hawka, Av. Ángela Perotti s/n（ワカチナ）集合。15歳未満、妊娠中の方、腰痛や最近手術された方はご遠慮ください。' },
            { q: '写真とカクテルはいつ提供されますか？', a: 'HD写真と動画は当日中に無料でお渡しします。お酒は安全のためバギー・滑走終了後の焚き火にて提供します。' },
            { q: '無料キャンセルは可能ですか？', a: '出発24時間前までWhatsApp連絡で無料キャンセル・日程変更が可能です。' }
          ],
          seo: {
            titulo: 'ワカチナ・ボディボード＆バギー＋焚き火ツアー | Sand Board Evolution',
            descripcion: '公式直予約：ヘルメット・ゴーグル付きワカチナ・ボディボード＆砂丘バギー、5本以上滑走、無料HD写真、夕日とピスコサワー付き焚き火。',
            keywords: 'ワカチナ ボディボード バギー, ワカチナ サンドボード 焚き火, イカ 砂丘 ツアー, sand board evolution'
          }
        }
      },
      zh: {
        tag: '人气首选 · 全套安全护具',
        badgeIzq: '日落场 3:00 PM',
        badgeDer: '免费高清旅拍 + 鸡尾酒',
        titulo: '瓦卡奇纳沙丘趴板滑沙与越野车日落篝火鸡尾酒之旅',
        resumen: '佩戴全套安全护具主打俯卧式沙丘趴板（Bodyboard），搭配沙漠越野车畅游沙丘。以金色日落高清跟拍、星空篝火音乐和皮斯科酸酒完美收尾。',
        incluye: [
          '每位游客配备专属打蜡专业趴板（Bodyboard）。',
          '5次以上由浅入深的沙丘趴板俯卧滑降体验。',
          '免费提供安全头盔、防风护目镜及防沙面巾。',
          '当地双语向导与趴板滑沙教练全程陪同指导。',
          '乘坐沙漠越野车畅游瓦卡奇纳连绵巨大沙丘。',
          '沙丘山顶金色日落观景与免费高清照片及视频。',
          '夜晚沙漠篝火晚会，含音乐、棉花糖及皮斯科酸酒鸡尾酒。'
        ],
        detalle: {
          tituloLargo: '瓦卡奇纳趴板滑沙（Bodyboard）& 越野车：5+次滑降、日落、篝火与鸡尾酒',
          sobreExperiencia: [
            '于瓦卡奇纳中心集合点（Hospedaje Hawka, Av. Ángela Perotti s/n，Jaku Coffee 旁边）汇合，领取专属打蜡趴板、头盔、护目镜及防沙面巾并聆听安全讲解。',
            '乘越野车深入沙丘，完成5次以上渐进式俯卧趴板滑沙体验。教练将在每座沙丘手把手指导动作要领，零基础也能轻松掌控。',
            '黄昏时分登顶拍摄免费高清日落大片，滑行结束后围坐星空篝火旁享用音乐、烤棉花糖及特调皮斯科酸酒，安全尽兴。'
          ],
          chips: { duracion: '约6小时', modalidad: '俯卧趴板（轻松易学）', transporte: '沙漠越野车', edad: '15岁及以上' },
          itinerario: [
            { hora: '3:00 PM - 3:20 PM', fase: '第1步', titulo: '集合报到与趴板护具', desc: '于 Hospedaje Hawka, Av. Ángela Perotti s/n 集合，领取打蜡趴板、头盔、护目镜、面巾及安全说明。' },
            { hora: '3:20 PM - 5:15 PM', fase: '第2步', titulo: '5+次趴板滑沙 & 沙漠越野车', desc: '由教练带领完成超过5次渐进式趴板俯卧滑降，并乘越野车穿梭沙丘。' },
            { hora: '5:15 PM - 6:00 PM', fase: '第3步', titulo: '金色日落峰顶 & 高清跟拍', desc: '山顶全景停留欣赏日落，向导免费拍摄高清照片与精彩短视频。' },
            { hora: '6:00 PM - 8:45 PM', fase: '第4步', titulo: '星空篝火 & 皮斯科酸酒', desc: '所有滑行项目结束后开启沙漠篝火、音乐、棉花糖与免费鸡尾酒聚会。' }
          ],
          noIncluye: [
            '瓦卡奇纳自然保护区市政门票（ACR）：每人 S/ 8.00。',
            '向导与司机的自愿小费。'
          ],
          faqs: [
            { q: '没有滑沙经验可以参加趴板（Bodyboard）吗？', a: '完全可以！俯卧在板上极易保持平衡与刹车，教练会在每次滑降前贴心指导。' },
            { q: '提供哪些装备，自己需要带什么？', a: '包含趴板、头盔、护目镜与防沙面巾。建议穿着舒适包脚运动鞋，携带防晒霜、饮用水和夜间保暖薄外套。' },
            { q: '集合地点在哪里，有哪些参加限制？', a: '集合点在 Hospedaje Hawka, Av. Ángela Perotti s/n（瓦卡奇纳）。15岁以下、孕妇及近期手术或背部不适者不宜参与。' },
            { q: '何时喝鸡尾酒及如何获取高清照片？', a: '照片与视频当天免费发给您。出于安全考虑，鸡尾酒仅在所有越野及滑沙结束后于篝火旁供应。' },
            { q: '可以免费取消或改期吗？', a: '支持出发前24小时通过 WhatsApp 免费取消或改期。' }
          ],
          seo: {
            titulo: '瓦卡奇纳沙板冲浪与越野车篝火晚宴 | Sand Board Evolution',
            descripcion: '官方直订：含头盔护目镜面巾的瓦卡奇纳趴板滑沙+沙漠越野车、5次以上滑降、免费高清旅拍、日落篝火与皮斯科酸酒。',
            keywords: '瓦卡奇纳 趴板 滑沙 越野车, 胡阿卡奇纳 篝火 鸡尾酒, 秘鲁伊卡沙漠游, sand board evolution'
          }
        }
      },
      ko: {
        tag: '인기 1위 · 풀 안전장비 포함',
        badgeIzq: '선셋 타임 3:00 PM',
        badgeDer: '무료 HD 사진 + 칵테일',
        titulo: '와카치나 바디보드 & 버기카 사막 투어 (모닥불·칵테일)',
        resumen: '헬멧과 고글 등 풀 안전장비를 갖추고 엎드려 타는 바디보드 체험과 버기카 사구 드라이브를 함께 즐겨보세요. 선셋 무료 HD 촬영, 밤하늘 모닥불, 마시멜로 및 피스코 사워까지 포함됩니다.',
        incluye: [
          '참가자 전원에게 제공되는 왁싱 완료 프로용 바디보드.',
          '완만한 코스부터 5회 이상 단계별 바디보드 하강 체험.',
          '안전 헬멧, 모래 방지 고글 및 반다나(마스크 스카프) 제공.',
          '투어 전 일정 동행하는 현지 바디보드 전문 가이드 및 강사.',
          '와카치나 거대 사구를 달리는 사막 버기카 투어.',
          '사구 정상 선셋 감상 및 무료 HD 사진·동영상 촬영.',
          '음악, 마시멜로, 무료 피스코 사워가 제공되는 밤 모닥불.'
        ],
        detalle: {
          tituloLargo: '와카치나 바디보드 & 버기카: 5+회 라이딩, 선셋, 모닥불 & 칵테일',
          sobreExperiencia: [
            '와카치나 중심 미팅 포인트(Hospedaje Hawka, Av. Ángela Perotti s/n, Jaku Coffee 옆)에서 만나 왁싱된 바디보드, 헬멧, 고글, 반다나를 착용하고 안전 수칙을 안내받습니다.',
            '버기카를 타고 사구 능선으로 이동해 5회 이상 엎드려 타는 바디보드를 체험합니다. 강사가 매 코스마다 자세를 지도해 초보자도 안전하게 즐길 수 있습니다.',
            '해 질 녘 정상에서 무료 HD 사진과 영상을 남기고, 모든 주행을 마친 뒤 별빛 아래 모닥불에 모여 음악과 마시멜로, 피스코 사워 칵테일로 여유롭게 마무리합니다.'
          ],
          chips: { duracion: '약 6시간', modalidad: '엎드린 바디보드(쉬움)', transporte: '사막 버기카', edad: '만 15세 이상' },
          itinerario: [
            { hora: '3:00 PM - 3:20 PM', fase: 'Step 01', titulo: '체크인 & 바디보드 장비', desc: 'Hospedaje Hawka, Av. Ángela Perotti s/n 미팅, 바디보드·헬멧·고글·반다나 지급 및 안전 브리핑.' },
            { hora: '3:20 PM - 5:15 PM', fase: 'Step 02', titulo: '5+회 바디보드 & 버기카 드라이브', desc: '가이드와 함께하는 5회 이상 단계별 바디보드 라이딩 및 사구 버기카 투어.' },
            { hora: '5:15 PM - 6:00 PM', fase: 'Step 03', titulo: '선셋 정상 & 무료 HD 촬영', desc: '사막 노을 감상과 함께 무료 고화질 사진 및 액션 영상 촬영.' },
            { hora: '6:00 PM - 8:45 PM', fase: 'Step 04', titulo: '밤 모닥불 & 피스코 사워', desc: '라이딩 종료 후 별빛 모닥불 앞에서 음악, 마시멜로와 무료 칵테일 즐기기.' }
          ],
          noIncluye: [
            '와카치나 자연보전지역 입장세(ACR): 1인 S/ 8.00.',
            '가이드 및 기사님에 대한 선택적 팁.'
          ],
          faqs: [
            { q: '바디보드 경험이 없어도 탈 수 있나요?', a: '네! 보드 위에 엎드려 타기 때문에 균형 잡기와 제동이 매우 쉬우며 강사가 매번 도와드립니다.' },
            { q: '제공되는 장비와 개인 준비물은 무엇인가요?', a: '바디보드, 헬멧, 고글, 반다나가 제공됩니다. 편한 운동화, 선크림, 식수, 밤 모닥불용 가벼운 겉옷을 챙겨오세요.' },
            { q: '미팅 장소와 참여 제한 사항은 어떻게 되나요?', a: 'Hospedaje Hawka, Av. Ángela Perotti s/n(와카치나)에서 출발합니다. 만 15세 미만, 임산부, 허리 질환자 및 최근 수술 환자는 이용이 제한됩니다.' },
            { q: '사진 전달과 칵테일 제공 시점은 언제인가요?', a: 'HD 사진과 영상은 당일 무료로 전달되며, 주류는 안전을 위해 모든 보드·버기카 체험이 끝난 모닥불 타임에만 제공됩니다.' },
            { q: '무료 취소가 가능한가요?', a: '출발 24시간 전까지 WhatsApp으로 알려주시면 무료 취소 및 일정 변경이 가능합니다.' }
          ],
          seo: {
            titulo: '와카치나 바디보드 & 버기카 모닥불 투어 | Sand Board Evolution',
            descripcion: '공식 직영 예약: 헬멧·고글 포함 와카치나 바디보드 & 사막 버기카, 5회 이상 하강, 무료 HD 사진, 선셋 모닥불 & 피스코 사워.',
            keywords: '와카치나 바디보드 버기카, 와카치나 샌드보딩 모닥불, 이카 사막 투어 피스코 사워, sand board evolution'
          }
        }
      }
    }
  },
  {
    docId: 10002,
    id: 10002,
    slug: 'sandboarding-tour-huacachina-fogata-cocteles',
    categoria: 'pro',
    activo: false,
    agotado: false,
    pin: false,
    orden: 2,
    imagen: '/repowii/01_portada_sandboard.webp',
    galeria: [
      { src: '/repowii/01_portada_sandboard.webp', alt: 'Sandboarding de pie con botas profesionales en las dunas de Huacachina' },
      { src: '/repowii/02_sandboard_en_accion.webp', alt: 'Descenso progresivo en tabla de sandboard con guía local' },
      { src: '/repowii/03_preparacion_con_tabla.webp', alt: 'Botas acolchadas de snowboard y fijaciones regulables para sandboarding' },
      { src: '/repowii/04_tabla_y_equipamiento.webp', alt: 'Tablas profesionales de sandboard enceradas en Ica' },
      { src: '/repowii/05_recuerdo_en_las_dunas.webp', alt: 'Fotos y videos de acción practicando sandboard al atardecer' },
      { src: '/repowii/08_cascos_gafas_y_tablas.webp', alt: 'Casco, antiparras y equipo completo de sandboarding' }
    ],
    precios: { usd: 35, pen: 120 },
    promo: { activa: false, pct: 0, inicio: '', fin: '' },
    cupoDia: 40,
    cancelHoras: 24,
    duracion: '6h aprox.',
    horaSalida: '3:00 PM',
    fecha: '2026/11/29',
    horarios: ['3:00 PM (Atardecer & Fogata)', '10:30 AM (Clase Mañana)'],
    idiomas: {
      es: {
        tag: 'Técnica Pro · Estilo Snowboard',
        badgeIzq: 'Turno Sunset 3:00 PM',
        badgeDer: 'Botas Pro + Pisco Sour',
        titulo: 'Sandboarding Tour en Huacachina con Fogata y Cócteles',
        resumen: 'Disfruta una aventura de sandboarding de pie con botas profesionales, tabla de sandboard encerada y guía bilingüe (ES/EN). Descensos progresivos, atardecer, buena música, fogata y cócteles.',
        incluye: [
          'Tabla de sandboard con botas acolchadas estilo snowboard y fijaciones regulables.',
          'Monitor profesional bilingüe (Español e Inglés) con instrucción adaptada a tu nivel.',
          'Clase práctica en duna de iniciación y descensos progresivos de sandboarding.',
          'Casco de seguridad, gafas de protección (antiparras) y pañuelo para la arena.',
          'Paseo en buggy por las dunas de Huacachina hasta las mejores crestas.',
          'Parada panorámica al atardecer con fotos y videos HD incluidos gratis.',
          'Fogata nocturna con buena música, ambiente grupal y cócteles de cortesía.'
        ],
        detalle: {
          tituloLargo: 'Sandboarding Tour en Huacachina: Sandboard con Botas, Clases, Atardecer, Fogata & Cócteles',
          sobreExperiencia: [
            'Reunión en Huacachina (Hospedaje Hawka, Av. Ángela Perotti s/n, al costado de Jaku Coffee) para probarte tus botas de sandboard de talla exacta, casco, gafas de protección y pañuelo contra la arena antes de salir a las dunas.',
            'Comenzamos en una pendiente de práctica donde nuestro instructor profesional (Español e Inglés) te enseña postura, equilibrio y control de cantos sobre el sandboard, avanzando luego a descensos progresivos de pie.',
            'Entre cada bajada capturamos fotos y videos HD y admiramos el atardecer del desierto, cerrando alrededor de una fogata con buena música, risas entre viajeros y cócteles incluidos al finalizar el sandboarding.'
          ],
          chips: { duracion: '6 Horas aprox.', modalidad: 'Sandboard de Pie (Botas)', transporte: 'Buggy de Dunas', edad: 'Desde 15 años' },
          itinerario: [
            { hora: '3:00 PM - 3:25 PM', fase: 'Paso 01', titulo: 'Check-in & Fitting de Sandboard', desc: 'Encuentro en Hospedaje Hawka, Av. Ángela Perotti s/n, ajuste de botas pro, fijaciones, casco, antiparras y pañuelo.' },
            { hora: '3:25 PM - 5:15 PM', fase: 'Paso 02', titulo: 'Clase Base & Sandboarding Progresivo', desc: 'Práctica guiada en duna de iniciación y descensos progresivos con coach bilingüe y buggy.' },
            { hora: '5:15 PM - 6:00 PM', fase: 'Paso 03', titulo: 'Atardecer Dorado & Fotos HD', desc: 'Pausa panorámica en la cresta para contemplar el ocaso y capturar fotos y videos gratis.' },
            { hora: '6:00 PM - 8:45 PM', fase: 'Paso 04', titulo: 'Fogata, Buena Música & Cócteles', desc: 'Velada nocturna junto al fuego bajo las estrellas con música, buena compañía y cócteles incluidos.' }
          ],
          noIncluye: [
            'Tasa turística del Área de Conservación Regional (ACR Huacachina): S/ 8.00 por persona.',
            'Propinas opcionales para instructores y conductor.'
          ],
          faqs: [
            { q: '¿Puedo hacer sandboarding si nunca hice snowboard?', a: 'Sí, empezamos en una duna de iniciación y el monitor bilingüe adapta cada consejo y descenso a tu ritmo y equilibrio.' },
            { q: '¿Qué incluye el equipo de sandboard y qué debo llevar?', a: 'Incluimos sandboard, botas acolchadas, fijaciones, casco, antiparras y pañuelo. Trae ropa y calzado cómodo, bloqueador, agua y abrigo ligero para la fogata.' },
            { q: '¿Dónde nos encontramos y hay restricciones?', a: 'Punto de encuentro: Hospedaje Hawka, Av. Ángela Perotti s/n, Huacachina. No apto para menores de 15 años, embarazadas o personas con lesiones de espalda o cirugía reciente.' },
            { q: '¿Cómo entregan las fotos y cuándo sirven los cócteles?', a: 'Las fotos y videos HD van incluidos gratis el mismo día. Los cócteles se sirven al finalizar el sandboarding junto a la fogata y música.' },
            { q: '¿Puedo cancelar o cambiar fecha sin costo?', a: 'Sí, cancelación o reprogramación gratuita avisando por WhatsApp con 24 horas de anticipación.' }
          ],
          seo: {
            titulo: 'Sandboarding Tour Huacachina con Fogata | Sand Board Evolution',
            descripcion: 'Sandboarding de pie en Huacachina con sandboard y botas pro, guía español/inglés, clases progresivas, fotos HD, sunset, buena música, fogata y cócteles.',
            keywords: 'sandboarding tour huacachina, sandboard huacachina, sandboard con botas ica, sandboarding fogata cocteles, sand board evolution'
          }
        }
      },
      en: {
        tag: 'Pro Technique · Snowboard Style',
        badgeIzq: 'Sunset Shift 3:00 PM',
        badgeDer: 'Pro Boots + Cocktails',
        titulo: 'Huacachina Sandboarding Tour with Bonfire & Cocktails',
        resumen: 'Enjoy a standing sandboarding adventure with padded snowboard boots, waxed pro sandboard and bilingual guide (EN/ES). Progressive runs, sunset views, great music, bonfire & cocktails.',
        incluye: [
          'Pro sandboard with padded snowboard boots and adjustable bindings.',
          'Professional bilingual guide & instructor (English and Spanish).',
          'Practice lesson on beginner dune plus progressive sandboarding runs.',
          'Safety helmet, protective goggles and desert sand bandana.',
          'Dune buggy ride across Huacachina’s desert ridges.',
          'Golden hour sunset panoramic stop with free HD photos and videos.',
          'Night bonfire with great music, travelers’ vibe and complimentary cocktails.'
        ],
        detalle: {
          tituloLargo: 'Sandboarding Tour in Huacachina: Pro Sandboard, Coaching, Sunset, Bonfire & Cocktails',
          sobreExperiencia: [
            'Meet at our central Huacachina spot (Hospedaje Hawka, Av. Ángela Perotti s/n, next to Jaku Coffee) for custom-sized snowboard boots, bindings, helmet, protective goggles and sand bandana.',
            'Start on an easy beginner slope where your bilingual instructor teaches stance, balance and edge control before moving to progressive sandboarding descents tailored to your pace.',
            'Capture sunset colors and complimentary HD action photos along the ridges, then unwind around the campfire with great music, fellow travelers and cocktails served after riding.'
          ],
          chips: { duracion: 'Approx. 6 Hours', modalidad: 'Standing Sandboard (Boots)', transporte: 'Dune Buggy', edad: 'Ages 15+' },
          itinerario: [
            { hora: '3:00 PM - 3:25 PM', fase: 'Step 01', titulo: 'Check-in & Pro Sandboard Fitting', desc: 'Meet at Hospedaje Hawka, Av. Ángela Perotti s/n for boot sizing, binding setup, helmet, goggles and bandana.' },
            { hora: '3:25 PM - 5:15 PM', fase: 'Step 02', titulo: 'Practice Dune & Progressive Sandboarding', desc: 'Beginner dune lesson followed by progressive standing runs with your bilingual coach and buggy.' },
            { hora: '5:15 PM - 6:00 PM', fase: 'Step 03', titulo: 'Desert Sunset & Free HD Photos', desc: 'Scenic ridge pause for golden sunset views and complimentary HD photos and action video.' },
            { hora: '6:00 PM - 8:45 PM', fase: 'Step 04', titulo: 'Bonfire, Great Music & Cocktails', desc: 'Starry campfire gathering with good music, great company and included cocktails after riding.' }
          ],
          noIncluye: [
            'Huacachina Regional Conservation municipal entrance ticket: S/ 8.00 per person.',
            'Optional tips for instructors and driver.'
          ],
          faqs: [
            { q: 'Can I join if I have never snowboarded or sandboarded?', a: 'Yes! We begin on an initiation slope and our bilingual coach adapts coaching and slopes step by step.' },
            { q: 'What gear is provided and what should I bring?', a: 'Pro sandboard, boots, bindings, helmet, goggles and bandana are included. Bring comfy closed shoes, sunscreen, water and a light evening layer.' },
            { q: 'Where do we meet and are there restrictions?', a: 'Meeting point is Hospedaje Hawka, Av. Ángela Perotti s/n, Huacachina. Not suitable under 15, during pregnancy, or with back injuries or recent surgery.' },
            { q: 'When are photos sent and cocktails served?', a: 'HD photos and videos are shared free the same day. Cocktails are served at the bonfire after all sandboarding runs finish.' },
            { q: 'Is free cancellation included?', a: 'Yes, cancel or reschedule free of charge via WhatsApp up to 24 hours in advance.' }
          ],
          seo: {
            titulo: 'Sandboarding Tour Huacachina Bonfire | Sand Board Evolution',
            descripcion: 'Standing sandboarding in Huacachina with pro sandboard & boots, EN/ES instructor, progressive dunes, free HD photos, sunset, great music, bonfire & cocktails.',
            keywords: 'sandboarding huacachina, sandboard tour huacachina, snowboard boots sandboarding peru, bonfire cocktails ica'
          }
        }
      },
      pt: {
        tag: 'Técnica Pro · Estilo Snowboard',
        badgeIzq: 'Turno Sunset 3:00 PM',
        badgeDer: 'Botas Pro + Coquetéis',
        titulo: 'Sandboarding Tour em Huacachina com Fogueira e Coquetéis',
        resumen: 'Viva uma aventura de sandboarding em pé com botas de snowboard, prancha de sandboard e guia bilíngue (ES/EN). Descidas progressivas, pôr do sol, boa música, fogueira e coquetéis.',
        incluye: [
          'Prancha de sandboard profissional com botas acolchoadas e fixações ajustáveis.',
          'Instrutor profissional bilíngue (Espanhol e Inglês) adaptado ao seu nível.',
          'Aula prática em duna de iniciação e descidas progressivas de sandboarding.',
          'Capacete de segurança, óculos de proteção e lenço contra a areia.',
          'Passeio de buggy pelas dunas gigantes de Huacachina.',
          'Parada panorâmica ao pôr do sol com fotos e vídeos HD gratuitos.',
          'Fogueira noturna com boa música, clima leve e coquetéis de cortesia.'
        ],
        detalle: {
          tituloLargo: 'Sandboarding Tour em Huacachina: Sandboard com Botas, Aula, Pôr do Sol, Fogueira & Coquetéis',
          sobreExperiencia: [
            'Encontro na Hospedaje Hawka, Av. Ángela Perotti s/n em Huacachina para ajustar botas no seu tamanho, prancha de sandboard, capacete, óculos e lenço de proteção.',
            'Iniciamos em uma duna suave onde nosso instrutor bilíngue ensina postura, equilíbrio e manobras antes das descidas progressivas em pé.',
            'Depois contemplamos o pôr do sol com fotos HD grátis e encerramos na fogueira com boa música, conversa entre viajantes e coquetéis após a prática.'
          ],
          chips: { duracion: 'Aprox. 6 Horas', modalidad: 'Sandboard em Pé (Botas)', transporte: 'Buggy de Dunas', edad: 'A partir de 15 anos' },
          itinerario: [
            { hora: '3:00 PM - 3:25 PM', fase: 'Passo 01', titulo: 'Check-in & Ajuste de Botas', desc: 'Hospedaje Hawka, Av. Ángela Perotti s/n, ajuste de botas pro, fixações, capacete, óculos e lenço.' },
            { hora: '3:25 PM - 5:15 PM', fase: 'Passo 02', titulo: 'Aula Inicial & Sandboarding Progressivo', desc: 'Duna escola e descidas progressivas com guia bilíngue e passeio de buggy.' },
            { hora: '5:15 PM - 6:00 PM', fase: 'Passo 03', titulo: 'Pôr do Sol & Fotos HD', desc: 'Parada no alto das dunas com fotos e vídeos profissionais incluídos.' },
            { hora: '6:00 PM - 8:45 PM', fase: 'Passo 04', titulo: 'Fogueira, Boa Música & Coquetéis', desc: 'Fim de tarde ao redor do fogo sob as estrelas com música e drinques.' }
          ],
          noIncluye: [
            'Taxa de entrada na Área de Conservação Regional (ACR Huacachina): S/ 8.00 por pessoa.',
            'Gorjetas opcionais para instrutores e motorista.'
          ],
          faqs: [
            { q: 'Preciso ter experiência prévia em snowboard?', a: 'Não! Começamos em duna de prática e o monitor orienta cada descida conforme seu ritmo.' },
            { q: 'Qual equipamento está incluído?', a: 'Sandboard, botas, fixações, capacete, óculos e lenço. Traga tênis confortável, protetor solar, água e casaco leve.' },
            { q: 'Onde fica o ponto de encontro?', a: 'Hospedaje Hawka, Av. Ángela Perotti s/n, Huacachina. Não indicado para menores de 15 anos, gestantes ou problemas na coluna.' },
            { q: 'Quando recebo fotos e coquetéis?', a: 'Fotos HD são enviadas grátis no mesmo dia e os coquetéis são servidos na fogueira após os descensos.' },
            { q: 'Posso cancelar grátis?', a: 'Sim, cancelamento ou remarcação gratuita até 24 horas antes pelo WhatsApp.' }
          ],
          seo: {
            titulo: 'Sandboarding Tour Huacachina Fogueira | Sand Board Evolution',
            descripcion: 'Sandboarding em pé em Huacachina com sandboard e botas pro, guia ES/EN, aulas progressivas, fotos HD grátis, pôr do sol, música, fogueira e coquetéis.',
            keywords: 'sandboarding tour huacachina, sandboard huacachina, sandboard com botas ica, fogueira coqueteis'
          }
        }
      },
      fr: {
        tag: 'Technique Pro · Style Snowboard',
        badgeIzq: 'Départ Sunset 3:00 PM',
        badgeDer: 'Bottes Pro + Cocktails',
        titulo: 'Sandboarding Tour à Huacachina avec Feu de Camp et Cocktails',
        resumen: 'Vivez une aventure de sandboarding debout avec bottes pro, planche de sandboard et guide bilingue (EN/ES). Descentes progressives, coucher de soleil, bonne musique, feu de camp et cocktails.',
        incluye: [
          'Planche de sandboard avec bottes rembourrées type snowboard et fixations réglables.',
          'Moniteur professionnel bilingue (Espagnol et Anglais) adapté à votre niveau.',
          'Cours sur dune d’initiation puis descentes progressives en sandboarding.',
          'Casque de sécurité, lunettes de protection et foulard anti-sable.',
          'Parcours en buggy dans les grandes dunes de Huacachina.',
          'Arrêt panoramique au coucher du soleil avec photos et vidéos HD gratuites.',
          'Feu de camp nocturne avec bonne musique, ambiance conviviale et cocktails offerts.'
        ],
        detalle: {
          tituloLargo: 'Sandboarding Tour à Huacachina : Sandboard, Cours, Sunset, Feu de Camp & Cocktails',
          sobreExperiencia: [
            'Rendez-vous Hospedaje Hawka, Av. Ángela Perotti s/n à Huacachina pour équiper vos bottes à la bonne taille, votre sandboard, casque, lunettes et foulard.',
            'Nous débutons sur une dune d’apprentissage où votre moniteur bilingue enseigne posture, équilibre et virages avant des descentes progressives.',
            'Pause au sommet face au coucher de soleil avec photos HD gratuites, suivie d’un feu de camp musical avec cocktails servis après le sandboard.'
          ],
          chips: { duracion: 'Env. 6 Heures', modalidad: 'Sandboard Debout (Bottes)', transporte: 'Buggy des Dunes', edad: 'Dès 15 ans' },
          itinerario: [
            { hora: '3:00 PM - 3:25 PM', fase: 'Étape 01', titulo: 'Accueil & Équipement Sandboard', desc: 'Hospedaje Hawka, Av. Ángela Perotti s/n, réglage bottes pro, fixations, casque, lunettes et foulard.' },
            { hora: '3:25 PM - 5:15 PM', fase: 'Étape 02', titulo: 'Cours Base & Sandboarding Progressif', desc: 'Dune école et descentes progressives debout avec coach bilingue et buggy.' },
            { hora: '5:15 PM - 6:00 PM', fase: 'Étape 03', titulo: 'Coucher de Soleil & Photos HD', desc: 'Arrêt panoramique doré avec séance photo et vidéos gratuites.' },
            { hora: '6:00 PM - 8:45 PM', fase: 'Étape 04', titulo: 'Feu de Camp, Musique & Cocktails', desc: 'Soirée chaleureuse autour du feu sous les étoiles avec musique et cocktails.' }
          ],
          noIncluye: [
            'Taxe municipale de conservation de Huacachina (ACR) : S/ 8.00 par personne.',
            'Pourboires facultatifs pour les moniteurs et le chauffeur.'
          ],
          faqs: [
            { q: 'Faut-il savoir faire du snowboard ?', a: 'Non ! Nous démarrons sur une pente douce et le moniteur bilingue vous guide étape par étape.' },
            { q: 'Quel matériel est fourni ?', a: 'Sandboard, bottes, fixations, casque, lunettes et foulard inclus. Apportez chaussures fermées, crème solaire, eau et petite laine.' },
            { q: 'Où est le point de rendez-vous ?', a: 'Hospedaje Hawka, Av. Ángela Perotti s/n, Huacachina. Déconseillé aux moins de 15 ans, femmes enceintes ou problèmes de dos.' },
            { q: 'Quand reçoit-on photos et cocktails ?', a: 'Photos HD envoyées gratuitement le jour même ; cocktails servis au feu de camp après les descentes.' },
            { q: 'Annulation gratuite possible ?', a: 'Oui, annulation ou report gratuit jusqu’à 24 heures avant par WhatsApp.' }
          ],
          seo: {
            titulo: 'Sandboarding Tour Huacachina Soirée | Sand Board Evolution',
            descripcion: 'Sandboarding debout à Huacachina avec sandboard & bottes pro, guide ES/EN, cours progressifs, photos HD, coucher de soleil, musique, feu de camp et cocktails.',
            keywords: 'sandboarding huacachina, sandboard huacachina, sandboard bottes ica, feu de camp cocktails'
          }
        }
      },
      de: {
        tag: 'Pro-Technik · Snowboard-Stil',
        badgeIzq: 'Sunset-Tour 3:00 PM',
        badgeDer: 'Pro-Boots + Cocktails',
        titulo: 'Sandboarding Tour in Huacachina mit Lagerfeuer & Cocktails',
        resumen: 'Erlebe echtes Sandboarding im Stehen mit Snowboard-Boots, Profi-Sandboard und zweisprachigem Guide (EN/ES). Progressive Abfahrten, Sonnenuntergang, gute Musik, Lagerfeuer & Cocktails.',
        incluye: [
          'Profi-Sandboard mit gepolsterten Snowboard-Boots und verstellbarer Bindung.',
          'Professioneller zweisprachiger Guide (Englisch & Spanisch) für jedes Level.',
          'Übungskurs an einer Einsteigerdüne sowie progressive Sandboarding-Abfahrten.',
          'Schutzhelm, Schutzbrille und Halstuch gegen den Wüstensand.',
          'Buggyfahrt zu den besten Dünenkämmen von Huacachina.',
          'Sonnenuntergangsstopp mit kostenlosen HD-Fotos und Aktionsvideos.',
          'Abendliches Lagerfeuer mit guter Musik, netter Gesellschaft & Cocktails.'
        ],
        detalle: {
          tituloLargo: 'Sandboarding Tour Huacachina: Sandboard mit Boots, Kurs, Sunset, Lagerfeuer & Cocktails',
          sobreExperiencia: [
            'Treffen an der Hospedaje Hawka, Av. Ángela Perotti s/n in Huacachina zur Anprobe passender Snowboard-Boots, Bindung, Sandboard, Helm, Brille und Halstuch.',
            'Wir starten an einem sanften Übungshang, wo dein zweisprachiger Lehrer Stand, Balance und Kurventechnik zeigt, gefolgt von progressiven Abfahrten.',
            'Genieße den Sonnenuntergang mit gratis HD-Fotos und lasse den Abend am Lagerfeuer mit guter Musik, netten Mitreisenden und Cocktails nach dem Fahren ausklingen.'
          ],
          chips: { duracion: 'Ca. 6 Stunden', modalidad: 'Stehend Sandboard (Boots)', transporte: 'Dünenbuggy', edad: 'Ab 15 Jahren' },
          itinerario: [
            { hora: '3:00 PM - 3:25 PM', fase: 'Schritt 01', titulo: 'Check-in & Sandboard-Fitting', desc: 'Hospedaje Hawka, Av. Ángela Perotti s/n, Boot-Größenwahl, Bindung, Helm, Brille und Tuch.' },
            { hora: '3:25 PM - 5:15 PM', fase: 'Schritt 02', titulo: 'Übungshang & Progressive Runs', desc: 'Technikkurs und stehende Sandboard-Abfahrten mit zweisprachigem Coach.' },
            { hora: '5:15 PM - 6:00 PM', fase: 'Schritt 03', titulo: 'Wüsten-Sunset & HD-Fotos', desc: 'Panoramapause auf dem Dünenkamm mit kostenlosen HD-Fotos und Clips.' },
            { hora: '6:00 PM - 8:45 PM', fase: 'Schritt 04', titulo: 'Lagerfeuer, Musik & Cocktails', desc: 'Gemütlicher Abend am Feuer unter Sternen mit guter Musik und Cocktails.' }
          ],
          noIncluye: [
            'Kommunale Schutzgebietsgebühr (ACR Huacachina): S/ 8.00 pro Person.',
            'Optionale Trinkgelder für Lehrer und Fahrer.'
          ],
          faqs: [
            { q: 'Brauche ich Snowboard-Vorkenntnisse?', a: 'Nein, wir üben zuerst am Anfängerhang und der Coach hilft Schritt für Schritt.' },
            { q: 'Was wird gestellt und was mitbringen?', a: 'Sandboard, Boots, Helm, Brille und Tuch inklusive. Bitte feste Schuhe, Sonnencreme, Wasser und eine leichte Jacke mitbringen.' },
            { q: 'Wo ist der Treffpunkt?', a: 'Hospedaje Hawka, Av. Ángela Perotti s/n, Huacachina. Nicht geeignet unter 15, bei Schwangerschaft oder Rückenproblemen.' },
            { q: 'Wann gibt es Fotos und Cocktails?', a: 'HD-Fotos gibt es kostenlos am selben Tag; Cocktails werden am Lagerfeuer nach dem Sandboarding serviert.' },
            { q: 'Ist kostenlose Stornierung möglich?', a: 'Ja, bis 24 Stunden vorher kostenlos per WhatsApp.' }
          ],
          seo: {
            titulo: 'Sandboarding Tour Huacachina + Feuer | Sand Board Evolution',
            descripcion: 'Stehendes Sandboarding in Huacachina mit Sandboard & Boots, EN/ES-Guide, Kurs, gratis HD-Fotos, Sonnenuntergang, guter Musik, Lagerfeuer & Cocktails.',
            keywords: 'sandboarding tour huacachina, sandboard huacachina, sandboard boots peru, lagerfeuer cocktails'
          }
        }
      },
      nl: {
        tag: 'Pro Techniek · Snowboardstijl',
        badgeIzq: 'Sunset Tour 3:00 PM',
        badgeDer: 'Pro Boots + Cocktails',
        titulo: 'Sandboarding Tour in Huacachina met Kampvuur & Cocktails',
        resumen: 'Beleef een staand sandboarding-avontuur met snowboardschoenen, pro sandboard en tweetalige gids (EN/ES). Progressieve afdalingen, zonsondergang, goede muziek, kampvuur & cocktails.',
        incluye: [
          'Professioneel sandboard met gevoerde snowboardschoenen en verstelbare bindingen.',
          'Professionele tweetalige gids en instructeur (Engels en Spaans).',
          'Oefenles op een beginnersduin en progressieve sandboarding-afdalingen.',
          'Veiligheidshelm, beschermbril en sjaaltje tegen het zand.',
          'Duinbuggyrit naar de hoogste zandtoppen van Huacachina.',
          'Panoramische zonsondergangstop met gratis HD-foto’s en video’s.',
          'Avondkampvuur met goede muziek, fijn gezelschap en gratis cocktails.'
        ],
        detalle: {
          tituloLargo: 'Sandboarding Tour Huacachina: Sandboard met Boots, Les, Sunset, Kampvuur & Cocktails',
          sobreExperiencia: [
            'Verzamelen bij Hospedaje Hawka, Av. Ángela Perotti s/n in Huacachina voor snowboardschoenen op maat, sandboard, helm, bril en zandsjaal.',
            'We beginnen op een oefenduin waar de instructeur houding, balans en bochten uitlegt voor steeds uitdagendere afdalingen.',
            'Geniet van de zonsondergang met gratis HD-foto’s en praat gezellig na bij het kampvuur met goede muziek en cocktails na het sandboarden.'
          ],
          chips: { duracion: 'Ca. 6 Uur', modalidad: 'Staand Sandboard (Boots)', transporte: 'Duinbuggy', edad: 'Vanaf 15 jaar' },
          itinerario: [
            { hora: '3:00 PM - 3:25 PM', fase: 'Stap 01', titulo: 'Check-in & Sandboard Fitting', desc: 'Hospedaje Hawka, Av. Ángela Perotti s/n, pasvorm snowboardschoenen, bindingen, helm, bril en sjaal.' },
            { hora: '3:25 PM - 5:15 PM', fase: 'Stap 02', titulo: 'Oefenduin & Progressieve Runs', desc: 'Techniekles en staande afdalingen met tweetalige coach en duinbuggy.' },
            { hora: '5:15 PM - 6:00 PM', fase: 'Stap 03', titulo: 'Zonsondergang & HD Foto’s', desc: 'Fotostop bij zonsondergang met gratis foto’s en video’s.' },
            { hora: '6:00 PM - 8:45 PM', fase: 'Stap 04', titulo: 'Kampvuur, Muziek & Cocktails', desc: 'Avond rond het vuur onder de sterren met goede muziek en cocktails.' }
          ],
          noIncluye: [
            'Gemeentelijke toegangsheffing natuurreservaat Huacachina (ACR): S/ 8.00 per persoon.',
            'Optionele fooien voor instructeurs en chauffeur.'
          ],
          faqs: [
            { q: 'Heb ik snowboard-ervaring nodig?', a: 'Nee, we starten rustig op een oefenhelling en onze tweetalige instructeur begeleidt je stap voor stap.' },
            { q: 'Wat is inbegrepen en wat neem ik mee?', a: 'Sandboard, boots, helm, bril en bandana inbegrepen. Neem dichte schoenen, zonnebrand, water en een licht vest mee.' },
            { q: 'Waar is het trefpunt?', a: 'Hospedaje Hawka, Av. Ángela Perotti s/n, Huacachina. Niet geschikt onder 15 jaar, tijdens zwangerschap of bij rugklachten.' },
            { q: 'Wanneer krijgen we foto’s en cocktails?', a: 'HD-foto’s worden dezelfde dag gratis gedeeld; cocktails volgen na het sandboarden rond het kampvuur.' },
            { q: 'Kan ik gratis annuleren?', a: 'Ja, kosteloos annuleren of wijzigen tot 24 uur vooraf via WhatsApp.' }
          ],
          seo: {
            titulo: 'Sandboarding Tour Huacachina + Kampvuur | Sand Board Evolution',
            descripcion: 'Staand sandboarden in Huacachina met pro sandboard & boots, EN/ES-gids, les, gratis HD-foto’s, zonsondergang, goede muziek, kampvuur & cocktails.',
            keywords: 'sandboarding huacachina, sandboard tour ica, sandboard boots huacachina, kampvuur cocktails'
          }
        }
      },
      it: {
        tag: 'Tecnica Pro · Stile Snowboard',
        badgeIzq: 'Turno Tramonto 3:00 PM',
        badgeDer: 'Scarponi Pro + Cocktail',
        titulo: 'Sandboarding Tour a Huacachina con Falò e Cocktail',
        resumen: 'Vivi un’avventura di sandboarding in piedi con scarponi da snowboard, tavola da sandboard e guida bilingue (ES/EN). Discese progressive, tramonto, buona musica, falò e cocktail.',
        incluye: [
          'Tavola da sandboard professionale con scarponi imbottiti e attacchi regolabili.',
          'Istruttore professionale bilingue (Spagnolo e Inglese) adatto al tuo livello.',
          'Lezione pratica su duna iniziale e discese progressive di sandboarding.',
          'Casco di sicurezza, occhiali protettivi e bandana antisabbia.',
          'Trasferimento in buggy tra le dune di Huacachina.',
          'Sosta panoramica al tramonto con foto e video HD gratuiti.',
          'Falò serale con buona musica, ottima compagnia e cocktail inclusi.'
        ],
        detalle: {
          tituloLargo: 'Sandboarding Tour a Huacachina: Sandboard con Scarponi, Lezione, Tramonto, Falò & Cocktail',
          sobreExperiencia: [
            'Ritrovo in Hospedaje Hawka, Av. Ángela Perotti s/n a Huacachina per indossare scarponi da snowboard della tua misura, sandboard, casco, occhiali e bandana.',
            'Iniziamo su una duna didattica dove l’istruttore bilingue insegna postura, equilibrio e controllo prima delle discese progressive in piedi.',
            'Ammiriamo il tramonto nel deserto con foto HD gratis e chiudiamo attorno al falò con buona musica, nuovi amici e cocktail serviti dopo il sandboarding.'
          ],
          chips: { duracion: 'Circa 6 Ore', modalidad: 'Sandboard in Piedi (Scarponi)', transporte: 'Buggy delle Dune', edad: 'Dai 15 anni' },
          itinerario: [
            { hora: '3:00 PM - 3:25 PM', fase: 'Passo 01', titulo: 'Check-in & Fitting Sandboard', desc: 'Hospedaje Hawka, Av. Ángela Perotti s/n, scarponi pro su misura, attacchi, casco, occhiali e bandana.' },
            { hora: '3:25 PM - 5:15 PM', fase: 'Passo 02', titulo: 'Lezione Base & Discese Progressive', desc: 'Duna scuola e discese di sandboarding in piedi con guida bilingue e buggy.' },
            { hora: '5:15 PM - 6:00 PM', fase: 'Passo 03', titulo: 'Tramonto & Foto HD Gratis', desc: 'Pausa panoramica sulla cresta per foto e video gratuiti al calar del sole.' },
            { hora: '6:00 PM - 8:45 PM', fase: 'Passo 04', titulo: 'Falò, Buona Musica & Cocktail', desc: 'Serata attorno al fuoco sotto le stelle con musica, compagnia e cocktail.' }
          ],
          noIncluye: [
            'Tassa municipale dell’Area di Conservazione Regionale di Huacachina: S/ 8.00 a persona.',
            'Mance facoltative per istruttori e autista.'
          ],
          faqs: [
            { q: 'Serve esperienza con lo snowboard?', a: 'No! Partiamo da una duna facile con istruttore bilingue che adatta consigli e pendenze.' },
            { q: 'Che attrezzatura fornite e cosa porto?', a: 'Sandboard, scarponi, attacchi, casco, occhiali e bandana inclusi. Porta scarpe chiuse, crema solare, acqua e felpa per la sera.' },
            { q: 'Dov’è il punto d’incontro?', a: 'Hospedaje Hawka, Av. Ángela Perotti s/n, Huacachina. Sconsigliato sotto i 15 anni, in gravidanza o con problemi alla schiena.' },
            { q: 'Quando consegnate foto e cocktail?', a: 'Foto HD gratis in giornata; cocktail serviti attorno al falò dopo tutte le discese.' },
            { q: 'Posso cancellare gratis?', a: 'Sì, cancellazione o modifica gratuita su WhatsApp fino a 24 ore prima.' }
          ],
          seo: {
            titulo: 'Sandboarding Tour Huacachina + Falò | Sand Board Evolution',
            descripcion: 'Sandboarding in piedi a Huacachina con sandboard e scarponi pro, guida ES/EN, lezioni progressive, foto HD, tramonto, buona musica, falò e cocktail.',
            keywords: 'sandboarding huacachina, sandboard tour ica, sandboard con scarponi, falò cocktail huacachina'
          }
        }
      },
      ja: {
        tag: 'プロ仕様・スノーボード式',
        badgeIzq: '夕暮れ回 3:00 PM',
        badgeDer: 'ブーツ付き + カクテル',
        titulo: 'ワカチナ・サンドボーディング＆焚き火・カクテルツアー',
        resumen: '専用ブーツ付きのプロ仕様サンドボードとバイリンガル講師（英語・スペイン語）による立ち乗り体験。段階別滑走、夕日、心地よい音楽、焚き火とカクテルを満喫。',
        incluye: [
          'プロ仕様サンドボード、スノーボード用ブーツ＆調整可能バインディング一式。',
          '英語・スペイン語対応のプロ現地インストラクターによるレベル別指導。',
          '初心者向け練習砂丘でのレッスン＆段階的なサンドボーディング滑走。',
          '安全ヘルメット、保護ゴーグル、砂よけバンダナ。',
          'ワカチナ砂丘を移動するバギードライブ。',
          '砂丘サンセット観賞＆無料HD写真・動画撮影。',
          '心地よい音楽と仲間の輪を楽しむ夜の焚き火＆カクテル。'
        ],
        detalle: {
          tituloLargo: 'ワカチナ・サンドボーディング＆サンドボード体験：ブーツ指導・夕日・焚き火・カクテル',
          sobreExperiencia: [
            'Hospedaje Hawka, Av. Ángela Perotti s/nに集合し、サイズに合ったブーツ・サンドボード・ヘルメット・ゴーグル・バンダナを装着します。',
            'まずは緩やかな練習砂丘で英語・スペイン語対応のインストラクターが基本姿勢やバランスを指導し、自分のペースで段階的に滑走します。',
            '夕暮れの絶景と無料HD写真を収めた後は、心地よい音楽が流れる焚き火を囲んで仲間と語らい、カクテルで乾杯します。'
          ],
          chips: { duracion: '約6時間', modalidad: '立ち乗りサンドボード', transporte: '砂丘バギー', edad: '15歳以上' },
          itinerario: [
            { hora: '3:00 PM - 3:25 PM', fase: 'Step 01', titulo: '集合・サンドボード装着', desc: 'Hospedaje Hawka, Av. Ángela Perotti s/nにてブーツ・ボード・ヘルメット・ゴーグルフィッティング。' },
            { hora: '3:25 PM - 5:15 PM', fase: 'Step 02', titulo: '基礎練習＆段階的サンドボーディング', desc: '初心者砂丘での練習と英語・スペイン語講師付き段階滑走。' },
            { hora: '5:15 PM - 6:00 PM', fase: 'Step 03', titulo: '砂漠サンセット＆HD写真', desc: '尾根からの夕日鑑賞と無料のHD写真・アクション動画撮影。' },
            { hora: '6:00 PM - 8:45 PM', fase: 'Step 04', titulo: '焚き火・音楽＆カクテル', desc: '滑走後に星空の下で良い音楽とカクテルを楽しむリラックスタイム。' }
          ],
          noIncluye: [
            'ワカチナ自然保護区入場税（ACR）：お一人様 S/ 8.00。',
            'インストラクター・ドライバーへの任意のチップ。'
          ],
          faqs: [
            { q: 'スノーボードやサンドボード未経験でも大丈夫ですか？', a: 'はい！基礎斜面から始まり、バイリンガル講師がレベルに合わせて丁寧に教えます。' },
            { q: '含まれる装備と持ち物は？', a: 'サンドボード・ブーツ・ヘルメット・ゴーグル・バンダナ付き。歩きやすい靴、日焼け止め、水、夜用の軽い上着をお持ちください。' },
            { q: '集合場所と制限は？', a: 'Hospedaje Hawka, Av. Ángela Perotti s/n集合。15歳未満、妊娠中の方、腰痛や最近の手術経験者はご遠慮ください。' },
            { q: '写真とカクテルはいつですか？', a: 'HD写真は当日無料送付。カクテルは全滑走終了後の焚き火にて提供します。' },
            { q: 'キャンセル規定は？', a: '出発24時間前までWhatsAppで無料キャンセル・変更可能です。' }
          ],
          seo: {
            titulo: 'ワカチナ・サンドボーディング＋焚き火 | Sand Board Evolution',
            descripcion: 'ブーツ付きワカチナ・サンドボーディング＆サンドボード体験。英語/スペイン語講師、段階滑走、無料HD写真、夕日、音楽、焚き火＆カクテル。',
            keywords: 'ワカチナ サンドボーディング, サンドボード ブーツ イカ, ワカチナ 焚き火 カクテル'
          }
        }
      },
      zh: {
        tag: '专业技巧 · 单板滑雪体验',
        badgeIzq: '日落场 3:00 PM',
        badgeDer: '含专业雪靴 + 鸡尾酒',
        titulo: '瓦卡奇纳站立滑沙（Sandboarding）日落音乐篝火鸡尾酒之旅',
        resumen: '配备专业雪靴与固定器的站立式 Sandboard 滑沙体验，由英语/西语双语教练全程教学。渐进式滑降、金色日落、好听音乐、星空篝火与鸡尾酒一应俱全。',
        incluye: [
          '专业 Sandboard 滑沙板，配缓震单板雪靴及可调固定器。',
          '英语及西班牙语双语专业滑沙教练，根据个人水平悉心指导。',
          '新手入门坡教学与渐进式沙丘站立滑沙（Sandboarding）体验。',
          '安全头盔、防风护目镜及防沙面巾全套护具。',
          '乘坐沙漠越野车穿梭瓦卡奇纳壮丽沙丘。',
          '山顶日落全景停留与免费高清旅拍照片及视频。',
          '夜晚沙漠篝火晚会，含动听音乐、融洽氛围与免费鸡尾酒。'
        ],
        detalle: {
          tituloLargo: '瓦卡奇纳 Sandboarding 站立滑沙之旅：专业雪靴教学、日落、音乐、篝火与鸡尾酒',
          sobreExperiencia: [
            '于瓦卡奇纳 Hospedaje Hawka, Av. Ángela Perotti s/n 集合，试穿合脚单板雪靴、Sandboard 滑板、头盔、护目镜及防沙面巾。',
            '首先前往练习沙丘，由专业双语教练（英语/西语）手把手教授站姿、重心控制与刹车技巧，再由浅入深挑战更大沙坡。',
            '滑行间隙免费拍摄高清大片并欣赏沙漠落日，项目结束后围坐篝火旁，伴随动听音乐与新朋友畅饮特调鸡尾酒。'
          ],
          chips: { duracion: '约6小时', modalidad: '站立滑沙（含雪靴）', transporte: '沙漠越野车', edad: '15岁及以上' },
          itinerario: [
            { hora: '3:00 PM - 3:25 PM', fase: '第1步', titulo: '集合报到与雪靴调试', desc: 'Hospedaje Hawka, Av. Ángela Perotti s/n 试穿专业雪靴、调整 Sandboard 固定器与穿戴护具。' },
            { hora: '3:25 PM - 5:15 PM', fase: '第2步', titulo: '基础教学 & 渐进式滑沙', desc: '入门坡练习后由双语教练带领完成多轮渐进式站立滑沙体验。' },
            { hora: '5:15 PM - 6:00 PM', fase: '第3步', titulo: '沙漠日落 & 高清旅拍', desc: '沙丘高点定格壮美晚霞，免费获得高清照片与短视频。' },
            { hora: '6:00 PM - 8:45 PM', fase: '第4步', titulo: '星空篝火、好音乐与鸡尾酒', desc: '滑沙结束后围炉听歌聊天，尽享特调鸡尾酒放松时光。' }
          ],
          noIncluye: [
            '瓦卡奇纳自然保护区市政门票（ACR）：每人 S/ 8.00。',
            '教练与司机的自愿小费。'
          ],
          faqs: [
            { q: '零滑雪或滑沙基础能站立滑沙吗？', a: '可以！先在缓坡练习平衡和刹车，双语教练会根据您的掌握程度逐步升级坡度。' },
            { q: '提供什么装备及个人需带什么？', a: '包含 Sandboard、雪靴、固定器、头盔、护目镜与面巾。请穿舒适鞋子并带防晒霜、水和夜间轻薄外套。' },
            { q: '集合点在哪里，有哪些限制？', a: '集合点为 Hospedaje Hawka, Av. Ángela Perotti s/n（瓦卡奇纳）。15岁以下、孕妇及背部受伤或近期手术者不宜参加。' },
            { q: '何时发放照片和供应鸡尾酒？', a: '高清照片当天免费分享；鸡尾酒在全部滑沙结束后于篝火旁统一供应。' },
            { q: '支持免费取消吗？', a: '提前24小时通过 WhatsApp 联系即可免费取消或改期。' }
          ],
          seo: {
            titulo: '瓦卡奇纳 Sandboarding 站立滑沙篝火 | Sand Board Evolution',
            descripcion: '瓦卡奇纳专业站立滑沙（Sandboarding），含单板雪靴、双语教练、渐进沙坡、免费高清旅拍、日落、动听音乐、篝火与鸡尾酒。',
            keywords: '瓦卡奇纳 滑沙 sandboarding, sandboard 站立滑沙, 胡阿卡奇纳 篝火 鸡尾酒'
          }
        }
      },
      ko: {
        tag: '프로 테크닉 · 스노보드 스타일',
        badgeIzq: '선셋 타임 3:00 PM',
        badgeDer: '프로 부츠 + 칵테일',
        titulo: '와카치나 샌드보딩 투어 (모닥불·좋은 음악·칵테일)',
        resumen: '스노보드 부츠와 전용 샌드보드, 영어·스페인어 가능 전문 가이드와 함께하는 스탠딩 샌드보딩 어드벤처. 단계별 하강, 선셋, 좋은 음악, 모닥불과 칵테일까지 모두 즐겨보세요.',
        incluye: [
          '쿠션 스노보드 부츠 및 조절식 바인딩이 장착된 프로용 샌드보드.',
          '영어·스페인어 구사 현지 전문 강사의 수준별 맞춤형 1:1 코칭.',
          '입문자용 연습 사구 레슨 및 단계별 스탠딩 샌드보딩 라이딩.',
          '안전 헬멧, 보호 고글 및 모래 방지 반다나 제공.',
          '와카치나 사구 주요 능선을 잇는 버기카 이동.',
          '사구 정상 선셋 감상 및 무료 HD 사진·동영상 촬영.',
          '좋은 음악, 유쾌한 분위기, 무료 칵테일이 함께하는 밤 모닥불.'
        ],
        detalle: {
          tituloLargo: '와카치나 샌드보딩 투어: 프로 부츠 샌드보드 레슨, 선셋, 음악, 모닥불 & 칵테일',
          sobreExperiencia: [
            'Hospedaje Hawka, Av. Ángela Perotti s/n 미팅 포인트에서 본인 사이즈의 스노보드 부츠, 샌드보드, 헬멧, 고글, 반다나를 착용합니다.',
            '먼저 연습용 완만한 사구에서 영어·스페인어 강사에게 자세와 밸런스, 엣지 컨트롤을 배운 뒤 수준에 맞게 단계적으로 더 높은 코스에서 샌드보딩을 즐깁니다.',
            '붉은 노을과 무료 HD 사진을 남긴 후, 모든 라이딩을 마치고 모닥불에 둘러앉아 좋은 음악과 함께 칵테일을 나누며 여유롭게 하루를 마무리합니다.'
          ],
          chips: { duracion: '약 6시간', modalidad: '스탠딩 샌드보드(부츠)', transporte: '사막 버기카', edad: '만 15세 이상' },
          itinerario: [
            { hora: '3:00 PM - 3:25 PM', fase: 'Step 01', titulo: '체크인 & 샌드보드 피팅', desc: 'Hospedaje Hawka, Av. Ángela Perotti s/n 미팅, 스노보드 부츠·바인딩·헬멧·고글·반다나 착용.' },
            { hora: '3:25 PM - 5:15 PM', fase: 'Step 02', titulo: '기초 레슨 & 단계별 샌드보딩', desc: '연습 사구 레슨 후 이중언어 코치 및 버기카와 함께하는 스탠딩 라이딩.' },
            { hora: '5:15 PM - 6:00 PM', fase: 'Step 03', titulo: '선셋 능선 & 무료 HD 사진', desc: '황금빛 석양 감상 및 무료 고화질 사진·동영상 촬영.' },
            { hora: '6:00 PM - 8:45 PM', fase: 'Step 04', titulo: '모닥불, 좋은 음악 & 칵테일', desc: '라이딩 종료 후 별빛 아래 모닥불, 음악과 함께하는 칵테일 타임.' }
          ],
          noIncluye: [
            '와카치나 자연보전지역 입장세(ACR): 1인 S/ 8.00.',
            '강사 및 기사님에 대한 선택적 팁.'
          ],
          faqs: [
            { q: '스노보드나 샌드보드 초보도 탈 수 있나요?', a: '네! 완만한 입문 사구에서 기본기부터 배우고 강사가 실력에 맞게 단계별로 지도합니다.' },
            { q: '제공 장비와 개인 준비물은 무엇인가요?', a: '샌드보드, 부츠, 바인딩, 헬멧, 고글, 반다나가 포함됩니다. 편한 운동화, 선크림, 식수, 밤용 가벼운 겉옷을 챙겨오세요.' },
            { q: '미팅 장소와 제한 사항을 알려주세요.', a: 'Hospedaje Hawka, Av. Ángela Perotti s/n(와카치나) 출발. 만 15세 미만, 임산부, 허리 질환자 및 최근 수술 환자는 제한됩니다.' },
            { q: '사진 전달과 칵테일 제공은 언제인가요?', a: 'HD 사진과 영상은 당일 무료로 전달되며, 칵테일은 모든 라이딩이 끝난 뒤 모닥불 앞에서 제공됩니다.' },
            { q: '무료 취소가 가능한가요?', a: '출발 24시간 전까지 WhatsApp 연락 시 무료 취소 및 일정 변경이 가능합니다.' }
          ],
          seo: {
            titulo: '와카치나 샌드보딩 투어 & 모닥불 | Sand Board Evolution',
            descripcion: '프로 스노보드 부츠가 포함된 와카치나 스탠딩 샌드보딩(샌드보드) 투어! 영어/스페인어 강사, 무료 HD 사진, 선셋, 좋은 음악, 모닥불 & 칵테일.',
            keywords: '와카치나 샌드보딩, 샌드보드 부츠 투어, 와카치나 모닥불 칵테일'
          }
        }
      }
    }
  },
  {
    docId: 10003,
    id: 10003,
    slug: 'camping-dunas-huacachina-fogata-musica-cocteles',
    categoria: 'glamping',
    activo: false,
    agotado: false,
    pin: false,
    orden: 3,
    imagen: '/repowii/04_grupo_fogata_atardecer.webp',
    galeria: [
      { src: '/repowii/04_grupo_fogata_atardecer.webp', alt: 'Camping en las dunas de Huacachina con grupo al atardecer' },
      { src: '/repowii/06_encuentro_fogata.webp', alt: 'Noche de fogata, buena música y compañía bajo las estrellas en Huacachina' },
      { src: '/repowii/07_detalle_fogata.webp', alt: 'Fogata encendida en el camping del desierto de Ica' },
      { src: '/repowii/09_brindis_al_atardecer.webp', alt: 'Brindis con cócteles y Pisco Sour en las dunas de Huacachina' },
      { src: '/repowii/10_fogata_grupo_y_atardecer.webp', alt: 'Atardecer dorado y noche inolvidable de camping en Huacachina' }
    ],
    precios: { usd: 53, pen: 183 },
    promo: { activa: false, pct: 0, inicio: '', fin: '' },
    cupoDia: 40,
    cancelHoras: 24,
    duracion: 'Sunset + Noche',
    horaSalida: '3:00 PM',
    fecha: '2026/11/29',
    horarios: ['3:00 PM (Experiencia Noche Completa)', '5:00 PM (Ingreso Directo Camping)'],
    idiomas: {
      es: {
        tag: 'Exclusivo · Sunset & Estrellas',
        badgeIzq: 'Atardecer & Noche (3:00 PM)',
        badgeDer: 'Fogata, Música & Desayuno',
        titulo: 'Camping en las Dunas de Huacachina con Fogata, Música y Cócteles',
        resumen: 'Vive una noche mágica de camping y glamping en las dunas de Huacachina con carpas equipadas, buena compañía, música bajo las estrellas, fogata, cócteles y desayuno al amanecer.',
        incluye: [
          'Campamento privado en las dunas de Huacachina con carpas cortaviento equipadas.',
          'Colchonetas confortables y mantas térmicas abrigadoras para toda la noche.',
          'Aventura previa en las dunas al atardecer con sandboard o bodyboard.',
          'Fogata nocturna bajo las estrellas con buena música y gran compañía.',
          'Cócteles incluidos (Pisco Sour), piqueos regionales y nubes de azúcar.',
          'Guía anfitrión bilingüe (Español e Inglés) y fotografía nocturna incluida.',
          'Desayuno campestre frente al amanecer y traslado de retorno en buggy.'
        ],
        detalle: {
          tituloLargo: 'Camping & Glamping en Huacachina: Noche Estrellada con Buena Compañía, Música, Fogata & Desayuno',
          sobreExperiencia: [
            'Nos encontramos en Huacachina (Hospedaje Hawka, Av. Ángela Perotti s/n) para subir en buggy hacia una hondonada privada en medio de las dunas, disfrutando antes del atardecer con descensos en tabla.',
            'Al caer el sol te recibe nuestro campamento listo con carpas cortaviento, colchonetas cómodas y mantas térmicas mientras compartes en buena compañía alrededor de la fogata.',
            'Disfruta una velada inolvidable con buena música bajo el cielo estrellado de Ica, cócteles incluidos, nubes de azúcar y piqueos locales, despertando con el amanecer y desayuno fresco.'
          ],
          chips: { duracion: 'Noche Completa', modalidad: 'Camping & Glamping', transporte: 'Buggy de Dunas I/V', edad: 'Parejas & Grupos' },
          itinerario: [
            { hora: '3:00 PM - 5:30 PM', fase: 'Paso 01', titulo: 'Encuentro, Dunas & Tablas Sunset', desc: 'Check-in en Hospedaje Hawka, Av. Ángela Perotti s/n, paseo en dunas al atardecer, tablas y llegada al camping.' },
            { hora: '6:00 PM - 9:30 PM', fase: 'Paso 02', titulo: 'Fogata, Música, Cócteles & Compañía', desc: 'Noche mágica con fogata encendida, buena música, Pisco Sour, piqueos, marshmallows y fotos nocturnas.' },
            { hora: '9:30 PM - 6:30 AM', fase: 'Paso 03', titulo: 'Descanso en Carpas bajo Estrellas', desc: 'Noche tranquila en carpas equipadas con colchonetas y mantas térmicas en el silencio del desierto.' },
            { hora: '7:00 AM - 8:30 AM', fase: 'Paso 04', titulo: 'Amanecer en Dunas & Desayuno', desc: 'Desayuno campestre contemplando la salida del sol y retorno cómodo al oasis de Huacachina.' }
          ],
          noIncluye: [
            'Tasa turística del Área de Conservación Regional (ACR Huacachina): S/ 8.00 por persona.',
            'Propinas opcionales para guías y anfitriones.'
          ],
          faqs: [
            { q: '¿Hace mucho frío en la noche del camping en Huacachina?', a: 'Contamos con carpas resistentes al viento, colchonetas aislantes y mantas térmicas abrigadoras; igual te sugerimos traer casaca ligera.' },
            { q: '¿Qué incluye el campamento y qué debo llevar?', a: 'Incluye carpa armada, colchoneta, manta, música, fogata, cócteles, piqueos y desayuno. Solo trae muda ligera, agua, bloqueador y cargador portátil.' },
            { q: '¿Pueden ir viajeros solos, parejas o grupos?', a: '¡Claro! El ambiente destaca por la buena compañía, música chill y convivencia sana entre viajeros internacionales y guías ES/EN.' },
            { q: '¿Cómo reservo y cuándo se paga?', a: 'Reserva directo por WhatsApp con confirmación inmediata y cancelación o cambio gratuito hasta 24 horas antes.' }
          ],
          seo: {
            titulo: 'Camping en Dunas de Huacachina + Fogata | Sand Board Evolution',
            descripcion: 'Camping y glamping en las dunas de Huacachina: buena compañía, música, fogata bajo estrellas, cócteles, sandboard sunset y desayuno. Reserva directa.',
            keywords: 'camping en huacachina, glamping huacachina dunas, noche desierto ica fogata musica, camping con fogata cocteles'
          }
        }
      },
      en: {
        tag: 'Exclusive · Sunset & Stars',
        badgeIzq: 'Sunset & Overnight (3:00 PM)',
        badgeDer: 'Bonfire, Music & Breakfast',
        titulo: 'Huacachina Dunes Camping with Bonfire, Great Music & Cocktails',
        resumen: 'Spend a magical overnight camping & glamping under Huacachina’s desert stars with pitched tents, great company, music by the bonfire, cocktails and sunrise breakfast.',
        incluye: [
          'Private campsite in Huacachina dunes with pitched windproof tents.',
          'Comfortable sleeping pads and warm thermal blankets for the night.',
          'Sunset dune adventure with sandboarding / bodyboarding.',
          'Starry night bonfire with great music and lively traveler company.',
          'Included cocktails (Pisco Sour), local Ica snacks and marshmallows.',
          'Bilingual host guide (English & Spanish) plus night photography.',
          'Fresh sunrise desert breakfast and buggy transfer back to oasis.'
        ],
        detalle: {
          tituloLargo: 'Camping & Glamping in Huacachina Dunes: Good Music, Great Company, Bonfire & Breakfast',
          sobreExperiencia: [
            'Meet in Huacachina (Hospedaje Hawka, Av. Ángela Perotti s/n) for a sunset dune ride and sand runs leading straight into our secluded desert camping spot.',
            'Settle into pre-pitched windproof tents with comfortable pads and warm blankets while meeting fellow travelers in relaxed, friendly company around the campfire.',
            'Enjoy great music under the desert sky, included Pisco Sour cocktails, marshmallows and local snacks before waking up to a peaceful sunrise breakfast.'
          ],
          chips: { duracion: 'Overnight', modalidad: 'Camping & Glamping', transporte: 'Round-Trip Buggy', edad: 'Couples & Groups' },
          itinerario: [
            { hora: '3:00 PM - 5:30 PM', fase: 'Step 01', titulo: 'Check-in, Sunset Dunes & Boards', desc: 'Meet at Hospedaje Hawka, Av. Ángela Perotti s/n, sunset dune adventure, board runs and camp arrival.' },
            { hora: '6:00 PM - 9:30 PM', fase: 'Step 02', titulo: 'Bonfire, Great Music & Cocktails', desc: 'Starry evening with crackling fire, great music, Pisco Sour, snacks, marshmallows and photos.' },
            { hora: '9:30 PM - 6:30 AM', fase: 'Step 03', titulo: 'Stargazing Sleep in Desert Tents', desc: 'Rest comfortably in insulated tents with sleeping mats and warm blankets.' },
            { hora: '7:00 AM - 8:30 AM', fase: 'Step 04', titulo: 'Sunrise Views & Camp Breakfast', desc: 'Fresh morning breakfast overlooking the dunes before returning to Huacachina.' }
          ],
          noIncluye: [
            'Huacachina Regional Conservation municipal entrance ticket: S/ 8.00 per person.',
            'Optional tips for guides and camp hosts.'
          ],
          faqs: [
            { q: 'Does it get cold camping at night in the dunes?', a: 'Our windproof tents, pads and thermal blankets keep you cozy; just bring a light jacket for late evening around the fire.' },
            { q: 'What gear is provided and what should I pack?', a: 'Tents, bedding, bonfire, music, cocktails, snacks and breakfast are included. Bring water, sunscreen and a light sweater.' },
            { q: 'Is this good for solo travelers, couples or groups?', a: 'Yes! Guests love the warm vibe, good music and friendly international company guided in English & Spanish.' },
            { q: 'Can I cancel or reschedule?', a: 'Yes, free cancellation or rescheduling via WhatsApp up to 24 hours in advance.' }
          ],
          seo: {
            titulo: 'Camping in Huacachina Dunes + Bonfire | Sand Board Evolution',
            descripcion: 'Overnight camping & glamping in Huacachina dunes: great company, music, starry bonfire, cocktails, sunset boards & breakfast. Book direct.',
            keywords: 'camping huacachina dunes, glamping huacachina overnight, desert bonfire music cocktails peru'
          }
        }
      },
      pt: {
        tag: 'Exclusivo · Sunset & Estrelas',
        badgeIzq: 'Sunset & Noite (3:00 PM)',
        badgeDer: 'Fogueira, Música & Café',
        titulo: 'Camping nas Dunas de Huacachina com Fogueira, Música e Coquetéis',
        resumen: 'Viva uma noite mágica de camping e glamping nas dunas de Huacachina com barracas equipadas, boa companhia, música sob as estrelas, fogueira, coquetéis e café ao amanhecer.',
        incluye: [
          'Acampamento privado nas dunas de Huacachina com barracas resistentes ao vento.',
          'Colchonetes confortáveis e mantas térmicas para toda a noite.',
          'Passeio nas dunas ao pôr do sol com pranchas de sandboard/bodyboard.',
          'Fogueira noturna sob as estrelas com boa música e excelente companhia.',
          'Coquetéis incluídos (Pisco Sour), petiscos locais e marshmallows.',
          'Guia anfitrião bilíngue (Espanhol e Inglês) e fotos noturnas.',
          'Café da manhã campestre ao nascer do sol e retorno de buggy.'
        ],
        detalle: {
          tituloLargo: 'Camping & Glamping em Huacachina: Noite Estrelada com Boa Companhia, Música, Fogueira & Café',
          sobreExperiencia: [
            'Encontro na Hospedaje Hawka, Av. Ángela Perotti s/n em Huacachina para passeio nas dunas ao pôr do sol e descidas de prancha antes de chegar ao acampamento.',
            'Relaxe em barracas já montadas com colchonetes e cobertores térmicos enquanto conhece outros viajantes em ótima companhia ao redor do fogo.',
            'Curta boa música sob as estrelas, Pisco Sour e petiscos regionais, acordando com café fresco diante do amanhecer no deserto.'
          ],
          chips: { duracion: 'Noite Completa', modalidad: 'Camping & Glamping', transporte: 'Buggy I/V', edad: 'Casais & Grupos' },
          itinerario: [
            { hora: '3:00 PM - 5:30 PM', fase: 'Passo 01', titulo: 'Check-in, Dunas & Pranchas', desc: 'Encontro Hospedaje Hawka, Av. Ángela Perotti s/n, aventura ao pôr do sol e chegada ao camping.' },
            { hora: '6:00 PM - 9:30 PM', fase: 'Passo 02', titulo: 'Fogueira, Música & Coquetéis', desc: 'Noite animada com boa música, Pisco Sour, marshmallows, petiscos e fotos.' },
            { hora: '9:30 PM - 6:30 AM', fase: 'Passo 03', titulo: 'Noite sob as Estrelas', desc: 'Descanso tranquilo em barracas equipadas no silêncio das dunas.' },
            { hora: '7:00 AM - 8:30 AM', fase: 'Passo 04', titulo: 'Amanhecer & Café da Manhã', desc: 'Café da manhã fresco nas dunas e retorno ao oásis de Huacachina.' }
          ],
          noIncluye: [
            'Taxa de entrada na Área de Conservação Regional (ACR Huacachina): S/ 8.00 por pessoa.',
            'Gorjetas opcionais para guias e anfitriões.'
          ],
          faqs: [
            { q: 'Faz muito frio à noite nas dunas?', a: 'Nossas barracas, colchonetes e mantas térmicas protegem super bem; traga apenas um agasalho leve para ficar junto à fogueira.' },
            { q: 'O que preciso levar?', a: 'Acampamento completo incluído; leve apenas água, protetor e casaco leve.' },
            { q: 'Serve para quem viaja sozinho ou em grupo?', a: 'Com certeza! O ponto alto é a boa companhia, música agradável e troca entre viajantes.' },
            { q: 'Como funciona o cancelamento?', a: 'Cancelamento ou remarcação gratuita até 24 horas antes via WhatsApp.' }
          ],
          seo: {
            titulo: 'Camping em Huacachina Dunas + Fogueira | Sand Board Evolution',
            descripcion: 'Camping e glamping nas dunas de Huacachina com boa companhia, boa música, fogueira sob as estrelas, coquetéis, pranchas e café da manhã.',
            keywords: 'camping huacachina, glamping dunas huacachina, noite deserto fogueira musica'
          }
        }
      },
      fr: {
        tag: 'Exclusif · Sunset & Étoiles',
        badgeIzq: 'Sunset & Nuit (3:00 PM)',
        badgeDer: 'Feu, Musique & Petit-Déj',
        titulo: 'Camping dans les Dunes de Huacachina avec Feu, Musique et Cocktails',
        resumen: 'Passez une nuit magique en camping et glamping dans les dunes de Huacachina avec tentes équipées, bonne compagnie, musique sous les étoiles, feu de camp, cocktails et petit-déjeuner.',
        incluye: [
          'Campement privé dans les dunes de Huacachina avec tentes coupe-vent installées.',
          'Matelas confortables et couvertures thermiques chaudes pour la nuit.',
          'Sortie dans les dunes au coucher du soleil avec glisse sur sable.',
          'Feu de camp nocturne avec bonne musique et excellente compagnie.',
          'Cocktails inclus (Pisco Sour), amuse-bouches locaux et guimauves.',
          'Hôte bilingue (Espagnol et Anglais) et photos souvenirs de nuit.',
          'Petit-déjeuner au lever du soleil et retour en buggy.'
        ],
        detalle: {
          tituloLargo: 'Camping & Glamping à Huacachina : Nuit Étoilée, Bonne Compagnie, Musique & Petit-Déjeuner',
          sobreExperiencia: [
            'Rendez-vous Hospedaje Hawka, Av. Ángela Perotti s/n pour explorer les dunes au crépuscule avec vos planches avant de rejoindre le campement privé.',
            'Installez-vous dans des tentes confortables et partagez un moment convivial autour du feu avec de chouettes compagnons de voyage.',
            'Profitez d’une ambiance musicale sous la Voie lactée avec cocktails et encas avant un réveil face aux dunes avec petit-déjeuner frais.'
          ],
          chips: { duracion: 'Nuit Complète', modalidad: 'Camping & Glamping', transporte: 'Buggy A/R', edad: 'Couples & Groupes' },
          itinerario: [
            { hora: '3:00 PM - 5:30 PM', fase: 'Étape 01', titulo: 'Accueil, Dunes & Planches', desc: 'Hospedaje Hawka, Av. Ángela Perotti s/n, descentes au coucher du soleil et installation au camp.' },
            { hora: '6:00 PM - 9:30 PM', fase: 'Étape 02', titulo: 'Feu de Camp, Musique & Cocktails', desc: 'Soirée étoilée avec bonne musique, Pisco Sour, guimauves et photos.' },
            { hora: '9:30 PM - 6:30 AM', fase: 'Étape 03', titulo: 'Nuit sous les Étoiles', desc: 'Repos confortable en tentes abritées au calme absolu du désert.' },
            { hora: '7:00 AM - 8:30 AM', fase: 'Étape 04', titulo: 'Lever du Soleil & Petit-Déjeuner', desc: 'Petit-déjeuner champêtre face aux dunes puis retour à Huacachina.' }
          ],
          noIncluye: [
            'Taxe municipale de conservation de Huacachina (ACR) : S/ 8.00 par personne.',
            'Pourboires facultatifs pour les guides et hôtes.'
          ],
          faqs: [
            { q: 'Fait-il froid la nuit dans le désert ?', a: 'Tentes coupe-vent, matelas et couvertures thermiques assurent un bon confort ; prenez simplement une petite veste.' },
            { q: 'Que faut-il apporter ?', a: 'Tout l’équipement de camping est fourni ; prévoyez eau, crème solaire et vêtement chaud léger.' },
            { q: 'Convient-il aux voyageurs solo ou en couple ?', a: 'Oui ! L’ambiance amicale et musicale est idéale pour tous.' },
            { q: 'Conditions d’annulation ?', a: 'Annulation ou report gratuit jusqu’à 24 heures avant par WhatsApp.' }
          ],
          seo: {
            titulo: 'Camping Dunes de Huacachina + Feu | Sand Board Evolution',
            descripcion: 'Camping et glamping dans les dunes de Huacachina : bonne compagnie, musique, feu étoilé, cocktails, coucher de soleil et petit-déjeuner inclus.',
            keywords: 'camping huacachina, glamping dunes huacachina, nuit desert ica musique feu'
          }
        }
      },
      de: {
        tag: 'Exklusiv · Sunset & Sterne',
        badgeIzq: 'Sunset & Nacht (3:00 PM)',
        badgeDer: 'Feuer, Musik & Frühstück',
        titulo: 'Camping in den Dünen von Huacachina mit Lagerfeuer, Musik & Cocktails',
        resumen: 'Verbringe eine magische Nacht beim Camping & Glamping in Huacachina mit aufgestellten Zelten, toller Gesellschaft, guter Musik unter Sternen, Lagerfeuer, Cocktails & Frühstück.',
        incluye: [
          'Privates Wüstencamp in den Dünen von Huacachina mit windfesten Zelten.',
          'Bequeme Schlafmatten und warme Thermodecken für die ganze Nacht.',
          'Sonnenuntergangstour mit Sandboard- oder Bodyboard-Abfahrten.',
          'Lagerfeuer unter Sternen mit guter Musik und toller Gesellschaft.',
          'Inklusive Cocktails (Pisco Sour), lokale Snacks und Marshmallows.',
          'Zweisprachiger Gastgeber-Guide (EN/ES) & Nachtfotografie.',
          'Frisches Frühstück zum Sonnenaufgang und Buggy-Rückfahrt.'
        ],
        detalle: {
          tituloLargo: 'Camping & Glamping in Huacachina: Sternennacht mit toller Gesellschaft, Musik, Feuer & Frühstück',
          sobreExperiencia: [
            'Treffen in Huacachina (Hospedaje Hawka, Av. Ángela Perotti s/n) zur Dünen- und Bretttour im Sonnenuntergang bis in unser geschütztes Camp.',
            'Dich erwarten fertige Zelte, Matten und Wärmedecken sowie eine lockere Runde in netter Reisegesellschaft am knisternden Feuer.',
            'Genieße gute Musik unter freiem Himmel, Pisco Sour und Snacks und starte morgens mit Sonnenaufgang und Frühstück.'
          ],
          chips: { duracion: 'Ganze Nacht', modalidad: 'Camping & Glamping', transporte: 'Buggy Hin/Rück', edad: 'Paare & Gruppen' },
          itinerario: [
            { hora: '3:00 PM - 5:30 PM', fase: 'Schritt 01', titulo: 'Check-in, Dünen & Bretter', desc: 'Hospedaje Hawka, Av. Ángela Perotti s/n, Sunset-Dünenfahrt und Ankunft im Camp.' },
            { hora: '6:00 PM - 9:30 PM', fase: 'Schritt 02', titulo: 'Feuer, Musik & Cocktails', desc: 'Sternenabend mit guter Musik, Pisco Sour, Snacks und Fotos.' },
            { hora: '9:30 PM - 6:30 AM', fase: 'Schritt 03', titulo: 'Nacht unter Sternen', desc: 'Erholsamer Schlaf in geschützten Zelten mit Thermodecken.' },
            { hora: '7:00 AM - 8:30 AM', fase: 'Schritt 04', titulo: 'Sonnenaufgang & Frühstück', desc: 'Frühstück mit Blick auf die Dünen vor der Rückkehr.' }
          ],
          noIncluye: [
            'Kommunale Schutzgebietsgebühr (ACR Huacachina): S/ 8.00 pro Person.',
            'Optionale Trinkgelder für Guides und Gastgeber.'
          ],
          faqs: [
            { q: 'Wird es nachts kalt in den Dünen?', a: 'Zelte, Matten und Thermodecken halten warm; eine leichte Jacke fürs Lagerfeuer empfiehlt sich trotzdem.' },
            { q: 'Was muss ich mitbringen?', a: 'Die gesamte Campingausrüstung ist inklusive; bringe Wasser, Sonnencreme und eine leichte Jacke mit.' },
            { q: 'Auch für Alleinreisende oder Paare geeignet?', a: 'Ja! Die tolle Gesellschaft und gute Musik machen den Abend für alle besonders.' },
            { q: 'Stornierung?', a: 'Bis 24 Stunden vorab kostenlos per WhatsApp.' }
          ],
          seo: {
            titulo: 'Camping Huacachina Dünen + Feuer | Sand Board Evolution',
            descripcion: 'Camping & Glamping in den Dünen von Huacachina: tolle Gesellschaft, gute Musik, Lagerfeuer, Cocktails, Sunset-Boards & Frühstück.',
            keywords: 'camping huacachina duenen, glamping ica wueste, lagerfeuer musik peru'
          }
        }
      },
      nl: {
        tag: 'Exclusief · Sunset & Sterren',
        badgeIzq: 'Sunset & Nacht (3:00 PM)',
        badgeDer: 'Vuur, Muziek & Ontbijt',
        titulo: 'Camping in de Duinen van Huacachina met Kampvuur, Muziek & Cocktails',
        resumen: 'Beleef een magische nacht camping & glamping in de duinen van Huacachina met opgezette tenten, goed gezelschap, muziek onder sterren, kampvuur, cocktails & ontbijt.',
        incluye: [
          'Privé-kamp in de duinen van Huacachina met windbestendige tenten.',
          'Comfortabele slaapmatten en warme thermische dekens.',
          'Zonsondergangrit door de duinen met sandboard of bodyboard.',
          'Kampvuur onder de sterren met goede muziek en fijn gezelschap.',
          'Inbegrepen cocktails (Pisco Sour), lokale hapjes en marshmallows.',
          'Tweetalige host-gids (ES/EN) en avondfotografie.',
          'Vers ontbijt bij zonsopkomst en retour per buggy.'
        ],
        detalle: {
          tituloLargo: 'Camping & Glamping Huacachina: Sterrennacht met Goed Gezelschap, Muziek & Ontbijt',
          sobreExperiencia: [
            'Verzamelen bij Hospedaje Hawka, Av. Ángela Perotti s/n voor een duinentocht bij zonsondergang richting ons besloten kamp.',
            'Je vindt er opgezette tenten met zachte matten en dekens terwijl je gezellig bijpraat rondom het kampvuur.',
            'Geniet van fijne muziek onder de sterrenhemel, Pisco Sour en hapjes, gevolgd door een vers ontbijt bij zonsopgang.'
          ],
          chips: { duracion: 'Hele Nacht', modalidad: 'Camping & Glamping', transporte: 'Buggy H/T', edad: 'Koppels & Groepen' },
          itinerario: [
            { hora: '3:00 PM - 5:30 PM', fase: 'Stap 01', titulo: 'Check-in, Duinen & Boards', desc: 'Hospedaje Hawka, Av. Ángela Perotti s/n, zonsondergang op de duinen en aankomst kamp.' },
            { hora: '6:00 PM - 9:30 PM', fase: 'Stap 02', titulo: 'Kampvuur, Muziek & Cocktails', desc: 'Avond met goede muziek, Pisco Sour, marshmallows en sterrenfoto’s.' },
            { hora: '9:30 PM - 6:30 AM', fase: 'Stap 03', titulo: 'Slapen onder de Sterren', desc: 'Rustig slapen in windvrije tenten midden in de woestijn.' },
            { hora: '7:00 AM - 8:30 AM', fase: 'Stap 04', titulo: 'Zonsopgang & Ontbijt', desc: 'Vers ontbijt met uitzicht op het zand en terugkeer naar Huacachina.' }
          ],
          noIncluye: [
            'Gemeentelijke toegangsheffing natuurreservaat Huacachina (ACR): S/ 8.00 per persoon.',
            'Optionele fooien voor gidsen en hosts.'
          ],
          faqs: [
            { q: 'Wordt het ’s nachts koud tijdens het kamperen?', a: 'Tenten, matten en thermische dekens zijn aanwezig; neem wel een licht vestje mee voor rond het vuur.' },
            { q: 'Wat moet ik zelf meenemen?', a: 'Het hele kamp is verzorgd; breng alleen water, zonnebrand en een vestje mee.' },
            { q: 'Geschikt voor soloreizigers en stellen?', a: 'Zeker! De warme sfeer, goede muziek en fijne mensen maken de avond compleet.' },
            { q: 'Annuleringsbeleid?', a: 'Gratis annuleren of wijzigen tot 24 uur vooraf via WhatsApp.' }
          ],
          seo: {
            titulo: 'Camping Huacachina Duinen + Kampvuur | Sand Board Evolution',
            descripcion: 'Camping & glamping in de duinen van Huacachina: goed gezelschap, muziek, kampvuur, cocktails, sunset boards & ontbijt.',
            keywords: 'camping huacachina duinen, glamping huacachina, woestijn kampvuur muziek peru'
          }
        }
      },
      it: {
        tag: 'Esclusivo · Tramonto & Stelle',
        badgeIzq: 'Tramonto & Notte (3:00 PM)',
        badgeDer: 'Falò, Musica & Colazione',
        titulo: 'Camping sulle Dune di Huacachina con Falò, Musica e Cocktail',
        resumen: 'Vivi una notte magica in camping e glamping sulle dune di Huacachina con tende attrezzate, ottima compagnia, buona musica sotto le stelle, falò, cocktail e colazione.',
        incluye: [
          'Campo privato tra le dune di Huacachina con tende antivento già montate.',
          'Materassini comodi e coperte termiche calde per tutta la notte.',
          'Avventura al tramonto con discese in sandboard o bodyboard.',
          'Falò serale sotto le stelle con buona musica e ottima compagnia.',
          'Cocktail inclusi (Pisco Sour), stuzzichini tipici e marshmallow.',
          'Guida host bilingue (Spagnolo e Inglese) e scatti notturni.',
          'Colazione fresca all’alba davanti al deserto e rientro in buggy.'
        ],
        detalle: {
          tituloLargo: 'Camping & Glamping a Huacachina: Notte Stellata tra Buona Musica, Compagnia & Colazione',
          sobreExperiencia: [
            'Partenza da Hospedaje Hawka, Av. Ángela Perotti s/n a Huacachina per vivere le dune al tramonto con le tavole fino al nostro campo riservato.',
            'Ti accolgono tende già pronte con materassini e coperte calde in un’atmosfera rilassata e amichevole intorno al falò.',
            'Goditi buona musica sotto la Via Lattea, Pisco Sour e stuzzichini locali prima di svegliarti con una colazione vista dune.'
          ],
          chips: { duracion: 'Notte Intera', modalidad: 'Camping & Glamping', transporte: 'Buggy A/R', edad: 'Coppie & Gruppi' },
          itinerario: [
            { hora: '3:00 PM - 5:30 PM', fase: 'Passo 01', titulo: 'Ritrovo, Dune & Tavole', desc: 'Hospedaje Hawka, Av. Ángela Perotti s/n, tramonto sulle dune e arrivo al camping.' },
            { hora: '6:00 PM - 9:30 PM', fase: 'Passo 02', titulo: 'Falò, Buona Musica & Cocktail', desc: 'Serata stellata con musica, Pisco Sour, marshmallow e foto.' },
            { hora: '9:30 PM - 6:30 AM', fase: 'Passo 03', titulo: 'Notte in Tenda sotto le Stelle', desc: 'Riposo confortevole nella pace silenziosa del deserto di Ica.' },
            { hora: '7:00 AM - 8:30 AM', fase: 'Passo 04', titulo: 'Alba sulle Dune & Colazione', desc: 'Colazione fresca al mattino e ritorno a Huacachina.' }
          ],
          noIncluye: [
            'Tassa municipale dell’Area di Conservazione Regionale di Huacachina: S/ 8.00 a persona.',
            'Mance facoltative per guide e staff.'
          ],
          faqs: [
            { q: 'Fa freddo di notte nel deserto?', a: 'Tende antivento, materassini e coperte termiche proteggono bene; porta solo una felpa leggera per la sera.' },
            { q: 'Cosa devo portare?', a: 'Il campeggio è completo; porta acqua, crema solare e una giacca leggera.' },
            { q: 'È adatto anche a chi viaggia da solo?', a: 'Sì! Ottima compagnia, buona musica e staff ES/EN creano subito gruppo.' },
            { q: 'Cancellazione gratuita?', a: 'Fino a 24 ore prima via WhatsApp senza costi.' }
          ],
          seo: {
            titulo: 'Camping Dune di Huacachina + Falò | Sand Board Evolution',
            descripcion: 'Camping e glamping sulle dune di Huacachina: ottima compagnia, buona musica, falò sotto le stelle, cocktail e colazione.',
            keywords: 'camping huacachina dune, glamping deserto ica, notte falò musica peru'
          }
        }
      },
      ja: {
        tag: '限定体験・夕日と星空',
        badgeIzq: '夕暮れ〜翌朝 (3:00 PM)',
        badgeDer: '焚き火・音楽・朝食付',
        titulo: 'ワカチナ砂丘キャンプ：焚き火・心地よい音楽・カクテル宿泊',
        resumen: 'ワカチナの砂丘に設営済みテントと温かい寝具で泊まるグランピング＆キャンプ体験。素敵な仲間、星空の下の音楽、焚き火、カクテル、朝の朝食付き。',
        incluye: [
          'ワカチナ砂丘のプライベートサイト＆設営済み防風テント。',
          '快適なマットレスと保温ブランケット一式。',
          '夕暮れ時の砂丘ドライブ＆サンドボード／ボディボード滑走。',
          '星空の下、心地よい音楽と楽しい仲間と過ごすナイト焚き火。',
          'ピスコサワーカクテル、軽食、マシュマロ込み。',
          '英語・スペイン語対応ホストガイド＆星空撮影サポート。',
          '砂漠の朝日を眺める出来立て朝食＆バギー帰還送迎。'
        ],
        detalle: {
          tituloLargo: 'ワカチナ・砂丘キャンプ＆グランピング：音楽・仲間と過ごす星空焚き火＆朝食',
          sobreExperiencia: [
            'Hospedaje Hawka, Av. Ángela Perotti s/nから出発し、サンセットの砂丘遊びを楽しんでプライベートキャンプ場へ向かいます。',
            '防風テント・マット・保温毛布が準備されており、旅仲間やスタッフと温かな雰囲気で焚き火を囲めます。',
            '満天の星と音楽、ピスコサワーを楽しみ、翌朝は砂漠の日の出とともに朝食を味わえます。'
          ],
          chips: { duracion: '1泊2日', modalidad: 'キャンプ＆グランピング', transporte: '往復バギー', edad: 'カップル・グループ' },
          itinerario: [
            { hora: '3:00 PM - 5:30 PM', fase: 'Step 01', titulo: '集合・サンセット砂丘＆ボード', desc: 'Hospedaje Hawka, Av. Ángela Perotti s/n出発、夕暮れ滑走後にキャンプサイト到着。' },
            { hora: '6:00 PM - 9:30 PM', fase: 'Step 02', titulo: '焚き火・音楽・カクテルタイム', desc: '良い音楽、ピスコサワー、軽食、マシュマロと夜の記念撮影。' },
            { hora: '9:30 PM - 6:30 AM', fase: 'Step 03', titulo: '星空テント泊', desc: '静かな砂漠で防風テントと暖かい毛布にて就寝。' },
            { hora: '7:00 AM - 8:30 AM', fase: 'Step 04', titulo: '砂丘の日の出＆朝食', desc: '朝日を眺めながらの朝食後にワカチナへ帰還。' }
          ],
          noIncluye: [
            'ワカチナ自然保護区入場税（ACR）：お一人様 S/ 8.00。',
            'ガイド・ホストへの任意のチップ。'
          ],
          faqs: [
            { q: '砂漠の夜は寒いですか？', a: '防風テントと保温毛布をご用意していますが、焚き火用に軽い上着をお持ちください。' },
            { q: '一人旅やカップルでも参加できますか？', a: 'はい、和やかな雰囲気と音楽で世界中の旅行者と自然に仲良くなれます。' },
            { q: '持ち物は？', a: '水、日焼け止め、軽めの上着だけで十分です。' },
            { q: '無料キャンセルできますか？', a: '24時間前までWhatsAppにて無料変更・キャンセル可能です。' }
          ],
          seo: {
            titulo: 'ワカチナ砂丘キャンプ＆焚き火 | Sand Board Evolution',
            descripcion: 'ワカチナ砂丘でのキャンプ＆グランピング宿泊：素敵な仲間、良い音楽、星空焚き火、カクテル、サンセットボード、朝食込み。',
            keywords: 'ワカチナ キャンプ 砂丘, ワカチナ グランピング 宿泊, ペルー イカ 砂漠 焚き火'
          }
        }
      },
      zh: {
        tag: '独家体验 · 日落与星空',
        badgeIzq: '日落过夜场 (3:00 PM)',
        badgeDer: '篝火・音乐・含早餐',
        titulo: '瓦卡奇纳沙丘露营（Camping）：融洽伙伴、音乐、篝火与鸡尾酒',
        resumen: '入住瓦卡奇纳沙丘私人营地防风帐篷，体验沙漠露营与野奢 Glamping。好伙伴、星空音乐、温暖篝火、免费鸡尾酒与次日沙丘日出早餐一价全包。',
        incluye: [
          '瓦卡奇纳沙丘私人露营地与搭好的防风舒适帐篷。',
          '夜间全套睡垫及加厚保暖毛毯。',
          '黄昏沙丘滑沙/趴板体验（包含全套护具）。',
          '星空下的沙漠篝火、动听音乐与欢乐旅伴氛围。',
          '包含鸡尾酒（皮斯科酸酒）、当地小食及烤棉花糖。',
          '英语及西班牙语双语领队陪同及夜间星空跟拍。',
          '次日清晨迎着沙丘日出享用新鲜早餐及越野返程。'
        ],
        detalle: {
          tituloLargo: '瓦卡奇纳沙丘露营 Camping & Glamping：好音乐、欢乐同伴、星空篝火与早餐',
          sobreExperiencia: [
            '从 Hospedaje Hawka, Av. Ángela Perotti s/n 出发穿越日落沙丘并体验滑沙，随后抵达环境静谧的私人沙漠营地。',
            '营地提前备好防风帐篷、床垫和保暖毛毯，让您在惬意安全中与来自各地的朋友围绕篝火相聚。',
            '伴随悦耳音乐、皮斯科酸酒鸡尾酒和满天繁星度过难忘夜晚，清晨在金色沙海前享用丰盛早餐。'
          ],
          chips: { duracion: '沙漠过夜', modalidad: '露营 & Glamping', transporte: '往返越野车', edad: '情侣及结伴' },
          itinerario: [
            { hora: '3:00 PM - 5:30 PM', fase: '第1步', titulo: '集合、日落沙丘与滑沙', desc: 'Hospedaje Hawka, Av. Ángela Perotti s/n 出发，日落畅滑后抵达露营区。' },
            { hora: '6:00 PM - 9:30 PM', fase: '第2步', titulo: '篝火、音乐与鸡尾酒', desc: '与伙伴共享好听音乐、皮斯科酸酒、小食、棉花糖及星空大片。' },
            { hora: '9:30 PM - 6:30 AM', fase: '第3步', titulo: '星空帐篷安睡', desc: '在宁静沙漠中于防风保暖帐篷内安心入眠。' },
            { hora: '7:00 AM - 8:30 AM', fase: '第4步', titulo: '日出景观 & 营地早餐', desc: '面向沙漠朝阳享用早餐后返回瓦卡奇纳绿洲。' }
          ],
          noIncluye: [
            '瓦卡奇纳自然保护区市政门票（ACR）：每人 S/ 8.00。',
            '向导与营地工作人员自愿小费。'
          ],
          faqs: [
            { q: '沙漠露营夜里冷吗？', a: '我们提供防风帐篷、防潮垫和保暖厚毯；建议自带一件夜晚薄外套围炉更舒适。' },
            { q: '独自旅行或情侣都合适吗？', a: '非常适合！营地氛围热情友善，有双语领队和音乐，很容易交到朋友。' },
            { q: '需要自己准备什么？', a: '露营装备全含，只需带水、防晒霜和夜间外套即可。' },
            { q: '可以免费取消吗？', a: '提前24小时通过 WhatsApp 通知可免费改期或取消。' }
          ],
          seo: {
            titulo: '瓦卡奇纳沙丘露营 Camping + 篝火 | Sand Board Evolution',
            descripcion: '瓦卡奇纳沙丘露营与 Glamping：欢乐旅伴、动听音乐、星空篝火、鸡尾酒、日落滑沙及早餐全包直订。',
            keywords: '瓦卡奇纳 露营 camping, 胡阿卡奇纳 glamping 过夜, 秘鲁沙漠篝火音乐'
          }
        }
      },
      ko: {
        tag: '프리미엄 · 선셋 & 별빛 밤',
        badgeIzq: '선셋 & 1박 (3:00 PM)',
        badgeDer: '모닥불·음악·조식 포함',
        titulo: '와카치나 사구 캠핑 (좋은 사람·음악·모닥불·칵테일)',
        resumen: '와카치나 사구 프라이빗 캠프에서 즐기는 특별한 캠핑 & 글램핑 1박! 아늑한 텐트, 좋은 친구들, 별빛 아래 좋은 음악, 모닥불, 칵테일과 일출 조식까지 모두 포함됩니다.',
        incluye: [
          '와카치나 사구 프라이빗 캠프장 및 설치 완료 방풍 텐트.',
          '밤새 포근함을 유지해 주는 편안한 매트리스와 보온 담요.',
          '해 질 녘 사구 어드벤처 및 샌드보드/바디보드 체험.',
          '밤하늘 아래 좋은 음악과 유쾌한 동료들과 함께하는 모닥불.',
          '피스코 사워 칵테일, 현지 스낵 및 마시멜로 무료 제공.',
          '영어·스페인어 호스트 가이드 동행 및 야간 감성 사진 촬영.',
          '사막의 아침 일출과 함께 즐기는 신선한 조식 및 버기카 복귀.'
        ],
        detalle: {
          tituloLargo: '와카치나 사구 캠핑 & 글램핑: 좋은 사람과 음악, 별빛 모닥불 & 조식',
          sobreExperiencia: [
            'Hospedaje Hawka, Av. Ángela Perotti s/n에서 만나 노을 지는 사구에서 보드를 즐긴 뒤 아늑한 사막 프라이빗 캠프로 이동합니다.',
            '미리 세팅된 방풍 텐트와 매트, 두툼한 담요가 준비되어 있으며, 모닥불 주위에서 세계 각지 여행자들과 즐거운 시간을 보냅니다.',
            '쏟아지는 별빛 아래 감미로운 음악과 피스코 사워를 즐기고, 다음 날 황금빛 일출과 함께 모닝 조식으로 상쾌하게 마무리하세요.'
          ],
          chips: { duracion: '1박 2일', modalidad: '캠핑 & 글램핑', transporte: '왕복 버기카', edad: '커플 & 그룹 추천' },
          itinerario: [
            { hora: '3:00 PM - 5:30 PM', fase: 'Step 01', titulo: '미팅, 선셋 사구 & 보딩', desc: 'Hospedaje Hawka, Av. Ángela Perotti s/n 출발, 노을 보딩 체험 후 프라이빗 캠프 도착.' },
            { hora: '6:00 PM - 9:30 PM', fase: 'Step 02', titulo: '모닥불, 음악, 칵테일 & 교류', desc: '좋은 음악, 피스코 사워, 스낵, 마시멜로와 함께 별밤 사진 촬영.' },
            { hora: '9:30 PM - 6:30 AM', fase: 'Step 03', titulo: '별빛 아래 텐트 숙박', desc: '고요한 사막 속 포근한 침구와 방풍 텐트에서 편안한 휴식.' },
            { hora: '7:00 AM - 8:30 AM', fase: 'Step 04', titulo: '사막 일출 & 모닝 조식', desc: '일출 감상과 갓 준비한 조식을 즐긴 뒤 오아시스로 복귀.' }
          ],
          noIncluye: [
            '와카치나 자연보전지역 입장세(ACR): 1인 S/ 8.00.',
            '가이드 및 캠프 스태프에 대한 선택적 팁.'
          ],
          faqs: [
            { q: '사구에서 캠핑할 때 밤에 많이 춥나요?', a: '방풍 텐트, 매트리스, 보온 담요가 완벽히 구비되어 있으며 밤 모닥불용 가벼운 겉옷만 챙기면 충분합니다.' },
            { q: '혼자 여행하거나 커플도 참여할 수 있나요?', a: '물론입니다! 좋은 음악과 유쾌한 분위기, 영어/스페인어 가이드 덕분에 모두가 자연스럽게 어울립니다.' },
            { q: '개인 준비물은 무엇인가요?', a: '캠핑 장비 일체 포함이며 식수, 선크림, 가벼운 겉옷 정도만 챙기시면 됩니다.' },
            { q: '무료 취소 규정은 어떻게 되나요?', a: '24시간 전까지 WhatsApp 연락 시 무료 취소 및 일정 변경 가능합니다.' }
          ],
          seo: {
            titulo: '와카치나 사구 캠핑 + 모닥불 | Sand Board Evolution',
            descripcion: '와카치나 사구 캠핑 & 글램핑: 좋은 사람과 음악, 별빛 모닥불, 피스코 사워 칵테일, 선셋 보딩 및 일출 조식 포함 직영 예약.',
            keywords: '와카치나 사막 캠핑, 와카치나 글램핑, 페루 사막 모닥불 투어'
          }
        }
      }
    }
  },
  {
    "docId": 10004,
    "id": 10004,
    "slug": "picnic-buggy-bodyboard-fogata-vino-huacachina",
    "categoria": "grupal",
    "activo": false,
    "agotado": false,
    "pin": false,
    "orden": 4,
    "imagen": "/repowii/01_portada_picnic.webp",
    "galeria": [
      {
        "src": "/repowii/01_portada_picnic.webp",
        "alt": "Botella y copas de vino con marshmallows en pícnic al atardecer en Huacachina"
      },
      {
        "src": "/repowii/07_picnic_panoramica_sunset.webp",
        "alt": "Viajeros disfrutando la vista panorámica del atardecer desde la mesa de pícnic en Huacachina"
      },
      {
        "src": "/repowii/08_picnic_servicio_vino.webp",
        "alt": "Servicio de vino durante el pícnic al atardecer en las dunas de Ica"
      },
      {
        "src": "/repowii/03_picnic_buggy_sunset.webp",
        "alt": "Viajeros sobre buggy 4x4 con tablas al atardecer en las dunas de Huacachina"
      },
      {
        "src": "/repowii/02_picnic_fogata_marshmallows.webp",
        "alt": "Grupo tostando marshmallows en fogata bajo las estrellas en Huacachina"
      },
      {
        "src": "/repowii/09_picnic_viajeros_mesa.webp",
        "alt": "Grupo de viajeros compartiendo vino y snacks en la mesa de pícnic al atardecer"
      },
      {
        "src": "/repowii/05_picnic_bodyboard_dunas.webp",
        "alt": "Descenso guiado en bodyboard artesanal en las dunas gigantes de Huacachina"
      },
      {
        "src": "/repowii/06_picnic_copa_atardecer.webp",
        "alt": "Copa de vino a contraluz del atardecer dorado en el desierto de Ica"
      },
      {
        "src": "/repowii/10_picnic_detalles_mesa.webp",
        "alt": "Detalles de la mesa de pícnic con frascos de chifles y camote, vino y marshmallows"
      },
      {
        "src": "/repowii/11_picnic_buggy_vertical.webp",
        "alt": "Viajeros sobre buggy 4x4 al atardecer en formato vertical en Huacachina"
      },
      {
        "src": "/repowii/04_picnic_snacks_vino.webp",
        "alt": "Frascos de chifles y camote, vino y marshmallows sobre la arena en Huacachina"
      }
    ],
    "precios": {
      "usd": 80,
      "pen": 280
    },
    "promo": {
      "activa": true,
      "pct": 13,
      "inicio": "",
      "fin": ""
    },
    "plataformas": [],
    "cupoDia": 12,
    "cancelHoras": 24,
    "duracion": "3h 20min",
    "horaSalida": "3:20 PM",
    "fecha": "2026/12/25",
    "horarios": [
      "3:20 PM (Pícnic Sunset & Fogata)"
    ],
    "idiomas": {
      "es": {
        "tag": "Sunset Pícnic · Fogata & Vino",
        "badgeIzq": "3:20 PM – 6:40 PM",
        "badgeDer": "Pícnic + Vino + Fogata",
        "titulo": "Huacachina: pícnic, buggy, bodyboard, vino, fogata y fotos HD",
        "resumen": "Explora el oasis y el desierto de Ica en Huacachina: paseo en buggy 4x4 por dunas y bodyboard. Vive un pícnic al atardecer con vino, frutos secos, snacks, fogata con marshmallows y fotos HD.",
        "incluye": [
          "Paseo en buggy 4x4 por el oasis de Huacachina y las dunas de Ica.",
          "Guía local acompañante durante toda la experiencia.",
          "Tabla artesanal de bodyboard (sandboarding acostado).",
          "Casco de seguridad.",
          "Gafas protectoras (antiparras) contra la arena.",
          "Instrucciones y orientación para principiantes en cada descenso.",
          "Parada panorámica para ver el atardecer en las dunas.",
          "Pícnic al atardecer montado sobre la arena.",
          "1 botella de vino compartida por grupo/mesa.",
          "Opción sin alcohol: gaseosa, agua mineral o Sporade.",
          "Frutos secos y frascos de chifles y camote para compartir.",
          "Fogata bajo las estrellas con marshmallows y bebida o cóctel.",
          "Fotos y videos HD entregados gratis el mismo día."
        ],
        "detalle": {
          "tituloLargo": "Huacachina: pícnic al atardecer, buggy 4x4, bodyboard, vino, fogata y fotos HD",
          "sobreExperiencia": [
            "Deja atrás el ruido del oasis de Huacachina y adéntrate en el inmenso desierto de Ica para vivir una tarde distinta sobre la arena dorada. Esta experiencia combina adrenalina en las dunas, un pícnic al atardecer y una acogedora fogata bajo las estrellas en un solo recorrido.",
            "La aventura arranca a bordo de un potente buggy 4x4 que cruza crestas gigantes y pendientes pronunciadas lejos de los circuitos masivos. En cada subida y bajada sentirás la emoción del desierto antes de detenernos en zonas altas con vistas abiertas al horizonte.",
            "Luego llega el turno de deslizarte en bodyboard (sandboarding acostado) con tu tabla artesanal, casco y antiparras. No necesitas experiencia previa: nuestro guía local te acompaña en cada bajada para ayudarte con la postura, darte confianza y ubicarte en pendientes ideales para tu nivel.",
            "Cuando el sol comienza a caer y el cielo se tiñe de tonos naranjas, dorados y rojizos, nos detenemos en una duna panorámica para el momento más esperado: un pícnic montado directamente sobre la arena. Podrás brindar con vino (1 botella compartida por grupo/mesa) —o elegir gaseosa, agua mineral o Sporade sin alcohol— mientras compartes frutos secos y frascos de chifles y camote.",
            "Al anochecer encendemos la fogata en medio de la calma del desierto. Es el momento perfecto para tostar marshmallows, disfrutar una bebida o cóctel, conversar con otros viajeros y contemplar cómo el cielo de Huacachina se llena de estrellas.",
            "Durante toda la ruta capturamos tus descensos, el brindis al atardecer y la fogata en fotografías y videos HD que recibes gratis el mismo día, sin preocuparte por sacar tu celular ni perderte el momento.",
            "Salimos desde Hospedaje Hawka (al costado de Jaku Coffee, Av. Ángela Perotti, Huacachina 11000, Peru) en formato grupal, con una duración aproximada de 3h 20min (3:20 PM a 6:40 PM). La tasa turística ACR (S/ 8.00 por persona) se paga directamente al ingresar. Ven en pareja, con amigos o por tu cuenta: nosotros preparamos las dunas, el pícnic y el fuego para que te lleves uno de los mejores recuerdos de tu viaje por Perú."
          ],
          "chips": {
            "duracion": "3h 20min",
            "modalidad": "Grupal · Pícnic",
            "transporte": "Buggy 4x4",
            "edad": "Desde 15 años"
          },
          "itinerario": [
            {
              "hora": "3:20 PM - 3:45 PM",
              "fase": "Paso 01",
              "titulo": "Salida en Buggy 4x4 (25 min)",
              "desc": "Check-in a las 3:10 PM en Hospedaje Hawka (al costado de Jaku Coffee). Abono directo de la tasa ACR (S/ 8.00) y recorrido en buggy rumbo a las dunas altas."
            },
            {
              "hora": "3:45 PM - 4:40 PM",
              "fase": "Paso 02",
              "titulo": "Dunas de Huacachina · Bodyboard (55 min)",
              "desc": "Descensos guiados en bodyboard artesanal (sandboarding acostado) con casco, antiparras, orientación paso a paso y fotos HD."
            },
            {
              "hora": "4:40 PM - 5:30 PM",
              "fase": "Paso 03",
              "titulo": "Mirador · Pícnic al Atardecer (50 min)",
              "desc": "Mesa sobre la arena al sunset: 1 botella de vino compartida (o sin alcohol), frutos secos, frascos de chifles y camote, y fotos HD."
            },
            {
              "hora": "5:30 PM - 6:20 PM",
              "fase": "Paso 04",
              "titulo": "Fogata bajo las Estrellas (50 min)",
              "desc": "Cierre junto al fuego tostando marshmallows con bebida o cóctel bajo el cielo de Huacachina y registro en fotos y videos HD."
            },
            {
              "hora": "6:20 PM - 6:40 PM",
              "fase": "Paso 05",
              "titulo": "Retorno al Oasis (20 min)",
              "desc": "Regreso en buggy 4x4 a Hospedaje Hawka (Av. Ángela Perotti, Huacachina 11000, Peru)."
            }
          ],
          "noIncluye": [
            "Tasa del Área de Conservación Regional de Huacachina (ACR): S/ 8.00 por persona (pago directo en efectivo al ingresar).",
            "Propinas para guía y conductor (opcionales).",
            "Recogida en hoteles fuera de Huacachina."
          ],
          "faqs": [
            {
              "q": "¿Dónde es el punto de encuentro y a qué hora llego?",
              "a": "En la recepción de Hospedaje Hawka, justo al costado de Jaku Coffee (Av. Ángela Perotti, Huacachina 11000, Peru). Llega 10 minutos antes (3:10 PM) y pregunta por Sand Board Evolution."
            },
            {
              "q": "¿Es un tour grupal?",
              "a": "Sí, es un tour grupal con horario fijo de 3:20 PM a 6:40 PM (duración aprox. 3h 20min, máx. 12 viajeros)."
            },
            {
              "q": "¿La botella de vino es compartida y hay opción sin alcohol?",
              "a": "Incluye 1 botella de vino compartida por grupo/mesa. Si no tomas alcohol, ofrecemos gaseosa, agua mineral o Sporade."
            },
            {
              "q": "¿Debo avisar si tengo alergia a los frutos secos?",
              "a": "Sí, el pícnic incluye frutos secos; avísanos por WhatsApp al reservar si tienes alguna alergia alimentaria."
            },
            {
              "q": "¿El deslizamiento es de pie o acostado?",
              "a": "Es en bodyboard artesanal (sandboarding acostado), ideal y seguro para principiantes, con casco, antiparras y guía local."
            },
            {
              "q": "¿Qué debo llevar y la tasa ACR está incluida?",
              "a": "Lleva ropa cómoda, abrigo ligero, gafas de sol, protector solar, agua y S/ 8.00 en efectivo por persona para la tasa turística ACR (no incluida)."
            },
            {
              "q": "¿Puedo cancelar o reprogramar gratis?",
              "a": "Sí, hasta 24 horas antes del inicio avisando por WhatsApp con tu número de reserva."
            }
          ],
          "seo": {
            "titulo": "Huacachina: pícnic, buggy, bodyboard, vino, fogata y fotos HD",
            "descripcion": "Explora el oasis y el desierto de Ica en Huacachina: paseo en buggy 4x4 por dunas y bodyboard. Vive un pícnic al atardecer con vino, frutos secos, snacks, fogata con marshmallows y fotos HD.",
            "keywords": "huacachina pícnic, oasis huacachina, desierto de ica, buggy 4x4 huacachina, bodyboard, sandboarding acostado, fogata marshmallows, vino atardecer, fotos hd"
          }
        }
      },
      "en": {
        "tag": "Sunset Picnic · Bonfire & Wine",
        "badgeIzq": "3:20 PM – 6:40 PM",
        "badgeDer": "Picnic + Wine + Bonfire",
        "titulo": "Huacachina: Picnic, Buggy, Bodyboard, Wine, Bonfire & HD Photos",
        "resumen": "Explore the Huacachina oasis and Ica desert: 4x4 dune buggy ride and bodyboarding. Enjoy a sunset picnic with wine, nuts, snacks, a marshmallow bonfire, and HD photos.",
        "incluye": [
          "4x4 dune buggy ride across the Huacachina oasis and Ica dunes.",
          "Local guide accompanying you throughout the experience.",
          "Handcrafted bodyboard (lying-down sandboarding).",
          "Safety helmet.",
          "Protective goggles against the sand.",
          "Instructions and coaching for beginners on every descent.",
          "Scenic stop to watch sunset over the dunes.",
          "Sunset picnic table set directly on the sand.",
          "1 shared bottle of wine per group/table.",
          "Non-alcoholic option: soda, mineral water, or Sporade.",
          "Mixed nuts plus plantain and sweet-potato chips in jars.",
          "Bonfire under the stars with marshmallows and a drink or cocktail.",
          "Free HD photos and videos delivered the same day."
        ],
        "detalle": {
          "tituloLargo": "Huacachina: Sunset Picnic, 4x4 Buggy, Bodyboard, Wine, Bonfire & HD Photos",
          "sobreExperiencia": [
            "Leave behind the noise of the Huacachina oasis and head deep into the vast Ica desert for a golden afternoon on the dunes. This experience brings together dune-buggy adrenaline, a sunset picnic on the sand, and a cozy bonfire under the stars in one seamless journey.",
            "The adventure begins aboard a powerful 4x4 dune buggy climbing towering crests and sweeping slopes far from the crowded routes. Every rise and drop delivers pure desert energy before we pause along high ridges with open views to the horizon.",
            "Next, it is time to ride down the dunes on a handcrafted bodyboard (lying-down sandboarding) with your helmet and goggles included. No prior experience is needed: our local guide stays with you on every run to coach your stance, build confidence, and pick slopes suited to your level.",
            "As the sun drops and the sky turns orange, gold, and deep red, we stop on a panoramic dune for the highlight of the evening: a picnic table set right on the sand. Raise a glass of wine (1 shared bottle per group/table)—or choose non-alcoholic soda, mineral water, or Sporade—alongside mixed nuts and jarred plantain and sweet-potato chips.",
            "After dusk we light a warm bonfire in the quiet of the desert. Roast marshmallows, enjoy a drink or cocktail, trade stories with fellow travelers, and watch the sky above Huacachina fill with stars.",
            "Throughout the route we capture your runs, the sunset toast, and the bonfire in free HD photos and videos delivered the same day, so you can stay present without worrying about your phone.",
            "We depart from Hospedaje Hawka (right next to Jaku Coffee, Av. Ángela Perotti, Huacachina 11000, Peru) as a shared group tour lasting approximately 3h 20min (3:20 PM – 6:40 PM). The ACR conservation tax (S/ 8.00 per person) is paid directly at entry. Come as a couple, with friends, or solo—we handle the dunes, the picnic, and the fire so you leave with one of the best memories of your trip to Peru."
          ],
          "chips": {
            "duracion": "3h 20min",
            "modalidad": "Group · Picnic",
            "transporte": "4x4 Buggy",
            "edad": "Ages 15+"
          },
          "itinerario": [
            {
              "hora": "3:20 PM - 3:45 PM",
              "fase": "Step 01",
              "titulo": "4x4 Buggy Departure (25 min)",
              "desc": "Check in at 3:10 PM at Hospedaje Hawka (next to Jaku Coffee). Direct ACR fee (S/ 8.00) and buggy ride toward high dunes."
            },
            {
              "hora": "3:45 PM - 4:40 PM",
              "fase": "Step 02",
              "titulo": "Huacachina Dunes · Bodyboard (55 min)",
              "desc": "Guided handcrafted bodyboard (lying-down sandboarding) runs with helmet, goggles, coaching, and HD photos."
            },
            {
              "hora": "4:40 PM - 5:30 PM",
              "fase": "Step 03",
              "titulo": "Lookout · Sunset Picnic (50 min)",
              "desc": "Sand picnic table at golden hour: 1 shared wine bottle (or soft drinks), nuts, jarred chips, and HD photos."
            },
            {
              "hora": "5:30 PM - 6:20 PM",
              "fase": "Step 04",
              "titulo": "Bonfire under the Stars (50 min)",
              "desc": "Cozy bonfire roasting marshmallows with a drink or cocktail plus free HD photos and videos."
            },
            {
              "hora": "6:20 PM - 6:40 PM",
              "fase": "Step 05",
              "titulo": "Return to the Oasis (20 min)",
              "desc": "4x4 buggy ride back to Hospedaje Hawka (Av. Ángela Perotti, Huacachina 11000, Peru)."
            }
          ],
          "noIncluye": [
            "Huacachina Regional Conservation fee (ACR): S/ 8.00 per person (paid directly in cash at entry).",
            "Tips for guide and driver (optional).",
            "Hotel pickup outside Huacachina."
          ],
          "faqs": [
            {
              "q": "Where do we meet and what time should I arrive?",
              "a": "At Hospedaje Hawka reception, right next to Jaku Coffee (Av. Ángela Perotti, Huacachina 11000, Peru). Arrive 10 minutes early (3:10 PM) and ask for Sand Board Evolution."
            },
            {
              "q": "Is this a shared group tour?",
              "a": "Yes, it runs daily from 3:20 PM to 6:40 PM (approx. 3h 20min, max 12 travelers)."
            },
            {
              "q": "Is the wine shared and are non-alcoholic options included?",
              "a": "Includes 1 shared bottle of wine per group/table, plus non-alcoholic soda, mineral water, or Sporade."
            },
            {
              "q": "Should I mention a nut allergy?",
              "a": "Yes, the picnic includes mixed nuts; message us on WhatsApp after booking if you have any food allergies."
            },
            {
              "q": "Do we ride standing or lying down?",
              "a": "Lying-down sandboarding (handcrafted bodyboard), ideal and safe for beginners with helmet, goggles, and local guide."
            },
            {
              "q": "What should I bring and is the ACR tax included?",
              "a": "Bring comfortable clothes, a light jacket, sunglasses, sunscreen, water, and S/ 8.00 in cash per person for the ACR tax (not included)."
            },
            {
              "q": "Can I cancel or reschedule for free?",
              "a": "Yes, free cancellation up to 24 hours in advance via WhatsApp with your booking number."
            }
          ],
          "seo": {
            "titulo": "Huacachina: Picnic, Buggy, Bodyboard, Wine, Bonfire & HD Photos",
            "descripcion": "Explore the Huacachina oasis and Ica desert: 4x4 dune buggy ride and bodyboarding. Enjoy a sunset picnic with wine, nuts, snacks, a marshmallow bonfire, and HD photos.",
            "keywords": "huacachina picnic, huacachina oasis, ica desert, 4x4 dune buggy, bodyboard, lying down sandboarding, bonfire marshmallows, sunset wine, hd photos"
          }
        }
      },
      "pt": {
        "tag": "Sunset Picnic · Fogueira & Vinho",
        "badgeIzq": "15h20 – 18h40",
        "badgeDer": "Picnic + Vinho + Fogueira",
        "titulo": "Huacachina: piquenique, buggy, bodyboard, vinho, fogueira e fotos HD",
        "resumen": "Explore o oásis e o deserto de Ica em Huacachina: buggy 4x4 e bodyboard. Viva um piquenique ao pôr do sol com vinho, castanhas, snacks, fogueira com marshmallows e fotos HD.",
        "incluye": [
          "Passeio de buggy 4x4 pelo oásis de Huacachina e dunas de Ica.",
          "Guia local acompanhante durante toda a experiência.",
          "Prancha artesanal de bodyboard (sandboarding deitado).",
          "Capacete de segurança.",
          "Óculos de proteção contra a areia.",
          "Instruções e orientação para iniciantes em cada descida.",
          "Parada panorâmica para ver o pôr do sol nas dunas.",
          "Piquenique ao pôr do sol montado sobre a areia.",
          "1 garrafa de vinho compartilhada por grupo/mesa.",
          "Opção sem álcool: refrigerante, água mineral ou Sporade.",
          "Frutas secas e chips de banana e batata-doce em potes.",
          "Fogueira sob as estrelas com marshmallows e bebida ou coquetel.",
          "Fotos e vídeos HD entregues grátis no mesmo dia."
        ],
        "detalle": {
          "tituloLargo": "Huacachina: piquenique ao pôr do sol, buggy 4x4, bodyboard, vinho, fogueira e fotos HD",
          "sobreExperiencia": [
            "Deixe o movimento do oásis de Huacachina para trás e entre no imenso deserto de Ica para uma tarde inesquecível sobre as dunas douradas. A experiência une adrenalina de buggy, piquenique ao pôr do sol e fogueira sob as estrelas.",
            "A aventura começa em um potente buggy 4x4 cruzando cristas altas e descidas empolgantes longe das rotas lotadas.",
            "Depois, deslize em bodyboard artesanal (sandboarding deitado) com capacete, óculos e orientação do guia local em cada descida.",
            "Na hora dourada, paramos em um mirante panorâmico para o piquenique sobre a areia: 1 garrafa de vinho compartilhada por grupo/mesa (ou refrigerante, água mineral e Sporade), frutas secas e chips em potes.",
            "Ao anoitecer acendemos a fogueira para tostar marshmallows com bebida ou coquetel sob o céu estrelado, enquanto capturamos fotos e vídeos HD grátis no mesmo dia.",
            "Saída do Hospedaje Hawka (ao lado do Jaku Coffee, Av. Ángela Perotti, Huacachina 11000, Peru) em tour em grupo de aprox. 3h 20min (15h20–18h40). Taxa ACR (S/ 8,00 por pessoa) paga diretamente na entrada."
          ],
          "chips": {
            "duracion": "3h 20min",
            "modalidad": "Grupo · Piquenique",
            "transporte": "Buggy 4x4",
            "edad": "15+ anos"
          },
          "itinerario": [
            {
              "hora": "15:20 - 15:45",
              "fase": "Passo 01",
              "titulo": "Saída de Buggy 4x4 (25 min)",
              "desc": "Check-in às 15h10 no Hospedaje Hawka (ao lado do Jaku Coffee), taxa ACR (S/ 8,00) e subida às dunas."
            },
            {
              "hora": "15:45 - 16:40",
              "fase": "Passo 02",
              "titulo": "Dunas de Huacachina · Bodyboard (55 min)",
              "desc": "Descidas guiadas em bodyboard artesanal com capacete, óculos e fotos HD."
            },
            {
              "hora": "16:40 - 17:30",
              "fase": "Passo 03",
              "titulo": "Mirante · Piquenique ao Pôr do Sol (50 min)",
              "desc": "Vinho compartilhado (ou sem álcool), frutas secas, chips em potes e fotos HD."
            },
            {
              "hora": "17:30 - 18:20",
              "fase": "Passo 04",
              "titulo": "Fogueira sob as Estrelas (50 min)",
              "desc": "Marshmallows, bebida ou coquetel e registro completo em fotos e vídeos HD."
            },
            {
              "hora": "18:20 - 18:40",
              "fase": "Passo 05",
              "titulo": "Retorno ao Oásis (20 min)",
              "desc": "Volta de buggy 4x4 ao Hospedaje Hawka."
            }
          ],
          "noIncluye": [
            "Taxa turística da Área de Conservação Regional (ACR Huacachina): S/ 8,00 por pessoa (pago em dinheiro na entrada).",
            "Gorjetas opcionais para guia e motorista.",
            "Busca em hotéis fora de Huacachina."
          ],
          "faqs": [
            {
              "q": "Onde é o ponto de encontro?",
              "a": "Na recepção do Hospedaje Hawka, ao lado do Jaku Coffee (Av. Ángela Perotti, Huacachina 11000, Peru), às 15h10."
            },
            {
              "q": "É um tour em grupo?",
              "a": "Sim, tour em grupo das 15h20 às 18h40 (máx. 12 pessoas)."
            },
            {
              "q": "Há opção sem álcool e aviso de alergia?",
              "a": "Sim: refrigerante, água ou Sporade. O piquenique inclui frutas secas — avise pelo WhatsApp se tiver alergia."
            },
            {
              "q": "A taxa ACR está incluída?",
              "a": "Não, S/ 8,00 por pessoa pagos diretamente na entrada das dunas."
            }
          ],
          "seo": {
            "titulo": "Huacachina: piquenique, buggy, bodyboard, vinho, fogueira e fotos HD",
            "descripcion": "Explore o oásis e o deserto de Ica em Huacachina: buggy 4x4 e bodyboard. Piquenique ao pôr do sol com vinho, castanhas, fogueira com marshmallows e fotos HD.",
            "keywords": "piquenique huacachina, buggy por do sol ica, fogueira vinho huacachina, fotos hd"
          }
        }
      },
      "fr": {
        "tag": "Sunset Picnic · Feu & Vin",
        "badgeIzq": "15h20 – 18h40",
        "badgeDer": "Picnic + Vin + Feu",
        "titulo": "Huacachina : pique-nique, buggy, bodyboard, vin, feu et photos HD",
        "resumen": "Explorez l’oasis et le désert d’Ica à Huacachina : buggy 4x4 et bodyboard. Vivez un pique-nique au coucher du soleil avec vin, noix, snacks, feu de camp, chamallows et photos HD.",
        "incluye": [
          "Excursion en buggy 4x4 dans l’oasis de Huacachina et les dunes d’Ica.",
          "Guide local présent pendant toute l’expérience.",
          "Planche artisanale de bodyboard (sandboarding allongé).",
          "Casque de sécurité.",
          "Masque de protection contre le sable.",
          "Instructions et accompagnement débutants à chaque descente.",
          "Arrêt panoramique pour admirer le coucher du soleil.",
          "Pique-nique au coucher du soleil installé sur le sable.",
          "1 bouteille de vin partagée par groupe/table.",
          "Option sans alcool : soda, eau minérale ou Sporade.",
          "Fruits secs et chips de banane plantain/patate douce en bocaux.",
          "Feu de camp sous les étoiles avec chamallows et boisson/cocktail.",
          "Photos et vidéos HD gratuites livrées le jour même."
        ],
        "detalle": {
          "tituloLargo": "Huacachina : pique-nique sunset, buggy 4x4, bodyboard, vin, feu et photos HD",
          "sobreExperiencia": [
            "Quittez l’agitation de l’oasis de Huacachina pour le vaste désert d’Ica le temps d’un après-midi inoubliable mêlant buggy 4x4, pique-nique au coucher du soleil et feu de camp étoilé.",
            "Parcourez les grandes dunes loin des circuits bondés à bord d’un puissant buggy 4x4 avant les descentes guidées en bodyboard artisanal (sandboarding allongé) avec casque et masque.",
            "À l’heure dorée, savourez un pique-nique panoramique sur le sable : 1 bouteille de vin partagée par table (ou options sans alcool), fruits secs et chips en bocaux.",
            "À la tombée de la nuit, partagez un feu de camp avec chamallows et boisson/cocktail pendant que nous capturons vos photos et vidéos HD gratuites.",
            "Départ de l’Hospedaje Hawka (à côté du Jaku Coffee, Av. Ángela Perotti, Huacachina 11000, Peru), en groupe, env. 3h 20min (15h20–18h40). Taxe ACR (S/ 8.00/pers.) à régler sur place."
          ],
          "chips": {
            "duracion": "3h 20min",
            "modalidad": "Groupe · Picnic",
            "transporte": "Buggy 4x4",
            "edad": "Dès 15 ans"
          },
          "itinerario": [
            {
              "hora": "15:20 - 15:45",
              "fase": "Étape 01",
              "titulo": "Départ en Buggy 4x4 (25 min)",
              "desc": "Check-in à 15h10 à l’Hospedaje Hawka (près de Jaku Coffee), taxe ACR (S/ 8.00) et montée dans les dunes."
            },
            {
              "hora": "15:45 - 16:40",
              "fase": "Étape 02",
              "titulo": "Dunes · Bodyboard (55 min)",
              "desc": "Descentes guidées en bodyboard artisanal avec casque, masque et photos HD."
            },
            {
              "hora": "16:40 - 17:30",
              "fase": "Étape 03",
              "titulo": "Belvédère · Pique-nique Sunset (50 min)",
              "desc": "Vin partagé (ou sans alcool), fruits secs, chips en bocaux et photos HD."
            },
            {
              "hora": "17:30 - 18:20",
              "fase": "Étape 04",
              "titulo": "Feu de camp sous les étoiles (50 min)",
              "desc": "Chamallows grillés, boisson ou cocktail et souvenirs photo/vidéo HD."
            },
            {
              "hora": "18:20 - 18:40",
              "fase": "Étape 05",
              "titulo": "Retour à l’oasis (20 min)",
              "desc": "Retour en buggy 4x4 à l’Hospedaje Hawka."
            }
          ],
          "noIncluye": [
            "Taxe municipale de conservation ACR Huacachina : S/ 8.00 par personne (en espèces à l’entrée).",
            "Pourboires optionnels pour le guide et le chauffeur.",
            "Prise en charge en dehors de Huacachina."
          ],
          "faqs": [
            {
              "q": "Où se situe le point de rendez-vous ?",
              "a": "À la réception de l’Hospedaje Hawka, à côté de Jaku Coffee (Av. Ángela Perotti, Huacachina 11000, Peru), à 15h10."
            },
            {
              "q": "Est-ce une sortie en groupe ?",
              "a": "Oui, sortie en groupe de 15h20 à 18h40 (max. 12 personnes)."
            },
            {
              "q": "Boissons sans alcool et allergies ?",
              "a": "Soda, eau minérale et Sporade disponibles. Le pique-nique contient des fruits secs : prévenez-nous en cas d’allergie."
            },
            {
              "q": "La taxe ACR est-elle incluse ?",
              "a": "Non, S/ 8.00 par personne à régler directement sur place."
            }
          ],
          "seo": {
            "titulo": "Huacachina : pique-nique, buggy, bodyboard, vin, feu et photos HD",
            "descripcion": "Explorez l’oasis et le désert d’Ica : buggy 4x4, bodyboard, pique-nique au coucher du soleil avec vin, noix, feu de camp, chamallows et photos HD.",
            "keywords": "pique-nique huacachina, buggy coucher de soleil ica, feu de camp, photos hd"
          }
        }
      },
      "de": {
        "tag": "Sunset Picnic · Feuer & Wein",
        "badgeIzq": "15:20 – 18:40 Uhr",
        "badgeDer": "Picknick + Wein + Feuer",
        "titulo": "Huacachina: Picknick, Buggy, Bodyboard, Wein, Lagerfeuer & HD-Fotos",
        "resumen": "Entdecke die Oase Huacachina und die Wüste von Ica: 4x4-Buggyfahrt und Bodyboarding. Genieße ein Sunset-Picknick mit Wein, Nüssen, Snacks, Lagerfeuer, Marshmallows und HD-Fotos.",
        "incluye": [
          "4x4-Buggyfahrt durch die Oase Huacachina und die Dünen von Ica.",
          "Lokaler Guide während der gesamten Tour.",
          "Handgefertigtes Bodyboard (Sandboarding im Liegen).",
          "Schutzhelm.",
          "Schutzbrille gegen den Sand.",
          "Einweisung und Coaching für Anfänger bei jeder Abfahrt.",
          "Panoramastopp zum Sonnenuntergang in den Dünen.",
          "Sunset-Picknick direkt auf dem Sand.",
          "1 geteilte Flasche Wein pro Gruppe/Tisch.",
          "Alkoholfreie Alternative: Limonade, Mineralwasser oder Sporade.",
          "Nüsse sowie Kochbananen- und Süßkartoffelchips im Glas.",
          "Lagerfeuer unter Sternen mit Marshmallows und Getränk/Cocktail.",
          "Kostenlose HD-Fotos und Videos noch am selben Tag."
        ],
        "detalle": {
          "tituloLargo": "Huacachina: Sunset-Picknick, 4x4-Buggy, Bodyboard, Wein, Lagerfeuer & HD-Fotos",
          "sobreExperiencia": [
            "Lass den Trubel der Oase Huacachina hinter dir und fahre tief in die Wüste von Ica – ein Nachmittag voller Dünen-Action, Sunset-Picknick und Lagerfeuer unter Sternen.",
            "Zuerst geht es im 4x4-Buggy über hohe Dünenkämme abseits der Massenrouten, gefolgt von begleiteten Abfahrten auf dem handgefertigten Bodyboard (Sandboarding im Liegen) mit Helm und Brille.",
            "Bei Sonnenuntergang wartet ein Picknick auf dem Sand: 1 geteilte Flasche Wein pro Tisch (oder alkoholfreie Getränke), Nüsse und Chips im Glas.",
            "In der Dämmerung entzünden wir das Lagerfeuer mit Marshmallows und Cocktail; kostenlose HD-Fotos und Videos erhältst du noch am selben Tag.",
            "Start am Hospedaje Hawka (neben Jaku Coffee, Av. Ángela Perotti, Huacachina 11000, Peru), Gruppentour ca. 3h 20min (15:20–18:40 Uhr). ACR-Gebühr (S/ 8,00/Person) direkt vor Ort."
          ],
          "chips": {
            "duracion": "3h 20min",
            "modalidad": "Gruppe · Picknick",
            "transporte": "4x4-Buggy",
            "edad": "Ab 15 Jahren"
          },
          "itinerario": [
            {
              "hora": "15:20 - 15:45",
              "fase": "Schritt 01",
              "titulo": "Abfahrt im 4x4-Buggy (25 min)",
              "desc": "Check-in um 15:10 Uhr am Hospedaje Hawka (neben Jaku Coffee), ACR-Gebühr (S/ 8,00) und Dünenfahrt."
            },
            {
              "hora": "15:45 - 16:40",
              "fase": "Schritt 02",
              "titulo": "Dünen · Bodyboard (55 min)",
              "desc": "Geführte Bodyboard-Abfahrten mit Helm, Brille und HD-Fotos."
            },
            {
              "hora": "16:40 - 17:30",
              "fase": "Schritt 03",
              "titulo": "Aussichtspunkt · Sunset-Picknick (50 min)",
              "desc": "Geteilter Wein (oder alkoholfrei), Nüsse, Chips im Glas und HD-Fotos."
            },
            {
              "hora": "17:30 - 18:20",
              "fase": "Schritt 04",
              "titulo": "Lagerfeuer unter Sternen (50 min)",
              "desc": "Marshmallows, Getränk oder Cocktail sowie HD-Fotos und Videos."
            },
            {
              "hora": "18:20 - 18:40",
              "fase": "Schritt 05",
              "titulo": "Rückkehr zur Oase (20 min)",
              "desc": "Rückfahrt im 4x4-Buggy zum Hospedaje Hawka."
            }
          ],
          "noIncluye": [
            "Kommunale Eintrittsgebühr (ACR Huacachina): S/ 8,00 pro Person (bar vor Ort).",
            "Optionale Trinkgelder für Guide und Fahrer.",
            "Abholung von Hotels außerhalb von Huacachina."
          ],
          "faqs": [
            {
              "q": "Wo ist der Treffpunkt?",
              "a": "An der Rezeption des Hospedaje Hawka, direkt neben Jaku Coffee (Av. Ángela Perotti, Huacachina 11000, Peru), um 15:10 Uhr."
            },
            {
              "q": "Ist es eine Gruppentour?",
              "a": "Ja, tägliche Gruppentour von 15:20 bis 18:40 Uhr (max. 12 Personen)."
            },
            {
              "q": "Alkoholfrei & Allergien?",
              "a": "Limonade, Mineralwasser und Sporade vorhanden. Das Picknick enthält Nüsse – bitte Allergien vorab per WhatsApp melden."
            },
            {
              "q": "Ist die ACR-Gebühr inklusive?",
              "a": "Nein, S/ 8,00 pro Person bar beim Eintritt."
            }
          ],
          "seo": {
            "titulo": "Huacachina: Picknick, Buggy, Bodyboard, Wein, Lagerfeuer & HD-Fotos",
            "descripcion": "Oase Huacachina & Wüste von Ica: 4x4-Buggy, Bodyboard, Sunset-Picknick mit Wein, Nüssen, Lagerfeuer mit Marshmallows und kostenlosen HD-Fotos.",
            "keywords": "huacachina picknick, buggy sunset ica, lagerfeuer wein huacachina, hd fotos"
          }
        }
      },
      "nl": {
        "tag": "Sunset Picnic · Vuur & Wijn",
        "badgeIzq": "15:20 – 18:40",
        "badgeDer": "Picknick + Wijn + Vuur",
        "titulo": "Huacachina: picknick, buggy, bodyboard, wijn, kampvuur & HD-foto’s",
        "resumen": "Ontdek de oase Huacachina en de woestijn van Ica: 4x4-buggyrit en bodyboarden. Geniet van een sunset picknick met wijn, noten, snacks, kampvuur met marshmallows en HD-foto’s.",
        "incluye": [
          "4x4-buggyrit door de oase Huacachina en de duinen van Ica.",
          "Lokale gids tijdens de hele ervaring.",
          "Ambachtelijk bodyboard (liggend sandboarden).",
          "Veiligheidshelm.",
          "Beschermbril tegen het zand.",
          "Instructies en begeleiding voor beginners bij elke afdaling.",
          "Panoramische stop voor de zonsondergang.",
          "Sunset picknick direct op het zand.",
          "1 gedeelde fles wijn per groep/tafel.",
          "Alcoholvrije optie: frisdrank, mineraalwater of Sporade.",
          "Noten en bakbanaan-/zoete-aardappelchips in potten.",
          "Kampvuur onder de sterren met marshmallows en drankje/cocktail.",
          "Gratis HD-foto’s en video’s op dezelfde dag."
        ],
        "detalle": {
          "tituloLargo": "Huacachina: sunset picknick, 4x4-buggy, bodyboard, wijn, kampvuur & HD-foto’s",
          "sobreExperiencia": [
            "Laat de drukte van Huacachina achter je en trek de woestijn van Ica in voor een middag vol duinen, sunset picknick en kampvuur onder de sterren.",
            "We starten in een 4x4-buggy ver van de drukke routes, gevolgd door begeleide afdalingen op een ambachtelijk bodyboard (liggend sandboarden) met helm en bril.",
            "Bij zonsondergang wacht een picknicktafel op het zand: 1 gedeelde fles wijn per groep (of alcoholvrij), noten en chips in glazen potten.",
            "In de schemering steken we het kampvuur aan met marshmallows en een drankje/cocktail, inclusief gratis HD-foto’s en video’s.",
            "Vertrek bij Hospedaje Hawka (naast Jaku Coffee, Av. Ángela Perotti, Huacachina 11000, Peru), groepstour ca. 3u 20min (15:20–18:40). ACR-taks (S/ 8,00/pers.) ter plaatse."
          ],
          "chips": {
            "duracion": "3u 20min",
            "modalidad": "Groep · Picknick",
            "transporte": "4x4-Buggy",
            "edad": "Vanaf 15 jaar"
          },
          "itinerario": [
            {
              "hora": "15:20 - 15:45",
              "fase": "Stap 01",
              "titulo": "Vertrek 4x4-Buggy (25 min)",
              "desc": "Check-in om 15:10 bij Hospedaje Hawka (naast Jaku Coffee), ACR-taks (S/ 8,00) en duinrit."
            },
            {
              "hora": "15:45 - 16:40",
              "fase": "Stap 02",
              "titulo": "Duinen · Bodyboard (55 min)",
              "desc": "Begeleide afdalingen met helm, bril en HD-foto’s."
            },
            {
              "hora": "16:40 - 17:30",
              "fase": "Stap 03",
              "titulo": "Uitzichtpunt · Sunset Picknick (50 min)",
              "desc": "Gedeelde wijn (of alcoholvrij), noten, chips en HD-foto’s."
            },
            {
              "hora": "17:30 - 18:20",
              "fase": "Stap 04",
              "titulo": "Kampvuur onder Sterren (50 min)",
              "desc": "Marshmallows, drankje of cocktail en HD-foto’s/video’s."
            },
            {
              "hora": "18:20 - 18:40",
              "fase": "Stap 05",
              "titulo": "Terugkeer naar Oase (20 min)",
              "desc": "Terug per 4x4-buggy naar Hospedaje Hawka."
            }
          ],
          "noIncluye": [
            "Gemeentelijke toegangstaks ACR Huacachina: S/ 8,00 per persoon (contant bij ingang).",
            "Optionele fooien voor gids en chauffeur.",
            "Ophaalservice buiten Huacachina."
          ],
          "faqs": [
            {
              "q": "Waar is het ontmoetingspunt?",
              "a": "Bij de receptie van Hospedaje Hawka, naast Jaku Coffee (Av. Ángela Perotti, Huacachina 11000, Peru), om 15:10."
            },
            {
              "q": "Is dit een groepstour?",
              "a": "Ja, dagelijks van 15:20 tot 18:40 (max. 12 reizigers)."
            },
            {
              "q": "Alcoholvrij en allergieën?",
              "a": "Frisdrank, water en Sporade beschikbaar. De picknick bevat noten; meld allergieën via WhatsApp."
            },
            {
              "q": "Is de ACR-taks inbegrepen?",
              "a": "Nee, S/ 8,00 per persoon direct bij de ingang."
            }
          ],
          "seo": {
            "titulo": "Huacachina: picknick, buggy, bodyboard, wijn, kampvuur & HD-foto’s",
            "descripcion": "Ontdek Huacachina en de woestijn van Ica: 4x4-buggy, bodyboard, sunset picknick met wijn, noten, kampvuur met marshmallows en gratis HD-foto’s.",
            "keywords": "huacachina picknick, buggy zonsondergang ica, kampvuur wijn, hd foto’s"
          }
        }
      },
      "it": {
        "tag": "Sunset Picnic · Falò & Vino",
        "badgeIzq": "15:20 – 18:40",
        "badgeDer": "Picnic + Vino + Falò",
        "titulo": "Huacachina: picnic, buggy, bodyboard, vino, falò e foto HD",
        "resumen": "Esplora l’oasi di Huacachina e il deserto di Ica: buggy 4x4 e bodyboard. Vivi un picnic al tramonto con vino, frutta secca, snack, falò con marshmallow e foto HD.",
        "incluye": [
          "Giro in buggy 4x4 tra l’oasi di Huacachina e le dune di Ica.",
          "Guida locale durante tutta l’esperienza.",
          "Tavola artigianale da bodyboard (sandboarding sdraiato).",
          "Casco di sicurezza.",
          "Maschera protettiva contro la sabbia.",
          "Istruzioni e supporto per principianti a ogni discesa.",
          "Sosta panoramica per il tramonto sulle dune.",
          "Picnic al tramonto allestito sulla sabbia.",
          "1 bottiglia di vino condivisa per gruppo/tavolo.",
          "Opzione analcolica: bibita, acqua minerale o Sporade.",
          "Frutta secca e chips di platano e patata dolce in barattoli.",
          "Falò sotto le stelle con marshmallow e drink o cocktail.",
          "Foto e video HD gratuiti consegnati in giornata."
        ],
        "detalle": {
          "tituloLargo": "Huacachina: picnic al tramonto, buggy 4x4, bodyboard, vino, falò e foto HD",
          "sobreExperiencia": [
            "Lascia alle spalle l’oasi di Huacachina ed entra nel deserto di Ica per un pomeriggio tra adrenalina in buggy 4x4, picnic sulla sabbia e falò sotto le stelle.",
            "Affrontiamo creste spettacolari lontano dai percorsi affollati per poi scendere sulle dune in bodyboard artigianale (sandboarding sdraiato) con casco e maschera.",
            "Al tramonto ti aspetta il picnic panoramico: 1 bottiglia di vino condivisa (o bevande analcoliche), frutta secca e chips in barattoli.",
            "Dopo il crepuscolo accendiamo il falò per i marshmallow con drink o cocktail mentre scattiamo foto e video HD gratuiti.",
            "Partenza da Hospedaje Hawka (accanto a Jaku Coffee, Av. Ángela Perotti, Huacachina 11000, Peru), tour di gruppo ca. 3h 20min (15:20–18:40). Tassa ACR (S/ 8,00/pers.) all’ingresso."
          ],
          "chips": {
            "duracion": "3h 20min",
            "modalidad": "Gruppo · Picnic",
            "transporte": "Buggy 4x4",
            "edad": "Dai 15 anni"
          },
          "itinerario": [
            {
              "hora": "15:20 - 15:45",
              "fase": "Passo 01",
              "titulo": "Partenza in Buggy 4x4 (25 min)",
              "desc": "Check-in alle 15:10 a Hospedaje Hawka (accanto a Jaku Coffee), tassa ACR (S/ 8,00) e salita sulle dune."
            },
            {
              "hora": "15:45 - 16:40",
              "fase": "Passo 02",
              "titulo": "Dune · Bodyboard (55 min)",
              "desc": "Discese guidate con casco, maschera e foto HD."
            },
            {
              "hora": "16:40 - 17:30",
              "fase": "Passo 03",
              "titulo": "Belvedere · Picnic al Tramonto (50 min)",
              "desc": "Vino condiviso (o analcolico), frutta secca, chips in barattoli e foto HD."
            },
            {
              "hora": "17:30 - 18:20",
              "fase": "Passo 04",
              "titulo": "Falò sotto le Stelle (50 min)",
              "desc": "Marshmallow, drink o cocktail e foto/video HD."
            },
            {
              "hora": "18:20 - 18:40",
              "fase": "Passo 05",
              "titulo": "Rientro all’Oasi (20 min)",
              "desc": "Ritorno in buggy 4x4 a Hospedaje Hawka."
            }
          ],
          "noIncluye": [
            "Tassa turistica ACR Huacachina: S/ 8,00 a persona (in contanti all’ingresso).",
            "Mance opzionali per guida e autista.",
            "Prelievo da hotel fuori Huacachina."
          ],
          "faqs": [
            {
              "q": "Dove si trova il punto d’incontro?",
              "a": "Alla reception di Hospedaje Hawka, accanto a Jaku Coffee (Av. Ángela Perotti, Huacachina 11000, Peru), alle 15:10."
            },
            {
              "q": "È un tour di gruppo?",
              "a": "Sì, ogni giorno dalle 15:20 alle 18:40 (max. 12 viaggiatori)."
            },
            {
              "q": "Opzioni analcoliche e allergie?",
              "a": "Disponibili bibita, acqua e Sporade. Il picnic contiene frutta secca: avvisaci su WhatsApp in caso di allergie."
            },
            {
              "q": "La tassa ACR è inclusa?",
              "a": "No, S/ 8,00 a persona da pagare direttamente all’ingresso."
            }
          ],
          "seo": {
            "titulo": "Huacachina: picnic, buggy, bodyboard, vino, falò e foto HD",
            "descripcion": "Esplora l’oasi di Huacachina e il deserto di Ica: buggy 4x4, bodyboard, picnic al tramonto con vino, frutta secca, falò e foto HD.",
            "keywords": "picnic huacachina, buggy tramonto ica, falò vino huacachina, foto hd"
          }
        }
      },
      "ja": {
        "tag": "サンセットピクニック・焚き火＆ワイン",
        "badgeIzq": "15:20 – 18:40",
        "badgeDer": "ピクニック＋ワイン＋焚き火",
        "titulo": "ワカチナ：ピクニック、バギー、ボディボード、ワイン、焚き火＆HD写真",
        "resumen": "ワカチナのオアシスとイカの砂漠を巡る4x4バギー＆ボディボード体験。ワイン・ナッツ・スナック付き夕日ピクニック、マシュマロの焚き火、無料HD写真を楽しめます。",
        "incluye": [
          "ワカチナのオアシスとイカ砂丘を走る4x4デューンバギー。",
          "全行程同行の現地ガイド。",
          "手作りボディボード（うつぶせサンドボード）。",
          "安全ヘルメット。",
          "砂よけゴーグル。",
          "初心者向けの丁寧な滑走レクチャー。",
          "砂丘の絶景サンセット停車。",
          "砂の上に設営するサンセットピクニック。",
          "グループ/テーブルでシェアするワイン1本。",
          "ノンアルコール対応：ソーダ・ミネラルウォーター・Sporade。",
          "ナッツ類と瓶入りバナナ＆サツマイモチップス。",
          "星空の焚き火、マシュマロ、ドリンクまたはカクテル。",
          "当日お届けの無料HD写真・動画。"
        ],
        "detalle": {
          "tituloLargo": "ワカチナ：夕日ピクニック、4x4バギー、ボディボード、ワイン、焚き火＆HD写真",
          "sobreExperiencia": [
            "ワカチナのオアシスの喧騒を離れ、広大なイカ砂漠で特別な午後を満喫。バギーの爽快感、夕日ピクニック、星空の下の焚き火を一度に体験できます。",
            "混雑を避けた高い砂丘へ4x4バギーで駆け上がり、ヘルメットとゴーグルを着けて手作りボディボード（うつぶせサンドボード）で安全に滑走します。",
            "夕暮れには絶景の砂丘でピクニックを開催。グループ共有のワイン1本（またはノンアル飲料）、ナッツと瓶入りチップスをご提供します。",
            "日没後は焚き火でマシュマロを焼きながらカクテルを楽しみ、当日無料のHD写真と動画で思い出を残します。",
            "15:20にHospedaje Hawka（Jaku Coffee隣、Av. Ángela Perotti, Huacachina 11000, Peru）出発、所要約3時間20分（〜18:40）のグループツアー。ACR入場料（S/ 8.00/名）は現地払い。"
          ],
          "chips": {
            "duracion": "3時間20分",
            "modalidad": "グループ・ピクニック",
            "transporte": "4x4バギー",
            "edad": "15歳以上"
          },
          "itinerario": [
            {
              "hora": "15:20 - 15:45",
              "fase": "Step 01",
              "titulo": "4x4バギー出発（25分）",
              "desc": "15:10にHospedaje Hawka（Jaku Coffee隣）集合、ACR入場料（S/ 8.00）支払い後に砂丘へ。"
            },
            {
              "hora": "15:45 - 16:40",
              "fase": "Step 02",
              "titulo": "ワカチナ砂丘・ボディボード（55分）",
              "desc": "ヘルメット・ゴーグル付きガイド滑走とHD写真撮影。"
            },
            {
              "hora": "16:40 - 17:30",
              "fase": "Step 03",
              "titulo": "展望台・夕日ピクニック（50分）",
              "desc": "共有ワイン（またはノンアル）、ナッツ、瓶チップス、HD写真。"
            },
            {
              "hora": "17:30 - 18:20",
              "fase": "Step 04",
              "titulo": "星空の焚き火（50分）",
              "desc": "マシュマロとドリンク/カクテル、無料HD写真・動画。"
            },
            {
              "hora": "18:20 - 18:40",
              "fase": "Step 05",
              "titulo": "オアシスへ帰還（20分）",
              "desc": "4x4バギーでHospedaje Hawkaへ戻ります。"
            }
          ],
          "noIncluye": [
            "ワカチナ自然保護区入場料（ACR）：1名 S/ 8.00（入場時に現金払い）。",
            "ガイド・ドライバーへの任意のチップ。",
            "ワカチナ外のホテル送迎。"
          ],
          "faqs": [
            {
              "q": "集合場所と時間は？",
              "a": "Jaku Coffee隣のHospedaje Hawka受付（Av. Ángela Perotti, Huacachina 11000, Peru）に15:10までにお越しください。"
            },
            {
              "q": "グループツアーですか？",
              "a": "はい、毎日15:20〜18:40催行（最大12名）。"
            },
            {
              "q": "ノンアル対応・アレルギーは？",
              "a": "ソーダ・水・Sporadeがあります。ナッツが含まれるため、アレルギーの方は予約後にWhatsAppでご連絡ください。"
            },
            {
              "q": "ACR入場料は含まれますか？",
              "a": "いいえ、入場時に各自 S/ 8.00 を現金でお支払いください。"
            }
          ],
          "seo": {
            "titulo": "ワカチナ：ピクニック、バギー、ボディボード、ワイン、焚き火＆HD写真",
            "descripcion": "ワカチナのオアシスとイカ砂漠で4x4バギー・ボディボード・夕日ピクニック（ワイン＆ナッツ）・焚き火マシュマロ・無料HD写真。",
            "keywords": "ワカチナ ピクニック 夕日, バギー 焚き火, イカ 砂漠 ワイン, HD写真"
          }
        }
      },
      "zh": {
        "tag": "日落野餐 · 篝火与红酒",
        "badgeIzq": "15:20 – 18:40",
        "badgeDer": "野餐 + 红酒 + 篝火",
        "titulo": "瓦卡奇纳：野餐、越野车、趴板滑沙、红酒、篝火与高清照片",
        "resumen": "探索瓦卡奇纳绿洲与伊卡沙漠：4x4越野车冲沙与趴板滑沙。享日落野餐（红酒、坚果、零食）、篝火烤棉花糖与免费高清照片。",
        "incluye": [
          "瓦卡奇纳绿洲与伊卡沙丘 4x4 越野车体验。",
          "全程当地向导陪同。",
          "手工趴板（卧式滑沙）。",
          "安全头盔。",
          "防沙护目镜。",
          "每次滑沙前的新手指导与动作协助。",
          "全景沙丘日落观赏停留。",
          "沙漠现场铺设的日落野餐桌。",
          "每组/每桌共享 1 瓶红酒。",
          "无酒精饮品可选：汽水、矿泉水或 Sporade。",
          "坚果及瓶装芭蕉片、红薯脆片。",
          "星空篝火烤棉花糖与饮品/鸡尾酒。",
          "当日免费交付高清照片与视频。"
        ],
        "detalle": {
          "tituloLargo": "瓦卡奇纳：日落野餐、4x4越野车、趴板滑沙、红酒、篝火与高清照片",
          "sobreExperiencia": [
            "远离瓦卡奇纳绿洲的喧嚣，深入壮阔的伊卡沙漠，把 4x4 越野车刺激、金色日落野餐与星空篝火一次串联。",
            "避开拥挤线路驶上高耸沙脊，随后佩戴头盔和护目镜体验手工趴板（卧式滑沙），当地向导全程贴心指导。",
            "黄昏时分在全景沙丘享用野餐：每桌共享 1 瓶红酒（亦有汽水、矿泉水、Sporade 无酒精选择），搭配坚果和瓶装脆片。",
            "入夜后围坐篝火烤棉花糖、喝鸡尾酒，并由团队免费拍摄高清照片与视频当日发送。",
            "拼团出发于 Hospedaje Hawka（Jaku Coffee 旁，Av. Ángela Perotti, Huacachina 11000, Peru），约 3小时20分（15:20–18:40）。ACR 门票（每人 S/ 8.00）入园自付。"
          ],
          "chips": {
            "duracion": "3小时20分",
            "modalidad": "拼团 · 野餐",
            "transporte": "4x4越野车",
            "edad": "15岁及以上"
          },
          "itinerario": [
            {
              "hora": "15:20 - 15:45",
              "fase": "第1步",
              "titulo": "4x4越野车出发（25分钟）",
              "desc": "15:10 在 Hospedaje Hawka（Jaku Coffee 旁）报到，支付 ACR 门票（S/ 8.00）并驶入沙丘。"
            },
            {
              "hora": "15:45 - 16:40",
              "fase": "第2步",
              "titulo": "瓦卡奇纳沙丘 · 趴板滑沙（55分钟）",
              "desc": "头盔护目镜护航指导滑沙及高清拍摄。"
            },
            {
              "hora": "16:40 - 17:30",
              "fase": "第3步",
              "titulo": "观景点 · 日落野餐（50分钟）",
              "desc": "共享红酒（或无酒精饮料）、坚果、瓶装脆片与高清拍照。"
            },
            {
              "hora": "17:30 - 18:20",
              "fase": "第4步",
              "titulo": "星空篝火（50分钟）",
              "desc": "烤棉花糖、饮品/鸡尾酒与高清跟拍。"
            },
            {
              "hora": "18:20 - 18:40",
              "fase": "第5步",
              "titulo": "返回绿洲（20分钟）",
              "desc": "乘 4x4 越野车返回 Hospedaje Hawka。"
            }
          ],
          "noIncluye": [
            "瓦卡奇纳自然保护区门票（ACR）：每人 S/ 8.00（入园现金自付）。",
            "导游与司机自愿小费。",
            "瓦卡奇纳以外酒店接送。"
          ],
          "faqs": [
            {
              "q": "集合地点和时间？",
              "a": "请于 15:10 到达 Jaku Coffee 旁的 Hospedaje Hawka 前台（Av. Ángela Perotti, Huacachina 11000, Peru）。"
            },
            {
              "q": "这是拼团吗？",
              "a": "是的，每日 15:20–18:40 固定拼团（最多 12 人）。"
            },
            {
              "q": "无酒精选项及过敏提示？",
              "a": "提供汽水、矿泉水与 Sporade；野餐含坚果，如有过敏请在 WhatsApp 告知。"
            },
            {
              "q": "包含 ACR 门票吗？",
              "a": "不包含，每人 S/ 8.00 需现场现金支付。"
            }
          ],
          "seo": {
            "titulo": "瓦卡奇纳：野餐、越野车、趴板滑沙、红酒、篝火与高清照片",
            "descripcion": "探索瓦卡奇纳绿洲与伊卡沙漠：4x4越野车、手工趴板滑沙、日落野餐红酒坚果、篝火烤棉花糖及免费高清照片。",
            "keywords": "瓦卡奇纳野餐, 越野车日落, 篝火红酒, 高清照片"
          }
        }
      },
      "ko": {
        "tag": "선셋 피크닉 · 모닥불 & 와인",
        "badgeIzq": "15:20 – 18:40",
        "badgeDer": "피크닉 + 와인 + 모닥불",
        "titulo": "와카치나: 피크닉, 버기카, 바디보드, 와인, 모닥불 & HD 사진",
        "resumen": "와카치나 오아시스와 이카 사막에서 4x4 버기카와 바디보드를 즐기세요. 와인·견과류·스낵이 담긴 노을 피크닉, 마시멜로 모닥불, 무료 HD 사진이 포함됩니다.",
        "incluye": [
          "와카치나 오아시스와 이카 사구 4x4 버기카 투어.",
          "전 일정 동행 현지 가이드.",
          "수제 바디보드(엎드려 타는 샌드보딩).",
          "안전 헬멧.",
          "모래 방지 보호 고글.",
          "매 하강 시 초보자 맞춤 안내 및 코칭.",
          "사구 노을 파노라마 스팟 정차.",
          "모래 위에 세팅된 선셋 피크닉 테이블.",
          "그룹/테이블당 와인 1병 공유.",
          "논알코올 옵션: 탄산음료, 생수 또는 Sporade.",
          "견과류 및 유리병에 담긴 바나나·고구마 칩스.",
          "별빛 모닥불, 마시멜로 및 음료/칵테일.",
          "당일 무료 전달 HD 사진·영상 촬영."
        ],
        "detalle": {
          "tituloLargo": "와카치나: 선셋 피크닉, 4x4 버기카, 바디보드, 와인, 모닥불 & HD 사진",
          "sobreExperiencia": [
            "와카치나 오아시스의 번잡함을 벗어나 광활한 이카 사막에서 버기카, 노을 피크닉, 별빛 모닥불을 한 번에 경험하세요.",
            "붐비지 않는 높은 사구를 4x4 버기카로 달린 뒤, 헬멧과 고글을 착용하고 수제 바디보드(엎드려 타는 샌드보딩)로 안전하게 내려옵니다.",
            "황금빛 노을이 물들면 모래 위 피크닉이 시작됩니다. 테이블당 와인 1병 공유(또는 논알코올 음료), 견과류와 병 칩스를 함께 즐기세요.",
            "어둠이 내리면 모닥불 앞에서 마시멜로를 구우며 칵테일을 마시고, 무료 HD 사진과 영상을 당일 받아볼 수 있습니다.",
            "Hospedaje Hawka(Jaku Coffee 옆, Av. Ángela Perotti, Huacachina 11000, Peru) 출발 그룹 투어(약 3시간 20분, 15:20–18:40). ACR 입장세(1인 S/ 8.00)는 현장 결제."
          ],
          "chips": {
            "duracion": "3시간 20분",
            "modalidad": "그룹 · 피크닉",
            "transporte": "4x4 버기카",
            "edad": "만 15세 이상"
          },
          "itinerario": [
            {
              "hora": "15:20 - 15:45",
              "fase": "Step 01",
              "titulo": "4x4 버기카 출발 (25분)",
              "desc": "15:10 Hospedaje Hawka(Jaku Coffee 옆) 체크인, ACR 입장료(S/ 8.00) 결제 후 사구 이동."
            },
            {
              "hora": "15:45 - 16:40",
              "fase": "Step 02",
              "titulo": "와카치나 사구 · 바디보드 (55분)",
              "desc": "헬멧·고글 착용 가이드 하강 및 HD 사진 촬영."
            },
            {
              "hora": "16:40 - 17:30",
              "fase": "Step 03",
              "titulo": "전망대 · 선셋 피크닉 (50분)",
              "desc": "공유 와인(또는 논알코올), 견과류, 병 칩스 및 HD 사진."
            },
            {
              "hora": "17:30 - 18:20",
              "fase": "Step 04",
              "titulo": "별빛 모닥불 (50분)",
              "desc": "마시멜로, 음료/칵테일 및 무료 HD 사진·영상."
            },
            {
              "hora": "18:20 - 18:40",
              "fase": "Step 05",
              "titulo": "오아시스 복귀 (20분)",
              "desc": "4x4 버기카로 Hospedaje Hawka 복귀."
            }
          ],
          "noIncluye": [
            "와카치나 자연보전지역 입장세(ACR): 1인 S/ 8.00(현장 현금 결제).",
            "가이드 및 기사에 대한 선택적 팁.",
            "와카치나 외부 호텔 픽업."
          ],
          "faqs": [
            {
              "q": "미팅 장소와 시간은?",
              "a": "Jaku Coffee 옆 Hospedaje Hawka 리셉션(Av. Ángela Perotti, Huacachina 11000, Peru)에 15:10까지 도착해 주세요."
            },
            {
              "q": "그룹 투어인가요?",
              "a": "네, 매일 15:20~18:40 진행(최대 12명)."
            },
            {
              "q": "논알코올 및 알레르기 안내는?",
              "a": "탄산음료, 생수, Sporade 제공. 견과류가 포함되므로 알레르기가 있다면 예약 후 WhatsApp으로 알려주세요."
            },
            {
              "q": "ACR 입장료가 포함되나요?",
              "a": "아니요, 입장 시 1인 S/ 8.00을 현금으로 직접 결제합니다."
            }
          ],
          "seo": {
            "titulo": "와카치나: 피크닉, 버기카, 바디보드, 와인, 모닥불 & HD 사진",
            "descripcion": "와카치나 오아시스와 이카 사막에서 4x4 버기카, 바디보드, 와인·견과류 선셋 피크닉, 모닥불 마시멜로 및 무료 HD 사진.",
            "keywords": "와카치나 선셋 피크닉, 버기카 모닥불, 이카 사막 와인, HD 사진"
          }
        }
      }
    }
  }
];
