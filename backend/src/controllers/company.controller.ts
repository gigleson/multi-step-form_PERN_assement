import { Request, Response } from 'express';
import { pool } from '../db';
import type {
  Company,
  CompanyWithShareholders,
  CreateCompanyBody,
  SaveShareholdersBody,
  ApiResponse,
} from '../types';

// ── Helpers ───────────────────────────────────────────────────────────────────

const fetchWithShareholders = async (id: number): Promise<CompanyWithShareholders> => {
  const [companyRes, shareholdersRes] = await Promise.all([
    pool.query<Company>('SELECT * FROM companies WHERE id = $1', [id]),
    pool.query('SELECT * FROM shareholders WHERE company_id = $1 ORDER BY id', [id]),
  ]);
  return { ...companyRes.rows[0], shareholders: shareholdersRes.rows };
};

// ── Controllers ───────────────────────────────────────────────────────────────

/** POST /companies — create draft after Step 1 */
export const createCompany = async (
  req: Request<{}, {}, CreateCompanyBody>,
  res: Response<ApiResponse<Company>>
): Promise<void> => {
  const { company_name, num_shareholders, total_capital } = req.body;
  try {
    const result = await pool.query<Company>(
      `INSERT INTO companies (company_name, num_shareholders, total_capital)
       VALUES ($1, $2, $3) RETURNING *`,
      [company_name, num_shareholders, total_capital]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error('createCompany:', err);
    res.status(500).json({ success: false, message: 'Failed to create company' });
  }
};

/** PUT /companies/:id — update company (idempotent Step 1 re-save) */
export const updateCompany = async (
  req: Request<{ id: string }, {}, CreateCompanyBody>,
  res: Response<ApiResponse<Company>>
): Promise<void> => {
  const { company_name, num_shareholders, total_capital } = req.body;
  try {
    const result = await pool.query<Company>(
      `UPDATE companies
         SET company_name = $1, num_shareholders = $2, total_capital = $3, updated_at = NOW()
       WHERE id = $4 RETURNING *`,
      [company_name, num_shareholders, total_capital, req.params.id]
    );
    if (!result.rows.length) {
      res.status(404).json({ success: false, message: 'Company not found' });
      return;
    }
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error('updateCompany:', err);
    res.status(500).json({ success: false, message: 'Failed to update company' });
  }
};

/** POST /companies/:id/shareholders — save shareholders + complete */
export const saveShareholders = async (
  req: Request<{ id: string }, {}, SaveShareholdersBody>,
  res: Response<ApiResponse<CompanyWithShareholders>>
): Promise<void> => {
  const companyId = Number(req.params.id);
  const { shareholders } = req.body;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const companyResult = await client.query<Company>(
      'SELECT * FROM companies WHERE id = $1',
      [companyId]
    );
    if (!companyResult.rows.length) {
      await client.query('ROLLBACK');
      res.status(404).json({ success: false, message: 'Company not found' });
      return;
    }

    const { num_shareholders } = companyResult.rows[0];
    if (shareholders.length !== num_shareholders) {
      await client.query('ROLLBACK');
      res.status(400).json({
        success: false,
        message: `Expected ${num_shareholders} shareholders, received ${shareholders.length}`,
      });
      return;
    }

    // Idempotent: delete existing before re-inserting
    await client.query('DELETE FROM shareholders WHERE company_id = $1', [companyId]);

    for (const { first_name, last_name, nationality } of shareholders) {
      await client.query(
        `INSERT INTO shareholders (company_id, first_name, last_name, nationality)
         VALUES ($1, $2, $3, $4)`,
        [companyId, first_name, last_name, nationality]
      );
    }

    await client.query(
      `UPDATE companies SET status = 'complete', updated_at = NOW() WHERE id = $1`,
      [companyId]
    );

    await client.query('COMMIT');

    const result = await fetchWithShareholders(companyId);
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('saveShareholders:', err);
    res.status(500).json({ success: false, message: 'Failed to save shareholders' });
  } finally {
    client.release();
  }
};

/** GET /companies — all companies with shareholders */
export const getAllCompanies = async (
  _req: Request,
  res: Response<ApiResponse<CompanyWithShareholders[]>>
): Promise<void> => {
  try {
    const companies = await pool.query<Company>(
      'SELECT * FROM companies ORDER BY created_at DESC'
    );
    const withShareholders = await Promise.all(
      companies.rows.map((c) => fetchWithShareholders(c.id))
    );
    res.json({ success: true, data: withShareholders });
  } catch (err) {
    console.error('getAllCompanies:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch companies' });
  }
};

/** GET /companies/:id — single company with shareholders */
export const getCompanyById = async (
  req: Request<{ id: string }>,
  res: Response<ApiResponse<CompanyWithShareholders>>
): Promise<void> => {
  try {
    const check = await pool.query('SELECT id FROM companies WHERE id = $1', [req.params.id]);
    if (!check.rows.length) {
      res.status(404).json({ success: false, message: 'Company not found' });
      return;
    }
    const result = await fetchWithShareholders(Number(req.params.id));
    res.json({ success: true, data: result });
  } catch (err) {
    console.error('getCompanyById:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch company' });
  }
};
