const { Client } = require("pg");

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is missing");
  }

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    connectionTimeoutMillis: 15000,
  });

  try {
    await client.connect();

    const info = await client.query(`
      SELECT current_database() AS database,
             current_schema() AS schema
    `);
    console.log("DATABASE INFO:", info.rows[0]);

    const tables = await client.query(`
      SELECT tablename
      FROM pg_tables
      WHERE schemaname = current_schema()
      ORDER BY tablename
    `);

    console.log("PRODUCTION TABLES:");
    console.log(tables.rows.map(row => row.tablename));

    const exists = tables.rows.some(
      row => row.tablename === "_prisma_migrations"
    );

    if (exists) {
      const migrations = await client.query(`
        SELECT migration_name,
          CASE
            WHEN finished_at IS NOT NULL THEN 'APPLIED'
            WHEN rolled_back_at IS NOT NULL THEN 'ROLLED_BACK'
            ELSE 'INCOMPLETE_OR_FAILED'
          END AS state
        FROM "_prisma_migrations"
        ORDER BY started_at
      `);
      console.log("MIGRATION HISTORY:", migrations.rows);
    } else {
      console.log("MIGRATION HISTORY: TABLE NOT FOUND");
    }
  } finally {
    await client.end();
  }
}

main().catch(error => {
  console.error("DIAGNOSTIC ERROR:", error.message);
  process.exitCode = 1;
});
