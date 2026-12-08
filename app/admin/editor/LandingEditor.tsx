'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getLandingData, updateLandingData } from '@/actions/landing.actions';
import { logout } from '@/actions/auth.actions';
import {
  Save,
  Loader2,
  Globe,
  Camera,
  Laptop,
  ShieldCheck,
  Wifi,
  Upload,
  Monitor,
  Server,
  Database,
  Cpu,
  Smartphone,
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
  LogOut,
  ExternalLink,
  Layers,
  Sparkles,
  Phone,
  RotateCcw,
  type LucideIcon,
} from 'lucide-react';
import { DEFAULT_DATA, type LandingData } from '@/lib/landing-defaults';
import { RaqLogoF2 } from '@/components/BrandMarks';

const ICON_OPTIONS: { value: string; label: string; Icon: LucideIcon }[] = [
  { value: 'Wifi', label: 'Fibra / WiFi', Icon: Wifi },
  { value: 'Router', label: 'Router / MikroTik', Icon: Router },
  { value: 'Cctv', label: 'CCTV / Cámaras', Icon: Cctv },
  { value: 'ShieldCheck', label: 'Seguridad / Acceso', Icon: ShieldCheck },
  { value: 'Cable', label: 'Cableado / Rack', Icon: Cable },
  { value: 'Laptop', label: 'Laptop / Soporte', Icon: Laptop },
  { value: 'Plug', label: 'Energía / UPS', Icon: Plug },
  { value: 'Smartphone', label: 'App / Alarmas', Icon: Smartphone },
  { value: 'Server', label: 'Servidores / Consultoría', Icon: Server },
  { value: 'Monitor', label: 'PC / Escritorio', Icon: Monitor },
  { value: 'Camera', label: 'Cámara', Icon: Camera },
  { value: 'Cpu', label: 'Procesador / Domótica', Icon: Cpu },
  { value: 'CircuitBoard', label: 'Electrónica', Icon: CircuitBoard },
  { value: 'Database', label: 'Base de Datos', Icon: Database },
  { value: 'Printer', label: 'Impresora', Icon: Printer },
  { value: 'HardDrive', label: 'Almacenamiento', Icon: HardDrive },
  { value: 'Wrench', label: 'Reparación', Icon: Wrench },
  { value: 'Headphones', label: 'Soporte Remoto', Icon: Headphones },
  { value: 'ScanLine', label: 'QR / Control', Icon: ScanLine },
];

type TabKey = 'hero' | 'inter' | 'platforms' | 'services' | 'projects' | 'contact';

