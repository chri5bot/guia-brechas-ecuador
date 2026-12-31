// Weekly news entries. Each one is a sourced claim: date, title, summary, sources, read date,
// confirmation status and a practical action. Do not repeat claims already published in claims.ts.

import { type Source, source, spdpReportForm, spdpRequestForm } from "./claims";

export const FEED_STATUSES = ["confirmado por la entidad", "no confirmado"] as const;
export type FeedStatus = (typeof FEED_STATUSES)[number];

export interface FeedSource {
  name: string;
  href: `https://${string}`;
}

export interface FeedEntry {
  /** ISO date of the news. */
  date: string;
  title: string;
  summary: string;
  sources: [FeedSource, ...FeedSource[]];
  /** ISO date on which the sources were read. */
  read: string;
  status: FeedStatus;
  /** What the reader can do. Must not be empty. */
  action: string;
  /** Official pages named in the action, rendered as external links. */
  actionLinks?: Source[];
}

const extraInspection: FeedSource = {
  name: "Extra, inspección de la SPDP al Registro Civil (31 de diciembre de 2026)",
  href: "https://www.extra.ec/noticia/ecuador/registro-civil-inspeccion-ciberataque-tenia-14-medidas-correctivas-172378.html",
};

const cisaKev: FeedSource = {
  name: "CISA, ocho vulnerabilidades añadidas al catálogo KEV (30 de diciembre de 2026)",
  href: "https://www.cisa.gov/news-events/alerts/2026/12/30/cisa-adds-eight-known-exploited-vulnerabilities-catalog",
};

export const feed: FeedEntry[] = [
  {
    date: "2026-12-31",
    title: "La SPDP inspeccionó el Registro Civil tras el ciberataque del feriado de Navidad",
    summary:
      "El 31 de diciembre de 2026, Extra informó que la Superintendencia de Protección de Datos Personales (SPDP) realizó una inspección en el Registro Civil tras el ciberataque del feriado de Navidad, para identificar posibles incumplimientos, vulnerabilidades y nuevas medidas correctivas. Según el intendente general de Control y Sanción de la SPDP, citado por la prensa, el informe podría estar en los próximos meses. El mismo funcionario indicó que el Registro Civil ya tenía 14 medidas correctivas dispuestas tras una investigación iniciada en mayo de 2026, y que el procedimiento sancionatorio está en fase final, lo que no implica todavía una sanción. En mayo de 2026, portales de monitoreo reportaron una posible venta de datos biométricos; esa venta no está confirmada y la entidad no la reconoció.",
    sources: [extraInspection],
    read: "2026-12-31",
    status: "confirmado por la entidad",
    action:
      "Desconfía de llamadas o mensajes que se hagan pasar por el Registro Civil y no entregues códigos ni fotos de tu cédula. Puedes presentar una solicitud o una denuncia ante la SPDP:",
    actionLinks: [
      source(spdpRequestForm.label, spdpRequestForm.href, "2026-12-31"),
      source(spdpReportForm.label, spdpReportForm.href, "2026-12-31"),
    ],
  },
  {
    date: "2026-12-30",
    title:
      "CISA agregó fallas de VMware vCenter y PaperCut a su catálogo de vulnerabilidades explotadas",
    summary:
      "El 30 de diciembre de 2026, CISA agregó a su catálogo de vulnerabilidades explotadas activamente (KEV) una falla de inyección de comandos en Broadcom VMware vCenter (CVE-2026-149566) y varias de PaperCut NG/MF (CVE-2026-94182, CVE-2026-160616, CVE-2026-160618 y CVE-2026-160619). Ese software es común en empresas e instituciones.",
    sources: [cisaKev],
    read: "2026-12-31",
    status: "confirmado por la entidad",
    action:
      "Si administras sistemas en una pyme o en un equipo de TI, aplica las actualizaciones del fabricante cuanto antes, no expongas vCenter ni la consola de PaperCut a Internet y revisa los accesos.",
  },
];

export const feedClaimSources = (entry: FeedEntry): [Source, ...Source[]] => {
  const [first, ...rest] = entry.sources;
  return [
    source(first.name, first.href, entry.read),
    ...rest.map(({ name, href }) => source(name, href, entry.read)),
  ];
};
