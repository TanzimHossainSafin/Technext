import express, { Response } from 'express';
import { getUrlByShortCode, incrementClickCount } from '../models/url';

const router = express.Router();

router.get('/:shortCode', async (req, res: Response) => {
  try {
    const { shortCode } = req.params;
    const url = await getUrlByShortCode(shortCode);

    if (!url) {
      return res.status(404).json({ error: 'Short URL not found' });
    }

    await incrementClickCount(shortCode);
    res.redirect(url.original_url);
  } catch (error) {
    res.status(500).json({ error: 'Failed to redirect' });
  }
});

export default router;

