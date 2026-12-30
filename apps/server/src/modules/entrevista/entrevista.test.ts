import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { app } from "../../index.js";
import {
  EntrevistaResponsavel,
  Entrevistas,
  Users,
} from "../../database/schema.js";
import { fakeDeps, getFakeDb } from "../../tests/utils.js";
import {
  TEST_ADMIN,
  TEST_TEACHER,
  TEST_USER_BASIC,
  createTestUserWithPasswordHash,
} from "@tcc/tests";

describe("CRUD de entrevistas", () => {
  let db: Awaited<ReturnType<typeof getFakeDb>>;
  let application: ReturnType<typeof app>;
  let adminToken: string;
  let teacherToken: string;
  let otherTeacherToken: string;
  let teacherId: string;
  let otherTeacherId: string;

  const request = (
    method: string,
    path: string,
    { token, body }: { token?: string; body?: unknown } = {},
  ) =>
    application.request(path, {
      method,
      headers: {
        "content-type": "application/json",
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });

  const loginToken = async (email: string, password: string) => {
    const response = await request("POST", "/auth/login", {
      body: { email, password },
    });
    expect(response.status).toBe(200);
    return ((await response.json()) as { token: string }).token;
  };

  beforeAll(async () => {
    db = await getFakeDb();
    application = app(fakeDeps(db));
  });

  beforeEach(async () => {
    await db.insert(Users).values(
      await createTestUserWithPasswordHash(TEST_ADMIN),
    );
    const [teacher] = await db
      .insert(Users)
      .values(await createTestUserWithPasswordHash(TEST_TEACHER))
      .returning({ id: Users.id });
    const [otherTeacher] = await db
      .insert(Users)
      .values(await createTestUserWithPasswordHash(TEST_USER_BASIC))
      .returning({ id: Users.id });
    teacherId = teacher.id;
    otherTeacherId = otherTeacher.id;

    adminToken = await loginToken(TEST_ADMIN.email, TEST_ADMIN.password);
    teacherToken = await loginToken(TEST_TEACHER.email, TEST_TEACHER.password);
    otherTeacherToken = await loginToken(
      TEST_USER_BASIC.email,
      TEST_USER_BASIC.password,
    );
  });

  afterEach(async () => {
    await db.delete(EntrevistaResponsavel);
    await db.delete(Entrevistas);
    await db.delete(Users);
  });

  it("cria, lista, detalha e atualiza uma entrevista", async () => {
    const createdResponse = await request("POST", "/entrevista", {
      token: teacherToken,
      body: {
        data: "2026-02-10",
        horario: "09:30",
        grupo: 2,
        area: "CD",
        link: "https://meet.google.com/abc-defg-hij",
        responsaveis: [otherTeacherId],
      },
    });
    expect(createdResponse.status).toBe(201);

    const created = (await createdResponse.json()) as {
      id: string;
      createdBy: string;
    };
    expect(created.createdBy).toBe(teacherId);

    const listResponse = await request("GET", "/entrevista", {
      token: teacherToken,
    });
    expect(listResponse.status).toBe(200);
    expect(await listResponse.json()).toHaveLength(1);

    const detailResponse = await request("GET", `/entrevista/${created.id}`, {
      token: teacherToken,
    });
    expect(detailResponse.status).toBe(200);
    expect(await detailResponse.json()).toMatchObject({
      id: created.id,
      responsaveis: [{ id: otherTeacherId }],
    });

    const unauthorizedResponse = await request(
      "PATCH",
      `/entrevista/${created.id}`,
      {
        token: teacherToken,
        body: { grupo: 3 },
      },
    );
    expect(unauthorizedResponse.status).toBe(403);
    expect(await unauthorizedResponse.text()).toContain(
      "Usuário não autorizado",
    );

    const responsibleResponse = await request(
      "PATCH",
      `/entrevista/${created.id}`,
      {
        token: otherTeacherToken,
        body: { horario: "10:00", responsaveis: [otherTeacherId] },
      },
    );
    expect(responsibleResponse.status).toBe(200);
    expect(await responsibleResponse.json()).toMatchObject({
      horario: "10:00:00",
      responsaveis: [{ id: otherTeacherId }],
    });
  });

  it("permite excluir ao criador ou administrador", async () => {
    const createdResponse = await request("POST", "/entrevista", {
      token: teacherToken,
      body: {
        data: "2026-02-11",
        horario: "14:00",
        grupo: 1,
        area: "ES",
        link: "https://meet.google.com/jkl-mnop-qrs",
      },
    });
    const created = (await createdResponse.json()) as { id: string };

    const unauthorizedResponse = await request(
      "DELETE",
      `/entrevista/${created.id}`,
      { token: otherTeacherToken },
    );
    expect(unauthorizedResponse.status).toBe(403);

    const creatorResponse = await request(
      "DELETE",
      `/entrevista/${created.id}`,
      { token: teacherToken },
    );
    expect(creatorResponse.status).toBe(200);

    const createdByAdmin = await request("POST", "/entrevista", {
      token: adminToken,
      body: {
        data: "2026-02-12",
        horario: "15:00",
        grupo: 3,
        area: "SSEG",
        link: "https://meet.google.com/tuv-wxyz-123",
      },
    });
    const adminInterview = (await createdByAdmin.json()) as { id: string };

    const adminDelete = await request(
      "DELETE",
      `/entrevista/${adminInterview.id}`,
      { token: otherTeacherToken },
    );
    expect(adminDelete.status).toBe(403);

    const adminDeleteAllowed = await request(
      "DELETE",
      `/entrevista/${adminInterview.id}`,
      { token: adminToken },
    );
    expect(adminDeleteAllowed.status).toBe(200);
  });

  it("rejeita created_by e updated_by no corpo", async () => {
    const createdByResponse = await request("POST", "/entrevista", {
      token: teacherToken,
      body: {
        data: "2026-02-10",
        horario: "09:30",
        grupo: 1,
        area: "CD",
        link: "https://meet.google.com/abc-defg-hij",
        created_by: teacherId,
      },
    });
    expect(createdByResponse.status).toBe(400);

    const createdResponse = await request("POST", "/entrevista", {
      token: teacherToken,
      body: {
        data: "2026-02-10",
        horario: "09:30",
        grupo: 1,
        area: "CD",
        link: "https://meet.google.com/abc-defg-hij",
      },
    });
    const created = (await createdResponse.json()) as { id: string };

    const updatedByResponse = await request(
      "PATCH",
      `/entrevista/${created.id}`,
      {
        token: teacherToken,
        body: { updated_by: teacherId },
      },
    );
    expect(updatedByResponse.status).toBe(400);
  });
});
