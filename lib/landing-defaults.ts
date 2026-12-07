// Tipos y contenido oficial RAQ 2026. 100% compatible con registros anteriores en Postgres (landing_config).

export interface HeroStat {
  value: string;
  suffix: string;
  label: string;
}

export interface LandingHero {
  badge: string;
  title: string;
  highlight: string;
  titleEnd: string;
  subtitle: string;
  ctaPrimaryText: string;
  ctaSecondaryText: string;
  stats: HeroStat[];
}

export interface LandingAllyInter {
  active: boolean;
  kicker: string;
  title: string;
  description: string;
  ctaText: string;
  ctaUrl: string;
  trustItems: string[];
}

export interface LandingPlatform {
  id: string;
  active: boolean;
  featured?: boolean;
  name: string;
  badge: string;
  category: string;
  description: string;
  features: string[];
  ctaLabel: string;
  url: string; // Si está vacío, abre automáticamente WhatsApp solicitando demo de esta plataforma
  accentColor: 'cyan' | 'orange' | 'emerald';
}

export interface LandingService {
  id: number;
  active?: boolean;
  title: string;
  description: string;
  items: string[];
  icon: string;
  color: string;
}

export interface InstagramPost {
  id: number;
  active?: boolean;
  category?: string;
  url: string;
  imageUrl: string;
  caption: string;
  location?: string;
}

export interface LandingContact {
  whatsapp: string;
  phonePrimary: string;
  phoneSecondary: string;
  email: string;
  instagram: string;
  officeStatusBadge: string;
  address: string;
  schedule: string;
  mapUrl: string;
  legalName: string;
  rif: string;
}

export interface LandingData {
  schemaVersion?: number;
  hero: LandingHero;
  allyInter: LandingAllyInter;
  platforms: LandingPlatform[];
  contact: LandingContact;
  services: LandingService[];
  instagramPosts: InstagramPost[];
  useOfficialVectorLogo?: boolean;
  logoBase64?: string;
}

