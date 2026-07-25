"use client";

import Link from "next/link";
import { useT } from "@/lib/i18n";

/**
 * Política de privacidad pública, en el idioma activo de la app.
 *
 * Google Play exige una URL accesible sin iniciar sesión, tanto en la ficha de
 * la app como dentro de ella. Los datos entre [corchetes] deben completarse
 * antes de publicar.
 */
const ACTUALIZADO = { es: "25 de julio de 2026", en: "25 July 2026" };

const TEXTOS = {
  es: {
    titulo: "Política de privacidad",
    cabecera: (fecha: string) => `Última actualización: ${fecha} · Responsable: [NOMBRE O RAZÓN SOCIAL] · Contacto:`,
    s1: "1. Resumen para padres y madres",
    s1items: [
      "Memoria Kids se puede usar sin registro y sin conexión.",
      "No pedimos nombre real, edad, correo, teléfono ni ubicación de los niños.",
      "No mostramos publicidad ni hay compras dentro de la app.",
      "No usamos rastreadores publicitarios ni vendemos datos a terceros.",
      "Si se crea un jugador en línea, solo se guarda un apodo elegido libremente y su progreso de juego.",
    ],
    s2: "2. Qué datos se tratan",
    th: ["Dato", "Para qué", "Dónde se guarda"],
    filas: [
      [
        "Progreso del juego (puntos, nivel, monedas, logros, misiones, compras)",
        "Que el niño no pierda su avance",
        "En el dispositivo. También en nuestro servidor si se registró un jugador",
      ],
      ["Apodo elegido por el jugador", "Identificar la partida y mostrar el ranking", "En nuestro servidor (solo si se registra)"],
      ["Preferencias (sonido, música, modo oscuro, idioma, límite de tiempo)", "Recordar la configuración", "Solo en el dispositivo"],
      [
        "Datos técnicos mínimos de las peticiones (dirección IP en registros del servidor)",
        "Funcionamiento y seguridad del servicio",
        "Registros del servidor, durante [30] días",
      ],
    ],
    noRecogemos:
      "No recogemos: nombre real, apellidos, fecha de nacimiento, dirección, fotos, contactos, micrófono, cámara, ubicación ni identificadores publicitarios.",
    s3: "3. Menores de edad",
    s3p1:
      "Esta aplicación está pensada para niños de 4 a 10 años y cumple la Política para Familias de Google Play. Por eso pedimos un apodo inventado y nunca el nombre real, y lo advertimos en la pantalla de registro para que sea un adulto quien lo elija. El apodo es visible para otros jugadores en el ranking.",
    s3p2:
      "No hay chat, mensajes, ni ninguna forma de contacto entre usuarios. No hay contenido generado por usuarios más allá del apodo.",
    s4: "4. Base legal y derechos",
    s4p1:
      "Tratamos los datos con el consentimiento del titular de la patria potestad, que es quien debe crear el jugador. Puedes ejercer los derechos de acceso, rectificación, supresión, limitación, oposición y portabilidad escribiendo a [CORREO DE CONTACTO].",
    s4p2:
      "Borrado inmediato sin escribirnos: en la app, Configuración → Restablecer progreso borra los datos del jugador en el dispositivo. Para eliminar también su apodo y progreso de nuestro servidor, escríbenos indicando el apodo y lo borramos en un máximo de [30] días.",
    s5: "5. Con quién se comparten",
    s5p:
      "Con nadie con fines comerciales. Solo con los proveedores necesarios para que la app funcione: alojamiento web y base de datos ([PROVEEDOR DE HOSTING] y [PROVEEDOR DE BASE DE DATOS]), que actúan como encargados del tratamiento y no usan los datos para fines propios. No usamos herramientas de analítica ni de publicidad.",
    s6: "6. Seguridad y conservación",
    s6p:
      "Las comunicaciones viajan cifradas (HTTPS) y el acceso administrativo está protegido con contraseña. El progreso se conserva mientras el jugador siga activo; si un jugador no se usa durante [24] meses, sus datos se eliminan.",
    s7: "7. Cambios",
    s7p:
      "Si cambiamos esta política, actualizaremos la fecha del encabezado y, si el cambio es relevante, lo avisaremos dentro de la aplicación.",
    aviso:
      "⚠️ Borrador de trabajo: complete los campos entre corchetes y haga que un profesional revise el texto antes de publicar la app, especialmente por tratarse de una aplicación dirigida a menores.",
  },
  en: {
    titulo: "Privacy policy",
    cabecera: (fecha: string) => `Last updated: ${fecha} · Data controller: [NAME OR COMPANY] · Contact:`,
    s1: "1. Summary for parents",
    s1items: [
      "Memoria Kids can be used without signing up and without an internet connection.",
      "We never ask for a child's real name, age, email, phone number or location.",
      "There are no adverts and no in-app purchases.",
      "We don't use advertising trackers and we don't sell data to third parties.",
      "If an online player is created, we only store a freely chosen nickname and their game progress.",
    ],
    s2: "2. What data we handle",
    th: ["Data", "What for", "Where it is stored"],
    filas: [
      [
        "Game progress (points, level, coins, awards, missions, purchases)",
        "So the child doesn't lose their progress",
        "On the device. Also on our server if a player signed up",
      ],
      ["Nickname chosen by the player", "To identify the game and show the leaderboard", "On our server (only if they sign up)"],
      ["Preferences (sound, music, dark mode, language, time limit)", "To remember the settings", "On the device only"],
      [
        "Minimal technical request data (IP address in server logs)",
        "Service operation and security",
        "Server logs, for [30] days",
      ],
    ],
    noRecogemos:
      "We do not collect: real name, surname, date of birth, address, photos, contacts, microphone, camera, location or advertising identifiers.",
    s3: "3. Children",
    s3p1:
      "This app is designed for children aged 4 to 10 and follows Google Play's Families Policy. That's why we ask for a made-up nickname and never a real name, and we say so on the sign-up screen so that an adult chooses it. The nickname is visible to other players on the leaderboard.",
    s3p2:
      "There is no chat, no messaging and no way for users to contact each other. There is no user-generated content beyond the nickname.",
    s4: "4. Legal basis and your rights",
    s4p1:
      "We process data with the consent of the holder of parental responsibility, who is the person who should create the player. You can exercise your rights of access, rectification, erasure, restriction, objection and portability by writing to [CONTACT EMAIL].",
    s4p2:
      "Immediate deletion without contacting us: in the app, Settings → Reset progress erases the player's data on the device. To also delete their nickname and progress from our server, write to us with the nickname and we will delete it within [30] days.",
    s5: "5. Who we share it with",
    s5p:
      "Nobody for commercial purposes. Only with the providers needed to run the app: web hosting and database ([HOSTING PROVIDER] and [DATABASE PROVIDER]), who act as data processors and do not use the data for their own purposes. We use no analytics or advertising tools.",
    s6: "6. Security and retention",
    s6p:
      "Communications are encrypted (HTTPS) and administrative access is password protected. Progress is kept while the player stays active; if a player is unused for [24] months, their data is deleted.",
    s7: "7. Changes",
    s7p:
      "If we change this policy we will update the date in the header and, if the change is significant, we will announce it inside the app.",
    aviso:
      "⚠️ Working draft: fill in the bracketed fields and have a professional review the text before publishing the app, especially as it targets children.",
  },
};

