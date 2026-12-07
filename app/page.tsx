import React from 'react';
import Link from 'next/link';
import {
  Laptop,
  ShieldCheck,
  Wifi,
  Smartphone,
  MapPin,
  Camera,
  MessageCircle,
  Cpu,
  Lock,
  ArrowRight,
  ExternalLink,
  Monitor,
  Server,
  Database,
  Printer,
  HardDrive,
  Router,
  Wrench,
  Headphones,
  Cable,
  CircuitBoard,
  Plug,
  ScanLine,
  Cctv,
  Mail,
  Phone,
  Clock,
  CheckCircle2,
  Building2,
  type LucideIcon,
} from 'lucide-react';

import { loadLandingData } from '@/lib/landing-data';
import { InterAllyLogo, RaqLogoF2 } from '@/components/BrandMarks';

// Siempre renderiza en vivo desde Postgres — nunca cachea la landing pública
export const dynamic = 'force-dynamic';

export default async function LandingPage() {
  const data = await loadLandingData();

  const iconMap: Record<string, LucideIcon> = {
    Laptop,
    ShieldCheck,
    Wifi,
    Smartphone,
    Camera,
    Cpu,
    Monitor,
    Server,
    Database,
    Printer,
    HardDrive,
    Router,
    Wrench,
    Headphones,
    Cable,
    CircuitBoard,
    Plug,
    ScanLine,
    Cctv,
  };

  const activePlatforms = data.platforms.filter((p) => p.active !== false);
  const activeServices = data.services.filter((s) => s.active !== false);
  const activePosts = data.instagramPosts.filter((p) => p.active !== false);

  const waDigits = (data.contact.whatsapp || '584248653861').replace(/\D/g, '');
  const waHref = (msg?: string) =>
    msg ? `https://wa.me/${waDigits}?text=${encodeURIComponent(msg)}` : `https://wa.me/${waDigits}`;

  const igUrl = data.contact.instagram || 'https://www.instagram.com/raqservicios';
  const igUsername = igUrl.replace(/\/$/, '').split('/').pop() || 'raqservicios';

  const useCustomLogo = data.useOfficialVectorLogo === false && Boolean(data.logoBase64);

  const accentBadgeStyles: Record<string, string> = {
    cyan: 'bg-[#00AEEF]/15 text-[#38BDF8] border-[#38BDF8]/35',
    orange: 'bg-[#FF4D00]/15 text-[#FF7E47] border-[#FF4D00]/40',
    emerald: 'bg-emerald-500/15 text-emerald-400 border-emerald-400/35',
  };

  const serviceAccentStyles: Record<string, { text: string; bg: string; border: string; dot: string }> = {
    orange: {
      text: 'text-[#FF4D00]',
      bg: 'bg-[#FF4D00]/12',
      border: 'hover:border-[#FF4D00]/45',
      dot: 'bg-[#FF4D00]',
    },
    cyan: {
      text: 'text-[#38BDF8]',
      bg: 'bg-[#00AEEF]/12',
      border: 'hover:border-[#38BDF8]/45',
      dot: 'bg-[#38BDF8]',
    },
    blue: {
      text: 'text-[#38BDF8]',
      bg: 'bg-[#00AEEF]/12',
      border: 'hover:border-[#38BDF8]/45',
      dot: 'bg-[#38BDF8]',
    },
    emerald: {
      text: 'text-emerald-400',
      bg: 'bg-emerald-500/12',
      border: 'hover:border-emerald-400/45',
      dot: 'bg-emerald-400',
    },
    green: {
      text: 'text-emerald-400',
      bg: 'bg-emerald-500/12',
      border: 'hover:border-emerald-400/45',
      dot: 'bg-emerald-400',
    },
    purple: {
      text: 'text-[#FF4D00]',
      bg: 'bg-[#FF4D00]/12',
      border: 'hover:border-[#FF4D00]/45',
      dot: 'bg-[#FF4D00]',
    },
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#0D0E12] text-white selection:bg-[#FF4D00]/30">
      {/* BOTÓN FLOTANTE DE WHATSAPP */}
      <a
        href={waHref('Hola RAQ Servicios, deseo solicitar información sobre sus servicios.')}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escribir por WhatsApp a RAQ Servicios"
        className="fixed bottom-6 right-6 z-50 bg-[#25D366] text-white p-4 rounded-full shadow-2xl shadow-[#25D366]/35 hover:scale-110 transition-all active:scale-95 group"
      >
        <MessageCircle size={28} />
        <span className="hidden md:block absolute right-full mr-3 top-1/2 -translate-y-1/2 bg-[#14151B]/95 backdrop-blur-md text-white text-xs font-bold px-4 py-2 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border border-white/10 pointer-events-none">
          ¿En qué podemos ayudarte?
        </span>
      </a>

      {/* NAVBAR */}
      <nav className="sticky top-0 z-40 bg-[#0D0E12]/85 backdrop-blur-xl border-b border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <a href="#" className="flex items-center shrink-0">
              {useCustomLogo && data.logoBase64 ? (
                <img src={data.logoBase64} alt="RAQ Servicios" className="h-10 w-auto object-contain" />
              ) : (
                <RaqLogoF2 className="h-9 w-auto" />
              )}
            </a>
            {data.allyInter.active && (
              <a
                href="#alianza-inter"
                className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0057B8]/25 border border-[#00AEEF]/40 text-[10px] font-extrabold tracking-wider uppercase text-[#7DD3FC] hover:bg-[#0057B8]/35 transition-colors"
              >
                <span>Aliado Oficial</span>
                <InterAllyLogo className="h-[18px] w-auto" />
              </a>
            )}
          </div>

          <div className="hidden lg:flex items-center gap-7 text-sm font-semibold text-zinc-300">
            {data.allyInter.active && (
              <a href="#alianza-inter" className="hover:text-white transition-colors">
                Alianza Inter
              </a>
            )}
            <a href="#plataformas" className="hover:text-white transition-colors">
              Plataformas
            </a>
            <a href="#servicios" className="hover:text-white transition-colors">
              Ingeniería
            </a>
            <a href="#proyectos" className="hover:text-white transition-colors">
              Proyectos Reales
            </a>
            <a href="#contacto" className="hover:text-white transition-colors">
              Contacto
            </a>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-bold text-zinc-300 hover:text-white hover:border-white/25 transition-all"
              title="Acceso Editor /admin"
            >
              <Lock size={13} />
              <span>Admin</span>
            </Link>
            <a
              href={waHref('Hola RAQ Servicios, quiero cotizar un proyecto.')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-2.5 rounded-xl bg-[#FF4D00] hover:bg-[#ff5e1a] text-white text-xs sm:text-sm font-extrabold shadow-lg shadow-[#FF4D00]/25 transition-all active:scale-95 whitespace-nowrap"
            >
              <span className="sm:hidden">Cotizar</span>
              <span className="hidden sm:inline">Cotizar por WhatsApp</span>
              <ArrowRight size={15} />
            </a>
          </div>
        </div>
      </nav>

      <main>
        {/* 1. HERO CON FONDO FOTOGRÁFICO DE RACKS Y FIBRA ÓPTICA NARANJA LÁSER */}
        <section className="relative overflow-hidden pt-16 pb-16 sm:pt-20 sm:pb-20 border-b border-white/[0.08]">
          <div
            className="absolute inset-0 z-0 bg-cover bg-right bg-no-repeat opacity-80"
            style={{ backgroundImage: "url('/hero-bg-raq-2026.jpg')" }}
          />
          <div
            className="absolute inset-0 z-[1]"
            style={{
              background:
                'linear-gradient(90deg, rgba(11,12,16,0.96) 0%, rgba(11,12,16,0.85) 48%, rgba(11,12,16,0.45) 80%, rgba(11,12,16,0.72) 100%), linear-gradient(180deg, rgba(11,12,16,0.35) 0%, rgba(11,12,16,0.12) 55%, rgba(13,14,18,1) 100%)',
            }}
          />

          <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FF4D00]/15 border border-[#FF4D00]/45 text-[#FF7E47] text-[11px] font-extrabold tracking-[0.18em] uppercase">
                <span className="w-2 h-2 rounded-full bg-[#FF4D00] shadow-[0_0_10px_#FF4D00]" />
                {data.hero.badge}
              </div>

              <h1 className="mt-5 text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.07] text-white drop-shadow-[0_6px_24px_rgba(0,0,0,0.65)]">
                {data.hero.title}{' '}
                <span className="text-[#FF4D00]">{data.hero.highlight}</span>{' '}
                {data.hero.titleEnd}
              </h1>

              <p className="mt-5 text-base sm:text-lg text-zinc-200/90 max-w-xl leading-relaxed">
                {data.hero.subtitle}
              </p>

              <div className="mt-8 flex flex-wrap gap-3.5">
                <a
                  href={waHref('Hola RAQ Servicios, deseo solicitar un diagnóstico técnico.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#FF4D00] hover:bg-[#ff5e1a] text-white text-sm font-extrabold shadow-xl shadow-[#FF4D00]/30 transition-all active:scale-95"
                >
                  <MessageCircle size={18} />
                  <span>{data.hero.ctaPrimaryText}</span>
                </a>
                <a
                  href="#proyectos"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/20 backdrop-blur-md text-white text-sm font-bold transition-all"
                >
                  <span>{data.hero.ctaSecondaryText}</span>
                  <ArrowRight size={16} />
                </a>
              </div>

              <div className="mt-9 pt-6 border-t border-white/15 grid grid-cols-3 gap-4 max-w-xl">
                {data.hero.stats.map((st, i) => (
                  <div key={i}>
                    <div className="text-2xl sm:text-3xl font-extrabold text-white">
                      {st.value}
                      <span className="text-[#FF4D00] ml-1">{st.suffix}</span>
                    </div>
                    <div className="text-xs text-zinc-400 font-semibold mt-0.5">{st.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* PANEL DERECHO: ECOSISTEMA OPERATIVO RAQ */}
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl bg-[#101116]/80 backdrop-blur-xl border border-white/15 p-6 shadow-2xl overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#FF4D00] to-[#00AEEF]" />
                <div className="flex items-center justify-between text-[11px] font-extrabold tracking-[0.14em] text-zinc-300 uppercase mb-4">
                  <span>ECOSISTEMA OPERATIVO RAQ · 2026</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-400 text-[10px]">
                    ● ACTIVO
                  </span>
                </div>

                <div className="space-y-2.5">
                  {activePlatforms.map((plat) => {
                    const hasDomain = Boolean(plat.url && plat.url.trim().length > 0);
                    return (
                      <a
                        key={plat.id}
                        href={
                          hasDomain
                            ? plat.url
                            : waHref(`Hola RAQ, quiero información y demo de ${plat.name}.`)
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`block rounded-xl p-3.5 border transition-all ${
                          plat.featured
                            ? 'bg-[#FF4D00]/10 border-[#FF4D00]/45 hover:bg-[#FF4D00]/15'
                            : 'bg-white/[0.04] border-white/10 hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <div className="text-sm font-extrabold text-white">
                              {plat.name} · <span className="text-zinc-300 font-semibold">{plat.category}</span>
                            </div>
                            <div className="text-xs text-zinc-400 mt-0.5 line-clamp-1">{plat.description}</div>
                          </div>
                          <span
                            className={`shrink-0 text-[9.5px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full border ${
                              hasDomain
                                ? 'bg-[#00AEEF]/15 text-[#38BDF8] border-[#38BDF8]/35'
                                : 'bg-[#FF4D00]/15 text-[#FF7E47] border-[#FF4D00]/35'
                            }`}
                          >
                            {hasDomain ? 'EN LÍNEA' : 'DEMO'}
                          </span>
                        </div>
                      </a>
                    );
                  })}

                  <a
                    href="#servicios"
                    className="block rounded-xl p-3.5 bg-white/[0.04] border border-white/10 hover:border-white/25 transition-all"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-extrabold text-white">Ingeniería en Campo · Fibra y CCTV</div>
                        <div className="text-xs text-zinc-400 mt-0.5">
                          Hoteles · Condominios · Comercios en Nueva Esparta
                        </div>
                      </div>
                      <span className="shrink-0 text-[9.5px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-400/35">
                        LLAVE EN MANO
                      </span>
                    </div>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. ALIANZA COMERCIAL OFICIAL INTER — ELEVADA JUSTO DEBAJO DEL HERO */}
        {data.allyInter.active && (
          <section
            id="alianza-inter"
            className="pt-8 pb-4"
            style={{
              background:
                'radial-gradient(ellipse at 50% 0%, rgba(0,87,184,0.18) 0%, rgba(13,14,18,0) 70%)',
            }}
          >
            <div className="max-w-7xl mx-auto px-5 sm:px-8">
              <div
                className="rounded-2xl p-6 sm:p-8 border border-[#00AEEF]/40 shadow-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                style={{
                  background: 'linear-gradient(100deg, #072042 0%, #101929 52%, #1D1512 100%)',
                }}
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                  <div className="shrink-0 w-fit px-6 py-4 rounded-2xl bg-white/10 border border-[#00AEEF]/40">
                    <InterAllyLogo className="h-7 w-auto" />
                  </div>
                  <div>
                    <div className="text-[11px] font-extrabold tracking-[0.2em] text-[#38BDF8] uppercase">
                      {data.allyInter.kicker}
                    </div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-white mt-1">
                      {data.allyInter.title}
                    </h2>
                    <p className="text-sm text-slate-300 mt-1 max-w-2xl">
                      {data.allyInter.description}
                    </p>
                  </div>
                </div>

                <a
                  href={
                    data.allyInter.ctaUrl?.trim()
                      ? data.allyInter.ctaUrl
                      : waHref('Hola RAQ Servicios, quiero consultar cobertura y planes de fibra óptica Inter.')
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#FF4D00] hover:bg-[#ff5e1a] text-white text-sm font-extrabold shadow-lg shadow-[#FF4D00]/25 transition-all"
                >
                  <span>{data.allyInter.ctaText}</span>
                  <ArrowRight size={16} />
                </a>
              </div>

              <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {data.allyInter.trustItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-white/[0.03] border border-white/[0.08] px-4 py-3 flex items-center gap-2.5 text-xs sm:text-[13px] font-bold text-zinc-200"
                  >
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        idx === 0 ? 'bg-[#00AEEF]' : idx === 3 ? 'bg-emerald-400' : 'bg-[#FF4D00]'
                      }`}
                    />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 3. PLATAFORMAS PROPIAS RAQ (PorTi · RondaSegura · RAQlive) */}
        {activePlatforms.length > 0 && (
          <section id="plataformas" className="py-16 sm:py-20">
            <div className="max-w-7xl mx-auto px-5 sm:px-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
                <div>
                  <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FF4D00]/15 border border-[#FF4D00]/40 text-[#FF7E47] text-[11px] font-extrabold tracking-[0.18em] uppercase">
                    DESARROLLO PROPIO RAQ
                  </span>
                  <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                    Nuestras Plataformas Tecnológicas
                  </h2>
                </div>
                <p className="text-sm text-zinc-400 max-w-md md:text-right">
                  Software diseñado, implementado y soportado directamente por el equipo de ingeniería de RAQ.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {activePlatforms.map((plat) => {
                  const hasUrl = Boolean(plat.url && plat.url.trim().length > 0);
                  const targetHref = hasUrl
                    ? plat.url
                    : waHref(`Hola RAQ Servicios, deseo agendar una demostración de ${plat.name}.`);
                  const badgeStyle = accentBadgeStyles[plat.accentColor] || accentBadgeStyles.orange;

                  return (
                    <div
                      key={plat.id}
                      className={`rounded-2xl p-6 sm:p-7 flex flex-col border transition-all hover:-translate-y-1 ${
                        plat.featured
                          ? 'border-[#00AEEF]/45 bg-gradient-to-b from-[#121E2D] to-[#121318] shadow-2xl shadow-[#0057B8]/10'
                          : 'border-white/10 bg-gradient-to-b from-[#161820] to-[#121318]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <h3 className="text-2xl font-extrabold text-white">{plat.name}</h3>
                        <span
                          className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full border whitespace-nowrap ${badgeStyle}`}
                        >
                          {plat.badge}
                        </span>
                      </div>

                      <div className="text-[11px] font-extrabold tracking-[0.14em] text-[#FF6B2B] uppercase mb-2.5">
                        {plat.category}
                      </div>

                      <p className="text-sm text-zinc-300/90 leading-relaxed mb-5">{plat.description}</p>

                      <div className="flex flex-wrap gap-2 mb-6">
                        {plat.features.map((feat, i) => (
                          <span
                            key={i}
                            className="text-[11px] font-semibold text-zinc-200 bg-white/[0.06] border border-white/[0.06] px-2.5 py-1 rounded-lg"
                          >
                            {feat}
                          </span>
                        ))}
                      </div>

                      <a
                        href={targetHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`mt-auto px-4 py-3 rounded-xl text-sm font-extrabold flex items-center justify-between transition-all ${
                          plat.featured
                            ? 'bg-[#FF4D00] hover:bg-[#ff5e1a] text-white shadow-lg shadow-[#FF4D00]/25'
                            : 'bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 text-white'
                        }`}
                      >
                        <span>{plat.ctaLabel}</span>
                        {hasUrl ? <ExternalLink size={16} /> : <ArrowRight size={16} />}
                      </a>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* 4. SERVICIOS DE INGENIERÍA */}
        <section id="servicios" className="py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FF4D00]/15 border border-[#FF4D00]/40 text-[#FF7E47] text-[11px] font-extrabold tracking-[0.18em] uppercase">
                  SOLUCIONES EN CAMPO
                </span>
                <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                  Ingeniería, Redes y Seguridad Electrónica
                </h2>
              </div>
              <p className="text-sm text-zinc-400 max-w-md md:text-right">
                Soluciones Llave en Mano para hogares, condominios, hoteles y empresas en toda Nueva Esparta.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {activeServices.map((service, idx) => {
                const Icon = iconMap[service.icon] || Cpu;
                const sc = serviceAccentStyles[service.color] || serviceAccentStyles.orange;
                return (
                  <div
                    key={service.id}
                    className={`rounded-2xl bg-[#14151B] border border-white/[0.08] p-6 transition-all hover:-translate-y-1 ${sc.border}`}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${sc.bg} ${sc.text}`}>
                        <Icon size={24} />
                      </div>
                      <span className="text-[11px] font-extrabold tracking-[0.16em] text-zinc-500">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <h3 className="text-lg font-extrabold text-white mb-2">{service.title}</h3>
                    <p className="text-sm text-zinc-400 leading-relaxed mb-4">{service.description}</p>
                    <ul className="space-y-1.5 border-t border-white/[0.07] pt-3.5">
                      {service.items.map((item, i) => (
                        <li key={i} className="flex items-center gap-2.5 text-xs font-bold text-zinc-200">
                          <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. PROYECTOS REALES EJECUTADOS + @RAQSERVICIOS */}
        <section
          id="proyectos"
          className="py-16 sm:py-20 border-y border-white/[0.07]"
          style={{ background: 'linear-gradient(180deg, #111217 0%, #0A0B0E 100%)' }}
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-10">
              <div>
                <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FF4D00]/15 border border-[#FF4D00]/40 text-[#FF7E47] text-[11px] font-extrabold tracking-[0.18em] uppercase">
                  <Camera size={13} />
                  PRUEBA SOCIAL REAL · @{igUsername}
                </span>
                <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                  Proyectos Reales Ejecutados en Margarita
                </h2>
              </div>
              <a
                href={igUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-fit inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#FF4D00] to-[#E1306C] hover:opacity-95 text-white text-sm font-extrabold shadow-lg transition-all"
              >
                <Camera size={16} />
                <span>Ver más en @{igUsername}</span>
                <ExternalLink size={14} />
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {activePosts.map((post, i) => {
                const postUrl = post.url?.trim() || igUrl;
                return (
                  <a
                    key={post.id || i}
                    href={postUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative h-[280px] rounded-2xl overflow-hidden border border-white/12 bg-[#16171E] flex flex-col justify-end hover:border-[#FF4D00]/55 transition-all"
                  >
                    {post.imageUrl ? (
                      <img
                        src={post.imageUrl}
                        alt={post.caption || 'Proyecto RAQ'}
                        className="absolute inset-0 w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-white/15">
                        <Camera size={56} strokeWidth={1} />
                      </div>
                    )}
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(10,11,14,0.08) 0%, rgba(10,11,14,0.38) 48%, rgba(10,11,14,0.95) 100%)',
                      }}
                    />
                    <div className="relative z-10 p-5">
                      {post.category && (
                        <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#FF4D00] text-white mb-2">
                          {post.category}
                        </span>
                      )}
                      <div className="text-[15px] font-extrabold text-white leading-snug">
                        {post.caption || 'Proyecto RAQ Servicios'}
                      </div>
                      <div className="text-xs text-zinc-300 mt-1 flex items-center justify-between">
                        <span>{post.location || 'Isla de Margarita'}</span>
                        <ExternalLink size={12} className="text-[#FF7E47] opacity-80 group-hover:opacity-100" />
                      </div>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6. ATENCIÓN VIRTUAL, VISITAS EN SITIO Y PRÓXIMA OFICINA FÍSICA (2027) */}
        <section id="contacto" className="py-16 sm:py-20 bg-[#0D0E12]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <div className="inline-flex items-center gap-2 w-fit px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[11px] font-extrabold tracking-wider uppercase mb-4">
                <Building2 size={13} />
                <span>{data.contact.officeStatusBadge}</span>
              </div>

              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
                Atención Directa en toda la{' '}
                <span className="text-[#FF4D00]">Isla de Margarita</span>
              </h2>

              <p className="mt-4 text-sm sm:text-base text-zinc-300 leading-relaxed">
                {data.contact.address}
              </p>

              <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <a
                  href={waHref('Hola RAQ Servicios, quiero coordinar atención o visita técnica.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl bg-[#14151B] border border-white/10 hover:border-[#FF4D00]/50 p-4 flex items-start gap-3.5 transition-all"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#FF4D00]/15 text-[#FF4D00] flex items-center justify-center shrink-0">
                    <Phone size={18} />
                  </div>
                  <div>
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-400">
                      Teléfonos / WhatsApp
                    </div>
                    <div className="text-sm font-extrabold text-white mt-0.5">{data.contact.phonePrimary}</div>
                    {data.contact.phoneSecondary && (
                      <div className="text-xs font-bold text-zinc-300">{data.contact.phoneSecondary}</div>
                    )}
                  </div>
                </a>

                <a
                  href={`mailto:${data.contact.email}`}
                  className="rounded-xl bg-[#14151B] border border-white/10 hover:border-[#FF4D00]/50 p-4 flex items-start gap-3.5 transition-all"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#00AEEF]/15 text-[#38BDF8] flex items-center justify-center shrink-0">
                    <Mail size={18} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-400">
                      Correo Corporativo
                    </div>
                    <div className="text-sm font-extrabold text-white mt-0.5 truncate">{data.contact.email}</div>
                    <div className="text-xs text-zinc-400">Cotizaciones y soporte</div>
                  </div>
                </a>

                <div className="sm:col-span-2 rounded-xl bg-[#14151B] border border-white/10 p-4 flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
                    <Clock size={18} />
                  </div>
                  <div>
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-400">
                      Modalidad de Atención
                    </div>
                    <div className="text-sm font-bold text-white mt-0.5">{data.contact.schedule}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* COLUMNA DERECHA: MAPA GOOGLE MAPS (CUANDO EXISTE EN /ADMIN) O TARJETA DE COBERTURA VIRTUAL / 2027 */}
            <div className="lg:col-span-6">
              {data.contact.mapUrl && data.contact.mapUrl.includes('google.com/maps/embed') ? (
                <div className="h-[380px] lg:h-full min-h-[360px] rounded-2xl overflow-hidden border border-white/12 bg-[#14151B] relative">
                  <iframe
                    src={data.contact.mapUrl}
                    className="w-full h-full opacity-90"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              ) : (
                <div
                  className="h-full min-h-[340px] rounded-2xl border border-white/12 p-7 sm:p-9 flex flex-col justify-between relative overflow-hidden"
                  style={{
                    background:
                      'radial-gradient(circle at 85% 15%, rgba(255,77,0,0.20) 0%, transparent 48%), radial-gradient(circle at 15% 90%, rgba(0,174,239,0.14) 0%, transparent 45%), #14151B',
                  }}
                >
                  <div>
                    <div className="inline-flex items-center gap-2 text-xs font-extrabold tracking-[0.16em] uppercase text-[#FF7E47]">
                      <MapPin size={15} />
                      <span>COBERTURA OPERATIVA · NUEVA ESPARTA</span>
                    </div>
                    <h3 className="mt-3 text-2xl sm:text-3xl font-extrabold text-white">
                      Oficina Virtual + Ingeniería Directamente en tu Sitio
                    </h3>
                    <p className="mt-3 text-sm text-zinc-300 leading-relaxed">
                      Actualmente atendemos de forma virtual y con visitas técnicas programadas en Porlamar, Pampatar, Costa Azul, Jorge Coll, Playa El Ángel, Juan Griego y toda la Isla de Margarita.
                    </p>
                  </div>

                  <div className="mt-6 space-y-2.5">
                    {[
                      'Atención inmediata y asesoría virtual por WhatsApp y correo',
                      'Visitas técnicas en sitio para diagnósticos, fibra, redes y CCTV',
                      'Próximamente nuevamente con Oficina Física (Proyección 2027)',
                    ].map((point, idx) => (
                      <div key={idx} className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-zinc-200">
                        <CheckCircle2 size={16} className="text-[#FF4D00] shrink-0" />
                        <span>{point}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-7 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                    <div className="text-xs text-zinc-400">
                      <strong className="text-white block">{data.contact.legalName}</strong>
                      RIF: {data.contact.rif} · Contribuyente Formal del IVA
                    </div>
                    <a
                      href={waHref('Hola RAQ Servicios, deseo agendar una visita técnica en Margarita.')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF4D00] hover:bg-[#ff5e1a] text-white text-xs font-extrabold transition-all"
                    >
                      <span>Agendar Visita</span>
                      <ArrowRight size={14} />
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-white/[0.08] bg-[#090A0D] py-9">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
            <RaqLogoF2 className="h-8 w-auto shrink-0" />
            <div className="text-xs text-zinc-400 leading-relaxed">
              <strong className="text-white">RAQ Servicios</strong> · {data.contact.legalName} (RIF: {data.contact.rif})
              <br />
              {data.contact.phonePrimary}
              {data.contact.phoneSecondary ? ` / ${data.contact.phoneSecondary}` : ''} · {data.contact.email} · @{igUsername}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={igUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 rounded-xl bg-white/[0.05] border border-white/10 text-zinc-300 hover:text-white hover:border-[#FF4D00]/50 transition-all"
              aria-label="Instagram RAQ Servicios"
            >
              <Camera size={16} />
            </a>
            <a
              href={waHref()}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 rounded-xl bg-white/[0.05] border border-white/10 text-zinc-300 hover:text-[#25D366] hover:border-[#25D366]/50 transition-all"
              aria-label="WhatsApp RAQ Servicios"
            >
              <MessageCircle size={16} />
            </a>
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/12 text-xs font-bold text-zinc-200 hover:bg-white/[0.10] transition-all"
            >
              <Lock size={13} />
              <span>Panel Editable /admin</span>
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
