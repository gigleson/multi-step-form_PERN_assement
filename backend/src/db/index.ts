import { Pool } from 'pg';

export const pool = new Pool({
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 5432),
  database: process.env.DB_NAME ?? 'incorporation_db',
  user: process.env.DB_USER ?? 'postgres',
  password: process.env.DB_PASSWORD ?? 'postgres',
});

export const initDB = async (): Promise<void> => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    await client.query(`
      CREATE TABLE IF NOT EXISTS companies (
        id               SERIAL PRIMARY KEY,
        company_name     VARCHAR(255)   NOT NULL,
        num_shareholders INTEGER        NOT NULL CHECK (num_shareholders > 0),
        total_capital    NUMERIC(15,2)  NOT NULL CHECK (total_capital >= 0),
        status           VARCHAR(20)    NOT NULL DEFAULT 'draft'
                                        CHECK (status IN ('draft', 'complete')),
        created_at       TIMESTAMPTZ    DEFAULT NOW(),
        updated_at       TIMESTAMPTZ    DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS shareholders (
        id           SERIAL PRIMARY KEY,
        company_id   INTEGER      NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
        first_name   VARCHAR(100) NOT NULL,
        last_name    VARCHAR(100) NOT NULL,
        nationality  VARCHAR(100) NOT NULL,
        created_at   TIMESTAMPTZ  DEFAULT NOW(),
        updated_at   TIMESTAMPTZ  DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_shareholders_company_id ON shareholders(company_id);
    `);

    await client.query('COMMIT');
    console.log('✅ Database initialised');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ DB init failed:', err);
    throw err;
  } finally {
    client.release();
  }
};
