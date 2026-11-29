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

// Semilla completa inicial (Tour 1 Bodyboard completo en 10 idiomas + Tours 2 y 3 con ES/EN base listos para Gemini IA)
export const TOURS_SEMILLA = [
  {
    docId: 'SbeTour01Bodyboard99',
    id: 'tour-bodyboard-fogata',
    slug: 'bodyboard-buggy-tour-huacachina-fogata-cocteles',
    categoria: 'grupal',
    activo: true,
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
    precios: { usd: 20, pen: 70 },
    rating: 4.9,
    reservasQ: 584,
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
            'Nos reunimos en el punto de encuentro céntrico de Huacachina (Av. Ángela Perotti 198, frente a Viajero Hostel), donde recibes tu tabla bodyboard encerada, casco, gafas protectoras y pañuelo para la arena junto a una charla rápida de seguridad.',
            'Exploramos las dunas gigantes en buggy para disfrutar más de 5 descensos progresivos boca abajo en tabla de bodyboard. El monitor te enseña la postura ideal en cada pendiente para que disfrutes con total control desde la primera bajada.',
            'Al caer la tarde hacemos parada en la cima para capturar el atardecer en fotos y videos HD gratis, cerrando en torno a una fogata encendida bajo las estrellas con música, nubes de azúcar y Pisco Sour servido tras finalizar los descensos.'
          ],
          chips: { duracion: '6 Horas aprox.', modalidad: 'Bodyboard Boca Abajo', transporte: 'Buggy de Dunas', edad: 'Desde 15 años' },
          itinerario: [
            { hora: '3:00 PM - 3:20 PM', fase: 'Paso 01', titulo: 'Check-in & Equipo de Bodyboard', desc: 'Encuentro en Av. Ángela Perotti 198, entrega de tabla bodyboard, casco, antiparras, pañuelo y charla técnica.' },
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
            { q: '¿Dónde es el punto de encuentro y hay restricciones?', a: 'Partimos desde Av. Ángela Perotti 198, Huacachina (junto a Viajero Hostel). Por seguridad, no es apto para embarazadas, menores de 15 años, lesiones de espalda o cirugía reciente.' },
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
            'Meet our crew in central Huacachina (Av. Ángela Perotti 198, by Viajero Hostel), get fitted with your waxed bodyboard, helmet, protective goggles and sand bandana, plus a clear safety briefing.',
            'Head into the desert dunes by buggy for 5+ progressive belly-down bodyboard runs. Your local instructor coaches your body position at every slope so you ride with confidence from run one.',
            'Pause on the crest for sunset panoramas and complimentary HD action photos, then gather around a cozy campfire under the stars with music, marshmallows and Pisco Sour served safely after all rides.'
          ],
          chips: { duracion: 'Approx. 6 Hours', modalidad: 'Belly Bodyboard (Easy)', transporte: 'Dune Buggy', edad: 'Ages 15+' },
          itinerario: [
            { hora: '3:00 PM - 3:20 PM', fase: 'Step 01', titulo: 'Check-in & Bodyboard Gear Fitting', desc: 'Meet at Av. Ángela Perotti 198 for board waxing, helmet, goggles, bandana and quick safety instructions.' },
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
            { q: 'Where is the meeting point and who should skip this tour?', a: 'Check-in is at Av. Ángela Perotti 198, Huacachina. Not suitable for travelers under 15, pregnant guests, or people with back injuries or recent surgery.' },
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
            'Nos encontramos no ponto central em Huacachina (Av. Ángela Perotti 198, em frente ao Viajero Hostel), onde você recebe prancha encerada, capacete, óculos e lenço de proteção.',
            'Explore as grandes dunas de buggy para mais de 5 descidas progressivas deitado em bodyboard. O instrutor orienta sua postura para máxima diversão e controle.',
            'No fim da tarde contemplamos o pôr do sol dourado com fotos HD grátis e encerramos ao redor da fogueira com música, marshmallows e Pisco Sour servido após todas as descidas.'
          ],
          chips: { duracion: 'Aprox. 6 Horas', modalidad: 'Bodyboard Deitado', transporte: 'Buggy de Dunas', edad: 'A partir de 15 anos' },
          itinerario: [
            { hora: '3:00 PM - 3:20 PM', fase: 'Passo 01', titulo: 'Check-in & Equipamento', desc: 'Encontro na Av. Ángela Perotti 198 com entrega de prancha, capacete, óculos, lenço e briefing.' },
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
            { q: 'Onde fica o ponto de encontro e há restrições?', a: 'Saída na Av. Ángela Perotti 198, Huacachina. Não recomendado para menores de 15 anos, gestantes ou pessoas com problemas na coluna ou cirurgia recente.' },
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
            'Rendez-vous au point central à Huacachina (Av. Ángela Perotti 198, face au Viajero Hostel) pour recevoir votre planche de bodyboard cirée, casque, lunettes et foulard ainsi que les consignes de sécurité.',
            'Explorez les grandes dunes en buggy pour réaliser plus de 5 descentes progressives allongé sur le ventre, guidé étape par étape par votre moniteur.',
            'Admirez le coucher de soleil doré avec photos HD offertes puis détendez-vous autour d’un feu de camp étoilé avec musique, guimauves et cocktails servis une fois les descentes terminées.'
          ],
          chips: { duracion: 'Env. 6 Heures', modalidad: 'Bodyboard Allongé', transporte: 'Buggy des Dunes', edad: 'Dès 15 ans' },
          itinerario: [
            { hora: '3:00 PM - 3:20 PM', fase: 'Étape 01', titulo: 'Accueil & Équipement Bodyboard', desc: 'Rendez-vous Av. Ángela Perotti 198, remise de la planche, casque, lunettes, foulard et briefing.' },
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
            { q: 'Où est le point de rendez-vous et quelles sont les restrictions ?', a: 'Départ Av. Ángela Perotti 198, Huacachina. Déconseillé aux moins de 15 ans, femmes enceintes et personnes souffrant du dos ou récemment opérées.' },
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
            'Treffpunkt ist zentral in Huacachina (Av. Ángela Perotti 198 beim Viajero Hostel), wo du dein gewachstes Bodyboard, Helm, Schutzbrille und Sandtuch samt Sicherheitseinweisung erhältst.',
            'Mit dem Dünenbuggy geht es zu über 5 geführten Bodyboard-Abfahrten im Liegen. Dein Guide erklärt dir die optimale Haltung für volle Kontrolle bei jeder Fahrt.',
            'Genieße den goldenen Sonnenuntergang mit gratis HD-Erinnerungsfotos und lasse den Abend am Lagerfeuer unter Sternen mit Musik, Marshmallows und Cocktails nach allen Fahrten ausklingen.'
          ],
          chips: { duracion: 'Ca. 6 Stunden', modalidad: 'Bodyboard (Leicht)', transporte: 'Dünenbuggy', edad: 'Ab 15 Jahren' },
          itinerario: [
            { hora: '3:00 PM - 3:20 PM', fase: 'Schritt 01', titulo: 'Check-in & Bodyboard-Set', desc: 'Treffen Av. Ángela Perotti 198, Übergabe von Bodyboard, Helm, Brille, Tuch und Einweisung.' },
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
            { q: 'Wo ist der Treffpunkt und wer sollte nicht teilnehmen?', a: 'Treffpunkt ist Av. Ángela Perotti 198, Huacachina. Nicht geeignet für Kinder unter 15, Schwangere oder Personen mit Rückenproblemen oder frischen OPs.' },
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
            'We verzamelen centraal in Huacachina (Av. Ángela Perotti 198 bij Viajero Hostel), waar je een gewaxt bodyboard, helm, beschermbril en zandsjaal plus veiligheidsinstructies krijgt.',
            'We trekken per buggy de duinen in voor ruim 5 progressieve buikafdalingen op je bodyboard. Je gids begeleidt je houding bij elke helling voor volledige controle.',
            'Geniet op de top van een gouden zonsondergang met gratis HD-foto’s en ontspan daarna rond het kampvuur onder de sterren met muziek, marshmallows en Pisco Sour na afloop van alle ritten.'
          ],
          chips: { duracion: 'Ca. 6 Uur', modalidad: 'Bodyboard (Makkelijk)', transporte: 'Duinbuggy', edad: 'Vanaf 15 jaar' },
          itinerario: [
            { hora: '3:00 PM - 3:20 PM', fase: 'Stap 01', titulo: 'Check-in & Bodyboard Kit', desc: 'Verzamelen bij Av. Ángela Perotti 198 voor board, helm, bril, bandana en instructie.' },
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
            { q: 'Waar is het trefpunt en voor wie is het niet geschikt?', a: 'Av. Ángela Perotti 198, Huacachina. Niet geschikt onder 15 jaar, tijdens zwangerschap of bij rugklachten / recente operaties.' },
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
            'Ci incontriamo al punto centrale di Huacachina (Av. Ángela Perotti 198, vicino al Viajero Hostel) per consegnarti tavola da bodyboard cerata, casco, occhiali protettivi e bandana con breve briefing.',
            'Raggiungiamo le dune alte in buggy per affrontare più di 5 discese progressive stesi sulla tavola, guidati passo passo dall’istruttore per un divertimento sicuro.',
            'Ammiriamo il tramonto dorato scattando foto HD gratuite e concludiamo attorno al falò sotto le stelle con musica, marshmallow e Pisco Sour serviti solo dopo le attività in duna.'
          ],
          chips: { duracion: 'Circa 6 Ore', modalidad: 'Bodyboard Steso', transporte: 'Buggy delle Dune', edad: 'Dai 15 anni' },
          itinerario: [
            { hora: '3:00 PM - 3:20 PM', fase: 'Passo 01', titulo: 'Check-in & Kit Bodyboard', desc: 'Ritrovo in Av. Ángela Perotti 198 con consegna tavola, casco, occhiali, bandana e istruzioni.' },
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
            { q: 'Dov’è il ritrovo e quali restrizioni ci sono?', a: 'Av. Ángela Perotti 198, Huacachina. Non adatto a minori di 15 anni, donne in gravidanza o persone con problemi alla schiena o interventi recenti.' },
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
            'ワカチナ中心部の集合場所（Av. Ángela Perotti 198、Viajero Hostel前）に集合後、ワックス済みボディボード・ヘルメット・ゴーグル・バンダナを受け取り安全説明を行います。',
            'バギーで砂漠の尾根へ進み、腹ばい姿勢のボディボードを5本以上体験。初心者でも安心してコントロールできるよう講師がサポートします。',
            '夕暮れ時に山頂で絶景とHD記念写真を撮影し、全滑走の終了後に焚き火を囲んで音楽とマシュマロ、ピスコサワーをお楽しみください。'
          ],
          chips: { duracion: '約6時間', modalidad: '腹ばいボディボード', transporte: '砂丘バギー', edad: '15歳以上' },
          itinerario: [
            { hora: '3:00 PM - 3:20 PM', fase: 'Step 01', titulo: '集合・ボディボード装備配布', desc: 'Av. Ángela Perotti 198でチェックイン。ボード・ヘルメット・ゴーグル・バンダナ配布。' },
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
            { q: '集合場所と参加制限を教えてください', a: 'Av. Ángela Perotti 198（ワカチナ）集合。15歳未満、妊娠中の方、腰痛や最近手術された方はご遠慮ください。' },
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
            '于瓦卡奇纳中心集合点（Av. Ángela Perotti 198，Viajero 旅舍旁）汇合，领取专属打蜡趴板、头盔、护目镜及防沙面巾并聆听安全讲解。',
            '乘越野车深入沙丘，完成5次以上渐进式俯卧趴板滑沙体验。教练将在每座沙丘手把手指导动作要领，零基础也能轻松掌控。',
            '黄昏时分登顶拍摄免费高清日落大片，滑行结束后围坐星空篝火旁享用音乐、烤棉花糖及特调皮斯科酸酒，安全尽兴。'
          ],
          chips: { duracion: '约6小时', modalidad: '俯卧趴板（轻松易学）', transporte: '沙漠越野车', edad: '15岁及以上' },
          itinerario: [
            { hora: '3:00 PM - 3:20 PM', fase: '第1步', titulo: '集合报到与趴板护具', desc: '于 Av. Ángela Perotti 198 集合，领取打蜡趴板、头盔、护目镜、面巾及安全说明。' },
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
            { q: '集合地点在哪里，有哪些参加限制？', a: '集合点在 Av. Ángela Perotti 198（瓦卡奇纳）。15岁以下、孕妇及近期手术或背部不适者不宜参与。' },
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
            '와카치나 중심 미팅 포인트(Av. Ángela Perotti 198, Viajero 호스텔 앞)에서 만나 왁싱된 바디보드, 헬멧, 고글, 반다나를 착용하고 안전 수칙을 안내받습니다.',
            '버기카를 타고 사구 능선으로 이동해 5회 이상 엎드려 타는 바디보드를 체험합니다. 강사가 매 코스마다 자세를 지도해 초보자도 안전하게 즐길 수 있습니다.',
            '해 질 녘 정상에서 무료 HD 사진과 영상을 남기고, 모든 주행을 마친 뒤 별빛 아래 모닥불에 모여 음악과 마시멜로, 피스코 사워 칵테일로 여유롭게 마무리합니다.'
          ],
          chips: { duracion: '약 6시간', modalidad: '엎드린 바디보드(쉬움)', transporte: '사막 버기카', edad: '만 15세 이상' },
          itinerario: [
            { hora: '3:00 PM - 3:20 PM', fase: 'Step 01', titulo: '체크인 & 바디보드 장비', desc: 'Av. Ángela Perotti 198 미팅, 바디보드·헬멧·고글·반다나 지급 및 안전 브리핑.' },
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
            { q: '미팅 장소와 참여 제한 사항은 어떻게 되나요?', a: 'Av. Ángela Perotti 198(와카치나)에서 출발합니다. 만 15세 미만, 임산부, 허리 질환자 및 최근 수술 환자는 이용이 제한됩니다.' },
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
    docId: 'SbeTour02Sandboard98',
    id: 'tour-sandboard-pro-botas',
    slug: 'huacachina-sandboard-pro-de-pie-con-botas-y-escuela-de-dunas',
    categoria: 'pro',
    activo: true,
    pin: false,
    orden: 2,
    imagen: '/repowii/01_portada_sandboard.webp',
    galeria: [
      { src: '/repowii/01_portada_sandboard.webp', alt: 'Sandboard profesional de pie en Huacachina' },
      { src: '/repowii/02_sandboard_en_accion.webp', alt: 'Carving de pie con fijaciones pro' },
      { src: '/repowii/03_preparacion_con_tabla.webp', alt: 'Botas acolchadas y fijaciones ajustables' },
      { src: '/repowii/04_tabla_y_equipamiento.webp', alt: 'Tablas profesionales enceradas' },
      { src: '/repowii/05_recuerdo_en_las_dunas.webp', alt: 'Tomas de acción en 4K HD' },
      { src: '/repowii/08_cascos_gafas_y_tablas.webp', alt: 'Casco, antiparras y equipo pro completo' }
    ],
    precios: { usd: 26, pen: 95 },
    rating: 4.9,
    reservasQ: 412,
    duracion: '4 - 5h',
    horaSalida: '3:00 PM',
    fecha: '2026/11/29',
    horarios: ['3:00 PM (Atardecer & Fogata)', '10:30 AM (Clase Mañana)'],
    idiomas: {
      es: {
        tag: 'Técnica Pro · Estilo Snowboard',
        badgeIzq: 'Turno Sunset 3:00 PM',
        badgeDer: 'Botas Pro Incluidas',
        titulo: 'Huacachina: Sandboard Pro de Pie con Botas y Escuela de Dunas',
        resumen: 'Aprende la verdadera técnica del sandboard de pie con botas profesionales de snowboard y fijaciones rígidas ajustables para máximo control.',
        incluye: [
          'Botas profesionales acolchadas y fijaciones mecánicas regulables.',
          'Clase de instrucción con coach local certificado.',
          'Descensos en dunas de alta inclinación con tomas de acción 4K.',
          'Puntos panorámicos exclusivos para contemplar el sunset.',
          'Encuentro en fogata nocturna y brindis con pisco sour.'
        ],
        detalle: {
          tituloLargo: 'Sandboard Pro de Pie con Botas Snowboard, Coach Certificado & Fogata en Huacachina',
          sobreExperiencia: [
            'Olvídate de las tablas básicas de velcro: aquí usas tablas profesionales de núcleo flexible, botas acolchadas de tu talla exacta y fijaciones rígidas reales.',
            'Incluye coaching práctico de equilibrio, carving y control de cantos para principiantes o riders de snowboard.'
          ],
          chips: { duracion: '4 - 5 Horas', modalidad: 'De Pie (Botas Pro)', transporte: 'Buggy 4x4 Privado', edad: 'Desde 10 Años' },
          itinerario: [
            { hora: '2:45 PM - 3:15 PM', fase: 'Paso 01', titulo: 'Fitting de Botas & Equipo Pro', desc: 'Medición de botas, ajuste de fijaciones regular/goofy, casco y antiparras.' },
            { hora: '3:30 PM - 5:30 PM', fase: 'Paso 02', titulo: 'Escuela Pro & Bajadas Largas', desc: 'Calentamiento en duna media y 5 bajadas largas de estilo carving.' },
            { hora: '5:30 PM - 6:15 PM', fase: 'Paso 03', titulo: 'Cumbre Sunset & Clips de Acción', desc: 'Grabación de tus bajadas al caer el sol.' },
            { hora: '6:30 PM - 7:30 PM', fase: 'Paso 04', titulo: 'Fogata & Brindis Sunset', desc: 'Cierre frente al fuego con cóctel de bienvenida antes de volver.' }
          ],
          noIncluye: ['Tasa turística ACR Laguna de Huacachina (S/ 3.70 - S/ 8.00).'],
          faqs: [
            { q: '¿Puedo hacerlo si nunca hice snowboard?', a: 'Sí, el instructor te enseña postura, frenado y giros desde cero en una pendiente de práctica.' }
          ],
          seo: {
            titulo: 'Sandboard Pro con Botas en Huacachina | Sand Board Evolution',
            descripcion: 'Clase y descensos de sandboard de pie con botas profesionales de snowboard, buggy 4x4, coach y fotos HD gratis.',
            keywords: 'sandboard pro huacachina, sandboard con botas ica, snowboard dunas peru'
          }
        }
      },
      en: {
        tag: 'Pro Technique · Snowboard Style',
        badgeIzq: 'Sunset Shift 3:00 PM',
        badgeDer: 'Pro Boots Included',
        titulo: 'Huacachina: Standing Pro Sandboard with Snowboard Boots',
        resumen: 'Master authentic standing sandboarding with padded snowboard boots, strapped bindings and a certified local instructor.',
        incluye: [
          'Pro snowboard boots & adjustable strap bindings.',
          'Technique coaching with certified desert guide.',
          'Long carving runs with 4K action shots.',
          'Exclusive sunset lookout ridge stop.',
          'Campfire gathering and pisco toast.'
        ],
        detalle: {
          tituloLargo: 'Pro Standing Sandboard Tour with Snowboard Boots & Sunset Bonfire',
          sobreExperiencia: [
            'Skip basic velcro planks—ride real flexible boards fitted with proper snowboard boots and bindings.',
            'Guided coaching for beginners and experienced riders.'
          ],
          chips: { duracion: '4 - 5 Hours', modalidad: 'Standing (Pro Boots)', transporte: '4x4 Desert Buggy', edad: 'Ages 10+' },
          itinerario: [
            { hora: '2:45 PM - 3:15 PM', fase: 'Step 01', titulo: 'Boot Fitting & Gear Check', desc: 'Custom boot sizing, helmet, goggles and board stance setup.' },
            { hora: '3:30 PM - 5:30 PM', fase: 'Step 02', titulo: 'Dune School & Long Carving Runs', desc: 'Warm-up slope followed by long technical runs.' },
            { hora: '5:30 PM - 6:15 PM', fase: 'Step 03', titulo: 'Sunset Ridge & Video Clips', desc: 'Golden hour photo and action video session.' },
            { hora: '6:30 PM - 7:30 PM', fase: 'Step 04', titulo: 'Campfire & Cocktail Toast', desc: 'Celebrate the sunset around our desert firepit.' }
          ],
          noIncluye: ['Huacachina Regional Park entrance ticket (S/ 3.70 - S/ 8.00).'],
          faqs: [{ q: 'Is prior snowboard experience required?', a: 'No! Our coach teaches stance, braking and turns step by step.' }],
          seo: {
            titulo: 'Pro Sandboarding with Boots Huacachina | Sand Board Evolution',
            descripcion: 'Standing pro sandboarding in Huacachina with real snowboard boots, buggy, coach & sunset campfire.',
            keywords: 'pro sandboard huacachina, snowboard boots huacachina, desert tour ica'
          }
        }
      }
    }
  },
  {
    docId: 'SbeTour03Glamping097',
    id: 'tour-glamping-dunas-fogata',
    slug: 'huacachina-glamping-y-camping-en-las-dunas-al-atardecer-con-fogata',
    categoria: 'glamping',
    activo: true,
    pin: false,
    orden: 3,
    imagen: '/repowii/04_grupo_fogata_atardecer.webp',
    galeria: [
      { src: '/repowii/04_grupo_fogata_atardecer.webp', alt: 'Campamento en las dunas al atardecer' },
      { src: '/repowii/06_encuentro_fogata.webp', alt: 'Fogata nocturna con el grupo' },
      { src: '/repowii/07_detalle_fogata.webp', alt: 'Calidez bajo el cielo estrellado' },
      { src: '/repowii/09_brindis_al_atardecer.webp', alt: 'Brindis en dunas de Huacachina' },
      { src: '/repowii/10_fogata_grupo_y_atardecer.webp', alt: 'Atardecer y noche mágica en Ica' }
    ],
    precios: { usd: 38, pen: 140 },
    rating: 5.0,
    reservasQ: 196,
    duracion: 'Sunset + Noche',
    horaSalida: '3:00 PM',
    fecha: '2026/11/29',
    horarios: ['3:00 PM (Experiencia Noche Completa)', '5:00 PM (Ingreso Directo Glamping)'],
    idiomas: {
      es: {
        tag: 'Exclusivo · Sunset & Fogata',
        badgeIzq: 'Atardecer & Noche (3:00 PM)',
        badgeDer: 'Fogata & Estrellas',
        titulo: 'Huacachina: Glamping & Camping en las Dunas al Atardecer con Fogata',
        resumen: 'Pasa una noche mágica bajo el cielo estrellado del desierto de Ica con campamento privado, carpas confortables, fogata encendida y cócteles.',
        incluye: [
          'Campamento completo con carpas cómodas en medio del desierto.',
          'Fogata nocturna bajo las estrellas con leña aromática.',
          'Copas de pisco sour y bocaditos típicos de la región Ica.',
          'Sesión de fotografía nocturna y contemplación astronómica.',
          'Traslados seguros en buggy 4x4 y desayuno campestre incluido.'
        ],
        detalle: {
          tituloLargo: 'Glamping & Camping Exclusivo bajo las Estrellas en las Dunas de Huacachina',
          sobreExperiencia: [
            'Desconéctate del ruido en nuestra zona privada del desierto: carpas amplias totalmente armadas, fogata con música acústica y vista limpia a la Vía Láctea.',
            'Incluye tour buggy + sandboard por la tarde y desayuno frente a las dunas al amanecer.'
          ],
          chips: { duracion: 'Noche Completa', modalidad: 'Glamping Privado', transporte: 'Buggy 4x4 I/V', edad: 'Parejas & Grupos' },
          itinerario: [
            { hora: '3:30 PM - 5:30 PM', fase: 'Paso 01', titulo: 'Buggy & Sandboard al Atardecer', desc: 'Aventura previa en las dunas gigantes camino a nuestra duna privada.' },
            { hora: '6:00 PM - 9:30 PM', fase: 'Paso 02', titulo: 'Fogata Nocturna, Pisco Sour & Piqueos', desc: 'Encendido de leña, cócteles regionales y fotos nocturnas.' },
            { hora: '9:30 PM - 6:30 AM', fase: 'Paso 03', titulo: 'Noche en Carpas bajo las Estrellas', desc: 'Descanso confortable en medio del silencio del desierto.' },
            { hora: '7:00 AM - 8:30 AM', fase: 'Paso 04', titulo: 'Amanecer & Desayuno en Dunas', desc: 'Desayuno fresco y retorno en buggy al balneario de Huacachina.' }
          ],
          noIncluye: ['Tasa turística ACR Laguna de Huacachina (S/ 3.70 - S/ 8.00).'],
          faqs: [
            { q: '¿Hace frío por la noche en las dunas?', a: 'Proveemos mantas térmicas y colchonetas cómodas dentro de carpas cortaviento.' }
          ],
          seo: {
            titulo: 'Glamping & Camping Nocturno en Huacachina | Sand Board Evolution',
            descripcion: 'Campamento en las dunas de Huacachina con buggy 4x4, fogata bajo las estrellas, pisco sour y desayuno incluido.',
            keywords: 'glamping huacachina, camping dunas ica, noche desierto peru'
          }
        }
      },
      en: {
        tag: 'Exclusive · Sunset & Bonfire',
        badgeIzq: 'Sunset & Night (3:00 PM)',
        badgeDer: 'Bonfire & Stars',
        titulo: 'Huacachina: Luxury Desert Glamping & Sunset Campfire',
        resumen: 'Spend an unforgettable night under the starry Ica desert sky with cozy pitched tents, crackling campfire, cocktails and morning breakfast.',
        incluye: [
          'Full desert camp setup with comfortable tents.',
          'Starry night bonfire with aromatic firewood.',
          'Complimentary pisco sours and local Ica snacks.',
          'Night photography & stargazing session.',
          'Round-trip 4x4 buggy transfers and sunrise breakfast.'
        ],
        detalle: {
          tituloLargo: 'Exclusive Desert Glamping & Stargazing Camp in Huacachina',
          sobreExperiencia: [
            'Unwind inside a private desert hollow with pitched windproof tents, cozy bedding, campfire cocktails and morning sunrise coffee.'
          ],
          chips: { duracion: 'Overnight', modalidad: 'Desert Glamping', transporte: '4x4 Round-Trip', edad: 'Couples & Friends' },
          itinerario: [
            { hora: '3:30 PM - 5:30 PM', fase: 'Step 01', titulo: 'Sunset Buggy & Sandboard', desc: 'Afternoon dune tour leading into our private campsite.' },
            { hora: '6:00 PM - 9:30 PM', fase: 'Step 02', titulo: 'Bonfire, Cocktails & Snacks', desc: 'Campfire evening with music, drinks and astrophotography.' },
            { hora: '9:30 PM - 6:30 AM', fase: 'Step 03', titulo: 'Desert Stargazing Sleep', desc: 'Windproof tents with cozy blankets in total desert peace.' },
            { hora: '7:00 AM - 8:30 AM', fase: 'Step 04', titulo: 'Sunrise & Dune Breakfast', desc: 'Fresh breakfast before buggy transfer back to Huacachina.' }
          ],
          noIncluye: ['Huacachina Regional Park tax (S/ 3.70 - S/ 8.00).'],
          faqs: [{ q: 'Are sleeping mats and warm blankets provided?', a: 'Yes, windproof tents, pads and warm blankets are included.' }],
          seo: {
            titulo: 'Huacachina Desert Glamping & Sunset Bonfire | Sand Board Evolution',
            descripcion: 'Overnight camping under the stars in Huacachina dunes with buggy ride, bonfire, cocktails & breakfast.',
            keywords: 'glamping huacachina, camping ica desert, peru desert camp'
          }
        }
      }
    }
  }
];
