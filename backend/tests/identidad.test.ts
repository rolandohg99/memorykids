import { describe, expect, it, vi } from "vitest";
import { PlayersService } from "../src/players/players.service";

/**
 * Identidad de los participantes: la unicidad del apodo y la comprobación del
 * código de reingreso son lo que impide suplantar a otro jugador. Se prueban
 * con dobles de Prisma y JWT: aquí interesa la lógica, no la base de datos.
 */
type UsuarioFalso = {
  id: string;
  nombre: string;
  nombreClave: string | null;
  codigoHash: string | null;
  rol: "NINO" | "PADRE" | "ADMIN";
  avatar: string;
};

const crearServicio = (usuario: UsuarioFalso | null) => {
  const prisma = {
    usuario: {
      findUnique: vi.fn().mockResolvedValue(usuario),
      findFirst: vi.fn().mockResolvedValue(usuario),
      create: vi.fn().mockImplementation(({ data }) => ({ ...data, id: "nuevo" })),
    },
  };
  const jwt = { signAsync: vi.fn().mockResolvedValue("token-firmado") };
  // Los dobles cubren solo lo que usa el servicio
  return {
    servicio: new PlayersService(prisma as never, jwt as never),
    prisma,
    jwt,
  };
};

describe("normalización del apodo", () => {
  it("iguala mayúsculas, acentos y espacios sobrantes", () => {
    const esperado = "ana maria";
    for (const variante of ["Ana María", "ANA MARÍA", "  ana   maria  ", "AnA mArIa"]) {
      expect(PlayersService.normalizar(variante)).toBe(esperado);
    }
  });

  it("distingue apodos que de verdad son distintos", () => {
    expect(PlayersService.normalizar("Nicolas")).not.toBe(PlayersService.normalizar("Nicolasa"));
    expect(PlayersService.normalizar("Leo")).not.toBe(PlayersService.normalizar("Lea"));
  });

  it("trata la ñ como n, igual que los acentos", () => {
    // Decisión consciente: "Begoña" y "Begona" son el mismo apodo. Evita dos
    // cuentas casi idénticas y perdona al niño que no encuentra la ñ al
    // teclear. El nombre visible conserva la ñ; solo se normaliza la clave.
    expect(PlayersService.normalizar("Begoña")).toBe("begona");
    expect(PlayersService.normalizar("Begona")).toBe(PlayersService.normalizar("Begoña"));
  });
});

describe("normalización del código", () => {
  it("acepta guiones, espacios y minúsculas", () => {
    for (const variante of ["ABCD2345", "abcd2345", "ABCD-2345", "abcd 2345", " AbCd-2345 "]) {
      expect(PlayersService.normalizarCodigo(variante)).toBe("ABCD2345");
    }
  });
});

describe("registro", () => {
  it("entrega un código de 8 caracteres del alfabeto sin ambigüedades", async () => {
    const { servicio } = crearServicio(null);
    const vistos = new Set<string>();

    for (let i = 0; i < 30; i++) {
      const res = await servicio.registrar({ nombre: `Jugador${i}`, avatar: "🐻" });
      expect(res.codigo).toMatch(/^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{8}$/);
      vistos.add(res.codigo!);
    }
    // Con 31^8 combinaciones, 30 códigos repetidos serían señal de mal generador
    expect(vistos.size).toBe(30);
  });

  it("guarda el hash del código, nunca el código en claro", async () => {
    const { servicio, prisma } = crearServicio(null);
    const res = await servicio.registrar({ nombre: "Nico" });
    const guardado = prisma.usuario.create.mock.calls[0][0].data;

    expect(guardado.codigoHash).toBeTruthy();
    expect(guardado.codigoHash).not.toBe(res.codigo);
    expect(JSON.stringify(guardado)).not.toContain(res.codigo!);
  });

  it("rechaza un apodo ya usado", async () => {
    const { servicio } = crearServicio({
      id: "1",
      nombre: "Ana",
      nombreClave: "ana",
      codigoHash: "x",
      rol: "NINO",
      avatar: "🐻",
    });
    await expect(servicio.registrar({ nombre: "ANA" })).rejects.toThrow(/ya está en uso/);
  });
});

describe("reingreso", () => {
  const conCodigo = async (codigo: string) => {
    const bcrypt = await import("bcryptjs");
    return {
      id: "1",
      nombre: "Ana",
      nombreClave: "ana",
      codigoHash: await bcrypt.hash(codigo, 10),
      rol: "NINO" as const,
      avatar: "🐻",
    };
  };

  it("devuelve sesión con el código correcto, en cualquier formato", async () => {
    const { servicio } = crearServicio(await conCodigo("ABCD2345"));
    const res = await servicio.entrar({ nombre: "ana", codigo: "abcd-2345" });
    expect(res.token).toBe("token-firmado");
    expect(res.jugador.nombre).toBe("Ana");
  });

  it("rechaza el código incorrecto", async () => {
    const { servicio } = crearServicio(await conCodigo("ABCD2345"));
    await expect(servicio.entrar({ nombre: "ana", codigo: "ZZZZ9999" })).rejects.toThrow(
      /Apodo o código incorrecto/
    );
  });

  it("da el mismo error si el apodo no existe: no permite enumerar", async () => {
    const { servicio: conApodo } = crearServicio(await conCodigo("ABCD2345"));
    const { servicio: sinApodo } = crearServicio(null);

    const errorCodigoMalo = await conApodo.entrar({ nombre: "ana", codigo: "ZZZZ9999" }).catch((e) => e.message);
    const errorNoExiste = await sinApodo.entrar({ nombre: "fantasma", codigo: "ZZZZ9999" }).catch((e) => e.message);

    expect(errorCodigoMalo).toBe(errorNoExiste);
  });

  it("solo busca perfiles infantiles con código: las cuentas con correo entran por /auth/login", async () => {
    const { servicio, prisma } = crearServicio(await conCodigo("ABCD2345"));
    await servicio.entrar({ nombre: "ana", codigo: "ABCD2345" });

    expect(prisma.usuario.findFirst).toHaveBeenCalledWith({
      where: { nombreClave: "ana", rol: "NINO", codigoHash: { not: null } },
    });
  });
});
