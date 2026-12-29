import { eq } from "drizzle-orm";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { app } from "../../index.js";
import {
  CandidatoDoutorado,
  CandidatoMestrado,
  NotaDoutorado,
  NotaMestrado,
  Users,
} from "../../database/schema.js";
import { fakeDeps, getFakeDb } from "../../tests/utils.js";
import { createTestUserWithPasswordHash } from "@tcc/tests";

const password = "Password123!";
const adminEmail = "admin.tipo-aluno@example.com";

const candidatoMestrado = {
  numeroInscricao: "2501",
  nome: "Candidata Mestrado",
  cpf: "12345678901",
  email: "mestrado.tipo-aluno@example.com",
};

const candidatoDoutorado = {
  numeroInscricao: "2502",
  nome: "Candidato Doutorado",
  cpf: "10987654321",
  email: "doutorado.tipo-aluno@example.com",
  historicoMestradoLink: "https://exemplo.com/historico.pdf",
  nomeUniversidadeMestrado: "UFBA",
  nomeCursoMestrado: "Computação",
};

describe("tipo de aluno (SDS-25)", () => {
  let db: Awaited<ReturnType<typeof getFakeDb>>;
  let application: ReturnType<typeof app>;
  let token: string;

  beforeAll(async () => {
    db = await getFakeDb();
    application = app(fakeDeps(db));
  });

  beforeEach(async () => {
    await db.delete(NotaMestrado);
    await db.delete(NotaDoutorado);
    await db.delete(CandidatoMestrado);
    await db.delete(CandidatoDoutorado);
    await db.delete(Users);

    await db.insert(Users).values(
      await createTestUserWithPasswordHash({
        email: adminEmail,
        nome: "Admin",
        role: "ADMIN",
        password,
        matricula: "1",
        ativo: true,
        school: "ICC",
        academicTitle: "PhD",
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    );
    const login = await application.request("/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: adminEmail, password }),
    });
    expect(login.status).toBe(200);
    token = (await login.json()).token;
  });

  function request(method: string, path: string, body: unknown) {
    return application.request(path, {
      method,
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });
  }

  it("importa candidato de mestrado sem tipo como regular", async () => {
    const response = await request("POST", "/candidato/mestrado", [
      candidatoMestrado,
    ]);
    expect(response.status).toBe(200);

    const [row] = await db
      .select({ tipoAluno: CandidatoMestrado.tipoAluno })
      .from(CandidatoMestrado)
      .where(eq(CandidatoMestrado.numeroInscricao, "2501"));
    expect(row.tipoAluno).toBe("regular");
  });

  it("importa candidato de doutorado sem tipo como regular", async () => {
    const response = await request("POST", "/candidato/doutorado", [
      candidatoDoutorado,
    ]);
    expect(response.status).toBe(200);

    const [row] = await db
      .select({ tipoAluno: CandidatoDoutorado.tipoAluno })
      .from(CandidatoDoutorado)
      .where(eq(CandidatoDoutorado.numeroInscricao, "2502"));
    expect(row.tipoAluno).toBe("regular");
  });

  it("recusa importação com tipo fora da lista", async () => {
    const response = await request("POST", "/candidato/mestrado", [
      { ...candidatoMestrado, tipoAluno: "ouvinte" },
    ]);
    expect(response.status).toBe(400);
    expect(await db.select().from(CandidatoMestrado)).toHaveLength(0);
  });

  it("permite marcar o candidato de mestrado como especial pela edição", async () => {
    const [candidato] = await db
      .insert(CandidatoMestrado)
      .values(candidatoMestrado)
      .returning({ id: CandidatoMestrado.id });

    const response = await request("PATCH", `/candidato/mestrado/${candidato.id}`, {
      tipoAluno: "especial",
    });
    expect(response.status).toBe(200);

    const [row] = await db
      .select({ tipoAluno: CandidatoMestrado.tipoAluno })
      .from(CandidatoMestrado)
      .where(eq(CandidatoMestrado.id, candidato.id));
    expect(row.tipoAluno).toBe("especial");
  });

  it("permite marcar o candidato de doutorado como especial pela edição", async () => {
    const [candidato] = await db
      .insert(CandidatoDoutorado)
      .values(candidatoDoutorado)
      .returning({ id: CandidatoDoutorado.id });

    const response = await request("PATCH", `/candidato/doutorado/${candidato.id}`, {
      tipoAluno: "especial",
    });
    expect(response.status).toBe(200);

    const [row] = await db
      .select({ tipoAluno: CandidatoDoutorado.tipoAluno })
      .from(CandidatoDoutorado)
      .where(eq(CandidatoDoutorado.id, candidato.id));
    expect(row.tipoAluno).toBe("especial");
  });

  it("recusa edição com tipo fora da lista", async () => {
    const [candidato] = await db
      .insert(CandidatoMestrado)
      .values(candidatoMestrado)
      .returning({ id: CandidatoMestrado.id });

    const response = await request("PATCH", `/candidato/mestrado/${candidato.id}`, {
      tipoAluno: "ouvinte",
    });
    expect(response.status).toBe(400);

    const [row] = await db
      .select({ tipoAluno: CandidatoMestrado.tipoAluno })
      .from(CandidatoMestrado)
      .where(eq(CandidatoMestrado.id, candidato.id));
    expect(row.tipoAluno).toBe("regular");
  });
});
