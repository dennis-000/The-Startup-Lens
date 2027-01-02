import type pg from "pg";
import { isUniqueViolation } from "../../../../db/errors/isUniqueViolation.js";
import { AppError } from "../../../../http/errors/AppError.js";
import { findBuilderByUsername } from "../../../builders/repo/read/findBuilderByUsername.js";
import { findUserById } from "../../../users/repo/read/findUserById.js";
import { findPendingConnection } from "../../repo/read/findPendingConnection.js";
import { createConnection as createConnectionRepo } from "../../repo/write/createConnection.js";
import type { Connection } from "../../model/Connection.js";

export type CreateConnectionInput = {
  toUsername: string;
  message: string;
};

export const createConnection = async (
  pool: pg.Pool,
  fromUid: string,
  input: CreateConnectionInput,
): Promise<Connection> => {
  const sender = await findUserById(pool, fromUid);
  if (!sender) {
    throw new AppError({
      statusCode: 404,
      code: "USER_NOT_FOUND",
      message: "User account not found",
      errors: { auth: ["Sign in again and retry."] },
    });
  }

  const target = await findBuilderByUsername(pool, input.toUsername);
  if (!target) {
    throw new AppError({
      statusCode: 404,
      code: "BUILDER_NOT_FOUND",
      message: "Builder profile not found",
      errors: { toUsername: ["This builder profile no longer exists."] },
    });
  }

  if (target.userId === fromUid) {
    throw new AppError({
      statusCode: 400,
      code: "SELF_CONNECTION_NOT_ALLOWED",
      message: "You cannot send an introduction request to yourself",
      errors: { toUsername: ["Choose another builder to connect with."] },
    });
  }

  const existing = await findPendingConnection(pool, fromUid, input.toUsername);
  if (existing) {
    throw new AppError({
      statusCode: 409,
      code: "CONNECTION_ALREADY_PENDING",
      message: "A pending introduction request already exists",
      errors: { toUsername: ["You already have a pending intro request with this builder."] },
    });
  }

  try {
    return await createConnectionRepo(pool, {
      fromUid,
      fromName: sender.displayName,
      toUsername: input.toUsername,
      toName: target.displayName,
      message: input.message,
      status: "pending",
    });
  } catch (error) {
    // The partial unique index is the real guard against simultaneous requests.
    if (isUniqueViolation(error)) {
      throw new AppError({
        statusCode: 409,
        code: "CONNECTION_ALREADY_PENDING",
        message: "A pending introduction request already exists",
        errors: { toUsername: ["You already have a pending intro request with this builder."] },
      });
    }

    throw error;
  }
};
