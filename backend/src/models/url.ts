import { nanoid } from 'nanoid';
import { query } from '../database/db';

export interface Url {
  id: number;
  user_id: number;
  original_url: string;
  short_code: string;
  click_count: number;
  created_at: Date;
}

export const generateShortCode = (): string => {
  return nanoid(7);
};

export const createUrl = async (
  userId: number,
  originalUrl: string
): Promise<Url> => {
  let shortCode = generateShortCode();
  let exists = true;

  while (exists) {
    const check = await query('SELECT id FROM urls WHERE short_code = $1', [shortCode]);
    if (check.rows.length === 0) {
      exists = false;
    } else {
      shortCode = generateShortCode();
    }
  }

  const result = await query(
    'INSERT INTO urls (user_id, original_url, short_code) VALUES ($1, $2, $3) RETURNING *',
    [userId, originalUrl, shortCode]
  );
  return result.rows[0];
};

export const getUrlByShortCode = async (shortCode: string): Promise<Url | null> => {
  const result = await query('SELECT * FROM urls WHERE short_code = $1', [shortCode]);
  return result.rows[0] || null;
};

export const getUserUrls = async (userId: number): Promise<Url[]> => {
  const result = await query(
    'SELECT * FROM urls WHERE user_id = $1 ORDER BY created_at DESC',
    [userId]
  );
  return result.rows;
};

export const incrementClickCount = async (shortCode: string): Promise<void> => {
  await query('UPDATE urls SET click_count = click_count + 1 WHERE short_code = $1', [shortCode]);
};

export const deleteUrl = async (urlId: number, userId: number): Promise<boolean> => {
  const result = await query(
    'DELETE FROM urls WHERE id = $1 AND user_id = $2 RETURNING id',
    [urlId, userId]
  );
  return result.rows.length > 0;
};

export const getUserUrlCount = async (userId: number): Promise<number> => {
  const result = await query('SELECT COUNT(*) FROM urls WHERE user_id = $1', [userId]);
  return parseInt(result.rows[0].count);
};

