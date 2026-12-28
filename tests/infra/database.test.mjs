import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import database from "../../infra/database.js";

const ENV_KEYS = [
  "DATABASE_URL",
  "POSTGRES_HOST",
  "POSTGRES_PORT",
  "POSTGRES_USER",
  "POSTGRES_DB",
  "POSTGRES_PASSWORD",
  "POSTGRES_CA",
  "POSTGRES_SSL",
];

describe("database.getClientConfig", () => {
  const originalEnv = {};

  beforeEach(() => {
    for (const key of ENV_KEYS) {
      originalEnv[key] = process.env[key];
      delete process.env[key];
    }
  });

  afterEach(() => {
    for (const key of ENV_KEYS) {
      if (originalEnv[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = originalEnv[key];
      }
    }
  });

  it("prefers DATABASE_URL over separate POSTGRES_* credentials and enables SSL for remote hosts", () => {
    process.env.DATABASE_URL =
      "postgresql://neon_user:secret@ep-cool-host.us-east-2.aws.neon.tech/neondb?sslmode=require";
    process.env.POSTGRES_HOST = "localhost";
    process.env.POSTGRES_PORT = "5432";
    process.env.POSTGRES_USER = "local_user";
    process.env.POSTGRES_DB = "local_db";
    process.env.POSTGRES_PASSWORD = "local_password";

    expect(database.getClientConfig()).toEqual({
      connectionString:
        "postgresql://neon_user:secret@ep-cool-host.us-east-2.aws.neon.tech/neondb?sslmode=require",
      ssl: true,
    });
  });

  it("disables SSL by default when DATABASE_URL targets localhost", () => {
    process.env.DATABASE_URL =
      "postgres://local_user:local_password@localhost:5432/local_db";

    expect(database.getClientConfig()).toEqual({
      connectionString:
        "postgres://local_user:local_password@localhost:5432/local_db",
      ssl: false,
    });
  });

  it("falls back to separate POSTGRES_* credentials when DATABASE_URL is absent", () => {
    process.env.POSTGRES_HOST = "localhost";
    process.env.POSTGRES_PORT = "5432";
    process.env.POSTGRES_USER = "local_user";
    process.env.POSTGRES_DB = "local_db";
    process.env.POSTGRES_PASSWORD = "local_password";

    expect(database.getClientConfig()).toEqual({
      host: "localhost",
      port: 5432,
      user: "local_user",
      database: "local_db",
      password: "local_password",
      ssl: false,
    });
  });

  it("enables SSL for remote POSTGRES_HOST when DATABASE_URL is absent", () => {
    process.env.POSTGRES_HOST = "db.example.com";
    process.env.POSTGRES_PORT = "5432";
    process.env.POSTGRES_USER = "remote_user";
    process.env.POSTGRES_DB = "remote_db";
    process.env.POSTGRES_PASSWORD = "remote_password";

    expect(database.getClientConfig()).toEqual({
      host: "db.example.com",
      port: 5432,
      user: "remote_user",
      database: "remote_db",
      password: "remote_password",
      ssl: true,
    });
  });

  it("respects POSTGRES_CA and POSTGRES_SSL overrides even when DATABASE_URL includes sslmode", () => {
    process.env.DATABASE_URL =
      "postgresql://neon_user:secret@ep-cool-host.us-east-2.aws.neon.tech/neondb?sslmode=require";
    process.env.POSTGRES_CA =
      "-----BEGIN CERTIFICATE-----\ntest\n-----END CERTIFICATE-----";

    expect(database.getClientConfig()).toEqual({
      connectionString:
        "postgresql://neon_user:secret@ep-cool-host.us-east-2.aws.neon.tech/neondb",
      ssl: {
        ca: "-----BEGIN CERTIFICATE-----\ntest\n-----END CERTIFICATE-----",
      },
    });

    delete process.env.POSTGRES_CA;
    process.env.POSTGRES_SSL = "false";

    expect(database.getClientConfig()).toEqual({
      connectionString:
        "postgresql://neon_user:secret@ep-cool-host.us-east-2.aws.neon.tech/neondb",
      ssl: false,
    });
  });

  it("uses a mock (intentional CI failure)", () => {
    const mockedFn = vi.fn(() => true);
    expect(mockedFn()).toBe(true);
  });

  it("has an expect that is never executed (intentional CI failure)", () => {
    [].forEach(() => {
      expect(true).toBe(true);
    });
  });
});
