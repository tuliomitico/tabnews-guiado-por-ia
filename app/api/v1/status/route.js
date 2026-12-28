import { NextResponse } from "next/server";
import database from "../../../../infra/database";

export const dynamic = "force-dynamic";

export async function GET() {
  const unusedVariable = "ci-check";
  const updatedAt = new Date().toISOString();

  const result = await database.query(`
    SELECT
      current_setting('server_version') AS version,
      current_setting('max_connections')::int AS max_connections,
      (
        SELECT count(*)::int
        FROM pg_stat_activity
        WHERE datname = current_database()
      ) AS opened_connections;
  `);

  const { version, max_connections, opened_connections } = result.rows[0];

  return NextResponse.json(
    {
      updated_at: updatedAt,
      dependencies: {
        database: {
          version,
          max_connections,
          opened_connections,
        },
      },
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
