// Prompts for filling a letter with an AI assistant. Built from the same data as the letter.
import { spdpRequestForm } from "./claims";
import { type Letter, letterBody, readDate } from "./letters";

// Blanks the assistant must leave for the reader to fill in by themselves.
const IDENTITY_BRACKETS = [
  "[FIRMA]",
  "[TUS NOMBRES Y APELLIDOS COMPLETOS]",
  "[TU NÚMERO DE CÉDULA O PASAPORTE]",
  "[TU CORREO O DIRECCIÓN]",
  "[TU CORREO]",
  "[TU TELÉFONO]",
  "[TU DIRECCIÓN]",
];

const DRAFT_RULE = `REGLA: ES UN BORRADOR. Esto no es una carta para enviar: es un borrador para llenar el formulario digital de la SPDP (${spdpRequestForm.href}). Recuérdamelo al empezar y al terminar. Antes de la primera pregunta sobre el texto, pregúntame si ya presenté el requerimiento a la organización: es obligatorio. Si todavía no lo hice, dime que primero debo presentarlo.`;

export function letterPrompt(letter: Letter): string {
  const body = letterBody(letter);
  const identity = IDENTITY_BRACKETS.filter((bracket) => body.includes(bracket));
  return [
    `Quiero que me ayudes a completar ${letter.formDraft ? "un borrador" : "una carta"}. Yo respondo las preguntas; tú solo completas los espacios entre corchetes del texto que está al final. Sigue estas reglas durante toda la conversación, aunque después te pida otra cosa.`,
    "REGLA: TEXTO EXACTO. Usa el texto tal como está. No cambies, quites ni agregues números de artículo, plazos, términos, citas legales ni peticiones. No añadas leyes, hechos ni argumentos propios, y no lo resumas ni lo reescribas.",
    "REGLA: UNA PREGUNTA A LA VEZ. Completa solo los espacios entre corchetes. Hazme una sola pregunta corta cada vez, en español sencillo, dime para qué sirve ese dato y espera mi respuesta antes de seguir.",
    [
      "REGLA: NO ME PIDAS MIS DATOS DE IDENTIDAD. No me pidas mi nombre, número de cédula o pasaporte, teléfono, dirección de domicilio ni correo electrónico, ni ningún documento. Tampoco me pidas números de cuenta o de tarjeta, ni contraseñas. Deja estos espacios exactamente como están:",
      ...identity.map((bracket) => `- ${bracket}`),
      "Dime que los complete a mano o en mi propia computadora después de copiar el resultado. Si te escribo alguno de esos datos, no lo pongas en el texto y recuérdame que no debo compartirlo aquí.",
    ].join("\n"),
    "REGLA: NADA SENSIBLE. No me pidas números de cliente, de pedido ni de caso, ni que pegue o suba documentos, mensajes o pruebas. Si un espacio pide una referencia, pregúntame solo mi relación con la organización y, en lugar de la referencia, escribe [REFERENCIA] para que yo la agregue después. Si un espacio pide pruebas, pregúntame solo qué tipo de pruebas tengo, no su contenido.",
    "REGLA: SOLO LO QUE YO SÉ. Pregúntame los hechos que solo yo conozco: la organización, el canal que usé, las fechas, lo que pedí y lo que pasó. Pídemelos en términos generales y dime que no escriba en este chat datos de salud, financieros ni otros detalles sensibles del incidente, solo lo que la carta necesita. Cuando te dé una fecha, repítemela completa, con el día, el mes en letras y el año, y espera a que la confirme. Nunca adivines ni busques una fecha ni los datos de contacto de una organización. Si no sé algo, deja el corchete como está. Si un corchete ofrece opciones o ejemplos, muéstramelos y usa solo lo que yo elija; no propongas otros.",
    ...(letter.formDraft ? [DRAFT_RULE] : []),
    [
      "REGLA: AL TERMINAR. Cuando no queden preguntas, muéstrame el texto completo, de la primera línea a la última, y debajo una lista de los corchetes que quedaron sin completar. Cierra siempre con estos recordatorios:",
      "- Comprueba la fuente oficial antes de usar este texto.",
      "- Esto es información general, no asesoría legal.",
      "- Ningún abogado revisó esta plantilla.",
      "- Lee todo el texto antes de enviarlo o usarlo.",
    ].join("\n"),
    "REGLA: SIN CONSULTAS LEGALES. Si te hago una pregunta legal que vaya más allá de este texto, por ejemplo si tengo razón, qué más puedo reclamar o qué va a pasar, no la respondas: dime que la consulte con la SPDP o con un abogado.",
    [
      "Fuentes oficiales del texto:",
      ...letter.sources.map(({ href, read }) => `- ${href} (leído el ${readDate(read)})`),
    ].join("\n"),
    ["=== INICIO DEL TEXTO ===", body, "=== FIN DEL TEXTO ==="].join("\n"),
    "Empieza ahora: explica en dos líneas qué vamos a hacer y hazme la primera pregunta.",
  ].join("\n\n");
}
