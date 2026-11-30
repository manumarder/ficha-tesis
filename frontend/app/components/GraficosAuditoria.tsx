"use client";

import React, { useMemo } from "react";
import type { ProductoAuditado } from "../services/api";

interface GraficosProps {
  ofertasRealesGlobales: ProductoAuditado[];
  alertasTrampaGlobales: ProductoAuditado[];
  supermercadoSeleccionado: string;
  onSeleccionarSupermercado: (supermercado: string) => void;
}

const COLORES_CADENA: Record<string, { fill: string; badge: string; text: string }> = {
  Carrefour: { fill: "#047857", badge: "bg-emerald-50 border-emerald-300", text: "text-emerald-800" }, // Verde bosque intenso
  Día: { fill: "#10b981", badge: "bg-emerald-50 border-emerald-200", text: "text-emerald-700" },       // Verde esmeralda vibrante
  Dia: { fill: "#10b981", badge: "bg-emerald-50 border-emerald-200", text: "text-emerald-700" },
  "Depot Express": { fill: "#34d399", badge: "bg-teal-50 border-teal-200", text: "text-teal-700" },   // Verde menta medio
  Depot: { fill: "#34d399", badge: "bg-teal-50 border-teal-200", text: "text-teal-700" },
  Delimart: { fill: "#6ee7b7", badge: "bg-emerald-50/70 border-emerald-200", text: "text-emerald-700" }, // Verde agua suave
  DeliMart: { fill: "#6ee7b7", badge: "bg-emerald-50/70 border-emerald-200", text: "text-emerald-700" },
};

