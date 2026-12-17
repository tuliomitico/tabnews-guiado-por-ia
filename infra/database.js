import { Client } from "pg";

function isLocalHost(host) {
  return host === "localhost" || host === "127.0.0.1" || host === "::1";
}

function getDatabaseUrl() {
  return process.env.DATABASE_URL?.trim() || null;
}

function getTargetHost() {
  const databaseUrl = getDatabaseUrl();

  if (databaseUrl) {
    try {
      return new URL(databaseUrl).hostname;
    } catch {
      return null;
    }
  }

  if (process.env.POSTGRES_HOST) {
    return process.env.POSTGRES_HOST;
  }

  return null;
}

function hasExplicitSSLConfig() {
  return Boolean(
    process.env.POSTGRES_CA ||
    process.env.POSTGRES_SSL === "true" ||
    process.env.POSTGRES_SSL === "false",
  );
}

function getSSLValues() {
  if (process.env.POSTGRES_CA) {
    return {
      ca: process.env.POSTGRES_CA,
    };
  }

  if (process.env.POSTGRES_SSL === "true") {
    return true;
  }

  if (process.env.POSTGRES_SSL === "false") {
    return false;
  }

  const host = getTargetHost();

  if (host) {
    return !isLocalHost(host);
  }

  return false;
}

function normalizeConnectionString(connectionString) {
  if (!hasExplicitSSLConfig()) {
    return connectionString;
  }

  try {
    const parsedUrl = new URL(connectionString);
    parsedUrl.searchParams.delete("sslmode");
    parsedUrl.searchParams.delete("ssl");
    return parsedUrl.toString();
  } catch {
    return connectionString;
  }
}

function getClientConfig() {
  const ssl = getSSLValues();
  const databaseUrl = getDatabaseUrl();

  if (databaseUrl) {
    return {
      connectionString: normalizeConnectionString(databaseUrl),
      ssl,
    };
  }

  if (process.env.POSTGRES_HOST) {
    return {
      host: process.env.POSTGRES_HOST,
      port: Number(process.env.POSTGRES_PORT),
      user: process.env.POSTGRES_USER,
      database: process.env.POSTGRES_DB,
      password: process.env.POSTGRES_PASSWORD,
      ssl,
    };
  }

  return { ssl };
}

async function getNewClient() {
  const client = new Client(getClientConfig());
  await client.connect();
  return client;
}

async function query(queryObject) {
  let client;

  try {
    client = await getNewClient();
    return await client.query(queryObject);
  } finally {
    await client?.end();
  }
}

const database = {
  query,
  getNewClient,
  getClientConfig,
};

export default database;
