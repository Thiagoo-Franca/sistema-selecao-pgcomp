import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { app } from "../../index.js";
import {
  CandidatoDoutorado,
  CandidatoMestrado,
  NotaDoutorado,
  NotaMestrado,
  Users,
} from "../../database/schema.js";
import { fakeDeps, getFakeDb } from "../../tests/utils.js";
import { createTestUserWithPasswordHash, type TestUserData } from "@tcc/tests";

const password = "Password123!";
const baseUser: Omit<TestUserData, "email" | "nome" | "role"> = {
  password,
  matricula: "123",
  ativo: true,
  school: "ICC",
  academicTitle: "PhD",
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe("fluxo avaliação → auditoria", () => {
  let db: Awaited<ReturnType<typeof getFakeDb>>;
  let application: ReturnType<typeof app>;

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
  });

  async function createUser(email: string, role: "ADMIN" | "TEACHER") {
    const [user] = await db
      .insert(Users)
      .values(
        await createTestUserWithPasswordHash({
          ...baseUser,
          email,
          nome: email,
          role,
        }),
      )
      .returning({ id: Users.id });
    return user.id;
  }

  async function tokenFor(email: string) {
    const response = await application.request("/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    expect(response.status).toBe(200);
    return (await response.json()).token as string;
  }

  async function setup() {
    await createUser("admin@test.com", "ADMIN");
    const avaliadorId = await createUser("avaliador@test.com", "TEACHER");
    const auditorId = await createUser("auditor@test.com", "TEACHER");
    await createUser("outro@test.com", "TEACHER");
    const [mestrado] = await db
      .insert(CandidatoMestrado)
      .values({ nome: "Mestrando", avaliadorId, auditorId })
      .returning({ id: CandidatoMestrado.id });
    await db.insert(NotaMestrado).values({ idCandidato: mestrado.id });
    const [doutorado] = await db
      .insert(CandidatoDoutorado)
      .values({
        nome: "Doutorando",
        nomeUniversidadeMestrado: "UFBA",
        nomeCursoMestrado: "Computação",
        historicoMestradoLink: "historico.pdf",
        avaliadorId,
        auditorId,
      })
      .returning({ id: CandidatoDoutorado.id });
    await db.insert(NotaDoutorado).values({ idCandidato: doutorado.id });
    return { mestrado: mestrado.id, doutorado: doutorado.id };
  }

  async function avaliarMestrado(id: string, body: Record<string, unknown>) {
    return application.request(`/candidato/mestrado/${id}/nota`, {
      method: "PATCH",
      headers: {
        authorization: `Bearer ${await tokenFor("avaliador@test.com")}`,
        "content-type": "application/json",
      },
      body: JSON.stringify(body),
    });
  }

  async function confirmar(tipo: "mestrado" | "doutorado", id: string, email: string) {
    return application.request(`/candidato/${tipo}/${id}/auditoria`, {
      method: "POST",
      headers: { authorization: `Bearer ${await tokenFor(email)}` },
    });
  }

  async function avaliarEtapa(
    tipo: "mestrado" | "doutorado",
    etapa: "i" | "ii",
    id: string,
    body: Record<string, unknown>,
  ) {
    return application.request(`/candidato/${tipo}/${id}/nota/etapa-${etapa}`, {
      method: "PATCH",
      headers: {
        authorization: `Bearer ${await tokenFor("avaliador@test.com")}`,
        "content-type": "application/json",
      },
      body: JSON.stringify(body),
    });
  }

  // grad 10, area 1, enade 5 → Etapa I = 8
  const etapaIAprovada = { grad: 10, area: 1, enade: 5 };

  it("devolve o resultado da Etapa I quando ainda não há Etapa II", async () => {
    const { mestrado } = await setup();
    const response = await avaliarMestrado(mestrado, etapaIAprovada);
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.avaliado).toBe(true);
    expect(body.resultado).toEqual({ etapa: "I", aprovado: true, nota: 8 });
  });

  it("devolve o resultado final quando há Etapa II", async () => {
    const { mestrado } = await setup();
    const response = await avaliarMestrado(mestrado, {
      ...etapaIAprovada,
      notaEtapaII: 9,
    });
    const body = await response.json();
    expect(body.resultado).toEqual({ etapa: "II", aprovado: true, nota: 8.5 });
  });

  it.each(["mestrado", "doutorado"] as const)(
    "recusa a auditoria de %s antes da avaliação com 409",
    async (tipo) => {
      const ids = await setup();
      const response = await confirmar(tipo, ids[tipo], "auditor@test.com");
      expect(response.status).toBe(409);
    },
  );

  it("o auditor confirma depois da avaliação", async () => {
    const { mestrado } = await setup();
    await avaliarMestrado(mestrado, etapaIAprovada);
    const response = await confirmar("mestrado", mestrado, "auditor@test.com");
    expect(response.status).toBe(200);

    const [nota] = await db
      .select()
      .from(NotaMestrado)
      .where(eq(NotaMestrado.idCandidato, mestrado));
    const [auditor] = await db
      .select({ id: Users.id })
      .from(Users)
      .where(eq(Users.email, "auditor@test.com"));
    expect(nota.auditado).toBe(true);
    expect(nota.auditadoPorId).toBe(auditor.id);
    expect(nota.auditadoEm).toBeInstanceOf(Date);
  });

  it("o auditor confirma a auditoria de doutorado", async () => {
    const { doutorado } = await setup();
    const avaliacao = await application.request(
      `/candidato/doutorado/${doutorado}/nota`,
      {
        method: "PATCH",
        headers: {
          authorization: `Bearer ${await tokenFor("avaliador@test.com")}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({ msc: 8 }),
      },
    );
    expect((await avaliacao.json()).resultado.aprovado).toBeNull();
    const response = await confirmar("doutorado", doutorado, "auditor@test.com");
    expect(response.status).toBe(200);
  });

  it("recusa confirmar duas vezes", async () => {
    const { mestrado } = await setup();
    await avaliarMestrado(mestrado, etapaIAprovada);
    await confirmar("mestrado", mestrado, "auditor@test.com");
    const response = await confirmar("mestrado", mestrado, "auditor@test.com");
    expect(response.status).toBe(409);
  });

  it("recusa o avaliador confirmando a auditoria com 403", async () => {
    const { mestrado } = await setup();
    await avaliarMestrado(mestrado, etapaIAprovada);
    const response = await confirmar("mestrado", mestrado, "avaliador@test.com");
    expect(response.status).toBe(403);
  });

  it("devolve 404 para professor sem vínculo com o candidato", async () => {
    const { mestrado } = await setup();
    await avaliarMestrado(mestrado, etapaIAprovada);
    const response = await confirmar("mestrado", mestrado, "outro@test.com");
    expect(response.status).toBe(404);
  });

  it("recusa sem token com 401", async () => {
    const { mestrado } = await setup();
    const response = await application.request(
      `/candidato/mestrado/${mestrado}/auditoria`,
      { method: "POST" },
    );
    expect(response.status).toBe(401);
  });

  it("nova avaliação com nota alterada desfaz a auditoria", async () => {
    const { mestrado } = await setup();
    await avaliarMestrado(mestrado, etapaIAprovada);
    await confirmar("mestrado", mestrado, "auditor@test.com");

    const response = await avaliarMestrado(mestrado, { grad: 9 });
    const body = await response.json();
    expect(body.auditado).toBe(false);
    expect(body.auditadoPorId).toBeNull();
  });

  it("salvar sem alterar a nota mantém a auditoria", async () => {
    const { mestrado } = await setup();
    await avaliarMestrado(mestrado, etapaIAprovada);
    await confirmar("mestrado", mestrado, "auditor@test.com");

    const response = await avaliarMestrado(mestrado, etapaIAprovada);
    const body = await response.json();
    expect(body.auditado).toBe(true);
  });

  it("salvar as etapas sem alterar notas mantém a auditoria confirmada", async () => {
    const { mestrado } = await setup();
    const etapaI = {
      grad: 10,
      area: 1,
      enade: 5,
      a1a2a3a4: 0,
      b1b2b3b4: 0,
      icIt: 0,
      poscomp: 0,
      disciplinaPosCapes6Mais: 0,
      disciplinaPosCapes3a5: 0,
    };
    const etapaII = { notaEtapaII: 9 };

    expect((await avaliarEtapa("mestrado", "i", mestrado, etapaI)).status).toBe(200);
    expect((await avaliarEtapa("mestrado", "ii", mestrado, etapaII)).status).toBe(200);
    expect((await confirmar("mestrado", mestrado, "auditor@test.com")).status).toBe(200);

    expect((await avaliarEtapa("mestrado", "i", mestrado, etapaI)).status).toBe(200);
    expect((await avaliarEtapa("mestrado", "ii", mestrado, etapaII)).status).toBe(200);

    const [nota] = await db
      .select()
      .from(NotaMestrado)
      .where(eq(NotaMestrado.idCandidato, mestrado))
      .limit(1);
    expect(nota.auditado).toBe(true);
  });

  it("mudar uma etapa desfaz auditoria e salvar iguais a mantém confirmada", async () => {
    const { mestrado } = await setup();
    const etapaI = {
      grad: 10,
      area: 1,
      enade: 5,
      a1a2a3a4: 0,
      b1b2b3b4: 0,
      icIt: 0,
      poscomp: 0,
      disciplinaPosCapes6Mais: 0,
      disciplinaPosCapes3a5: 0,
    };
    const etapaII = { notaEtapaII: 9 };

    await avaliarEtapa("mestrado", "i", mestrado, etapaI);
    await avaliarEtapa("mestrado", "ii", mestrado, etapaII);
    await confirmar("mestrado", mestrado, "auditor@test.com");

    await avaliarEtapa("mestrado", "i", mestrado, etapaI);
    await avaliarEtapa("mestrado", "ii", mestrado, etapaII);
    let [nota] = await db.select().from(NotaMestrado).where(eq(NotaMestrado.idCandidato, mestrado)).limit(1);
    expect(nota.auditado).toBe(true);

    await avaliarEtapa("mestrado", "ii", mestrado, { notaEtapaII: 8 });
    [nota] = await db.select().from(NotaMestrado).where(eq(NotaMestrado.idCandidato, mestrado)).limit(1);
    expect(nota.auditado).toBe(false);
  });

  it("salvar Etapa I após Etapa II mantém notaFinal coerente", async () => {
    const { mestrado } = await setup();
    const etapaI = {
      grad: 10,
      area: 1,
      enade: 5,
      a1a2a3a4: 0,
      b1b2b3b4: 0,
      icIt: 0,
      poscomp: 0,
      disciplinaPosCapes6Mais: 0,
      disciplinaPosCapes3a5: 0,
    };

    expect((await avaliarEtapa("mestrado", "i", mestrado, etapaI)).status).toBe(200);
    expect((await avaliarEtapa("mestrado", "ii", mestrado, { notaEtapaII: 9 })).status).toBe(200);
    expect((await avaliarEtapa("mestrado", "i", mestrado, etapaI)).status).toBe(200);

    const [nota] = await db
      .select()
      .from(NotaMestrado)
      .where(eq(NotaMestrado.idCandidato, mestrado))
      .limit(1);
    expect(nota.notaEtapaII).toBe(9);
    expect(nota.notaFinal).toBe(8.5);
    expect(nota.aprovadoEtapaII).toBe(true);
  });

  it("salvar Etapa I do doutorado após o anteprojeto mantém notaFinal coerente", async () => {
    const { doutorado } = await setup();
    const etapaI = {
      msc: 10,
      fatorAreaFormacaoGraduacao: 1,
      conceitoCapesMestrado: 5,
      a1a2a3a4: 0,
      b1b2b3b4: 0,
    };

    expect((await avaliarEtapa("doutorado", "i", doutorado, etapaI)).status).toBe(200);
    expect((await avaliarEtapa("doutorado", "ii", doutorado, { notaAnteprojeto: 9 })).status).toBe(200);
    expect((await avaliarEtapa("doutorado", "i", doutorado, etapaI)).status).toBe(200);

    const [nota] = await db
      .select()
      .from(NotaDoutorado)
      .where(eq(NotaDoutorado.idCandidato, doutorado))
      .limit(1);
    expect(nota.notaAnteprojeto).toBe(9);
    expect(nota.notaFinal).toBe(7.86);
    expect(nota.aprovadoEtapaII).toBe(true);
  });

  it("doutorado não envia Etapa II sem Etapa I", async () => {
    const { doutorado } = await setup();
    const response = await avaliarEtapa(
      "doutorado",
      "ii",
      doutorado,
      { notaAnteprojeto: 9 },
    );
    expect(response.status).toBe(409);
  });

  it("doutorado reprova Etapa I com nota menor ou igual a 6", async () => {
    const { doutorado } = await setup();
    const response = await avaliarEtapa(
      "doutorado",
      "i",
      doutorado,
      {
        msc: 6,
        fatorAreaFormacaoGraduacao: 1,
        conceitoCapesMestrado: 5,
        a1a2a3a4: 0,
        b1b2b3b4: 0,
      },
    );
    expect(response.status).toBe(200);
    const [nota] = await db
      .select()
      .from(NotaDoutorado)
      .where(eq(NotaDoutorado.idCandidato, doutorado))
      .limit(1);
    expect(nota.aprovadosEtapaI).toBe(false);
    expect(nota.aprovadoEtapaII).toBe(false);

    const etapaII = await avaliarEtapa(
      "doutorado",
      "ii",
      doutorado,
      { notaAnteprojeto: 9 },
    );
    expect(etapaII.status).toBe(409);
  });

  it("lista o status de auditoria nos candidatos", async () => {
    const { mestrado } = await setup();
    await avaliarMestrado(mestrado, etapaIAprovada);
    await confirmar("mestrado", mestrado, "auditor@test.com");
    const response = await application.request("/candidato/mestrado", {
      headers: { authorization: `Bearer ${await tokenFor("admin@test.com")}` },
    });
    expect(response.status).toBe(200);
    const { data } = await response.json();
    const item = data.find((c: { id: string }) => c.id === mestrado);
    expect(item.auditado).toBe(true);
  });
});