function getColor(nombre: string) {
  return (
    COLORES_CADENA[nombre] || {
      fill: "#a7f3d0",
      badge: "bg-emerald-50 border-emerald-200",
      text: "text-emerald-700",
    }
  );
}
export function GraficoDonutOfertasReales({
  ofertasRealesGlobales,
  supermercadoSeleccionado,
  onSeleccionarSupermercado,
}: Omit<GraficosProps, "alertasTrampaGlobales">) {
  const datos = useMemo(() => {
    const conteo: Record<string, number> = {};
    ofertasRealesGlobales.forEach((p) => {
      const sup = p.supermercado || "Otros";
      conteo[sup] = (conteo[sup] || 0) + 1;
    });

    const total = ofertasRealesGlobales.length;
    return Object.entries(conteo)
      .map(([nombre, cantidad]) => ({
        nombre,
        cantidad,
        porcentaje: total > 0 ? (cantidad / total) * 100 : 0,
      }))
      .sort((a, b) => b.cantidad - a.cantidad);
  }, [ofertasRealesGlobales]);

  const totalOfertas = ofertasRealesGlobales.length;

  // Cálculo de arcos SVG para el Donut
  const size = 210;
  const strokeWidth = 34;
  const center = size / 2;
  const radius = center - strokeWidth / 2;
  const circumference = 2 * Math.PI * radius;

  let acumuladoPorcentaje = 0;

  const handleToggle = (nombre: string) => {
    if (supermercadoSeleccionado.toLowerCase() === nombre.toLowerCase()) {
      onSeleccionarSupermercado("");
    } else {
      onSeleccionarSupermercado(nombre);
    }
  };

  if (totalOfertas === 0) return null;

  const topDos = datos.slice(0, 2);
  const sumaTopDos = topDos.reduce((acc, item) => acc + item.porcentaje, 0);

  return (
    <div className="mb-8 rounded-[2rem] border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 border-b border-slate-100 pb-5">
        <div>
          <p className="text-[0.65rem] font-bold uppercase tracking-[0.25em] text-emerald-600">
            Distribución de Mercado · Semáforo Verde
          </p>
          <h3 className="mt-1 text-lg sm:text-xl font-bold text-slate-950">
            {topDos.length >= 2
              ? `${topDos[0].nombre} y ${topDos[1].nombre} concentran el ${sumaTopDos.toFixed(0)}% de las Ofertas Reales`
              : "Participación de Ofertas Reales por Supermercado"}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Hacé clic en un sector o cadena para prefiltrar las fichas de productos abajo.
          </p>
        </div>

        {supermercadoSeleccionado && (
          <button
            type="button"
            onClick={() => onSeleccionarSupermercado("")}
            className="self-start inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 px-3 py-1.5 text-xs font-semibold transition-colors"
          >
            ✕ Quitar filtro ({supermercadoSeleccionado})
          </button>
        )}
      </div>

      <div className="mt-6 grid gap-8 md:grid-cols-[240px_1fr] items-center">
        {/* SVG Donut Interactivo */}
        <div className="relative mx-auto flex items-center justify-center">
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90 overflow-visible">
            {datos.map((item) => {
              const dashArray = (item.porcentaje / 100) * circumference;
              const dashOffset = -((acumuladoPorcentaje / 100) * circumference);
              acumuladoPorcentaje += item.porcentaje;

              const isSelected =
                supermercadoSeleccionado.toLowerCase() === item.nombre.toLowerCase();
              const isDimmed = supermercadoSeleccionado !== "" && !isSelected;
              const color = getColor(item.nombre).fill;

              return (
                <circle
                  key={item.nombre}
                  r={radius}
                  cx={center}
                  cy={center}
                  fill="transparent"
                  stroke={color}
                  strokeWidth={isSelected ? strokeWidth + 6 : strokeWidth}
                  strokeDasharray={`${Math.max(dashArray - 2, 0)} ${circumference}`}
                  strokeDashoffset={dashOffset}
                  onClick={() => handleToggle(item.nombre)}
                  style={{
                    opacity: isDimmed ? 0.35 : 1,
                    transition: "all 0.25s ease",
                    cursor: "pointer",
                  }}
                >
                  <title>{`${item.nombre}: ${item.cantidad} ofertas (${item.porcentaje.toFixed(1)}%)`}</title>
                </circle>
              );
            })}
          </svg>

          {/* Centro del Donut */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-2xl font-extrabold text-slate-950">{totalOfertas}</span>
            <span className="text-[0.65rem] font-semibold uppercase tracking-wider text-slate-400">
              Ofertas Reales
            </span>
          </div>
        </div>

        {/* Leyenda Interactiva */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {datos.map((item) => {
            const isSelected =
              supermercadoSeleccionado.toLowerCase() === item.nombre.toLowerCase();
            const colorObj = getColor(item.nombre);

            return (
              <button
                key={item.nombre}
                type="button"
                onClick={() => handleToggle(item.nombre)}
                className={`flex items-center justify-between rounded-2xl border p-4 text-left transition-all duration-150 ${
                  isSelected
                    ? "border-emerald-500 bg-emerald-50/50 ring-2 ring-emerald-200 shadow-sm"
                    : "border-slate-200 bg-slate-50/50 hover:bg-white hover:border-slate-300"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className="h-3.5 w-3.5 rounded-full shrink-0"
                    style={{ backgroundColor: colorObj.fill }}
                  />
                  <div>
                    <p className="text-sm font-bold text-slate-900">{item.nombre}</p>
                    <p className="text-xs text-slate-500">{item.cantidad} artículos</p>
                  </div>
                </div>
                <span className="text-base font-extrabold text-slate-950">
                  {item.porcentaje.toFixed(1)}%
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function GraficoBarrasOfertasTrampa({
  alertasTrampaGlobales,
  supermercadoSeleccionado,
  onSeleccionarSupermercado,
}: Omit<GraficosProps, "ofertasRealesGlobales">) {
  const datos = useMemo(() => {
    const conteo: Record<string, number> = {};
    alertasTrampaGlobales.forEach((p) => {
      const sup = p.supermercado || "Otros";
      conteo[sup] = (conteo[sup] || 0) + 1;
    });

    return Object.entries(conteo)
      .map(([nombre, cantidad]) => ({ nombre, cantidad }))
      .sort((a, b) => b.cantidad - a.cantidad);
  }, [alertasTrampaGlobales]);

  const maxValor = useMemo(
    () => Math.max(...datos.map((d) => d.cantidad), 1),
    [datos]
  );

  const handleToggle = (nombre: string) => {
    if (supermercadoSeleccionado.toLowerCase() === nombre.toLowerCase()) {
      onSeleccionarSupermercado("");
    } else {
      onSeleccionarSupermercado(nombre);
    }
  };

  if (datos.length === 0) return null;

  const lider = datos[0];

  return (
    <div className="mb-8 rounded-[2rem] border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 border-b border-slate-100 pb-5">
        <div>
          <p className="text-[0.65rem] font-bold uppercase tracking-[0.25em] text-rose-600">
            Control Pericial · Semáforo Rojo
          </p>
          <h3 className="mt-1 text-lg sm:text-xl font-bold text-slate-950">
            {lider.nombre} encabeza la detección de Ofertas Trampa con {lider.cantidad}{" "}
            {lider.cantidad === 1 ? "producto" : "productos"}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Aumentos de precio de lista base &gt;5% previo al anuncio. Hacé clic en una barra para auditar sus fichas.
          </p>
        </div>

        {supermercadoSeleccionado && (
          <button
            type="button"
            onClick={() => onSeleccionarSupermercado("")}
            className="self-start inline-flex items-center gap-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-3 py-1.5 text-xs font-semibold transition-colors"
          >
            ✕ Quitar filtro ({supermercadoSeleccionado})
          </button>
        )}
      </div>

      {/* Barras Horizontales Interactivas */}
      <div className="mt-6 space-y-4">
        {datos.map((item) => {
          const anchoPct = Math.max((item.cantidad / maxValor) * 100, 6);
          const isSelected =
            supermercadoSeleccionado.toLowerCase() === item.nombre.toLowerCase();
          const isDimmed = supermercadoSeleccionado !== "" && !isSelected;

          return (
            <button
              key={item.nombre}
              type="button"
              onClick={() => handleToggle(item.nombre)}
              style={{ opacity: isDimmed ? 0.45 : 1 }}
              className={`group w-full rounded-2xl border p-3.5 text-left transition-all duration-200 ${
                isSelected
                  ? "border-rose-500 bg-rose-50/40 ring-2 ring-rose-200"
                  : "border-slate-100 bg-slate-50/60 hover:border-rose-200 hover:bg-white"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-bold text-slate-900 group-hover:text-rose-700 transition-colors">
                  {item.nombre}
                </span>
                <span className="text-xs font-extrabold text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-200">
                  {item.cantidad} {item.cantidad === 1 ? "prod." : "prod."}
                </span>
              </div>

              <div className="h-4 w-full overflow-hidden rounded-full bg-slate-200/70">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-orange-500 to-rose-600 transition-all duration-500 group-hover:brightness-110"
                  style={{ width: `${anchoPct}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}