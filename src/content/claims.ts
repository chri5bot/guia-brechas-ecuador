// Every factual statement on the site lives here with the sources it was read from.

export interface Source {
  label: string;
  href: `https://${string}`;
  /** ISO date on which the page was read. */
  read: string;
}

export interface Claim {
  text: string;
  sources: [Source, ...Source[]];
}

export interface Section {
  title: string;
  claims: Claim[];
}

export const source = (label: string, href: Source["href"], read: string): Source => ({
  label,
  href,
  read,
});

const notice27 = source(
  "Registro Civil, comunicado del 27 de diciembre (publicado como imagen)",
  "https://www.registrocivil.gob.ec/registro-civil-del-ecuador-activa-protocolos-de-emergencia-ante-ataque-cibernetico-y-adopta-medidas-para-la-atencion-ciudadana/",
  "2026-12-28",
);
const notice28 = source(
  "Registro Civil, comunicado del 28 de diciembre (publicado como imagen)",
  "https://www.registrocivil.gob.ec/el-registro-civil-del-ecuador-descarta-la-vulneracion-de-datos-de-los-ciudadanos/",
  "2026-12-28",
);
export const lopdp = source(
  "Ley Orgánica de Protección de Datos Personales (texto de la SPDP, reformado el 22 de mayo de 2026)",
  "https://www.spdp.gob.ec/docs/normativa/lopdp/lopdp/",
  "2026-12-28",
);
export const breachNotice = source(
  "SPDP, resolución 2026-0040 sobre notificación de vulneraciones",
  "https://www.spdp.gob.ec/wp-content/uploads/2026/10/SPDP-SPD-2026-0040-r.pdf",
  "2026-12-28",
);
const brechas = source("brechas.ec", "https://brechas.ec", "2026-12-28");
const ecucert = source(
  "EcuCERT de Arcotel, contra la suplantación de identidad",
  "https://www.ecucert.gob.ec/protocolo-de-seguridad-para-evitar-la-suplantacion-de-identidad/",
  "2026-12-28",
);
const fiscaliaHowTo = source(
  "Fiscalía, cómo hacer una denuncia",
  "https://www.fiscalia.gob.ec/como-hacer-una-denuncia/",
  "2026-12-28",
);
const creditRegistry = source(
  "Superintendencia de Bancos, Registro de Datos Crediticios",
  "https://www.superbancos.gob.ec/bancos/registro-de-datos-crediticios/",
  "2026-12-28",
);
const bankingHome = source(
  "Superintendencia de Bancos, portada",
  "https://www.superbancos.gob.ec/bancos/",
  "2026-12-28",
);
const bankingClaims = source(
  "Superintendencia de Bancos, consultas y reclamos",
  "https://www.superbancos.gob.ec/bancos/consultas-y-reclamos/",
  "2026-12-28",
);
const mintel = source(
  "Ministerio de Telecomunicaciones, sobre phishing",
  "https://www.telecomunicaciones.gob.ec/gobierno-del-ecuador-previene-a-la-ciudadania-sobre-phishing/",
  "2026-12-28",
);
const simSwapping = source(
  "Expreso, SIM swapping: pasos a seguir",
  "https://www.expreso.ec/ciencia-y-tecnologia/victima-sim-swapping-pasos-seguir-245155.html",
  "2026-12-28",
);
const fiscaliaService = source(
  "Fiscalía, recepción de denuncias de delitos comunes",
  "https://www.fiscalia.gob.ec/recepcion-de-denuncias-de-delitos-comunes/",
  "2026-12-28",
);
const bankingComplaints = source(
  "Superintendencia de Bancos, reclamos",
  "https://www.superbancos.gob.ec/bancos/reclamos/",
  "2026-12-28",
);
const bankingDefender = source(
  "Superintendencia de Bancos, Defensor del Cliente",
  "https://www.superbancos.gob.ec/bancos/defensor-del-cliente/",
  "2026-12-28",
);
const arcotelRule = source(
  "Arcotel, resolución 2025-0126 sobre reclamos a operadoras",
  "https://www.arcotel.gob.ec/wp-content/uploads/2025/08/resolucion_reforma_norma_de_condiciones_generalessigned_signed1-signed-signed.pdf",
  "2026-12-28",
);
const ecucertAlert = source(
  "EcuCERT, alerta sobre suplantación del Registro Civil (2025)",
  "https://www.ecucert.gob.ec/wp-content/uploads/2025/10/AL-2025-055-Aviso-de-seguridad-suplantacion-Registro-Civil.pdf",
  "2026-12-28",
);
const seps = source(
  "Superintendencia de Economía Popular y Solidaria",
  "https://www.seps.gob.ec/soy-el-primer-escudo-tu-seguridad-empieza-en-ti/",
  "2026-12-28",
);
const biometricRule = source(
  "SPDP, resolución 2026-0039 sobre datos biométricos",
  "https://www.spdp.gob.ec/wp-content/uploads/2026/10/SPDP-SPD-2026-0039-R-Norma-General-para-el-Tratamiento-de-Datos-Biometricos-signed.pdf",
  "2026-12-28",
);
const incibe = source(
  "INCIBE (España), guía sobre suplantación de identidad",
  "https://www.incibe.es/sites/default/files/2024-03/guia-suplantacion-de-identidad-en-el-ambito-del-menor.pdf",
  "2026-12-28",
);
const civilRegistry = source(
  "Registro Civil, sitio oficial",
  "https://www.registrocivil.gob.ec/",
  "2026-12-28",
);
const spdpHome = source("SPDP, sitio oficial", "https://www.spdp.gob.ec/", "2026-12-28");
export const spdpAmendment = source(
  "SPDP, resolución 2026-0038 sobre denuncias y solicitudes",
  "https://www.spdp.gob.ec/wp-content/uploads/2026/10/SPSP-SPD-2026-0038-R-Reforma-Reglamento-de-Tramites-y-Denuncias-signed.pdf",
  "2026-12-28",
);
export const gazette376 = source(
  "Registro Oficial 376, 24 de septiembre de 2026 (índice)",
  "https://www.registroficial.gob.ec/registro-oficial-no-376-16/",
  "2026-12-28",
);
export const spdpRequestForm = source(
  "SPDP, formulario de solicitud",
  "https://servicios.spdp.gob.ec/solicitud",
  "2026-12-28",
);
export const spdpReportForm = source(
  "SPDP, formulario de denuncia",
  "https://servicios.spdp.gob.ec/denuncia",
  "2026-12-28",
);
const hibp = source(
  "Have I Been Pwned, preguntas frecuentes (en inglés)",
  "https://haveibeenpwned.com/FAQs",
  "2026-12-28",
);