function Toggle({ active, onChange }: { active: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!active)}
      className={`relative w-12 h-6 rounded-full transition-all duration-200 focus:outline-none ${
        active ? 'bg-[#FF4D00] shadow-md shadow-[#FF4D00]/30' : 'bg-white/15'
      }`}
    >
      <span
        className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all duration-200 ${
          active ? 'left-6' : 'left-0.5'
        }`}
      />
    </button>
  );
}

// Campo controlado para listas (separadas por coma o por salto de línea) que mantiene el texto crudo
// mientras el usuario escribe, permitiendo escribir espacios, comas y Enter con total naturalidad.
function TokenListInput({
  items,
  separator,
  multiline = false,
  rows = 4,
  className,
  placeholder,
  onChange,
}: {
  items: string[];
  separator: ',' | '\n';
  multiline?: boolean;
  rows?: number;
  className: string;
  placeholder?: string;
  onChange: (next: string[]) => void;
}) {
  const joiner = separator === ',' ? ', ' : '\n';
  const [draft, setDraft] = useState(() => (items ?? []).join(joiner));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) {
      setDraft((items ?? []).join(joiner));
    }
  }, [items, joiner, focused]);

  const handleChange = (raw: string) => {
    setDraft(raw);
    const parsed = raw
      .split(separator)
      .map((s) => s.trim())
      .filter(Boolean);
    onChange(parsed);
  };

  const handleBlur = () => {
    setFocused(false);
    const parsed = draft
      .split(separator)
      .map((s) => s.trim())
      .filter(Boolean);
    setDraft(parsed.join(joiner));
  };

  if (multiline) {
    return (
      <textarea
        rows={rows}
        className={className}
        placeholder={placeholder}
        value={draft}
        onFocus={() => setFocused(true)}
        onBlur={handleBlur}
        onChange={(e) => handleChange(e.target.value)}
      />
    );
  }

  return (
    <input
      className={className}
      placeholder={placeholder}
      value={draft}
      onFocus={() => setFocused(true)}
      onBlur={handleBlur}
      onChange={(e) => handleChange(e.target.value)}
    />
  );
}

// Comprime imágenes en el navegador antes de subirlas (mantiene Postgres ligero y carga rapidísima)
async function compressImageFile(file: File, maxWidth = 960, quality = 0.82): Promise<File> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return resolve(file);
      ctx.drawImage(img, 0, 0, w, h);
      canvas.toBlob(
        (blob) => {
          if (!blob) return resolve(file);
          resolve(new File([blob], 'proyecto.jpg', { type: 'image/jpeg' }));
        },
        'image/jpeg',
        quality
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

export default function LandingEditor() {
  const router = useRouter();
  const [data, setData] = useState<LandingData>(DEFAULT_DATA);
  const [tab, setTab] = useState<TabKey>('platforms');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingId, setUploadingId] = useState<number | 'logo' | null>(null);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    getLandingData().then((res) => {
      setData(res);
      setLoading(false);
    });
  }, []);

  const flash = (type: 'ok' | 'err', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 4500);
  };

  const handleSave = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setSaving(true);
    const res = await updateLandingData({ ...data, schemaVersion: 2 });
    if (res.success) {
      flash('ok', 'Cambios guardados y publicados en serviciosraq.com.');
    } else {
      flash('err', res.error || 'No se pudieron guardar los cambios.');
    }
    setSaving(false);
  };

  const handleLogoUpload = async (file: File) => {
    setUploadingId('logo');
    const formData = new FormData();
    formData.append('logo', file);
    try {
      const res = await fetch('/api/upload-logo', { method: 'POST', body: formData });
      const result = await res.json();
      if (result.success && result.dataUrl) {
        setData((prev) => ({
          ...prev,
          useOfficialVectorLogo: false,
          logoBase64: result.dataUrl,
        }));
        flash('ok', 'Logo personalizado subido. Recuerda pulsar "Guardar Cambios".');
      } else {
        flash('err', result.error || 'Error al subir el logo.');
      }
    } catch {
      flash('err', 'Error de conexión al subir el logo.');
    }
    setUploadingId(null);
  };

  const handleProjectPhotoUpload = async (postId: number, rawFile: File) => {
    setUploadingId(postId);
    try {
      const compressed = await compressImageFile(rawFile);
      const formData = new FormData();
      formData.append('image', compressed);
      const res = await fetch('/api/upload-project-image', { method: 'POST', body: formData });
      const result = await res.json();
      if (result.success && result.dataUrl) {
        setData((prev) => ({
          ...prev,
          instagramPosts: prev.instagramPosts.map((p) =>
            p.id === postId ? { ...p, imageUrl: result.dataUrl } : p
          ),
        }));
        flash('ok', 'Foto cargada y optimizada. Pulsa "Guardar Cambios" para publicarla.');
      } else {
        flash('err', result.error || 'Error al subir la foto.');
      }
    } catch {
      flash('err', 'Error de conexión al procesar la imagen.');
    }
    setUploadingId(null);
  };

  const handleLogout = async () => {
    await logout();
    router.push('/admin');
    router.refresh();
  };

  const inputCls =
    'w-full bg-[#0D0E12] border border-white/12 rounded-xl px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#FF4D00] focus:outline-none transition-colors';
  const labelCls = 'block text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 mb-1.5';

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0D0E12] flex items-center justify-center text-white gap-3">
        <Loader2 className="animate-spin text-[#FF4D00]" size={24} />
        <span className="font-bold">Cargando editor RAQ...</span>
      </div>
    );
  }

  const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: 'platforms', label: 'Plataformas Propias', icon: <Layers size={15} /> },
    { key: 'hero', label: 'Hero y Marca', icon: <Sparkles size={15} /> },
    { key: 'inter', label: 'Alianza Inter', icon: <Globe size={15} /> },
    { key: 'services', label: 'Servicios (9)', icon: <Wrench size={15} /> },
    { key: 'projects', label: 'Proyectos y Fotos', icon: <Camera size={15} /> },
    { key: 'contact', label: 'Oficina y Contacto', icon: <Phone size={15} /> },
  ];

  return (
    <div className="min-h-screen bg-[#0D0E12] text-white pb-24">
      {/* BARRA SUPERIOR FIJA */}
      <header className="sticky top-0 z-40 bg-[#0D0E12]/90 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-6xl mx-auto px-5 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <RaqLogoF2 className="w-[78px] h-[32px]" />
            <div className="border-l border-white/15 pl-4">
              <div className="text-xs font-extrabold uppercase tracking-widest text-[#FF7E47]">
                Editor Web · /admin
              </div>
              <div className="text-xs text-zinc-400">serviciosraq.com</div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <Link
              href="/admin/cotizador"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FF4D00]/15 border border-[#FF4D00]/40 text-xs font-extrabold text-[#FF7E47] hover:bg-[#FF4D00] hover:text-white transition-colors"
            >
              <span>Cotizador RAQ</span>
            </Link>

            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.05] border border-white/12 text-xs font-bold text-zinc-200 hover:bg-white/10 transition-colors"
            >
              <span>Ver Web</span>
              <ExternalLink size={13} />
            </Link>

            <button
              type="button"
              onClick={() => handleSave()}
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF4D00] hover:bg-[#ff5e1a] text-white text-xs font-extrabold shadow-lg shadow-[#FF4D00]/25 disabled:opacity-50 transition-all"
            >
              {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
              <span>{saving ? 'Guardando...' : 'Guardar Cambios'}</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-bold text-zinc-400 hover:text-red-400 hover:border-red-500/30 transition-colors"
              title="Cerrar sesión"
            >
              <LogOut size={14} />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>

        {/* NAVEGACIÓN POR PESTAÑAS */}
        <div className="max-w-6xl mx-auto px-5 pb-3 flex gap-2 overflow-x-auto">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all ${
                tab === t.key
                  ? 'bg-[#FF4D00] text-white shadow-md shadow-[#FF4D00]/25'
                  : 'bg-[#14151B] text-zinc-400 border border-white/[0.08] hover:text-white'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 pt-7 space-y-6">
        {message && (
          <div
            className={`rounded-2xl px-5 py-3.5 text-sm font-bold border ${
              message.type === 'ok'
                ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                : 'bg-red-500/15 border-red-400/40 text-red-300'
            }`}
          >
            {message.text}
          </div>
        )}

        {/* ================= TAB 1: PLATAFORMAS PROPIAS ================= */}
        {tab === 'platforms' && (
          <div className="space-y-5">
            <div className="rounded-2xl bg-[#14151B] border border-white/10 p-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold">Plataformas Propias (PorTi · RondaSegura · RAQlive)</h2>
                <p className="text-xs text-zinc-400 mt-1">
                  Edita nombres (ideal cuando cambie el nombre provisional de RondaSegura), descripciones y enlaces.{' '}
                  <strong className="text-[#FF7E47]">
                    Si dejas el campo URL vacío, el botón abrirá automáticamente WhatsApp solicitando demo de esa plataforma.
                  </strong>
                </p>
              </div>
            </div>

            {data.platforms.map((plat, idx) => (
              <div key={plat.id} className="rounded-2xl bg-[#14151B] border border-white/10 p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-lg font-extrabold text-white">{plat.name}</span>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white/10 text-zinc-300">
                      ID: {plat.id}
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 text-xs font-bold text-zinc-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(plat.featured)}
                        onChange={(e) =>
                          setData((prev) => ({
                            ...prev,
                            platforms: prev.platforms.map((p, i) =>
                              i === idx ? { ...p, featured: e.target.checked } : p
                            ),
                          }))
                        }
                        className="accent-[#FF4D00]"
                      />
                      Destacada
                    </label>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-zinc-400">Visible</span>
                      <Toggle
                        active={plat.active}
                        onChange={(val) =>
                          setData((prev) => ({
                            ...prev,
                            platforms: prev.platforms.map((p, i) => (i === idx ? { ...p, active: val } : p)),
                          }))
                        }
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className={labelCls}>Nombre de la Plataforma</label>
                    <input
                      className={inputCls}
                      value={plat.name}
                      onChange={(e) =>
                        setData((prev) => ({
                          ...prev,
                          platforms: prev.platforms.map((p, i) => (i === idx ? { ...p, name: e.target.value } : p)),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Etiqueta / Público</label>
                    <input
                      className={inputCls}
                      value={plat.badge}
                      onChange={(e) =>
                        setData((prev) => ({
                          ...prev,
                          platforms: prev.platforms.map((p, i) => (i === idx ? { ...p, badge: e.target.value } : p)),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Subtítulo / Categoría</label>
                    <input
                      className={inputCls}
                      value={plat.category}
                      onChange={(e) =>
                        setData((prev) => ({
                          ...prev,
                          platforms: prev.platforms.map((p, i) =>
                            i === idx ? { ...p, category: e.target.value } : p
                          ),
                        }))
                      }
                    />
                  </div>
                </div>

                <div>
                  <label className={labelCls}>Descripción</label>
                  <textarea
                    rows={2}
                    className={inputCls}
                    value={plat.description}
                    onChange={(e) =>
                      setData((prev) => ({
                        ...prev,
                        platforms: prev.platforms.map((p, i) =>
                          i === idx ? { ...p, description: e.target.value } : p
                        ),
                      }))
                    }
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className={labelCls}>Etiquetas clave (separadas por coma)</label>
                    <TokenListInput
                      separator=","
                      className={inputCls}
                      items={plat.features}
                      onChange={(next) =>
                        setData((prev) => ({
                          ...prev,
                          platforms: prev.platforms.map((p, i) => (i === idx ? { ...p, features: next } : p)),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Texto del Botón</label>
                    <input
                      className={inputCls}
                      value={plat.ctaLabel}
                      onChange={(e) =>
                        setData((prev) => ({
                          ...prev,
                          platforms: prev.platforms.map((p, i) =>
                            i === idx ? { ...p, ctaLabel: e.target.value } : p
                          ),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Hipervínculo URL (vacío = Demo WhatsApp)</label>
                    <input
                      className={inputCls}
                      placeholder="https://midominio.com (o dejar vacío)"
                      value={plat.url}
                      onChange={(e) =>
                        setData((prev) => ({
                          ...prev,
                          platforms: prev.platforms.map((p, i) => (i === idx ? { ...p, url: e.target.value } : p)),
                        }))
                      }
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ================= TAB 2: HERO Y MARCA ================= */}
        {tab === 'hero' && (
          <div className="space-y-5">
            <div className="rounded-2xl bg-[#14151B] border border-white/10 p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
                <div>
                  <h2 className="text-lg font-extrabold">Logotipo Oficial RAQ F2</h2>
                  <p className="text-xs text-zinc-400">
                    Por defecto usa tu vector oficial F2 en alta nitidez. También puedes subir otro archivo si algún día lo necesitas.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setData((prev) => ({ ...prev, useOfficialVectorLogo: true, logoBase64: '' }))}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.06] border border-white/12 text-xs font-bold hover:bg-white/10"
                  >
                    <RotateCcw size={13} />
                    <span>Usar Vector Oficial F2</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    disabled={uploadingId === 'logo'}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FF4D00]/15 border border-[#FF4D00]/40 text-[#FF7E47] text-xs font-extrabold hover:bg-[#FF4D00]/25"
                  >
                    <Upload size={13} />
                    <span>{uploadingId === 'logo' ? 'Subiendo...' : 'Subir Logo Personalizado'}</span>
                  </button>
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => e.target.files?.[0] && handleLogoUpload(e.target.files[0])}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className={labelCls}>Cintillo Superior (Badge)</label>
                  <input
                    className={inputCls}
                    value={data.hero.badge}
                    onChange={(e) => setData((prev) => ({ ...prev, hero: { ...prev.hero, badge: e.target.value } }))}
                  />
                </div>
                <div>
                  <label className={labelCls}>Inicio del Titular</label>
                  <input
                    className={inputCls}
                    value={data.hero.title}
                    onChange={(e) => setData((prev) => ({ ...prev, hero: { ...prev.hero, title: e.target.value } }))}
                  />
                </div>
                <div>
                  <label className={labelCls}>Frase Destacada (Naranja Láser)</label>
                  <input
                    className={inputCls}
                    value={data.hero.highlight}
                    onChange={(e) =>
                      setData((prev) => ({ ...prev, hero: { ...prev.hero, highlight: e.target.value } }))
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Cierre del Titular</label>
                  <input
                    className={inputCls}
                    value={data.hero.titleEnd}
                    onChange={(e) =>
                      setData((prev) => ({ ...prev, hero: { ...prev.hero, titleEnd: e.target.value } }))
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Texto Botón Principal</label>
                  <input
                    className={inputCls}
                    value={data.hero.ctaPrimaryText}
                    onChange={(e) =>
                      setData((prev) => ({ ...prev, hero: { ...prev.hero, ctaPrimaryText: e.target.value } }))
                    }
                  />
                </div>
                <div className="md:col-span-2">
                  <label className={labelCls}>Subtítulo Descriptivo</label>
                  <textarea
                    rows={3}
                    className={inputCls}
                    value={data.hero.subtitle}
                    onChange={(e) =>
                      setData((prev) => ({ ...prev, hero: { ...prev.hero, subtitle: e.target.value } }))
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 3: ALIANZA INTER ================= */}
        {tab === 'inter' && (
          <div className="rounded-2xl bg-[#14151B] border border-white/10 p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <div>
                <h2 className="text-lg font-extrabold">Banda de Autoridad · Aliado Comercial Inter</h2>
                <p className="text-xs text-zinc-400">
                  Aparece justo debajo del Hero para dar máximo respaldo institucional desde el primer vistazo.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-zinc-400">Mostrar sección</span>
                <Toggle
                  active={data.allyInter.active}
                  onChange={(v) => setData((prev) => ({ ...prev, allyInter: { ...prev.allyInter, active: v } }))}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Etiqueta Superior</label>
                <input
                  className={inputCls}
                  value={data.allyInter.kicker}
                  onChange={(e) =>
                    setData((prev) => ({ ...prev, allyInter: { ...prev.allyInter, kicker: e.target.value } }))
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Título Principal</label>
                <input
                  className={inputCls}
                  value={data.allyInter.title}
                  onChange={(e) =>
                    setData((prev) => ({ ...prev, allyInter: { ...prev.allyInter, title: e.target.value } }))
                  }
                />
              </div>
              <div className="md:col-span-2">
                <label className={labelCls}>Descripción</label>
                <textarea
                  rows={2}
                  className={inputCls}
                  value={data.allyInter.description}
                  onChange={(e) =>
                    setData((prev) => ({ ...prev, allyInter: { ...prev.allyInter, description: e.target.value } }))
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Texto del Botón</label>
                <input
                  className={inputCls}
                  value={data.allyInter.ctaText}
                  onChange={(e) =>
                    setData((prev) => ({ ...prev, allyInter: { ...prev.allyInter, ctaText: e.target.value } }))
                  }
                />
              </div>
              <div>
                <label className={labelCls}>URL del Botón (vacío = WhatsApp Cobertura Inter)</label>
                <input
                  className={inputCls}
                  placeholder="Dejar vacío para abrir WhatsApp"
                  value={data.allyInter.ctaUrl}
                  onChange={(e) =>
                    setData((prev) => ({ ...prev, allyInter: { ...prev.allyInter, ctaUrl: e.target.value } }))
                  }
                />
              </div>
              <div className="md:col-span-2">
                <label className={labelCls}>4 Pilares de Confianza (uno por línea)</label>
                <TokenListInput
                  separator={'\n'}
                  multiline
                  rows={4}
                  className={inputCls}
                  items={data.allyInter.trustItems}
                  onChange={(next) =>
                    setData((prev) => ({
                      ...prev,
                      allyInter: { ...prev.allyInter, trustItems: next },
                    }))
                  }
                />
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 4: SERVICIOS ================= */}
        {tab === 'services' && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#14151B] border border-white/10 p-5">
              <h2 className="text-lg font-extrabold">Servicios de Ingeniería (Activa solo los que quieras mostrar)</h2>
              <p className="text-xs text-zinc-400 mt-1">
                Activa con el interruptor los servicios visibles en la web pública. Recomendamos mostrar 3 o 6 para mantener la grilla simétrica.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.services.map((srv, idx) => (
                <div
                  key={srv.id}
                  className={`rounded-2xl bg-[#14151B] border p-5 space-y-3 ${
                    srv.active !== false ? 'border-[#FF4D00]/40' : 'border-white/[0.08] opacity-75'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold text-white">
                      #{srv.id} · {srv.title}
                    </span>
                    <Toggle
                      active={srv.active !== false}
                      onChange={(val) =>
                        setData((prev) => ({
                          ...prev,
                          services: prev.services.map((s, i) => (i === idx ? { ...s, active: val } : s)),
                        }))
                      }
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={labelCls}>Título</label>
                      <input
                        className={inputCls}
                        value={srv.title}
                        onChange={(e) =>
                          setData((prev) => ({
                            ...prev,
                            services: prev.services.map((s, i) => (i === idx ? { ...s, title: e.target.value } : s)),
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Ícono</label>
                      <select
                        className={inputCls}
                        value={srv.icon}
                        onChange={(e) =>
                          setData((prev) => ({
                            ...prev,
                            services: prev.services.map((s, i) => (i === idx ? { ...s, icon: e.target.value } : s)),
                          }))
                        }
                      >
                        {ICON_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>Descripción</label>
                    <textarea
                      rows={2}
                      className={inputCls}
                      value={srv.description}
                      onChange={(e) =>
                        setData((prev) => ({
                          ...prev,
                          services: prev.services.map((s, i) =>
                            i === idx ? { ...s, description: e.target.value } : s
                          ),
                        }))
                      }
                    />
                  </div>

                  <div>
                    <label className={labelCls}>Puntos clave (separados por coma)</label>
                    <TokenListInput
                      separator=","
                      className={inputCls}
                      items={srv.items}
                      onChange={(next) =>
                        setData((prev) => ({
                          ...prev,
                          services: prev.services.map((s, i) => (i === idx ? { ...s, items: next } : s)),
                        }))
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 5: PROYECTOS REALES Y FOTOS ================= */}
        {tab === 'projects' && (
          <div className="space-y-5">
            <div className="rounded-2xl bg-[#14151B] border border-white/10 p-5">
              <h2 className="text-lg font-extrabold">Proyectos Reales en Margarita + @raqservicios</h2>
              <p className="text-xs text-zinc-400 mt-1">
                Sube fotos reales directamente desde tu teléfono o PC (se optimizan solas) y enlaza opcionalmente cada tarjeta a su publicación en Instagram.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {data.instagramPosts.map((post, idx) => (
                <div key={post.id} className="rounded-2xl bg-[#14151B] border border-white/10 p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold">Proyecto #{post.id}</span>
                    <Toggle
                      active={post.active !== false}
                      onChange={(v) =>
                        setData((prev) => ({
                          ...prev,
                          instagramPosts: prev.instagramPosts.map((p, i) => (i === idx ? { ...p, active: v } : p)),
                        }))
                      }
                    />
                  </div>

                  <div className="relative h-44 rounded-xl overflow-hidden bg-[#0D0E12] border border-white/10">
                    {post.imageUrl ? (
                      <img
                        src={post.imageUrl}
                        alt={post.caption}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-zinc-600 text-xs">
                        Sin foto
                      </div>
                    )}
                    <label className="absolute bottom-3 right-3 cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FF4D00] hover:bg-[#ff5e1a] text-white text-xs font-extrabold shadow-lg">
                      <Upload size={13} />
                      <span>{uploadingId === post.id ? 'Subiendo...' : 'Cambiar Foto'}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleProjectPhotoUpload(post.id, f);
                        }}
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={labelCls}>Categoría (Etiqueta)</label>
                      <input
                        className={inputCls}
                        value={post.category || ''}
                        onChange={(e) =>
                          setData((prev) => ({
                            ...prev,
                            instagramPosts: prev.instagramPosts.map((p, i) =>
                              i === idx ? { ...p, category: e.target.value } : p
                            ),
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Ubicación / Subtítulo</label>
                      <input
                        className={inputCls}
                        value={post.location || ''}
                        onChange={(e) =>
                          setData((prev) => ({
                            ...prev,
                            instagramPosts: prev.instagramPosts.map((p, i) =>
                              i === idx ? { ...p, location: e.target.value } : p
                            ),
                          }))
                        }
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>Título del Proyecto</label>
                    <input
                      className={inputCls}
                      value={post.caption}
                      onChange={(e) =>
                        setData((prev) => ({
                          ...prev,
                          instagramPosts: prev.instagramPosts.map((p, i) =>
                            i === idx ? { ...p, caption: e.target.value } : p
                          ),
                        }))
                      }
                    />
                  </div>

                  <div>
                    <label className={labelCls}>Enlace al Post de Instagram o Web</label>
                    <input
                      className={inputCls}
                      placeholder="https://www.instagram.com/p/..."
                      value={post.url}
                      onChange={(e) =>
                        setData((prev) => ({
                          ...prev,
                          instagramPosts: prev.instagramPosts.map((p, i) =>
                            i === idx ? { ...p, url: e.target.value } : p
                          ),
                        }))
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 6: OFICINA, CONTACTO Y DATOS LEGALES ================= */}
        {tab === 'contact' && (
          <div className="rounded-2xl bg-[#14151B] border border-white/10 p-6 space-y-5">
            <h2 className="text-lg font-extrabold border-b border-white/[0.08] pb-3">
              Contacto, Modalidad de Oficina (2026 → 2027) y Razón Social
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>WhatsApp Principal (sin +, ej. 584248653861)</label>
                <input
                  className={inputCls}
                  value={data.contact.whatsapp}
                  onChange={(e) =>
                    setData((prev) => ({ ...prev, contact: { ...prev.contact, whatsapp: e.target.value } }))
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Correo Corporativo</label>
                <input
                  className={inputCls}
                  value={data.contact.email}
                  onChange={(e) =>
                    setData((prev) => ({ ...prev, contact: { ...prev.contact, email: e.target.value } }))
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Teléfono Visible #1</label>
                <input
                  className={inputCls}
                  value={data.contact.phonePrimary}
                  onChange={(e) =>
                    setData((prev) => ({ ...prev, contact: { ...prev.contact, phonePrimary: e.target.value } }))
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Teléfono Visible #2</label>
                <input
                  className={inputCls}
                  value={data.contact.phoneSecondary}
                  onChange={(e) =>
                    setData((prev) => ({ ...prev, contact: { ...prev.contact, phoneSecondary: e.target.value } }))
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Instagram URL</label>
                <input
                  className={inputCls}
                  value={data.contact.instagram}
                  onChange={(e) =>
                    setData((prev) => ({ ...prev, contact: { ...prev.contact, instagram: e.target.value } }))
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Horario / Modalidad</label>
                <input
                  className={inputCls}
                  value={data.contact.schedule}
                  onChange={(e) =>
                    setData((prev) => ({ ...prev, contact: { ...prev.contact, schedule: e.target.value } }))
                  }
                />
              </div>
              <div className="md:col-span-2">
                <label className={labelCls}>Etiqueta de Estado de Oficina</label>
                <input
                  className={inputCls}
                  value={data.contact.officeStatusBadge}
                  onChange={(e) =>
                    setData((prev) => ({ ...prev, contact: { ...prev.contact, officeStatusBadge: e.target.value } }))
                  }
                />
              </div>
              <div className="md:col-span-2">
                <label className={labelCls}>Descripción de Dirección / Atención Virtual y Oficina Física 2027</label>
                <textarea
                  rows={2}
                  className={inputCls}
                  value={data.contact.address}
                  onChange={(e) =>
                    setData((prev) => ({ ...prev, contact: { ...prev.contact, address: e.target.value } }))
                  }
                />
              </div>
              <div className="md:col-span-2">
                <label className={labelCls}>
                  Google Maps Embed URL (dejar vacío mientras sea oficina virtual; pegar iframe src al abrir oficina física)
                </label>
                <input
                  className={inputCls}
                  placeholder="https://www.google.com/maps/embed?pb=..."
                  value={data.contact.mapUrl}
                  onChange={(e) =>
                    setData((prev) => ({ ...prev, contact: { ...prev.contact, mapUrl: e.target.value } }))
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Razón Social (actualizable al registrar C.A. final)</label>
                <input
                  className={inputCls}
                  value={data.contact.legalName}
                  onChange={(e) =>
                    setData((prev) => ({ ...prev, contact: { ...prev.contact, legalName: e.target.value } }))
                  }
                />
              </div>
              <div>
                <label className={labelCls}>RIF</label>
                <input
                  className={inputCls}
                  value={data.contact.rif}
                  onChange={(e) => setData((prev) => ({ ...prev, contact: { ...prev.contact, rif: e.target.value } }))}
                />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
