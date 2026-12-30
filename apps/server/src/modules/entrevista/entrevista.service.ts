import { and, asc, eq, inArray } from "drizzle-orm";
import { type Context } from "hono";
import {
  EntrevistaResponsavel,
  Entrevistas,
  Users,
  type SelectEntrevista,
  type SelectUser,
} from "../../database/schema.js";
import type { Database } from "../../database/index.js";
import { databaseError, logDatabaseError } from "../../database/errors.js";
import { type AppResult, err, ok } from "../../result.js";
import { type AppVariables } from "../../types.js";
import { getUsuarioAutenticado } from "../auth/index.js";
import type {
  CreateEntrevistaInput,
  UpdateEntrevistaInput,
} from "./entrevista.schema.js";

export interface EntrevistaResponsavelPublico {
  id: SelectUser["id"];
  nome: SelectUser["nome"];
  email: SelectUser["email"];
}

export interface EntrevistaPublica {
  id: SelectEntrevista["id"];
  data: SelectEntrevista["data"];
  horario: SelectEntrevista["horario"];
  grupo: SelectEntrevista["grupo"];
  area: SelectEntrevista["area"];
  link: SelectEntrevista["link"];
  createdBy: SelectEntrevista["createdBy"];
  updatedBy: SelectEntrevista["updatedBy"];
  createdByUser: EntrevistaResponsavelPublico | null;
  updatedByUser: EntrevistaResponsavelPublico | null;
  createdAt: SelectEntrevista["createdAt"];
  updatedAt: SelectEntrevista["updatedAt"];
  responsaveis: EntrevistaResponsavelPublico[];
}

type EntrevistaError =
  | { type: "entrevista_not_found" }
  | { type: "responsavel_not_found" }
  | { type: "not_authorized" }
  | { type: "database_error"; error: unknown };

const validarResponsaveis = async (
  dbInstance: Database,
  responsavelIds: string[],
): Promise<boolean> => {
  if (responsavelIds.length === 0) return true;

  const usuarios = await dbInstance
    .select({ id: Users.id })
    .from(Users)
    .where(
      and(
        inArray(Users.id, responsavelIds),
        eq(Users.ativo, true),
        inArray(Users.role, ["ADMIN", "TEACHER"]),
      ),
    );

  return usuarios.length === responsavelIds.length;
};

const buscarResponsaveis = async (
  dbInstance: Database,
  entrevistaIds: string[],
): Promise<Map<string, EntrevistaResponsavelPublico[]>> => {
  const mapa = new Map<string, EntrevistaResponsavelPublico[]>();
  if (entrevistaIds.length === 0) return mapa;

  const responsaveis = await dbInstance
    .select({
      entrevistaId: EntrevistaResponsavel.entrevistaId,
      id: Users.id,
      nome: Users.nome,
      email: Users.email,
    })
    .from(EntrevistaResponsavel)
    .innerJoin(Users, eq(EntrevistaResponsavel.usuarioId, Users.id))
    .where(inArray(EntrevistaResponsavel.entrevistaId, entrevistaIds))
    .orderBy(Users.nome);

  for (const responsavel of responsaveis) {
    const lista = mapa.get(responsavel.entrevistaId) ?? [];
    lista.push({
      id: responsavel.id,
      nome: responsavel.nome,
      email: responsavel.email,
    });
    mapa.set(responsavel.entrevistaId, lista);
  }
  return mapa;
};

const buscarUsuariosDaEntrevista = async (
  dbInstance: Database,
  entrevistas: SelectEntrevista[],
): Promise<Map<string, EntrevistaResponsavelPublico>> => {
  const usuarioIds = [...new Set(
    entrevistas.flatMap((entrevista) => [
      entrevista.createdBy,
      entrevista.updatedBy,
    ]),
  )];
  const mapa = new Map<string, EntrevistaResponsavelPublico>();
  if (usuarioIds.length === 0) return mapa;

  const usuarios = await dbInstance
    .select({ id: Users.id, nome: Users.nome, email: Users.email })
    .from(Users)
    .where(inArray(Users.id, usuarioIds));

  for (const usuario of usuarios) {
    mapa.set(usuario.id, usuario);
  }
  return mapa;
};

