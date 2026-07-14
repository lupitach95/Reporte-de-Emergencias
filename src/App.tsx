import { useState, useRef, ReactNode } from "react";

/* ──────────────────────────────────────────
   OPCIONES
────────────────────────────────────────── */

const CLAVES = ["10-5", "10-4", "10-19"];

const RECURSOS_OPTS = [
  "Móvil Interfaz La Merced",
  "Móvil Forestal Pintag",
  "Tango 11 #35",
];

const APOYOS_OPTS = [
  "Móvil Interfaz La Merced",
  "Móvil Forestal Pintag",
  "Tango 11 #35",
];

const EVENTO_OPTS = [
  "quema de basura",
  "quema agrícola",
  "incendio forestal",
  "quema de vegetación",
];

const COMBUSTIBLE_OPTS = [
  "pastizal seco",
  "matorral",
  "hojarasca",
  "arbolada",
  "arbustos",
  "residuos agrícolas",
  "basura inorgánica",
  "pajonal",
];

const UBICACION_OPTS = [
  "al filo de la quebrada",
  "en una ladera",
  "en terreno agrícola",
  "en una zona rural",
  "en una propiedad privada",
];

const LABORES_OPTS = [
  "liquidación",
  "enfriamiento",
  "raspado",
  "remoción de material combustible",
  "extinción de puntos calientes",
];

const HERRAMIENTAS_OPTS = [
  "bombas mochila",
  "batefuegos",
  "combinadas",
  "palas forestales",
  "bomba wick",
];

const RESULTADOS_OPTS = [
  "en condiciones seguras",
  "sin riesgo de propagación",
  "sin puntos calientes",
];

/* ──────────────────────────────────────────
   ESTADO
────────────────────────────────────────── */

type FormState = {
  clave: string; claveOtro: string;
  direccion: string; referencia: string; coordenadas: string;
  recursos: string[]; recursosOtro: string;
  apoyos: string[]; apoyosOtro: string;
  efectivos: string; mando: string;
  eventos: string[]; eventoOtro: string;
  combustibles: string[]; combustibleOtro: string;
  ubicaciones: string[]; ubicacionOtro: string;
  pendiente: string;
  labores: string[]; laboresOtro: string;
  area: string;
  herramientas: string[]; herramientasOtro: string;
  resultados: string[]; resultadosOtro: string;
  unidades: string;
  kmFin: string;
  observaciones: string;
};

const INITIAL: FormState = {
  clave: "", claveOtro: "",
  direccion: "", referencia: "", coordenadas: "",
  recursos: [], recursosOtro: "",
  apoyos: [], apoyosOtro: "",
  efectivos: "", mando: "",
  eventos: [], eventoOtro: "",
  combustibles: [], combustibleOtro: "",
  ubicaciones: [], ubicacionOtro: "",
  pendiente: "",
  labores: [], laboresOtro: "",
  area: "",
  herramientas: [], herramientasOtro: "",
  resultados: [], resultadosOtro: "",
  unidades: "",
  kmFin: "",
  observaciones: "",
};

/* ──────────────────────────────────────────
   HELPERS
────────────────────────────────────────── */

function ahora() {
  const f = new Date();
  return (
    f.toLocaleDateString("es-EC") + " " +
    f.toLocaleTimeString("es-EC", { hour: "2-digit", minute: "2-digit" })
  );
}

function resolveList(checked: string[], otro: string): string {
  const all = otro.trim() ? [...checked, otro.trim()] : checked;
  return all.length ? all.join(", ") : "___";
}

function toggleItem(arr: string[], val: string) {
  return arr.includes(val) ? arr.filter((v) => v !== val) : [...arr, val];
}

