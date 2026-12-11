import { Client } from "pg";

function isLocalHost(host) {
  return host === "localhost" || host === "127.0.0.1" || host === "::1";
}

function getTargetHost() {
  if (process.env.POSTGRES_HOST) {
    return process.env.POSTGRES_HOST;
  }

  if (process.env.DATABASE_URL) {
    try {
      return new URL(process.env.DATABASE_URL).hostname;
    } catch {
      return null;
    }
  }

  return null;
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

  if (process.env.NODE_ENV === "production") {
    return !isLocalHost(getTargetHost());
  }

  return false;
}

function getClientConfig() {
  const ssl = getSSLValues();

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

  if (process.env.DATABASE_URL) {
    return {
      connectionString: process.env.DATABASE_URL,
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
};

export default database;