const montarEntrevistaPublica = (
  entrevista: SelectEntrevista,
  responsaveis: EntrevistaResponsavelPublico[],
  usuarios: Map<string, EntrevistaResponsavelPublico>,
): EntrevistaPublica => ({
  ...entrevista,
  createdByUser: usuarios.get(entrevista.createdBy) ?? null,
  updatedByUser: usuarios.get(entrevista.updatedBy) ?? null,
  responsaveis,
});

export const createEntrevista = async (
  c: Context<{ Variables: AppVariables }>,
  data: CreateEntrevistaInput,
): Promise<AppResult<EntrevistaPublica, EntrevistaError>> => {
  const dbInstance = c.get("db");
  const usuario = getUsuarioAutenticado(c);
  const responsavelIds = data.responsaveis ?? [];

  try {
    if (!(await validarResponsaveis(dbInstance, responsavelIds))) {
      return err({ type: "responsavel_not_found" });
    }

    const entrevista = await dbInstance.transaction(async (tx) => {
      const [novaEntrevista] = await tx
        .insert(Entrevistas)
        .values({
          data: data.data,
          horario: data.horario,
          grupo: data.grupo,
          area: data.area,
          link: data.link,
          createdBy: usuario.id,
          updatedBy: usuario.id,
        })
        .returning();

      if (responsavelIds.length > 0) {
        await tx.insert(EntrevistaResponsavel).values(
          responsavelIds.map((usuarioId) => ({
            entrevistaId: novaEntrevista.id,
            usuarioId,
          })),
        );
      }
      return novaEntrevista;
    });

    const responsaveis = await buscarResponsaveis(
      dbInstance,
      [entrevista.id],
    );
    const usuarios = await buscarUsuariosDaEntrevista(dbInstance, [entrevista]);
    return ok(
      montarEntrevistaPublica(
        entrevista,
        responsaveis.get(entrevista.id) ?? [],
        usuarios,
      ),
    );
  } catch (error) {
    logDatabaseError("Database error creating entrevista:", error);
    return databaseError(error);
  }
};

export const getEntrevistas = async (
  c: Context<{ Variables: AppVariables }>,
): Promise<AppResult<EntrevistaPublica[], EntrevistaError>> => {
  const dbInstance = c.get("db");

  try {
    const entrevistas = await dbInstance
      .select()
      .from(Entrevistas)
      .orderBy(asc(Entrevistas.data), asc(Entrevistas.horario), asc(Entrevistas.grupo));
    const responsaveis = await buscarResponsaveis(
      dbInstance,
      entrevistas.map((entrevista) => entrevista.id),
    );
    const usuarios = await buscarUsuariosDaEntrevista(dbInstance, entrevistas);

    return ok(
      entrevistas.map((entrevista) =>
        montarEntrevistaPublica(
          entrevista,
          responsaveis.get(entrevista.id) ?? [],
          usuarios,
        ),
      ),
    );
  } catch (error) {
    logDatabaseError("Database error fetching entrevistas:", error);
    return databaseError(error);
  }
};

export const getEntrevistaById = async (
  c: Context<{ Variables: AppVariables }>,
  id: string,
): Promise<AppResult<EntrevistaPublica, EntrevistaError>> => {
  const dbInstance = c.get("db");

  try {
    const [entrevista] = await dbInstance
      .select()
      .from(Entrevistas)
      .where(eq(Entrevistas.id, id))
      .limit(1);

    if (!entrevista) return err({ type: "entrevista_not_found" });

    const responsaveis = await buscarResponsaveis(dbInstance, [id]);
    const usuarios = await buscarUsuariosDaEntrevista(dbInstance, [entrevista]);
    return ok(
      montarEntrevistaPublica(
        entrevista,
        responsaveis.get(id) ?? [],
        usuarios,
      ),
    );
  } catch (error) {
    logDatabaseError("Database error fetching entrevista:", error);
    return databaseError(error);
  }
};

