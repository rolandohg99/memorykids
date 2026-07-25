/**
 * Seed de Memoria Kids: carga el contenido educativo (que hoy vive en el
 * frontend en src/lib/data.ts, fuente única de verdad), crea el usuario
 * administrador, los logros, niveles y recompensas.
 *
 * Ejecutar: npm run prisma:seed
 */
import { PrismaClient } from "@prisma/client";
import { randomBytes } from "node:crypto";
import * as bcrypt from "bcryptjs";
import {
  ACHIEVEMENTS,
  CATEGORIES,
  SHOP_AVATARS,
  SHOP_BACKGROUNDS,
  SHOP_CARDBACKS,
  XP_PER_LEVEL,
} from "../../src/lib/data";

const prisma = new PrismaClient();

async function main() {
  // ---- Usuario administrador ----
  // La contraseña nunca es fija: o la define el entorno, o se genera al azar y
  // se muestra una única vez. Una credencial por defecto conocida sería una
  // puerta abierta al panel en cuanto la instalación esté publicada.
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@memoria.kids";
  const existeAdmin = await prisma.usuario.findUnique({ where: { email: adminEmail } });

  if (existeAdmin) {
    console.log(`• Admin ${adminEmail} ya existe: no se toca su contraseña`);
  } else {
    const passwordEntorno = process.env.SEED_ADMIN_PASSWORD;
    if (passwordEntorno && passwordEntorno.length < 10) {
      throw new Error("SEED_ADMIN_PASSWORD debe tener al menos 10 caracteres");
    }
    const password = passwordEntorno ?? randomBytes(12).toString("base64url");

    await prisma.usuario.create({
      data: {
        email: adminEmail,
        nombre: "Admin",
        avatar: "🛠️",
        rol: "ADMIN",
        passwordHash: await bcrypt.hash(password, 10),
        estadistica: { create: {} },
        configuracion: { create: {} },
      },
    });

    console.log(`✔ Admin creado: ${adminEmail}`);
    if (passwordEntorno) {
      console.log("   contraseña: la de SEED_ADMIN_PASSWORD");
    } else {
      console.log(`   contraseña generada (guárdala ahora, no se vuelve a mostrar): ${password}`);
      console.log("   cámbiala desde el panel: Cuenta → Cambiar contraseña");
    }
  }

  // ---- Categorías, cartas y adivinanzas ----
  for (const [orden, cat] of CATEGORIES.entries()) {
    const existing = await prisma.categoria.findUnique({ where: { slug: cat.id } });
    if (existing) {
      console.log(`• Categoría ${cat.name} ya existe, se omite`);
      continue;
    }
    await prisma.categoria.create({
      data: {
        slug: cat.id,
        nombre: cat.name,
        emoji: cat.emoji,
        nivelRequisito: cat.unlockLevel,
        gradiente: cat.gradient,
        orden,
        cartas: {
          create: cat.cards.map((card) => ({
            etiqueta: card.label,
            cara: card.face,
          })),
        },
        adivinanzas: {
          create: cat.riddles.map((r) => ({
            pregunta: r.question,
            explicacion: r.explanation,
            respuestas: {
              create: r.options.map((opt, i) => ({
                texto: opt.text,
                emoji: opt.emoji,
                esCorrecta: i === r.correct,
                orden: i,
              })),
            },
          })),
        },
      },
    });
    console.log(`✔ Categoría ${cat.name}: ${cat.cards.length} cartas, ${cat.riddles.length} adivinanzas`);
  }

  // ---- Logros ----
  for (const a of ACHIEVEMENTS) {
    await prisma.logro.upsert({
      where: { slug: a.id },
      update: { nombre: a.name, emoji: a.emoji, descripcion: a.description },
      create: { slug: a.id, nombre: a.name, emoji: a.emoji, descripcion: a.description },
    });
  }
  console.log(`✔ ${ACHIEVEMENTS.length} logros`);

  // ---- Niveles ----
  for (let n = 1; n <= 20; n++) {
    await prisma.nivel.upsert({
      where: { id: n },
      update: {},
      create: { id: n, xpRequerido: (n - 1) * XP_PER_LEVEL, nombre: `Nivel ${n}` },
    });
  }
  console.log("✔ 20 niveles");

  // ---- Recompensas (catálogo de la tienda) ----
  const recompensas = [
    ...SHOP_AVATARS.map((r) => ({ slug: `avatar-${r.id}`, tipo: "avatar", nombre: r.name, emoji: r.emoji, costo: r.cost })),
    ...SHOP_BACKGROUNDS.map((r) => ({ slug: `fondo-${r.id}`, tipo: "fondo", nombre: r.name, emoji: r.emoji, costo: r.cost })),
    ...SHOP_CARDBACKS.map((r) => ({ slug: `reverso-${r.id}`, tipo: "reverso", nombre: r.name, emoji: r.emoji, costo: r.cost })),
  ];
  for (const r of recompensas) {
    await prisma.recompensa.upsert({ where: { slug: r.slug }, update: r, create: r });
  }
  console.log(`✔ ${recompensas.length} recompensas`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
