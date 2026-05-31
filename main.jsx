import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { Factory, Plus, CalendarDays, BarChart3, Trash2, Gauge, Timer, RotateCcw } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import "./styles.css";

const initialData = [
  { id: 1, fecha: "2026-05-25", turno: "Mañana", producto: "Gelatina", linea: "Línea 1", kg: 1250, reprocesoKg: 80, objetivoKg: 1400, duracionHoras: 8, observaciones: "" },
  { id: 2, fecha: "2026-05-25", turno: "Tarde", producto: "Gelatina", linea: "Línea 1", kg: 980, reprocesoKg: 40, objetivoKg: 1200, duracionHoras: 8, observaciones: "" },
  { id: 3, fecha: "2026-05-26", turno: "Noche", producto: "Colágeno", linea: "Línea 2", kg: 760, reprocesoKg: 25, objetivoKg: 900, duracionHoras: 8, observaciones: "Parada corta" },
];

function getWeekKey(dateString) {
  const date = new Date(dateString + "T00:00:00");
  const firstDay = new Date(date.getFullYear(), 0, 1);
  const days = Math.floor((date - firstDay) / (24 * 60 * 60 * 1000));
  const week = Math.ceil((days + firstDay.getDay() + 1) / 7);
  return `${date.getFullYear()}-Semana ${week}`;
}

function getTotalKg(record) {
  return Number(record.kg || 0) + Number(record.reprocesoKg || 0);
}

function formatKg(value) {
  return new Intl.NumberFormat("es-ES").format(value) + " kg";
}

function formatKgHour(value) {
  return new Intl.NumberFormat("es-ES", { maximumFractionDigits: 1 }).format(value) + " kg/h";
}

function formatPercent(value) {
  return new Intl.NumberFormat("es-ES", { maximumFractionDigits: 1 }).format(value) + " %";
}

function calculateEfficiency(kg, objetivoKg) {
  if (!objetivoKg || objetivoKg <= 0) return 0;
  return (kg / objetivoKg) * 100;
}

function calculateSpeed(kg, duracionHoras) {
  if (!duracionHoras || duracionHoras <= 0) return 0;
  return kg / duracionHoras;
}

function Card({ children }) {
  return <div className="card">{children}</div>;
}

function Field({ label, children, help }) {
  return (
    <div className="field">
      <label>{label}</label>
      {children}
      {help && <small>{help}</small>}
    </div>
  );
}