const fiscaliaClaim: Claim = {
  text: "Denunciar en la Fiscalía es gratuito y no necesitas abogado. Lleva tu cédula y ten a mano un correo electrónico y un teléfono; si no tienes cédula, pregunta en la Fiscalía qué documento aceptan. Si no es un delito flagrante, acude al SAI de la Fiscalía y denuncia de forma oral o escrita. Si es flagrante, acude a la Unidad de Flagrancia más cercana.",
  sources: [fiscaliaHowTo, fiscaliaService],
};

export const home: Section[] = [
  {
    title: "Incidente en el Registro Civil",
    claims: [
      {
        text: "El 27 de diciembre de 2026 el Registro Civil informó de un ataque cibernético ocurrido el 26 de diciembre. El 28 de diciembre de 2026 informó que, según su análisis, los datos personales de los ciudadanos no han sido vulnerados. Esta guía no confirma ni descarta esa conclusión.",
        sources: [notice27, notice28],
      },
    ],
  },
  {
    title: "Qué informó sobre los datos",
    claims: [
      {
        text: "Según el comunicado del 28 de diciembre, el análisis de los equipos del Registro Civil y del Comando de Ciberdefensa de las Fuerzas Armadas no identificó una duplicación de las bases de datos.",
        sources: [notice28],
      },
      {
        text: "En ese comunicado el Registro Civil indicó que mantiene acciones de monitoreo y que sus equipos siguen trabajando para restablecer los servicios.",
        sources: [notice28],
      },
      {
        text: "Para la ley de datos personales, una vulneración de seguridad no es solo una filtración: también puede afectar la integridad o la disponibilidad de los datos.",
        sources: [lopdp, breachNotice],
      },
    ],
  },
  {
    title: "Qué informó sobre el ataque y los servicios",
    claims: [
      {
        text: "El 27 de diciembre el Registro Civil informó que, en la madrugada del sábado 26 de diciembre, un ataque cibernético afectó el funcionamiento de sus sistemas y sus servicios, y que presentó una denuncia ante la Fiscalía.",
        sources: [notice27],
      },
      {
        text: "El 27 de diciembre informó también que suspendió temporalmente la emisión de cédulas, pasaportes y demás servicios registrales, en Ecuador y en los consulados. Indicó que la Agencia Virtual estaba inhabilitada y que seguían activas las inscripciones de nacimientos y defunciones.",
        sources: [notice27],
      },
      {
        text: "El 27 de diciembre el Registro Civil anunció que extendía la vigencia de las cédulas de identidad caducadas hasta el 31 de enero de 2027. Confirma con la entidad que hará tu trámite si acepta tu documento.",
        sources: [notice27],
      },
    ],
  },
  {
    title: "Registro de incidentes",
    claims: [
      {
        text: "brechas.ec es un registro ciudadano, parcial y no oficial, de casos en Ecuador. Según el propio sitio, distingue los casos confirmados de los que no tienen confirmación oficial.",
        sources: [brechas],
      },
    ],
  },
];