export default function PrivacidadPage() {
  const { t, locale } = useT();
  const x = TEXTOS[locale];

  return (
    <main className="mx-auto min-h-dvh w-full max-w-3xl px-4 py-8 md:px-6">
      <div className="mb-5 flex items-center gap-3">
        <Link href="/" className="btn-3d bg-gradient-to-r from-slate-400 to-slate-500 px-4 py-2 text-lg" aria-label={t.common.backHome}>
          ⬅
        </Link>
        <h1 className="text-3xl font-black text-white drop-shadow-md md:text-4xl">{x.titulo}</h1>
      </div>

      <article className="kids-panel space-y-5 p-6 text-slate-700 dark:text-slate-100 md:p-8">
        <p className="text-sm font-bold text-slate-500 dark:text-slate-300">
          {x.cabecera(ACTUALIZADO[locale])}{" "}
          <a className="underline" href="mailto:[CORREO DE CONTACTO]">
            [CORREO DE CONTACTO]
          </a>
        </p>

        <section>
          <h2 className="text-xl font-black">{x.s1}</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 font-semibold">
            {x.s1items.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-black">{x.s2}</h2>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full min-w-[520px] border-collapse text-left text-sm font-semibold">
              <thead>
                <tr className="border-b-2 border-slate-200 dark:border-slate-600">
                  {x.th.map((h) => (
                    <th key={h} className="py-2 pr-3">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="align-top">
                {x.filas.map((fila, i) => (
                  <tr key={i} className="border-b border-slate-100 dark:border-slate-700">
                    {fila.map((celda, j) => (
                      <td key={j} className="py-2 pr-3">
                        {celda}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 font-semibold">{x.noRecogemos}</p>
        </section>

        <section>
          <h2 className="text-xl font-black">{x.s3}</h2>
          <p className="mt-2 font-semibold">{x.s3p1}</p>
          <p className="mt-2 font-semibold">{x.s3p2}</p>
        </section>

        <section>
          <h2 className="text-xl font-black">{x.s4}</h2>
          <p className="mt-2 font-semibold">{x.s4p1}</p>
          <p className="mt-2 font-semibold">{x.s4p2}</p>
        </section>

        <section>
          <h2 className="text-xl font-black">{x.s5}</h2>
          <p className="mt-2 font-semibold">{x.s5p}</p>
        </section>

        <section>
          <h2 className="text-xl font-black">{x.s6}</h2>
          <p className="mt-2 font-semibold">{x.s6p}</p>
        </section>

        <section>
          <h2 className="text-xl font-black">{x.s7}</h2>
          <p className="mt-2 font-semibold">{x.s7p}</p>
        </section>

        <p className="rounded-2xl bg-amber-100 p-4 text-sm font-bold text-amber-800 dark:bg-amber-900/40 dark:text-amber-100">
          {x.aviso}
        </p>
      </article>
    </main>
  );
}