function buildReporte(form: FormState, inspeccionLabel: string, destinoLabel: string): string {
  const clave        = form.clave || form.claveOtro || "";
  const recursos     = resolveList(form.recursos,     form.recursosOtro);
  const apoyos       = resolveList(form.apoyos,       form.apoyosOtro);
  const evento       = resolveList(form.eventos,      form.eventoOtro);
  const combustible  = resolveList(form.combustibles, form.combustibleOtro);
  const ubicacion    = resolveList(form.ubicaciones,  form.ubicacionOtro);
  const labores      = resolveList(form.labores,      form.laboresOtro);
  const herramientas = resolveList(form.herramientas, form.herramientasOtro);
  const resultados   = resolveList(form.resultados,   form.resultadosOtro);

  const ok = (v: string) => v !== "" && v !== "___";

  // Oración 1: inspección + detalles del evento
  const s1Parts: string[] = [];
  if (ok(evento))      s1Parts.push(`constatando un/a ${evento}`);
  if (ok(combustible)) s1Parts.push(`compuesta por ${combustible}`);
  if (ok(ubicacion))   s1Parts.push(ubicacion);
  if (form.pendiente)  s1Parts.push(
    form.pendiente === "plana"
      ? `con una superficie plana`
      : `con una pendiente de ${form.pendiente}`
  );
  const articulo = inspeccionLabel === "atención de una emergencia" ? `la ${inspeccionLabel}` : `una ${inspeccionLabel}`;
  const s1 = `En el lugar se realiza ${articulo}${s1Parts.length ? `, ${s1Parts.join(", ")}` : ""}.`;

  // Oración 2: labores + herramientas + área
  const s2Parts: string[] = [];
  if (ok(labores))      s2Parts.push(`Se procede a ${labores}`);
  if (ok(herramientas)) s2Parts.push(`mediante ${herramientas}`);
  if (form.area)        s2Parts.push(`con un área de afectación aproximada de ${form.area} m²`);
  const s2 = s2Parts.length ? s2Parts.join(", ") + "." : "";

  // Oración 3: resultados
  const s3 = ok(resultados) ? `Se deja el lugar ${resultados}, y con sus debidas recomendaciones.` : "";

  const opBody = [s1, s2, s3].filter(Boolean).join(" ");
  const opSection = `*Operaciones:*\n\n${opBody}`;

  const sections: string[] = [
    "🚨 *Reporte de emergencia* 🚒",
    `*Fecha y hora:* ${ahora()}`,
    ok(clave)         ? `*Clave de emergencia:* ${clave}` : "",
    form.direccion    ? `*Dirección:* ${form.direccion}${form.referencia ? `\n*Referencia:* ${form.referencia}` : ""}${form.coordenadas ? `\n*Coordenadas:* ${form.coordenadas}` : ""}` : form.coordenadas ? `*Coordenadas:* ${form.coordenadas}` : "",
    ok(recursos)      ? `*Recursos:*\n${recursos}` : "",
    ok(apoyos)        ? `*Apoyos:*\n${apoyos}` : "",
    form.efectivos    ? `*Total efectivos:* ${form.efectivos}` : "",
    form.mando        ? `*Al mando:*\n${form.mando}` : "",
    opSection,
    form.observaciones  ? `*Observaciones:*\n${form.observaciones}` : "",
    form.unidades       ? `Con las unidades ${form.unidades} a ${destinoLabel}.` : "",
    form.kmFin          ? `*Km fin de operaciones:* ${form.kmFin}` : "",
  ].filter(Boolean);

  return sections.join("\n\n");
}

/* ──────────────────────────────────────────
   COMPONENTES
────────────────────────────────────────── */

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-white/15 bg-black/50 backdrop-blur-sm p-4 space-y-2">
      <p className="text-[10px] font-bold uppercase tracking-widest text-orange-300/80">{title}</p>
      {children}
    </div>
  );
}

function Accordion({ title, summary, children }: {
  title: string; summary?: string; children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-xl border border-white/15 bg-black/50 backdrop-blur-sm overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-white/5 transition"
      >
        <span className="text-[10px] font-bold uppercase tracking-widest text-orange-300/80">{title}</span>
        <div className="flex items-center gap-2 shrink-0">
          {!open && summary && (
            <span className="text-[11px] text-white/50 truncate max-w-[150px]">{summary}</span>
          )}
          <svg
            className={`w-4 h-4 text-white/40 transition-transform ${open ? "rotate-180" : ""}`}
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>
      {open && <div className="px-4 pb-4 space-y-2">{children}</div>}
    </div>
  );
}