export const today: Section[] = [
  {
    title: "Cédula e identidad",
    claims: [
      {
        text: "No dejes copias de tu cédula sin cuidado ni en manos de personas extrañas.",
        sources: [ecucert],
      },
      {
        text: "Desconfía de los mensajes inesperados, verifica quién te escribe y no compartas datos personales por canales no oficiales.",
        sources: [mintel],
      },
      {
        text: "Puedes revisar gratis tu reporte de datos crediticios en la Superintendencia de Bancos y ver si hay deudas que no reconozcas. Con cédula, regístrate en su sitio oficial, confirma tu correo y sube solo allí las imágenes de ambos lados de la cédula y una foto tuya sosteniéndola; la activación puede tardar hasta 48 horas hábiles. Con pasaporte o RUC, la activación es presencial.",
        sources: [creditRegistry, bankingHome],
      },
      fiscaliaClaim,
      {
        text: "Puedes preguntar si una institución o empresa trata tus datos personales y pedir gratis acceso a tus datos y a la información sobre su uso, sin explicar el motivo.",
        sources: [lopdp],
      },
    ],
  },
  {
    title: "Teléfono y SIM",
    claims: [
      {
        text: "Si tu teléfono pierde la señal sin razón aparente, podría tratarse de un cambio de SIM que no autorizaste (SIM swapping). Según los especialistas que cita Expreso, conviene llamar a tu operadora para bloquear la línea, avisar a tu banco y cambiar tus contraseñas.",
        sources: [simSwapping, mintel],
      },
      {
        text: "Pregunta a tu operadora si ofrece un PIN de seguridad para impedir cambios de SIM sin tu autorización. Expreso lo incluye entre sus recomendaciones.",
        sources: [simSwapping],
      },
      {
        text: "Si alguien contrató un servicio de telecomunicaciones a tu nombre, reclama primero a la operadora y guarda el número de caso. Si no lo resuelve, puedes acudir a Arcotel y también a la Defensoría del Pueblo. Denuncia además en la Fiscalía, sin esperar la respuesta de la operadora.",
        sources: [arcotelRule, ecucert],
      },
    ],
  },
  {
    title: "Bancos y tarjetas",
    claims: [
      {
        text: "No entregues contraseñas ni códigos de verificación que te pidan en llamadas, correos o mensajes inesperados. Si tienes dudas, comunícate con tu banco por un canal oficial.",
        sources: [ecucertAlert, mintel],
      },
      {
        text: "Si ves un débito o un cargo que no autorizaste, avisa de inmediato a tu banco y presenta un reclamo allí. Según la Superintendencia de Bancos, el banco tiene hasta 15 días para resolverlo si la operación fue en el país y hasta 40 si fue internacional.",
        sources: [bankingComplaints],
      },
      {
        text: "Cada entidad del sistema financiero nacional debe tener un Defensor del Cliente independiente. Su mediación es gratuita para ti. Puedes acudir si la entidad no te respondió a tiempo.",
        sources: [bankingDefender, bankingComplaints],
      },
      {
        text: "También puedes reclamar ante la Superintendencia de Bancos, con un formulario gratuito, si ella supervisa a tu entidad. La Superintendencia estima que el trámite puede durar entre 4 y 6 meses; ese tiempo no es un plazo para presentar el reclamo.",
        sources: [bankingComplaints, bankingClaims],
      },
    ],
  },
  {
    title: "Correo y contraseñas",
    claims: [
      {
        text: "Usa frases largas como contraseña, no uses la misma del correo en tu banco y activa el doble factor (2FA) siempre que puedas.",
        sources: [seps],
      },
      {
        text: "Para el doble factor, Expreso recomienda usar una app de autenticación y no depender solo de los códigos por SMS.",
        sources: [simSwapping],
      },
      {
        text: "No hagas clic rápido en los enlaces. Si crees que entregaste tus datos por error, avisa de inmediato a la entidad: reportar a tiempo puede detener un fraude.",
        sources: [seps],
      },
    ],
  },
  {
    title: "Datos biométricos",
    claims: [
      {
        text: "Las huellas dactilares, el rostro y el iris pueden servir para identificarte. La ley trata los datos biométricos como datos sensibles.",
        sources: [lopdp, biometricRule],
      },
      {
        text: "Alguien podría usar fotos tuyas para crear un perfil falso. Cuida lo que publicas y protege tus cuentas con contraseñas distintas y doble factor.",
        sources: [incibe, seps],
      },
    ],
  },
];