export const DEFAULT_DATA: LandingData = {
  schemaVersion: 2,
  useOfficialVectorLogo: true,
  hero: {
    badge: 'INGENIERÍA EN CAMPO Y SOFTWARE PROPIO · MARGARITA',
    title: 'Conectividad, Seguridad y',
    highlight: 'Software Propio',
    titleEnd: 'Llave en Mano.',
    subtitle:
      'Más de 23 años diseñando infraestructura crítica en Isla de Margarita: fibra óptica, redes MikroTik, CCTV 4K, cercos eléctricos y plataformas tecnológicas propias con soporte directo.',
    ctaPrimaryText: 'Solicitar Diagnóstico Técnico',
    ctaSecondaryText: 'Ver Proyectos Reales',
    stats: [
      { value: '+23', suffix: 'años', label: 'Respaldo técnico en Margarita' },
      { value: '3', suffix: 'Apps', label: 'PorTi · RondaSegura · RAQlive' },
      { value: '100', suffix: '%', label: 'Ingeniería Llave en Mano' },
    ],
  },
  allyInter: {
    active: true,
    kicker: 'RESPALDO INSTITUCIONAL · NUEVA ESPARTA',
    title: 'Aliado Comercial Oficial de Inter en Isla de Margarita',
    description:
      'Contratación corporativa y residencial, instalación certificada de fibra óptica y soporte técnico local garantizado por RAQ.',
    ctaText: 'Consultar Cobertura Inter',
    ctaUrl: '',
    trustItems: [
      'Aliado Comercial Oficial Inter',
      'Partner Certificado Hikvision',
      'Especialistas MikroTik RouterOS v7',
      'Soporte Directo en Margarita',
    ],
  },
  platforms: [
    {
      id: 'porti',
      active: true,
      featured: true,
      name: 'PorTi',
      badge: 'Condominios · Empresas',
      category: 'Control de Accesos Inteligente',
      description:
        'Tu portón en tu teléfono sin cambiar tu motor actual. Apertura en menos de 2 segundos, acceso único anti-copias, pases de visita por WhatsApp en 5s y panel 24/7 para Juntas de Condominio y garitas.',
      features: ['Android & iOS', 'Pases WhatsApp', 'Bitácora 24/7', 'Hardware Propio'],
      ctaLabel: 'Visitar porti.serviciosraq.site',
      url: 'https://porti.serviciosraq.site',
      accentColor: 'cyan',
    },
    {
      id: 'rondasegura',
      active: true,
      featured: false,
      name: 'RondaSegura',
      badge: 'Seguridad',
      category: 'Control de Rondas de Vigilancia',
      description:
        'Verificación real de patrullaje con QR y NFC anti-clonación (NTAG 424 DNA), validación GPS en servidor anti-fraude, modo sin señal (offline), reporte por voz, fotos de incidentes y botón SOS.',
      features: ['QR & NFC Anti-Fraude', 'Modo Offline', 'Botón SOS', 'Portal Cliente'],
      ctaLabel: 'Solicitar Demo en Vivo',
      url: '',
      accentColor: 'orange',
    },
    {
      id: 'raqlive',
      active: true,
      featured: false,
      name: 'RAQlive',
      badge: 'Estéticas · Spas',
      category: 'Suite SaaS de Gestión Integral',
      description:
        'Plataforma modular en la nube para estéticas, peluquerías y spas: agenda de citas, fichas cosmiátricas y de colorimetría, cola virtual con pantalla TV, Google Calendar, WhatsApp, caja, inventario y comisiones.',
      features: ['Citas & Agenda', 'Cola Virtual TV', 'Fichas Clínicas', 'Caja y Comisiones'],
      ctaLabel: 'Agendar Demostración',
      url: '',
      accentColor: 'emerald',
    },
  ],
  contact: {
    whatsapp: '584248653861',
    phonePrimary: '0424-865.38.61',
    phoneSecondary: '0424-807.21.67',
    email: 'ronald@serviciosraq.com',
    instagram: 'https://www.instagram.com/raqservicios',
    officeStatusBadge: 'Atención Virtual y en Sitio · Próximamente Oficina Física (2027)',
    address:
      'Oficina y Atención Virtual con Visitas Técnicas en Sitio en toda la Isla de Margarita, Estado Nueva Esparta. Próximamente nuevamente con Oficina Física (2027).',
    schedule: 'Lunes a Sábado · Atención Virtual y Visitas Técnicas Programadas',
    mapUrl: '',
    legalName: 'EMPRENDIMIENTO RONALD QUEZADA',
    rif: 'J-50887206-1',
  },
  services: [
    {
      id: 1,
      active: true,
      title: 'Fibra Óptica & GPON',
      description:
        'Tendido aéreo y subterráneo, empalmes por fusión, certificación de potencia óptica y enlaces de alta velocidad para hogares, condominios y hoteles.',
      items: ['Empalmes por Fusión', 'Última Milla GPON', 'Certificación Óptica'],
      icon: 'Wifi',
      color: 'orange',
    },
    {
      id: 2,
      active: true,
      title: 'MikroTik & WiFi Empresarial',
      description:
        'Enrutamiento RouterOS v7, balanceo Dual WAN, firewall perimetral contra ataques DDoS, VLANs, switches PoE+ y cobertura WiFi profesional.',
      items: ['Core MikroTik v7', 'Switches PoE+', 'Portales Cautivos'],
      icon: 'Router',
      color: 'cyan',
    },
    {
      id: 3,
      active: true,
      title: 'CCTV IP, Alarmas y Cercos',
      description:
        'Partner Certificado Hikvision. Videovigilancia 4K, cajas estancas NEMA, monitoreo remoto móvil, cercos eléctricos y domótica residencial.',
      items: ['Cámaras IP 4K', 'Cerco Eléctrico', 'Domótica Inteligente'],
      icon: 'Cctv',
      color: 'orange',
    },
    {
      id: 4,
      active: false,
      title: 'Control de Acceso Inteligente',
      description:
        'Integración de portones eléctricos con PorTi, biometría dactilar, tarjetas RFID y gestión centralizada para condominios y empresas.',
      items: ['Portones con PorTi', 'Biometría y RFID', 'Bitácora 24/7'],
      icon: 'ShieldCheck',
      color: 'cyan',
    },
    {
      id: 5,
      active: false,
      title: 'Cableado Estructurado & Racks',
      description:
        'Diseño, peinado profesional de racks, canalización estanca y certificación de puntos de red Cat6/Cat6A para oficinas y hoteles.',
      items: ['Cableado Cat6 100% Cobre', 'Peinado de Racks', 'Cajas Estancas NEMA'],
      icon: 'Cable',
      color: 'orange',
    },
    {
      id: 6,
      active: false,
      title: 'Soporte Técnico Especializado',
      description:
        'Diagnóstico y mantenimiento avanzado de laptops, PCs corporativas, servidores locales y optimización de infraestructura crítica.',
      items: ['Mantenimiento Preventivo', 'Rescate de Equipos', 'Optimización de Red'],
      icon: 'Laptop',
      color: 'emerald',
    },
    {
      id: 7,
      active: false,
      title: 'Respaldo Eléctrico & UPS',
      description:
        'Sistemas de respaldo eléctrico continuo para racks, cámaras CCTV, switches PoE y nodos de fibra óptica ante fallas eléctricas.',
      items: ['Bancos UPS', 'Protección de Picos', 'Autonomía Continua'],
      icon: 'Plug',
      color: 'orange',
    },
    {
      id: 8,
      active: false,
      title: 'Alarmas Inteligentes',
      description:
        'Sensores perimetrales, contactos magnéticos y notificaciones instantáneas al celular integradas con videovigilancia.',
      items: ['Sensores de Movimiento', 'Alertas en Vivo', 'App Móvil'],
      icon: 'Smartphone',
      color: 'cyan',
    },
    {
      id: 9,
      active: false,
      title: 'Consultoría Tecnológica',
      description:
        'Auditoría de redes existentes, levantamiento técnico en sitio y diseño de proyectos Llave en Mano a la medida de tu empresa.',
      items: ['Auditoría de Red', 'Plan por Etapas', 'Soporte Continuado'],
      icon: 'Server',
      color: 'emerald',
    },
  ],
  instagramPosts: [
    {
      id: 1,
      active: true,
      category: 'Fibra & Rack',
      url: 'https://www.instagram.com/raqservicios',
      imageUrl: '/proyectos/proyecto-fibra-rack.jpg',
      caption: 'Core MikroTik y Peinado de Rack',
      location: 'Hotelería · Isla de Margarita',
    },
    {
      id: 2,
      active: true,
      category: 'Hardware PorTi',
      url: 'https://porti.serviciosraq.site',
      imageUrl: '/proyectos/proyecto-porti-hardware.jpg',
      caption: 'Módulo PorTi Core Control de Portones',
      location: 'Condominios · Nueva Esparta',
    },
    {
      id: 3,
      active: true,
      category: 'En Campo',
      url: 'https://www.instagram.com/raqservicios',
      imageUrl: '/proyectos/proyecto-campo-redes.jpg',
      caption: 'Instalación y Certificación de Redes',
      location: 'Equipo Técnico RAQ · @raqservicios',
    },
    {
      id: 4,
      active: true,
      category: 'Seguridad IP',
      url: 'https://www.instagram.com/raqservicios',
      imageUrl: '/proyectos/proyecto-cctv-seguridad.jpg',
      caption: 'Videovigilancia CCTV y Cercos IP',
      location: 'Residencias y Comercios · Margarita',
    },
  ],
};

