// Letter templates. The page and the .txt downloads are both generated from this file.
import {
  breachNotice,
  type Claim,
  gazette376,
  lopdp,
  type Source,
  source,
  spdpAmendment,
  spdpReportForm,
  spdpRequestForm,
} from "./claims";

const SITE = "https://www.spdp.gob.ec";

const regulation = source(
  "Reglamento General de la ley",
  `${SITE}/docs/normativa/lopdp/reglamento-general-de-la-ley-organica-de-proteccion-de-datos-personales/`,
  "2026-12-28",
);
const complaintRules = source(
  "Reglamento de denuncias y solicitudes de la SPDP (resolución 2024-0013)",
  `${SITE}/wp-content/uploads/2026/11/13-SPDP-SPDP-2024-0013-R-Reglamento-de-Denuncias-y-Solicitudes.pdf`,
  "2026-12-28",
);
const februaryAmendment = source(
  "Primera reforma de ese reglamento (resolución 2026-0003)",
  `${SITE}/wp-content/uploads/2026/12/SPDP-SPD-2026-0003-R.pdf`,
  "2026-12-28",
);

const administrativeCode = source(
  "Código Orgánico Administrativo (copia publicada por el SERCOP)",
  "https://portal.compraspublicas.gob.ec/sercop/wp-content/uploads/2026/03/COA.pdf",
  "2026-12-28",
);
const constitution = source(
  "Constitución de la República (copia publicada por la Función Judicial)",
  "https://www.funcionjudicial.gob.ec/resources/pdf/normativa/Constitucion-de-la-Republica-del-Ecuador.pdf",
  "2026-12-28",
);

export interface Letter {
  slug: string;
  title: string;
  /** The text is a draft for an online form, not a letter to send. */
  formDraft?: true;
  /** Explanations shown above the letter. */
  notes: Claim[];
  paragraphs: string[];
  sources: [Source, ...Source[]];
}

export const sending: Claim[] = [
  {
    text: "Estas indicaciones valen para las cartas 1 y 2, que van a la organización. Completa los espacios entre corchetes en tu computadora o en papel, sin conexión a este sitio. Usa el canal que la organización haya puesto para ejercer tus derechos; si no encuentras ninguno, entrega la carta por escrito en su dirección oficial y pide una copia con sello y fecha de recepción. No subas la carta con tus datos a ninguna otra página. El reclamo ante la SPDP no se envía así: se presenta en su formulario digital.",
    sources: [lopdp, regulation, spdpAmendment],
  },
  {
    text: "Guarda la solicitud, sus anexos y la respuesta. Si la enviaste por correo o por un formulario web, guarda la copia con la fecha de envío. Si usaste un canal que no estaba previsto para ejercer derechos, consigue además una prueba de que la organización la recibió. La SPDP pide esos documentos si después reclamas por falta de respuesta.",
    sources: [complaintRules],
  },
  {
    text: "Tu solicitud debe llevar tus nombres y apellidos completos, tu número de cédula o pasaporte, una dirección física o electrónica para notificaciones, lo que pides, el derecho que ejerces y un documento que acredite tu identidad. La organización puede pedirte una sola vez, dentro del término de 5 días desde que la recibió, que la aclares o completes. Tienes un término de 10 días desde el día siguiente al aviso, pero responde cuanto antes: si no lo haces, la archivará. Puedes presentar una nueva.",
    sources: [regulation],
  },
  {
    text: "Las cartas 1 y 2 sirven también para instituciones públicas, como el Registro Civil: la ley se aplica a responsables públicos y privados.",
    sources: [lopdp, regulation],
  },
  {
    text: "Los adolescentes mayores de 15 años y menores de 18 pueden ejercer estos derechos directamente. Los menores de 15 años necesitan a su representante legal. La ley no es clara para quien tiene exactamente 15 años: consulta a la SPDP o actúa con tu representante. Si actúas por otra persona, pon los datos de ambas y adjunta el documento que acredita la representación.",
    sources: [lopdp, regulation],
  },
];