export const officialLinks: Section[] = [
  {
    title: "Registro Civil",
    claims: [
      {
        text: "El Registro Civil pidió estar atentos a sus canales oficiales para conocer los avances y la reanudación de los servicios.",
        sources: [notice27, civilRegistry],
      },
    ],
  },
  {
    title: "Superintendencia de Protección de Datos Personales (SPDP)",
    claims: [
      {
        text: "La SPDP supervisa el cumplimiento de la ley de protección de datos, emite normas, atiende consultas y resuelve reclamos.",
        sources: [lopdp, spdpHome],
      },
      {
        text: "Desde el 24 de septiembre de 2026, las denuncias y solicitudes ante la SPDP se presentan solo por su canal digital, con firma electrónica. Si no tienes, puedes firmar a mano el documento que genera el sistema, escanearlo y subirlo. Una denuncia informa de una posible infracción; una solicitud pide proteger tus propios derechos y exige haber acudido antes a la organización.",
        sources: [spdpAmendment, gazette376, spdpRequestForm, spdpReportForm],
      },
    ],
  },
  {
    title: "Fiscalía General del Estado",
    claims: [fiscaliaClaim],
  },
  {
    title: "Servicio externo opcional: Have I Been Pwned",
    claims: [
      {
        text: "Si decides usarlo, escribirás tu correo en un servicio de terceros, en inglés, que lo busca en las filtraciones que tiene registradas. No las cubre todas: el resultado no confirma ni descarta que tu cédula haya sido expuesta.",
        sources: [hibp],
      },
    ],
  },
];