function CheckList({ options, selected, onToggle, otroValue, onOtroChange }: {
  options: string[]; selected: string[]; onToggle: (v: string) => void;
  otroValue: string; onOtroChange: (v: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      {options.map((opt) => (
        <label key={opt} className="flex items-start gap-2 cursor-pointer">
          <input type="checkbox" checked={selected.includes(opt)} onChange={() => onToggle(opt)}
            className="mt-0.5 w-3.5 h-3.5 accent-orange-400 shrink-0" />
          <span className="text-sm text-white/85 capitalize leading-snug">{opt}</span>
        </label>
      ))}
      <input type="text" value={otroValue} onChange={(e) => onOtroChange(e.target.value)}
        placeholder="Otro..." spellCheck={true} lang="es"
        className="w-full rounded-md border border-white/20 bg-white/10 text-white placeholder-white/35 px-2.5 py-1 text-sm outline-none focus:ring-2 focus:ring-orange-400/50 transition" />
    </div>
  );
}

function TInput({ value, onChange, placeholder }: {
  value: string; onChange: (v: string) => void; placeholder?: string;
}) {
  return (
    <input type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
      spellCheck={true} lang="es"
      className="w-full rounded-md border border-white/20 bg-white/10 text-white placeholder-white/35 px-2.5 py-1.5 text-sm outline-none focus:ring-2 focus:ring-orange-400/50 transition" />
  );
}

function Label({ text }: { text: string }) {
  return <p className="text-[10px] font-semibold uppercase tracking-wider text-white/45">{text}</p>;
}

/* ──────────────────────────────────────────
   APP
────────────────────────────────────────── */

export default function App() {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [historial, setHistorial] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved]   = useState(false);
  const [tab, setTab] = useState<"form" | "reporte">("form");
  const [inspeccionLabel, setInspeccionLabel] = useState<"inspección" | "evaluación" | "atención de una emergencia">("inspección");
  const [destinoLabel, setDestinoLabel] = useState<"la ruta forestal" | "la estación">("la ruta forestal");
  const [geoLoading, setGeoLoading] = useState(false);

  function obtenerUbicacion() {
    if (!navigator.geolocation) return;
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(6);
        const lng = pos.coords.longitude.toFixed(6);
        set("coordenadas", `${lat}, ${lng}`);
        setGeoLoading(false);
      },
      () => setGeoLoading(false),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const set = <K extends keyof FormState>(key: K, val: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: val }));

  const reporte = buildReporte(form, inspeccionLabel, destinoLabel);

  async function copiar() {
    try { await navigator.clipboard.writeText(reporte); }
    catch { textareaRef.current?.select(); document.execCommand("copy"); }
    setCopied(true); setTimeout(() => setCopied(false), 2500);
  }

  function guardar() {
    setHistorial((h) => [reporte, ...h]);
    setSaved(true); setTimeout(() => setSaved(false), 2500);
  }

  /* contenido del formulario (reutilizado en móvil y escritorio) */
  const FormContent = (
    <div className="px-4 py-5 space-y-3">
      <Accordion title="Clave de emergencia"
        summary={form.clave || form.claveOtro || undefined}>
        <div className="flex flex-wrap gap-x-5 gap-y-1">
          {CLAVES.map((c) => (
            <label key={c} className="flex items-center gap-1.5 cursor-pointer">
              <input type="radio" name="clave" value={c} checked={form.clave === c}
                onChange={() => set("clave", c)}
                className="w-3.5 h-3.5 accent-orange-400" />
              <span className="text-sm font-semibold text-white">{c}</span>
            </label>
          ))}
        </div>
        <input type="text" value={form.claveOtro}
          onChange={(e) => { set("claveOtro", e.target.value); set("clave", ""); }}
          placeholder="Otro..." spellCheck={true} lang="es"
          className="w-full rounded-md border border-white/20 bg-white/10 text-white placeholder-white/35 px-2.5 py-1 text-sm outline-none focus:ring-2 focus:ring-orange-400/50 transition" />
      </Accordion>

      <Card title="Datos generales">
        <Label text="Dirección" />
        <TInput value={form.direccion} onChange={(v) => set("direccion", v)} placeholder="Ej: La Roldos, barrio Vista Hermosa" />
        <Label text="Referencia" />
        <TInput value={form.referencia} onChange={(v) => set("referencia", v)} placeholder="Ej: frente al parque central" />
        <Label text="Coordenadas" />
        <div className="flex gap-2">
          <TInput value={form.coordenadas} onChange={(v) => set("coordenadas", v)} placeholder="Ej: -0.180653, -78.467838" />
          <button onClick={obtenerUbicacion} disabled={geoLoading}
            className="shrink-0 rounded-lg bg-orange-500/80 hover:bg-orange-500 disabled:opacity-50 text-white px-3 py-1 text-xs font-semibold transition">
            {geoLoading ? "..." : "📍 GPS"}
          </button>
        </div>
        <Label text="Total efectivos" />
        <TInput value={form.efectivos} onChange={(v) => set("efectivos", v)} placeholder="Ej: 6" />
        <Label text="Al mando" />
        <TInput value={form.mando} onChange={(v) => set("mando", v)} placeholder="Ej: BFT. Guadalupe Chinchero" />
        <div className="flex items-center gap-2 pt-1">
          <span className="text-[10px] text-white/45 uppercase tracking-wider">Tipo de acción:</span>
          <div className="flex rounded-lg overflow-hidden border border-white/20 text-xs font-semibold">
            <button onClick={() => setInspeccionLabel("inspección")}
              className={`px-3 py-1 transition ${inspeccionLabel === "inspección" ? "bg-orange-500 text-white" : "bg-white/10 text-white/50 hover:bg-white/20"}`}>
              inspección
            </button>
            <button onClick={() => setInspeccionLabel("evaluación")}
              className={`px-3 py-1 transition ${inspeccionLabel === "evaluación" ? "bg-orange-500 text-white" : "bg-white/10 text-white/50 hover:bg-white/20"}`}>
              evaluación
            </button>
            <button onClick={() => setInspeccionLabel("atención de una emergencia")}
              className={`px-3 py-1 transition ${inspeccionLabel === "atención de una emergencia" ? "bg-orange-500 text-white" : "bg-white/10 text-white/50 hover:bg-white/20"}`}>
              atención emergencia
            </button>
          </div>
        </div>
      </Card>

      <Accordion title="Recursos"
        summary={resolveList(form.recursos, form.recursosOtro) !== "___" ? resolveList(form.recursos, form.recursosOtro) : undefined}>
        <CheckList options={RECURSOS_OPTS} selected={form.recursos}
          onToggle={(v) => set("recursos", toggleItem(form.recursos, v))}
          otroValue={form.recursosOtro} onOtroChange={(v) => set("recursosOtro", v)} />
      </Accordion>

      <Accordion title="Apoyos"
        summary={resolveList(form.apoyos, form.apoyosOtro) !== "___" ? resolveList(form.apoyos, form.apoyosOtro) : undefined}>
        <CheckList options={APOYOS_OPTS} selected={form.apoyos}
          onToggle={(v) => set("apoyos", toggleItem(form.apoyos, v))}
          otroValue={form.apoyosOtro} onOtroChange={(v) => set("apoyosOtro", v)} />
      </Accordion>

      <Accordion title="Tipo de evento"
        summary={resolveList(form.eventos, form.eventoOtro) !== "___" ? resolveList(form.eventos, form.eventoOtro) : undefined}>
        <CheckList options={EVENTO_OPTS} selected={form.eventos}
          onToggle={(v) => set("eventos", toggleItem(form.eventos, v))}
          otroValue={form.eventoOtro} onOtroChange={(v) => set("eventoOtro", v)} />
      </Accordion>

      <Accordion title="Tipo de combustible"
        summary={resolveList(form.combustibles, form.combustibleOtro) !== "___" ? resolveList(form.combustibles, form.combustibleOtro) : undefined}>
        <CheckList options={COMBUSTIBLE_OPTS} selected={form.combustibles}
          onToggle={(v) => set("combustibles", toggleItem(form.combustibles, v))}
          otroValue={form.combustibleOtro} onOtroChange={(v) => set("combustibleOtro", v)} />
      </Accordion>

      <Accordion title="Tipo de ubicación"
        summary={resolveList(form.ubicaciones, form.ubicacionOtro) !== "___" ? resolveList(form.ubicaciones, form.ubicacionOtro) : undefined}>
        <CheckList options={UBICACION_OPTS} selected={form.ubicaciones}
          onToggle={(v) => set("ubicaciones", toggleItem(form.ubicaciones, v))}
          otroValue={form.ubicacionOtro} onOtroChange={(v) => set("ubicacionOtro", v)} />
      </Accordion>

      <Card title="Pendiente">
        <div className="flex gap-2">
          <button onClick={() => { if (form.pendiente === "plana") set("pendiente", ""); }}
            className={`px-3 py-1 rounded-lg border text-xs font-semibold transition ${form.pendiente !== "plana" ? "bg-orange-500 border-orange-500 text-white" : "bg-white/10 border-white/20 text-white/50 hover:bg-white/20"}`}>
            grados
          </button>
          <button onClick={() => set("pendiente", "plana")}
            className={`px-3 py-1 rounded-lg border text-xs font-semibold transition ${form.pendiente === "plana" ? "bg-orange-500 border-orange-500 text-white" : "bg-white/10 border-white/20 text-white/50 hover:bg-white/20"}`}>
            plana
          </button>
        </div>
        {form.pendiente !== "plana" && (
          <TInput value={form.pendiente}
            onChange={(v) => {
              const cleaned = v.replace(/°/g, "").trimEnd();
              set("pendiente", /^\d+$/.test(cleaned) ? cleaned + "°" : v);
            }}
            placeholder="Ej: 30°, pronunciada" />
        )}
      </Card>

      <Accordion title="Labores realizadas"
        summary={resolveList(form.labores, form.laboresOtro) !== "___" ? resolveList(form.labores, form.laboresOtro) : undefined}>
        <CheckList options={LABORES_OPTS} selected={form.labores}
          onToggle={(v) => set("labores", toggleItem(form.labores, v))}
          otroValue={form.laboresOtro} onOtroChange={(v) => set("laboresOtro", v)} />
      </Accordion>

      <Card title="Área afectada (m²)">
        <TInput value={form.area} onChange={(v) => set("area", v)} placeholder="Ej: 500" />
      </Card>

      <Accordion title="Herramientas utilizadas"
        summary={resolveList(form.herramientas, form.herramientasOtro) !== "___" ? resolveList(form.herramientas, form.herramientasOtro) : undefined}>
        <CheckList options={HERRAMIENTAS_OPTS} selected={form.herramientas}
          onToggle={(v) => set("herramientas", toggleItem(form.herramientas, v))}
          otroValue={form.herramientasOtro} onOtroChange={(v) => set("herramientasOtro", v)} />
      </Accordion>

      <Accordion title="Resultados"
        summary={resolveList(form.resultados, form.resultadosOtro) !== "___" ? resolveList(form.resultados, form.resultadosOtro) : undefined}>
        <CheckList options={RESULTADOS_OPTS} selected={form.resultados}
          onToggle={(v) => set("resultados", toggleItem(form.resultados, v))}
          otroValue={form.resultadosOtro} onOtroChange={(v) => set("resultadosOtro", v)} />
      </Accordion>

      <Card title="Observaciones">
        <textarea value={form.observaciones} onChange={(e) => set("observaciones", e.target.value)}
          placeholder="Ej: Se recomienda monitoreo en las próximas horas..." spellCheck={true} lang="es" rows={3}
          className="w-full rounded-md border border-white/20 bg-white/10 text-white placeholder-white/35 px-2.5 py-1.5 text-sm outline-none focus:ring-2 focus:ring-orange-400/50 transition resize-none" />
      </Card>

      <Card title="Unidades">
        <TInput value={form.unidades} onChange={(v) => set("unidades", v)} placeholder="Ej: 7-7 / 7-8" />
        <div className="flex items-center gap-2 pt-1">
          <span className="text-[10px] text-white/45 uppercase tracking-wider">Destino:</span>
          <div className="flex rounded-lg overflow-hidden border border-white/20 text-xs font-semibold">
            <button onClick={() => setDestinoLabel("la ruta forestal")}
              className={`px-3 py-1 transition ${destinoLabel === "la ruta forestal" ? "bg-orange-500 text-white" : "bg-white/10 text-white/50 hover:bg-white/20"}`}>
              ruta forestal
            </button>
            <button onClick={() => setDestinoLabel("la estación")}
              className={`px-3 py-1 transition ${destinoLabel === "la estación" ? "bg-orange-500 text-white" : "bg-white/10 text-white/50 hover:bg-white/20"}`}>
              la estación
            </button>
          </div>
        </div>
      </Card>

      <Card title="Km fin de operaciones">
        <TInput value={form.kmFin} onChange={(v) => set("kmFin", v)} placeholder="Ej: 142" />
      </Card>

      <button onClick={() => setForm(INITIAL)}
        className="w-full rounded-lg border border-white/20 bg-white/10 backdrop-blur-sm text-white/60 font-medium py-2.5 text-sm hover:bg-white/20 transition">
        Limpiar formulario
      </button>

      {historial.length > 0 && (
        <Card title={`Historial (${historial.length})`}>
          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {historial.map((entry, i) => (
              <div key={i} className="rounded-lg border border-white/10 bg-white/5 p-3">
                <pre className="text-xs font-mono whitespace-pre-wrap leading-relaxed text-white/75">{entry}</pre>
                <button onClick={async () => {
                    try { await navigator.clipboard.writeText(entry); }
                    catch {
                      const ta = document.createElement("textarea");
                      ta.value = entry; document.body.appendChild(ta);
                      ta.select(); document.execCommand("copy");
                      document.body.removeChild(ta);
                    }
                  }}
                  className="mt-2 text-xs text-orange-300 hover:underline">
                  Copiar este reporte
                </button>
              </div>
            ))}
          </div>
        </Card>
      )}

      <p className="text-center text-xs text-white/25 pb-6">
        Sistema de reportes forestales · {new Date().getFullYear()}
      </p>
    </div>
  );

  /* panel del reporte (reutilizado en móvil y escritorio) */
  const ReporteContent = (
    <>
      <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between shrink-0">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-orange-300/80">Vista previa</p>
          <p className="text-[11px] text-white/35 mt-0.5">Se actualiza en tiempo real</p>
        </div>
        <div className="flex gap-2">
          <button onClick={copiar}
            className="rounded-lg bg-orange-500 text-white font-bold px-4 py-2 text-xs hover:bg-orange-400 active:scale-95 transition shadow">
            {copied ? "✓ Copiado" : "Copiar"}
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-5 py-5">
        <textarea ref={textareaRef} value={reporte} readOnly
          className="w-full h-full min-h-[400px] rounded-xl border border-white/10 bg-white/5 text-white/90 px-4 py-4 text-sm font-mono leading-relaxed outline-none resize-none" />
      </div>
    </>
  );

  return (
    <div className="min-h-screen w-full flex flex-col"
      style={{
        backgroundImage: "url('/fondo.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center center",
        backgroundAttachment: "fixed",
      }}
    >
      {/* overlay */}
      <div className="fixed inset-0 bg-black/60 pointer-events-none" />

      {/* HEADER */}
      <header className="relative z-10 border-b border-white/10 bg-black/55 backdrop-blur-sm px-5 py-3 flex items-center gap-3 shrink-0">
        <span className="text-2xl">🔥</span>
        <div>
          <h1 className="text-lg font-bold text-white leading-tight">Reporte de Emergencia</h1>
          <p className="text-xs text-white/45">Generador de reportes forestales</p>
        </div>
      </header>

      {/* ── MÓVIL / TABLET VERTICAL: pestañas ── */}
      <div className="relative z-10 flex flex-col flex-1 min-h-0 md:hidden">
        {/* selector de pestañas */}
        <div className="flex shrink-0 border-b border-white/10 bg-black/50 backdrop-blur-sm">
          <button
            onClick={() => setTab("form")}
            className={`flex-1 py-3 text-sm font-semibold transition border-b-2 ${
              tab === "form"
                ? "border-orange-400 text-orange-300"
                : "border-transparent text-white/50 hover:text-white/80"
            }`}
          >
            📋 Formulario
          </button>
          <button
            onClick={() => setTab("reporte")}
            className={`flex-1 py-3 text-sm font-semibold transition border-b-2 ${
              tab === "reporte"
                ? "border-orange-400 text-orange-300"
                : "border-transparent text-white/50 hover:text-white/80"
            }`}
          >
            📄 Reporte
          </button>
        </div>

        {/* contenido activo */}
        {tab === "form" ? (
          <div className="flex-1 overflow-y-auto">{FormContent}</div>
        ) : (
          <div className="flex flex-col flex-1 min-h-0 bg-black/50 backdrop-blur-md">
            {ReporteContent}
          </div>
        )}
      </div>

      {/* ── TABLET HORIZONTAL / ESCRITORIO: lado a lado ── */}
      <div className="relative z-10 hidden md:flex flex-1 min-h-0">
        {/* izquierda: formulario */}
        <div className="w-1/2 overflow-y-auto">{FormContent}</div>

        {/* derecha: reporte fijo */}
        <div className="w-1/2 flex flex-col sticky top-0 h-screen border-l border-white/10 bg-black/55 backdrop-blur-md">
          {ReporteContent}
        </div>
      </div>
    </div>
  );
}