const signature = [
  "Atentamente,",
  "",
  "[FIRMA]",
  "[TUS NOMBRES Y APELLIDOS COMPLETOS]",
  "Cédula o pasaporte: [TU NÚMERO DE CÉDULA O PASAPORTE]",
].join("\n");

const heading = [
  "[CIUDAD], [FECHA]",
  "",
  "Señores",
  "[NOMBRE DE LA ORGANIZACIÓN]",
  "[CANAL O DIRECCIÓN OFICIAL DE LA ORGANIZACIÓN]",
].join("\n");

const identification =
  "Yo, [TUS NOMBRES Y APELLIDOS COMPLETOS], con cédula o pasaporte número [TU NÚMERO DE CÉDULA O PASAPORTE], recibo notificaciones en [TU CORREO O DIRECCIÓN].";

export const letters: Letter[] = [
  {
    slug: "acceso-a-mis-datos",
    title: "Carta 1. Pedir acceso a tus datos personales",
    notes: [
      {
        text: "Tienes derecho a obtener gratis, y sin justificar el motivo, acceso a tus datos personales y a la información sobre su tratamiento.",
        sources: [lopdp],
      },
      {
        text: "Para el acceso, la ley fija un plazo de 15 días (artículo 13). Para contestar los requerimientos en general, fija un término de 10 días (artículo 62). La ley no dice cómo se combinan los dos.",
        sources: [lopdp],
      },
      {
        text: "Si no te contestan, una espera prudente antes de acudir a la SPDP es de 15 días hábiles, sin contar el día de la entrega, sábados, domingos ni feriados: así se cumplen los dos tiempos. Es una recomendación de esta guía, no un plazo legal. Si te niegan el pedido, no necesitas esperar.",
        sources: [lopdp, administrativeCode],
      },
    ],
    paragraphs: [
      heading,
      "Asunto: solicitud de acceso a mis datos personales",
      identification,
      "En ejercicio de mi derecho de acceso, previsto en el artículo 13 de la Ley Orgánica de Protección de Datos Personales (LOPDP), solicito acceso gratuito a todos mis datos personales que ustedes tratan y a la información detallada en el artículo 12 de la misma ley, en particular:",
      [
        "1. Qué datos personales míos tienen.",
        "2. Para qué los tratan y con qué base legal.",
        "3. Cuánto tiempo los conservan.",
        "4. De dónde los obtuvieron, si no se los entregué yo.",
        "5. A quién prevén comunicar o transferir mis datos, con qué fines y con qué garantías, y a quién los han comunicado ya (artículo 92 de la Constitución).",
        "6. La identidad y los datos de contacto del responsable del tratamiento y, si lo hay, del delegado de protección de datos.",
      ].join("\n"),
      "Datos que ayudan a ubicar mi información: [RELACIÓN CON LA ORGANIZACIÓN Y UNA REFERENCIA, SI LA CONOCES].",
      "Acompaño un documento que acredita mi identidad. Pido que atiendan esta solicitud dentro del plazo de quince días del artículo 13 de la LOPDP y que me respondan por escrito, en el medio señalado arriba.",
      signature,
    ],
    sources: [lopdp, regulation, constitution],
  },
  {
    slug: "aviso-de-vulneracion",
    title: "Carta 2. Preguntar si una vulneración afectó tus datos",
    notes: [
      {
        text: "Si una vulneración de seguridad conlleva un riesgo para tus derechos, el responsable debe avisarte sin dilación, dentro del término de 3 días desde que conoció el riesgo. La ley tiene tres excepciones: que haya aplicado medidas de protección efectivas, que haya tomado medidas que garanticen que el riesgo no ocurrirá, o que avisar a cada persona exija un esfuerzo desproporcionado, caso en el que debe hacer una comunicación pública. Las dos primeras no las decide la organización sola: la SPDP tiene que calificarlas.",
        sources: [lopdp],
      },
      {
        text: "La ley no obliga a avisarte de todo incidente. Sí puedes preguntar: tienes derecho a presentar requerimientos sobre el cumplimiento de las obligaciones que tengan relación contigo. La organización tiene un término de 10 días para contestar, de forma afirmativa o negativa.",
        sources: [lopdp],
      },
    ],
    paragraphs: [
      heading,
      "Asunto: información y notificación sobre una vulneración de seguridad",
      identification,
      "He conocido lo siguiente sobre un posible incidente de seguridad: [QUÉ CONOCES, CUÁNDO Y POR QUÉ MEDIO].",
      "Con base en los artículos 13, 46 y 62 de la Ley Orgánica de Protección de Datos Personales (LOPDP), solicito que:",
      [
        "1. Me confirmen si hubo una vulneración de la seguridad y si afectó la confidencialidad, la integridad o la disponibilidad de mis datos personales.",
        "2. Si conlleva un riesgo para mis derechos, me la notifiquen como ordena el artículo 46 de la LOPDP, en lenguaje claro y sencillo, con el contenido previsto en los artículos 26 y 28 del Reglamento General y en el artículo 10 de la resolución SPDP-SPD-2026-0040-R, en lo que me concierne: naturaleza de la vulneración, fecha de detección o período estimado, sistemas vulnerados, causa presunta, tipos de datos expuestos o comprometidos, medidas adoptadas y previstas, evaluación del riesgo y recomendaciones para protegerme.",
        "3. Me indiquen en qué fecha tuvieron conocimiento del hecho y si lo notificaron a la Superintendencia de Protección de Datos Personales según el artículo 43 de la LOPDP.",
        "4. Si consideran que aplica una excepción del artículo 46, me indiquen cuál, por qué y, si es la del numeral 1 o 2, si la SPDP la calificó.",
        "5. Me den acceso a mis datos personales que hayan sido afectados (artículo 13 de la LOPDP).",
      ].join("\n"),
      "Acompaño un documento que acredita mi identidad. Pido respuesta por escrito, en el medio señalado arriba, dentro del término de diez días del artículo 62 de la LOPDP y, para el punto 5, dentro del plazo de quince días del artículo 13. Esta petición no aplaza el aviso que corresponda según el artículo 46.",
      signature,
    ],
    sources: [lopdp, regulation, breachNotice],
  },
  {
    slug: "reclamo-spdp",
    title: "Borrador para tu solicitud ante la SPDP",
    formDraft: true,
    notes: [
      {
        text: "Este reclamo (la SPDP lo llama «solicitud») sirve si la organización no te contestó a tiempo, se negó, o su respuesta vulnera tus derechos. Primero tienes que haber hecho tu requerimiento a la organización: el formulario de la SPDP no te deja continuar sin ese paso.",
        sources: [lopdp, februaryAmendment, spdpRequestForm],
      },
      {
        text: "No envíes este texto como carta: no cuenta como presentado. Desde el 24 de septiembre de 2026, las solicitudes se presentan solo por el canal digital de la SPDP. Usa este borrador para llenar su formulario; el sistema genera el documento que debes firmar.",
        sources: [spdpAmendment, gazette376, spdpRequestForm],
      },
      {
        text: "Firma ese documento con firma electrónica. Si no tienes, imprímelo, fírmalo a mano, escanea todas sus páginas y súbelo con una copia de tu cédula. Guarda el original. Tu solicitud queda presentada cuando el sistema la registra y genera la constancia de recepción, que llega a tu correo.",
        sources: [spdpAmendment, spdpRequestForm],
      },
      {
        text: "Si necesitas apoyo para usar el canal digital, la SPDP puede darte asistencia presencial o remota. Esa asistencia no es una entrega en papel.",
        sources: [spdpAmendment],
      },
      {
        text: "Adjunta una copia legible de tu cédula o pasaporte, tu requerimiento original con sus anexos, la prueba de la fecha de envío, la respuesta si la hubo y las demás pruebas. Si usaste un canal que no estaba previsto para ejercer derechos, adjunta también la prueba de que la organización lo recibió. Sin el requerimiento, la SPDP no tramita la solicitud. Si te pide completar o aclarar algo, tienes un término de 5 días hábiles, pero hazlo cuanto antes: si no respondes o la aclaración no es suficiente, la archiva.",
        sources: [complaintRules, administrativeCode, spdpRequestForm],
      },
      {
        text: "Si solo quieres informar de una posible infracción, eso es una denuncia y va en otro formulario de la SPDP. La puede presentar cualquier persona, no sirve para ejercer tus propios derechos y la SPDP decide si inicia o no un procedimiento.",
        sources: [spdpAmendment, spdpReportForm],
      },
    ],
    paragraphs: [
      "Borrador para el formulario de solicitud de la SPDP. No se envía como carta.",
      [
        "1. Quien reclama",
        "Nombres y apellidos: [TUS NOMBRES Y APELLIDOS COMPLETOS]",
        "Cédula o pasaporte: [TU NÚMERO DE CÉDULA O PASAPORTE]",
        "Correo electrónico: [TU CORREO]",
        "Teléfono: [TU TELÉFONO]",
        "Dirección del domicilio: [TU DIRECCIÓN]",
      ].join("\n"),
      [
        "2. Contra quién reclamo",
        "Nombre o razón social: [NOMBRE DE LA ORGANIZACIÓN]",
        "RUC: [RUC DE LA ORGANIZACIÓN]",
        "Correo electrónico: [CORREO DE LA ORGANIZACIÓN]",
        "Teléfono: [TELÉFONO DE LA ORGANIZACIÓN]",
        "Dirección: [DIRECCIÓN DE LA ORGANIZACIÓN]",
      ].join("\n"),
      "3. Hechos\nEl [FECHA DE ENVÍO] presenté a la organización, por [CANAL USADO], un requerimiento en el que pedí: [LO QUE PEDISTE]. La organización lo recibió el [FECHA DE RECEPCIÓN, SI LA SABES]. [ELIGE: No he recibido respuesta / La respuesta llegó fuera de plazo / Se negaron / Su respuesta vulnera mis derechos porque...]",
      "4. Fundamentos de derecho\nArtículos 62, 64 y 76 numeral 3 de la Ley Orgánica de Protección de Datos Personales (LOPDP), artículo 16 de su Reglamento General y artículos 15 y 16 del Reglamento de denuncias y solicitudes de la SPDP (resolución SPDP-SPDP-2024-0013-R y sus reformas). Derechos u obligaciones que considero vulnerados: [POR EJEMPLO: acceso, artículo 13 de la LOPDP; aviso al titular, artículo 46 de la LOPDP].",
      "5. Pruebas\n[COPIA DE MI REQUERIMIENTO Y SUS ANEXOS, PRUEBA DE ENVÍO, PRUEBA DE RECEPCIÓN SI USÉ OTRO CANAL, RESPUESTA SI LA HUBO, OTRAS PRUEBAS]",
      [
        "6. Petición",
        "Solicito que se admita esta solicitud y se notifique al responsable; que se disponga que atienda mi requerimiento: [LO QUE PIDES EN CONCRETO]; que se dicten las medidas correctivas de los artículos 65 y 66 de la LOPDP que correspondan; y que se evalúe si corresponde iniciar el procedimiento sancionador.",
      ].join("\n"),
    ],
    sources: [
      lopdp,
      regulation,
      complaintRules,
      februaryAmendment,
      spdpAmendment,
      gazette376,
      spdpRequestForm,
    ],
  },
];

export const letterBody = ({ paragraphs }: Letter) => paragraphs.join("\n\n");

const readable = new Intl.DateTimeFormat("es-EC", { dateStyle: "long", timeZone: "UTC" });
export const readDate = (iso: string) => readable.format(new Date(iso));

export function letterFile(letter: Letter): string {
  const footer = [
    "--- Fin del texto: no copies lo que sigue ---",
    "Esta plantilla es información general, no asesoría legal, y no la ha revisado un abogado. Adáptala a tu caso y comprueba la fuente oficial antes de usarla.",
    "Licencia: CC BY 4.0.",
    ...letter.sources.map(
      ({ label, href, read }) => `Fuente: ${label}. Leído el ${readDate(read)}.\n${href}`,
    ),
  ];
  return `${letterBody(letter)}\n\n${footer.join("\n")}\n`;
}
