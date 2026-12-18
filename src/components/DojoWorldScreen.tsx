import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, Clock, Mail, MapPin, Phone, RotateCcw } from 'lucide-react';
import { DOJO_ARENA_BG, REAL_DOJO_CLASSES, REAL_DOJO_SENSEIS } from '../data/gameData';
import { soundFx } from '../utils/soundFx';
import { CornerBrackets, HankoSeal, InkBrushDivider } from './HankoSeal';
import { SafeImage } from './SafeImage';

interface DojoWorldScreenProps {
  defaultPlayerName?: string;
  onTrialBooked?: () => void;
}

interface TrialBookingData {
  code: string;
  name: string;
  email: string;
  phone: string;
  classId: string;
  createdAt: string;
}

const BOOKING_KEY = 'dojo_wars_real_trial_booking_v1';

export function DojoWorldScreen({ defaultPlayerName = '', onTrialBooked }: DojoWorldScreenProps) {
  const [name, setName] = useState(defaultPlayerName);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [classId, setClassId] = useState(REAL_DOJO_CLASSES[0].id);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [booking, setBooking] = useState<TrialBookingData | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(BOOKING_KEY);
      if (saved) {
        setBooking(JSON.parse(saved) as TrialBookingData);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanedName = name.trim();
    const cleanedEmail = email.trim();
    const cleanedPhone = phone.trim();

    if (cleanedName.length < 2) {
      setErrorMsg('Introduce tu nombre para reservar la clase de prueba.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanedEmail)) {
      setErrorMsg('Introduce un correo electrónico válido.');
      return;
    }
    if (cleanedPhone.replace(/\D/g, '').length < 7) {
      setErrorMsg('Introduce un teléfono válido (al menos 7 dígitos).');
      return;
    }

    setErrorMsg(null);
    const data: TrialBookingData = {
      code: `DJW-${Math.floor(1000 + Math.random() * 9000)}`,
      name: cleanedName,
      email: cleanedEmail,
      phone: cleanedPhone,
      classId,
      createdAt: new Date().toLocaleDateString('es-ES', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      }),
    };
    setBooking(data);
    soundFx.playVictory();
    try {
      window.localStorage.setItem(BOOKING_KEY, JSON.stringify(data));
    } catch {
      // ignore
    }
    onTrialBooked?.();
  };

  const handleReset = () => {
    setBooking(null);
    try {
      window.localStorage.removeItem(BOOKING_KEY);
    } catch {
      // ignore
    }
  };

  const bookedClass = REAL_DOJO_CLASSES.find((c) => c.id === booking?.classId);

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs text-[#9D9992]">
            <span className="font-bold text-[#FF2A3C]">REAL WORLD DOJO</span>
            <span aria-hidden="true">·</span>
            <span>BRAZILIAN JIU-JITSU ACADEMY</span>
          </div>
          <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-[#F2EFE9] sm:text-5xl">
            CONOCE LA ACADEMIA REAL
          </h1>
        </div>
        <HankoSeal kanji="道場" size="md" />
      </div>

      {/* Story + Facilities Stage Showcase */}
      <div className="mt-8 grid grid-cols-1 items-stretch border border-white/[0.1] bg-[#101015] lg:grid-cols-12">
        <div className="relative min-h-[300px] overflow-hidden border-b border-white/[0.08] bg-[#08080A] lg:col-span-7 lg:border-r lg:border-b-0">
          <SafeImage
            src={DOJO_ARENA_BG}
            alt="Instalaciones y tatami principal de la academia de Brazilian Jiu-Jitsu"
            fallbackKanji="道場"
            className="h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#08080A]/85 via-transparent to-transparent"
          />
          <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="bg-[#08080A]/85 px-3 py-1.5 font-mono font-bold text-[#FF2A3C] border border-white/10">
              260 m² TATAMI OLÍMPICO NEGRO
            </span>
            <span className="bg-[#08080A]/85 px-3 py-1.5 text-[#F2EFE9] border border-white/10">
              Zona No-Gi · Vestuarios Privados · Sala de Vídeo
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
          <div>
            <div className="font-mono text-xs font-bold text-[#FF2A3C]">HISTORIA &amp; LINAJE</div>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-[#F2EFE9]">
              TRADICIÓN JAPONESA, COMBATE BRASILEÑO
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#C9C5BE]">
              Fundada en 2018 tras años de entrenamiento entre Tokio y São Paulo, nuestra academia
              nació con una misión clara: recuperar la atmósfera de respeto y estudio técnico del
              dojo tradicional aplicada al Brazilian Jiu-Jitsu moderno.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#C9C5BE]">
              Sin máquinas de pesas genéricas ni rutinas impersonales. Aquí entrenas sobre tatami
              de alta absorción, paredes acolchadas para wrestling y grupos reducidos guiados por
              cinturones negros y marrones en activo.
            </p>
          </div>

          <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-white/[0.08] pt-5 text-center">
            <div>
              <dt className="text-[11px] text-[#9D9992]">Tatami</dt>
              <dd className="font-mono text-lg font-bold text-[#F2EFE9] tabular-nums">260 m²</dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#9D9992]">Clases / Sem.</dt>
              <dd className="font-mono text-lg font-bold text-[#FF2A3C] tabular-nums">22</dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#9D9992]">Prueba</dt>
              <dd className="font-mono text-lg font-bold text-[#F2EFE9] tabular-nums">GRATIS</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Senseis / Professors */}
      <div className="mt-12">
        <div className="flex items-baseline justify-between border-b border-white/[0.08] pb-3">
          <h2 className="font-display text-3xl font-extrabold text-[#F2EFE9]">
            PROFESORES DEL DOJO
          </h2>
          <span className="font-mono text-xs text-[#9D9992]">INSTRUCTORES CERTIFICADOS</span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
          {REAL_DOJO_SENSEIS.map((sensei) => (
            <article
              key={sensei.name}
              className="relative border border-white/[0.09] bg-[#101015] p-5"
            >
              <CornerBrackets active={false} />
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-mono text-xs font-bold text-[#FF2A3C]">{sensei.rank}</div>
                  <h3 className="mt-1 font-display text-2xl font-extrabold text-[#F2EFE9]">
                    {sensei.name}
                  </h3>
                  <div className="text-xs text-[#9D9992]">{sensei.role}</div>
                </div>
                <HankoSeal kanji={sensei.kanji} size="sm" />
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#C9C5BE]">{sensei.bio}</p>
            </article>
          ))}
        </div>
      </div>

      {/* Classes & Weekly Schedule */}
      <div className="mt-12">
        <div className="flex items-baseline justify-between border-b border-white/[0.08] pb-3">
          <h2 className="font-display text-3xl font-extrabold text-[#F2EFE9]">
            CLASES Y HORARIOS SEMANALES
          </h2>
          <span className="font-mono text-xs text-[#9D9992]">LUNES A DOMINGO</span>
        </div>

        <div className="mt-5 divide-y divide-white/[0.08] border border-white/[0.09] bg-[#101015]">
          {REAL_DOJO_CLASSES.map((cls) => (
            <div
              key={cls.id}
              className="grid grid-cols-1 gap-3 p-5 md:grid-cols-12 md:items-center"
            >
              <div className="md:col-span-4">
                <div className="font-display text-2xl font-extrabold text-[#F2EFE9]">
                  {cls.name}
                </div>
                <div className="text-xs font-medium text-[#FF2A3C]">{cls.level}</div>
              </div>
              <p className="text-sm text-[#C9C5BE] md:col-span-5">{cls.description}</p>
              <div className="flex items-center gap-2 font-mono text-xs text-[#E5E1D9] tabular-nums md:col-span-3 md:justify-end">
                <Clock className="h-3.5 w-3.5 shrink-0 text-[#DC2626]" aria-hidden="true" />
                <span>
                  {cls.schedule} ({cls.duration})
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <InkBrushDivider className="my-12" />

      {/* Contact & Free Trial Booking */}
      <div id="real-booking" className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <div className="font-mono text-xs font-bold text-[#FF2A3C]">
              ENTRA AL TATAMI REAL · +100 XP BONUS
            </div>
            <h2 className="mt-2 font-display text-4xl font-extrabold text-[#F2EFE9]">
              RESERVA TU CLASE DE PRUEBA GRATUITA
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#C9C5BE]">
              Da el salto del navegador al tatami real. Te prestamos kimono limpio el primer día y
              adaptamos la sesión a tu nivel.
            </p>
          </div>

          <div className="mt-6 space-y-3 border-t border-white/[0.08] pt-5 text-sm text-[#C9C5BE]">
            <div className="flex items-center gap-3">
              <MapPin className="h-4 w-4 shrink-0 text-[#DC2626]" aria-hidden="true" />
              <span>C/ del Tatami 48, Distrito Centro · 28015 Madrid</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="h-4 w-4 shrink-0 text-[#DC2626]" aria-hidden="true" />
              <span className="font-mono tabular-nums">+34 912 480 310</span>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 shrink-0 text-[#DC2626]" aria-hidden="true" />
              <span>contacto@dojowarsbjj.com</span>
            </div>
          </div>
        </div>

        <div className="relative border border-white/[0.12] bg-[#101015] p-6 sm:p-8 lg:col-span-7">
          <CornerBrackets active />

          {booking ? (
            <div className="animate-panel-reveal space-y-4">
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-6 w-6 text-[#FF2A3C]" aria-hidden="true" />
                  <div>
                    <div className="font-mono text-xs font-bold text-[#FF2A3C]">
                      RESERVA CONFIRMADA · {booking.code}
                    </div>
                    <h3 className="font-display text-3xl font-extrabold text-[#F2EFE9]">
                      ¡NOS VEMOS EN EL TATAMI!
                    </h3>
                  </div>
                </div>
                <HankoSeal kanji="承" size="sm" />
              </div>

              <p className="text-sm text-[#C9C5BE]">
                Hemos registrado tu pase gratuito para <strong className="text-[#F2EFE9]">{booking.name}</strong> en{' '}
                <strong className="text-[#F2EFE9]">{bookedClass?.name ?? 'Beginner Training'}</strong>.
              </p>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-4 text-xs text-[#9D9992]">
                <span>Solicitado el {booking.createdAt}</span>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 border border-white/20 px-3.5 py-2 font-semibold text-[#F2EFE9] hover:border-[#DC2626] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Cambiar reserva</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {errorMsg && (
                <div
                  role="alert"
                  className="border border-[#FF2A3C]/60 bg-[#DC2626]/15 px-4 py-2.5 text-xs text-[#F2EFE9]"
                >
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="dojo-name" className="block text-xs font-semibold text-[#C9C5BE]">
                    Nombre completo
                  </label>
                  <input
                    id="dojo-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Tu nombre"
                    className="mt-1.5 w-full border border-white/15 bg-[#09090D] px-4 py-3 text-sm text-[#F2EFE9] placeholder:text-[#66635E] focus:border-[#DC2626] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="dojo-email" className="block text-xs font-semibold text-[#C9C5BE]">
                    Correo electrónico
                  </label>
                  <input
                    id="dojo-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tu@correo.com"
                    className="mt-1.5 w-full border border-white/15 bg-[#09090D] px-4 py-3 text-sm text-[#F2EFE9] placeholder:text-[#66635E] focus:border-[#DC2626] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="dojo-phone" className="block text-xs font-semibold text-[#C9C5BE]">
                    Teléfono
                  </label>
                  <input
                    id="dojo-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+34 600 000 000"
                    className="mt-1.5 w-full border border-white/15 bg-[#09090D] px-4 py-3 text-sm text-[#F2EFE9] placeholder:text-[#66635E] focus:border-[#DC2626] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="dojo-class" className="block text-xs font-semibold text-[#C9C5BE]">
                    Clase de prueba deseada
                  </label>
                  <select
                    id="dojo-class"
                    value={classId}
                    onChange={(e) => setClassId(e.target.value)}
                    className="mt-1.5 w-full border border-white/15 bg-[#09090D] px-4 py-3 text-sm text-[#F2EFE9] focus:border-[#DC2626] focus:outline-none"
                  >
                    {REAL_DOJO_CLASSES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} — {c.schedule}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="hover-glitch cut-corner flex w-full items-center justify-center gap-2.5 bg-[#DC2626] px-6 py-3.5 font-display text-xl font-extrabold tracking-wider text-[#F2EFE9] hover:bg-[#FF2A3C] cursor-pointer"
              >
                <span>RESERVAR CLASE DE PRUEBA</span>
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
