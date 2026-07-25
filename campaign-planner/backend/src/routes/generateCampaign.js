import { Router } from 'express';
import { generateCampaign } from '../services/gemini.js';

const router = Router();

router.post('/generate-campaign', async (req, res) => {
  const {
    product_name,
    product_description,
    objective,
    target_region,
    target_language,
    enable_meme_mode,
    competitor_claim,
  } = req.body || {};

  if (!product_name || !product_description || !objective) {
    return res.status(400).json({
      success: false,
      error: 'product_name, product_description, and objective are required.',
    });
  }

  try {
    const data = await generateCampaign({
      product_name,
      product_description,
      objective,
      target_region,
      target_language,
      enable_meme_mode,
      competitor_claim,
    });

    return res.status(200).json({ success: true, data });
  } catch (err) {
    console.error('generate-campaign error:', err);
    return res.status(502).json({
      success: false,
      error: 'Failed to generate campaign. Please try again.',
    });
  }
});

export default router;