// Combina los datos guardados en Postgres con los valores oficiales 2026 sin romper versiones previas.
export function mergeWithDefaults(saved: Partial<LandingData> | null | undefined): LandingData {
  if (!saved) return DEFAULT_DATA;

  // Si el registro guardado proviene del esquema viejo (v1, sin schemaVersion >= 2), aplicamos
  // la renovación 2026 de textos por defecto conservando cualquier publicación con foto real ya cargada.
  const isLegacyV1 = !saved.schemaVersion || saved.schemaVersion < 2;
  if (isLegacyV1) {
    const legacyPostsWithImages = (saved.instagramPosts ?? []).filter((p) => p.imageUrl && p.imageUrl.trim().length > 0);
    return {
      ...DEFAULT_DATA,
      instagramPosts:
        legacyPostsWithImages.length > 0
          ? DEFAULT_DATA.instagramPosts.map((def, idx) => {
              const old = legacyPostsWithImages[idx];
              return old ? { ...def, imageUrl: old.imageUrl, url: old.url || def.url, caption: old.caption || def.caption } : def;
            })
          : DEFAULT_DATA.instagramPosts,
    };
  }

  const servicesById = new Map((saved.services ?? []).map((s) => [s.id, s]));
  const postsById = new Map((saved.instagramPosts ?? []).map((p) => [p.id, p]));
  const platformsById = new Map((saved.platforms ?? []).map((p) => [p.id, p]));

  return {
    ...DEFAULT_DATA,
    ...saved,
    schemaVersion: 2,
    hero: {
      ...DEFAULT_DATA.hero,
      ...saved.hero,
      stats: saved.hero?.stats?.length ? saved.hero.stats : DEFAULT_DATA.hero.stats,
    },
    allyInter: {
      ...DEFAULT_DATA.allyInter,
      ...saved.allyInter,
      trustItems: saved.allyInter?.trustItems?.length ? saved.allyInter.trustItems : DEFAULT_DATA.allyInter.trustItems,
    },
    platforms: DEFAULT_DATA.platforms.map((def) => ({ ...def, ...platformsById.get(def.id) })),
    contact: { ...DEFAULT_DATA.contact, ...saved.contact },
    services: DEFAULT_DATA.services.map((def) => ({ ...def, ...servicesById.get(def.id) })),
    instagramPosts: DEFAULT_DATA.instagramPosts.map((def) => ({ ...def, ...postsById.get(def.id) })),
  };
}
