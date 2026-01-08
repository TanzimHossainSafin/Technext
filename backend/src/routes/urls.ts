import express, { Response } from 'express';
import { AuthRequest, authenticate } from '../middleware/auth';
import {
  createUrl,
  getUserUrls,
  deleteUrl,
  getUserUrlCount,
} from '../models/url';
import { z } from 'zod';

const router = express.Router();

const MAX_FREE_URLS = 100;

const createUrlSchema = z.object({
  originalUrl: z.string().url(),
});

router.use(authenticate);

router.post('/shorten', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { originalUrl } = createUrlSchema.parse(req.body);

    const urlCount = await getUserUrlCount(userId);
    if (urlCount >= MAX_FREE_URLS) {
      return res.status(403).json({
        error: 'URL limit reached',
        message: 'You have reached the maximum limit of 100 shortened URLs. Please upgrade to create more.',
      });
    }

    const url = await createUrl(userId, originalUrl);
    const shortUrl = `${req.protocol}://${req.get('host')}/${url.short_code}`;

    res.status(201).json({
      id: url.id,
      originalUrl: url.original_url,
      shortCode: url.short_code,
      shortUrl,
      clickCount: url.click_count,
      createdAt: url.created_at,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid URL format' });
    }
    res.status(500).json({ error: 'Failed to create short URL' });
  }
});

router.get('/dashboard', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const urls = await getUserUrls(userId);
    const urlCount = await getUserUrlCount(userId);

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const urlsWithShortUrl = urls.map((url) => ({
      id: url.id,
      originalUrl: url.original_url,
      shortCode: url.short_code,
      shortUrl: `${baseUrl}/${url.short_code}`,
      clickCount: url.click_count,
      createdAt: url.created_at,
    }));

    res.json({
      urls: urlsWithShortUrl,
      urlCount,
      maxUrls: MAX_FREE_URLS,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch URLs' });
  }
});

router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const urlId = parseInt(req.params.id);

    if (isNaN(urlId)) {
      return res.status(400).json({ error: 'Invalid URL ID' });
    }

    const deleted = await deleteUrl(urlId, userId);
    if (!deleted) {
      return res.status(404).json({ error: 'URL not found' });
    }

    res.json({ message: 'URL deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete URL' });
  }
});

export default router;

