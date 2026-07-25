import { describe, expect, it, vi } from "vitest";
import { FamilyService } from "../src/family/family.service";

/**
 * Cuentas de familia: lo crítico es que un adulto no pueda tocar los perfiles
 * de otra familia. Cada operación debe comprobar `padreId` antes de actuar.
 */
const crearServicio = (hijo: { id: string; padreId: string | null; nombre?: string } | null) => {
  const prisma = {
    usuario: {
      findUnique: vi.fn().mockImplementation(({ where }) => {
        if (where.nombreClave !== undefined) return null; // apodo libre
        return hijo ? { avatar: "🐻", rol: "NINO", nombre: "Hijo", ...hijo } : null;
      }),
      findMany: vi.fn().mockResolvedValue([]),
      create: vi.fn().mockImplementation(({ data }) => ({ ...data, id: "hijo-nuevo" })),
      delete: vi.fn().mockResolvedValue({}),
    },
  };
  const jwt = { signAsync: vi.fn().mockResolvedValue("token-hijo") };
  return { servicio: new FamilyService(prisma as never, jwt as never), prisma };
};

describe("crear perfil", () => {
  it("lo cuelga de la cuenta del adulto que lo pide", async () => {
    const { servicio, prisma } = crearServicio(null);
    await servicio.crearPerfil("padre-1", { nombre: "Lucía", avatar: "🦊" });

    const data = prisma.usuario.create.mock.calls[0][0].data;
    expect(data.padreId).toBe("padre-1");
    expect(data.rol).toBe("NINO");
    expect(data.nombreClave).toBe("lucia"); // normalizado
  });

  it("rechaza un apodo ya usado por otra familia", async () => {
    const { servicio, prisma } = crearServicio(null);
    prisma.usuario.findUnique.mockResolvedValueOnce({ id: "otro" });
    await expect(servicio.crearPerfil("padre-1", { nombre: "Lucía" })).rejects.toThrow(/ya está en uso/);
  });
});

describe("aislamiento entre familias", () => {
  it("no da la sesión de un hijo ajeno", async () => {
    const { servicio } = crearServicio({ id: "hijo-1", padreId: "otro-padre" });
    await expect(servicio.sesionDePerfil("padre-1", "hijo-1")).rejects.toThrow(/no es de tu cuenta/);
  });

  it("no borra un hijo ajeno", async () => {
    const { servicio, prisma } = crearServicio({ id: "hijo-1", padreId: "otro-padre" });
    await expect(servicio.eliminarPerfil("padre-1", "hijo-1")).rejects.toThrow(/no es de tu cuenta/);
    expect(prisma.usuario.delete).not.toHaveBeenCalled();
  });

  it("falla con un perfil inexistente", async () => {
    const { servicio } = crearServicio(null);
    await expect(servicio.sesionDePerfil("padre-1", "fantasma")).rejects.toThrow(/no encontrado/i);
  });

  it("sí entrega la sesión de un hijo propio", async () => {
    const { servicio } = crearServicio({ id: "hijo-1", padreId: "padre-1", nombre: "Lucía" });
    const res = await servicio.sesionDePerfil("padre-1", "hijo-1");
    expect(res.token).toBe("token-hijo");
    expect(res.jugador.nombre).toBe("Lucía");
  });

  it("sí borra un hijo propio", async () => {
    const { servicio, prisma } = crearServicio({ id: "hijo-1", padreId: "padre-1" });
    await servicio.eliminarPerfil("padre-1", "hijo-1");
    expect(prisma.usuario.delete).toHaveBeenCalledWith({ where: { id: "hijo-1" } });
  });
});