export const updateEntrevista = async (
  c: Context<{ Variables: AppVariables }>,
  id: string,
  data: UpdateEntrevistaInput,
): Promise<AppResult<EntrevistaPublica, EntrevistaError>> => {
  const dbInstance = c.get("db");
  const usuario = getUsuarioAutenticado(c);

  try {
    const [entrevistaExistente] = await dbInstance
      .select()
      .from(Entrevistas)
      .where(eq(Entrevistas.id, id))
      .limit(1);

    if (!entrevistaExistente) return err({ type: "entrevista_not_found" });

    if (usuario.role !== "ADMIN") {
      const responsaveisExistentes = await dbInstance
        .select({ usuarioId: EntrevistaResponsavel.usuarioId })
        .from(EntrevistaResponsavel)
        .where(
          and(
            eq(EntrevistaResponsavel.entrevistaId, id),
            eq(EntrevistaResponsavel.usuarioId, usuario.id),
          ),
        )
        .limit(1);

      if (responsaveisExistentes.length === 0) {
        return err({ type: "not_authorized" });
      }
    }

    const responsavelIds = data.responsaveis;
    if (
      responsavelIds !== undefined &&
      !(await validarResponsaveis(dbInstance, responsavelIds))
    ) {
      return err({ type: "responsavel_not_found" });
    }

    const entrevistaAtualizada = await dbInstance.transaction(async (tx) => {
      const [atualizada] = await tx
        .update(Entrevistas)
        .set({
          ...(data.data !== undefined ? { data: data.data } : {}),
          ...(data.horario !== undefined ? { horario: data.horario } : {}),
          ...(data.grupo !== undefined ? { grupo: data.grupo } : {}),
          ...(data.area !== undefined ? { area: data.area } : {}),
          ...(data.link !== undefined ? { link: data.link } : {}),
          updatedBy: usuario.id,
        })
        .where(eq(Entrevistas.id, id))
        .returning();

      if (responsavelIds !== undefined) {
        await tx
          .delete(EntrevistaResponsavel)
          .where(eq(EntrevistaResponsavel.entrevistaId, id));
        if (responsavelIds.length > 0) {
          await tx.insert(EntrevistaResponsavel).values(
            responsavelIds.map((usuarioId) => ({
              entrevistaId: id,
              usuarioId,
            })),
          );
        }
      }
      return atualizada;
    });

    const responsaveis = await buscarResponsaveis(dbInstance, [id]);
    const usuarios = await buscarUsuariosDaEntrevista(dbInstance, [entrevistaAtualizada]);
    return ok(
      montarEntrevistaPublica(
        entrevistaAtualizada,
        responsaveis.get(id) ?? [],
        usuarios,
      ),
    );
  } catch (error) {
    logDatabaseError("Database error updating entrevista:", error);
    return databaseError(error);
  }
};

export const deleteEntrevista = async (
  c: Context<{ Variables: AppVariables }>,
  id: string,
): Promise<AppResult<{ id: string }, EntrevistaError>> => {
  const dbInstance = c.get("db");
  const usuario = getUsuarioAutenticado(c);

  try {
    const [entrevista] = await dbInstance
      .select({
        id: Entrevistas.id,
        createdBy: Entrevistas.createdBy,
      })
      .from(Entrevistas)
      .where(eq(Entrevistas.id, id))
      .limit(1);

    if (!entrevista) return err({ type: "entrevista_not_found" });

    if (usuario.role !== "ADMIN" && entrevista.createdBy !== usuario.id) {
      return err({ type: "not_authorized" });
    }

    await dbInstance
      .delete(Entrevistas)
      .where(eq(Entrevistas.id, id));

    return ok({ id });
  } catch (error) {
    logDatabaseError("Database error deleting entrevista:", error);
    return databaseError(error);
  }
};