function App() {
  const today = new Date().toISOString().slice(0, 10);
  const [records, setRecords] = useState(initialData);
  const [form, setForm] = useState({
    fecha: today,
    turno: "Mañana",
    producto: "Gelatina",
    linea: "",
    kg: "",
    reprocesoKg: "0",
    objetivoKg: "",
    duracionHoras: "8",
    observaciones: "",
  });

  const currentWeek = getWeekKey(today);

  const totals = useMemo(() => {
    const totalGeneral = records.reduce((sum, r) => sum + getTotalKg(r), 0);
    const reprocesoGeneral = records.reduce((sum, r) => sum + Number(r.reprocesoKg || 0), 0);
    const objetivoGeneral = records.reduce((sum, r) => sum + Number(r.objetivoKg || 0), 0);
    const horasGeneral = records.reduce((sum, r) => sum + Number(r.duracionHoras || 0), 0);
    const eficienciaGeneral = calculateEfficiency(totalGeneral, objetivoGeneral);
    const velocidadGeneral = calculateSpeed(totalGeneral, horasGeneral);

    const registrosHoy = records.filter(r => r.fecha === today);
    const totalHoy = registrosHoy.reduce((sum, r) => sum + getTotalKg(r), 0);
    const reprocesoHoy = registrosHoy.reduce((sum, r) => sum + Number(r.reprocesoKg || 0), 0);
    const objetivoHoy = registrosHoy.reduce((sum, r) => sum + Number(r.objetivoKg || 0), 0);

    const registrosSemana = records.filter(r => getWeekKey(r.fecha) === currentWeek);
    const totalSemana = registrosSemana.reduce((sum, r) => sum + getTotalKg(r), 0);
    const objetivoSemana = registrosSemana.reduce((sum, r) => sum + Number(r.objetivoKg || 0), 0);

    const porTurno = ["Mañana", "Tarde", "Noche"].map(turno => {
      const items = records.filter(r => r.turno === turno);
      const kg = items.reduce((sum, r) => sum + getTotalKg(r), 0);
      const reprocesoKg = items.reduce((sum, r) => sum + Number(r.reprocesoKg || 0), 0);
      const objetivoKg = items.reduce((sum, r) => sum + Number(r.objetivoKg || 0), 0);
      const duracionHoras = items.reduce((sum, r) => sum + Number(r.duracionHoras || 0), 0);
      return { turno, kg, reprocesoKg, objetivoKg, duracionHoras, eficiencia: calculateEfficiency(kg, objetivoKg), velocidad: calculateSpeed(kg, duracionHoras) };
    });

    const porProducto = ["Gelatina", "Colágeno"].map(producto => {
      const items = records.filter(r => r.producto === producto);
      const kg = items.reduce((sum, r) => sum + getTotalKg(r), 0);
      const reprocesoKg = items.reduce((sum, r) => sum + Number(r.reprocesoKg || 0), 0);
      const objetivoKg = items.reduce((sum, r) => sum + Number(r.objetivoKg || 0), 0);
      const duracionHoras = items.reduce((sum, r) => sum + Number(r.duracionHoras || 0), 0);
      return { producto, kg, reprocesoKg, objetivoKg, duracionHoras, eficiencia: calculateEfficiency(kg, objetivoKg), velocidad: calculateSpeed(kg, duracionHoras) };
    });

    const porDiaMap = records.reduce((acc, r) => {
      if (!acc[r.fecha]) acc[r.fecha] = { fecha: r.fecha, kg: 0, reprocesoKg: 0, objetivoKg: 0, duracionHoras: 0 };
      acc[r.fecha].kg += getTotalKg(r);
      acc[r.fecha].reprocesoKg += Number(r.reprocesoKg || 0);
      acc[r.fecha].objetivoKg += Number(r.objetivoKg || 0);
      acc[r.fecha].duracionHoras += Number(r.duracionHoras || 0);
      return acc;
    }, {});

    const porDia = Object.values(porDiaMap)
      .map(item => ({ ...item, eficiencia: calculateEfficiency(item.kg, item.objetivoKg), velocidad: calculateSpeed(item.kg, item.duracionHoras) }))
      .sort((a, b) => a.fecha.localeCompare(b.fecha));

    return { totalGeneral, reprocesoGeneral, objetivoGeneral, eficienciaGeneral, velocidadGeneral, totalHoy, reprocesoHoy, objetivoHoy, totalSemana, objetivoSemana, porTurno, porProducto, porDia };
  }, [records, today, currentWeek]);

  function addRecord() {
    const kgValue = Number(form.kg);
    const reprocesoValue = Number(form.reprocesoKg || 0);
    const objetivoValue = Number(form.objetivoKg);
    const duracionValue = Number(form.duracionHoras);
    if (!form.fecha || !form.turno || !form.producto || !kgValue || kgValue <= 0 || reprocesoValue < 0 || !objetivoValue || objetivoValue <= 0 || !duracionValue || duracionValue <= 0) {
      alert("Completa los campos obligatorios con valores válidos.");
      return;
    }

    setRecords([{ ...form, id: Date.now(), kg: kgValue, reprocesoKg: reprocesoValue, objetivoKg: objetivoValue, duracionHoras: duracionValue, linea: form.linea || "Sin especificar" }, ...records]);
    setForm({ fecha: today, turno: "Mañana", producto: "Gelatina", linea: "", kg: "", reprocesoKg: "0", objetivoKg: "", duracionHoras: "8", observaciones: "" });
  }

  function deleteRecord(id) {
    setRecords(records.filter(r => r.id !== id));
  }

  return (
    <div className="app">
      <header className="header">
        <div>
          <div className="eyebrow"><Factory size={20} /> Control de producción</div>
          <h1>Producción de Gelatina y Colágeno</h1>
          <p>Producción, reproceso, eficiencia contra objetivo y velocidad en kg/h.</p>
        </div>
      </header>

      <section className="kpis">
        <Card><p>Total hoy</p><h2>{formatKg(totals.totalHoy)}</h2><span>Objetivo: {formatKg(totals.objetivoHoy)}</span></Card>
        <Card><p>Total semana</p><h2>{formatKg(totals.totalSemana)}</h2><span>Objetivo: {formatKg(totals.objetivoSemana)}</span></Card>
        <Card><p>Total acumulado</p><h2>{formatKg(totals.totalGeneral)}</h2><span>Producción + reproceso</span></Card>
        <Card><p><RotateCcw size={15} /> Reproceso total</p><h2>{formatKg(totals.reprocesoGeneral)}</h2><span>Hoy: {formatKg(totals.reprocesoHoy)}</span></Card>
        <Card><p><Gauge size={15} /> Eficiencia general</p><h2>{formatPercent(totals.eficienciaGeneral)}</h2><span>Kg totales / objetivo</span></Card>
        <Card><p><Timer size={15} /> Velocidad general</p><h2>{formatKgHour(totals.velocidadGeneral)}</h2><span>Kg totales / horas</span></Card>
      </section>

      <section className="layout">
        <Card>
          <div className="card-title"><Plus size={20} /> Registrar producción</div>
          <Field label="Fecha"><input type="date" value={form.fecha} onChange={e => setForm({ ...form, fecha: e.target.value })} /></Field>
          <Field label="Turno"><select value={form.turno} onChange={e => setForm({ ...form, turno: e.target.value })}><option>Mañana</option><option>Tarde</option><option>Noche</option></select></Field>
          <Field label="Producto"><select value={form.producto} onChange={e => setForm({ ...form, producto: e.target.value })}><option>Gelatina</option><option>Colágeno</option></select></Field>
          <Field label="Kilogramos producidos"><input type="number" min="0" placeholder="Ej: 1250" value={form.kg} onChange={e => setForm({ ...form, kg: e.target.value })} /></Field>
          <Field label="Kilogramos de reproceso" help="Se suma automáticamente a la producción total, pero queda registrado por separado."><input type="number" min="0" placeholder="Ej: 80" value={form.reprocesoKg} onChange={e => setForm({ ...form, reprocesoKg: e.target.value })} /></Field>
          <Field label="Objetivo del turno en kg"><input type="number" min="0" placeholder="Ej: 1400" value={form.objetivoKg} onChange={e => setForm({ ...form, objetivoKg: e.target.value })} /></Field>
          <Field label="Duración del turno en horas"><input type="number" min="0" step="0.5" placeholder="Ej: 8" value={form.duracionHoras} onChange={e => setForm({ ...form, duracionHoras: e.target.value })} /></Field>
          <Field label="Línea o máquina"><input placeholder="Ej: Línea 1" value={form.linea} onChange={e => setForm({ ...form, linea: e.target.value })} /></Field>
          <Field label="Observaciones"><input placeholder="Opcional" value={form.observaciones} onChange={e => setForm({ ...form, observaciones: e.target.value })} /></Field>
          <button className="primary" onClick={addRecord}>Guardar registro</button>
        </Card>

        <div className="charts">
          <Chart title="Producción total por día" icon={<CalendarDays size={20} />} data={totals.porDia} xKey="fecha" lines={["kg", "objetivoKg"]} />
          <Chart title="Producción total por turno" icon={<BarChart3 size={20} />} data={totals.porTurno} xKey="turno" lines={["kg", "objetivoKg"]} />
          <Chart title="Reproceso por día" icon={<RotateCcw size={20} />} data={totals.porDia} xKey="fecha" lines={["reprocesoKg"]} reproceso />
          <Chart title="Velocidad por turno" icon={<Timer size={20} />} data={totals.porTurno} xKey="turno" lines={["velocidad"]} speed />
          <Chart title="Producción total por producto" icon={<BarChart3 size={20} />} data={totals.porProducto} xKey="producto" lines={["kg", "objetivoKg"]} />
        </div>
      </section>

      <Card>
        <div className="card-title">Historial de registros</div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Fecha</th><th>Turno</th><th>Producto</th><th>Línea/Máquina</th><th>Kg producidos</th><th>Kg reproceso</th><th>Kg total</th><th>Objetivo kg</th><th>Horas</th><th>Velocidad</th><th>Eficiencia</th><th>Observaciones</th><th></th></tr></thead>
            <tbody>{records.map(record => {
              const totalKg = getTotalKg(record);
              const eficiencia = calculateEfficiency(totalKg, record.objetivoKg);
              const velocidad = calculateSpeed(totalKg, record.duracionHoras);
              return <tr key={record.id}><td>{record.fecha}</td><td>{record.turno}</td><td>{record.producto}</td><td>{record.linea}</td><td>{formatKg(record.kg)}</td><td><strong>{formatKg(record.reprocesoKg || 0)}</strong></td><td><strong>{formatKg(totalKg)}</strong></td><td>{formatKg(record.objetivoKg)}</td><td>{record.duracionHoras} h</td><td><strong>{formatKgHour(velocidad)}</strong></td><td><strong>{formatPercent(eficiencia)}</strong></td><td>{record.observaciones || "-"}</td><td><button className="delete" onClick={() => deleteRecord(record.id)}><Trash2 size={16} /></button></td></tr>;
            })}</tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function Chart({ title, icon, data, xKey, lines, speed, reproceso }) {
  const formatter = (value, name) => speed ? formatKgHour(value) : formatKg(value);
  return (
    <Card>
      <div className="card-title">{icon} {title}</div>
      <div className="chart-box">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <XAxis dataKey={xKey} />
            <YAxis />
            <Tooltip formatter={formatter} />
            {lines.includes("kg") && <Line type="monotone" dataKey="kg" name="Kg totales" stroke="#000000" strokeWidth={3} dot={{ r: 5 }} />}
            {lines.includes("objetivoKg") && <Line type="monotone" dataKey="objetivoKg" name="Objetivo kg" stroke="#16a34a" strokeWidth={3} dot={{ r: 5 }} />}
            {lines.includes("velocidad") && <Line type="monotone" dataKey="velocidad" name="Velocidad kg/h" stroke="#000000" strokeWidth={3} dot={{ r: 5 }} />}
            {lines.includes("reprocesoKg") && <Line type="monotone" dataKey="reprocesoKg" name="Kg reproceso" stroke="#000000" strokeWidth={3} dot={{ r: 5 }} />}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

createRoot(document.getElementById("root")).render(<App />);
