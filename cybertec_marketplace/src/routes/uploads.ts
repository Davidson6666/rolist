import { Router, Request, Response } from 'express';
import { createHash } from 'crypto';
import { authenticateToken } from '../middlewares/auth';
import { env } from '../config/env';
import { rateLimit } from '../middlewares/rateLimit';

const router = Router();

router.post('/listing-image', rateLimit({ windowMs: 60_000, maxRequests: 10, message: 'Muitos envios de imagem. Aguarde um minuto.' }), authenticateToken, async (req: Request, res: Response) => {
  const { image } = req.body;

  if (typeof image !== 'string' || image.length > 900_000 || !/^data:image\/(png|jpe?g|webp);base64,/.test(image)) {
    return res.status(400).json({ error: 'Envie uma imagem válida.' });
  }

  const [, encodedImage = ''] = image.split(',', 2);
  if (!encodedImage || encodedImage.length > 880_000 || !/^[A-Za-z0-9+/=]+$/.test(encodedImage)) {
    return res.status(400).json({ error: 'Arquivo de imagem inválido.' });
  }

  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
    return res.status(503).json({ error: 'O envio de imagens não está configurado no servidor.' });
  }

  try {
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const folder = 'rolist-listings';
    const signature = createHash('sha1')
      .update(`folder=${folder}&timestamp=${timestamp}${env.CLOUDINARY_API_SECRET}`)
      .digest('hex');

    const formData = new FormData();
    formData.append('file', image);
    formData.append('api_key', env.CLOUDINARY_API_KEY);
    formData.append('timestamp', timestamp);
    formData.append('folder', folder);
    formData.append('signature', signature);

    const cloudinaryResponse = await fetch(
      `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/image/upload`,
      { method: 'POST', body: formData }
    );
    const data = await cloudinaryResponse.json() as { secure_url?: string };

    if (!cloudinaryResponse.ok || !data.secure_url) {
      throw new Error('Cloudinary rejeitou o envio da imagem');
    }

    return res.status(201).json({ url: data.secure_url });
  } catch (error) {
    console.error('Erro ao enviar imagem do anúncio:', error);
    return res.status(502).json({ error: 'Não foi possível enviar a imagem agora.' });
  }
});

export default router;
