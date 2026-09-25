import { Request, Response } from 'express';
import * as listingRepository from '../repositories/listingRepository';
import database from '../config/database';
import { env } from '../config/env';
import { sanitizeInput } from '../utils/errors';

const escapeHtml = (value: unknown) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#039;');

export const createListing = async (req: Request, res: Response) => {
  try {
    const {
      titulo,
      descricao,
      preco,
      condicao,
      categoria_id,
      categoria_nome,
      brand_id,
      brand_name,
      localizacao,
      fotos = [],
      campos_dinamicos = {},
    } = req.body;
    const vendedor_id = req.user?.id;
    const normalizedTitle = sanitizeInput(String(titulo || ''));
    const normalizedDescription = sanitizeInput(String(descricao || ''));
    const normalizedLocation = sanitizeInput(String(localizacao || ''));
    const price = Number(preco);

    // Validações
    if (normalizedTitle.length < 10 || normalizedTitle.length > 200) {
      return res.status(400).json({ error: 'Título deve ter entre 10 e 200 caracteres' });
    }

    if (normalizedDescription.length < 20 || normalizedDescription.length > 5000) {
      return res.status(400).json({ error: 'Descrição deve ter entre 20 e 5000 caracteres' });
    }

    if (!Number.isFinite(price) || price <= 0 || price > 10_000_000) {
      return res.status(400).json({ error: 'Preço deve ser maior que 0' });
    }

    if (!Array.isArray(fotos) || fotos.length === 0 || fotos.some((foto) => typeof foto !== 'string' || !foto.trim())) {
      return res.status(400).json({ error: 'Adicione pelo menos uma foto válida do produto' });
    }

    // Resolve pelo nome quando disponível. Isso evita que uma base criada em
    // versões anteriores (com outros IDs) impeça a publicação do anúncio.
    let resolvedCategoryId = categoria_id;
    if (typeof categoria_nome === 'string' && categoria_nome.trim()) {
      const categoryName = categoria_nome.trim();
      const existingCategory = await database.query(
        'SELECT id FROM categories WHERE LOWER(nome) = LOWER($1)',
        [categoryName]
      );
      if (existingCategory.rows.length > 0) {
        resolvedCategoryId = existingCategory.rows[0].id;
      } else {
        const slug = categoryName
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');
        const newCategory = await database.query(
          `INSERT INTO categories (nome, slug)
           VALUES ($1, $2)
           ON CONFLICT (slug) DO UPDATE SET nome = EXCLUDED.nome
           RETURNING id`,
          [categoryName, slug]
        );
        resolvedCategoryId = newCategory.rows[0].id;
      }
    }

    // Valida categoria
    const catResult = await database.query('SELECT id FROM categories WHERE id = $1', [resolvedCategoryId]);
    if (catResult.rows.length === 0) {
      return res.status(400).json({ error: 'Categoria não encontrada' });
    }

    // Usa a marca cadastrada ou cria uma nova para o vendedor não ficar
    // limitado à lista inicial de fabricantes.
    let resolvedBrandId = brand_id;
    if (!resolvedBrandId && typeof brand_name === 'string' && brand_name.trim()) {
      const existingBrand = await database.query(
        'SELECT id FROM brands WHERE LOWER(nome) = LOWER($1)',
        [brand_name.trim()]
      );
      if (existingBrand.rows.length > 0) {
        resolvedBrandId = existingBrand.rows[0].id;
      } else {
        const newBrand = await database.query(
          'INSERT INTO brands (nome) VALUES ($1) RETURNING id',
          [brand_name.trim()]
        );
        resolvedBrandId = newBrand.rows[0].id;
      }
    }

    // Valida marca
    const brandResult = await database.query('SELECT id FROM brands WHERE id = $1', [resolvedBrandId]);
    if (brandResult.rows.length === 0) {
      return res.status(400).json({ error: 'Marca não encontrada' });
    }

    // Cria anúncio
    const listing = await listingRepository.create({
      titulo: normalizedTitle,
      descricao: normalizedDescription,
      preco: price,
      condicao,
      categoria_id: resolvedCategoryId,
      brand_id: resolvedBrandId,
      localizacao: normalizedLocation,
      vendedor_id: vendedor_id!,
      // A publicação é imediata. Assim ela continua aparecendo após recarregar
      // a página, que exibe somente anúncios com status "ativo".
      status: 'ativo',
    });

    // As imagens são enviadas pelo frontend para o Cloudinary; aqui guardamos
    // as URLs no PostgreSQL para que o anúncio possa ser reconstruído depois
    // de um F5 ou de uma nova sessão.
    if (Array.isArray(fotos)) {
      await Promise.all(
        fotos.map((url: unknown, ordem: number) =>
          typeof url === 'string' && url.trim()
            ? database.query(
                'INSERT INTO listing_images (listing_id, url_imagem, ordem) VALUES ($1, $2, $3)',
                [listing.id, url.trim(), ordem]
              )
            : Promise.resolve()
        )
      );
    }

    // Salva os campos específicos da categoria (ex.: capacidade, socket etc.).
    if (campos_dinamicos && typeof campos_dinamicos === 'object' && !Array.isArray(campos_dinamicos)) {
      await Promise.all(
        Object.entries(campos_dinamicos)
          .filter(([chave, valor]) => chave.length <= 255 && valor !== null && valor !== undefined && String(valor).trim() !== '')
          .slice(0, 150)
          .map(([chave, valor]) =>
            database.query(
              'INSERT INTO listing_attributes (listing_id, chave, valor) VALUES ($1, $2, $3)',
              [listing.id, chave, sanitizeInput(String(valor)).slice(0, 500)]
            )
          )
      );
    }

    return res.status(201).json({
      id: listing.id,
      mensagem: 'Anúncio publicado com sucesso',
    });
  } catch (error) {
    console.error('Erro ao criar anúncio:', error);
    return res.status(400).json({ error: 'Erro ao criar anúncio' });
  }
};

export const getAllListings = async (req: Request, res: Response) => {
  try {
    const {
      categoria_id,
      brand_id,
      preco_min,
      preco_max,
      condicao,
      localizacao,
      page = 1,
      limit = 20,
    } = req.query;

    const pageNum = parseInt(page as string) || 1;
    const limitNum = Math.min(Math.max(parseInt(limit as string) || 20, 1), 100);
    const skip = (pageNum - 1) * limitNum;

    const filtros = {
      categoria_id: categoria_id ? parseInt(categoria_id as string) : undefined,
      brand_id: brand_id ? parseInt(brand_id as string) : undefined,
      preco_min: preco_min ? parseFloat(preco_min as string) : undefined,
      preco_max: preco_max ? parseFloat(preco_max as string) : undefined,
      condicao: condicao as string,
      localizacao: localizacao as string,
    };

    const listings = await listingRepository.findAll(skip, limitNum, filtros);

    // Conta total
    const totalResult = await database.query('SELECT COUNT(*) as count FROM listings WHERE status = $1', [
      'ativo',
    ]);
    const total = totalResult.rows[0].count;

    return res.json({
      data: listings,
      page: pageNum,
      total,
    });
  } catch (error) {
    console.error('Erro ao listar anúncios:', error);
    return res.status(500).json({ error: 'Erro ao listar anúncios' });
  }
};

export const getMyListings = async (req: Request, res: Response) => {
  try {
    const listings = await listingRepository.findBySeller(req.user!.id);
    return res.json({ data: listings });
  } catch (error) {
    console.error('Erro ao listar anúncios do vendedor:', error);
    return res.status(500).json({ error: 'Erro ao listar seus anúncios' });
  }
};

export const getListingById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const listing = await listingRepository.findById(id);

    if (!listing) {
      return res.status(404).json({ error: 'Não encontrado' });
    }

    // Busca fotos
    const fotosResult = await database.query(
      'SELECT url_imagem FROM listing_images WHERE listing_id = $1 ORDER BY ordem',
      [id]
    );

    // Busca especificações
    const specsResult = await database.query(
      'SELECT * FROM listing_attributes WHERE listing_id = $1',
      [id]
    );

    return res.json({
      listing,
      fotos: fotosResult.rows.map((row: any) => row.url_imagem),
      specs: specsResult.rows,
    });
  } catch (error) {
    console.error('Erro ao buscar anúncio:', error);
    return res.status(500).json({ error: 'Erro ao buscar anúncio' });
  }
};

/**
 * Página mínima para compartilhamento. O WhatsApp lê as metas Open Graph
 * antes de abrir o link; a pessoa é então encaminhada ao anúncio no site.
 */
export const getListingSharePage = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const listing = await listingRepository.findById(id);
    if (!listing || listing.status !== 'ativo') return res.status(404).send('Anúncio não encontrado');

    const imageResult = await database.query(
      'SELECT url_imagem FROM listing_images WHERE listing_id = $1 ORDER BY ordem LIMIT 1',
      [id]
    );
    const image = imageResult.rows[0]?.url_imagem || '';
    const siteUrl = env.CORS_ORIGIN.split(',')[0].trim().replace(/\/$/, '');
    const productUrl = `${siteUrl}/?produto=${encodeURIComponent(id)}`;
    const shareUrl = `${req.protocol}://${req.get('host')}${req.originalUrl}`;
    const title = `${listing.titulo} | Rolist`;
    const description = `Anúncio no Rolist · R$ ${Number(listing.preco).toLocaleString('pt-BR')}`;

    res.setHeader('Cache-Control', 'public, max-age=300');
    res.type('html').send(`<!doctype html>
<html lang="pt-BR"><head>
<meta charset="utf-8">
<meta property="og:type" content="product">
<meta property="og:site_name" content="Rolist">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
${image ? `<meta property="og:image" content="${escapeHtml(image)}">` : ''}
<meta property="og:url" content="${escapeHtml(shareUrl)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeHtml(title)}">
<meta name="twitter:description" content="${escapeHtml(description)}">
${image ? `<meta name="twitter:image" content="${escapeHtml(image)}">` : ''}
<meta http-equiv="refresh" content="0;url=${escapeHtml(productUrl)}">
<title>${escapeHtml(title)}</title>
</head><body><p>Abrindo anúncio… <a href="${escapeHtml(productUrl)}">Continuar</a></p></body></html>`);
  } catch (error) {
    console.error('Erro ao gerar prévia de compartilhamento:', error);
    return res.status(500).send('Erro ao gerar compartilhamento');
  }
};

export const updateListing = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const vendedor_id = req.user?.id;
    const body = req.body || {};
    const data: Record<string, unknown> = {};
    for (const field of ['titulo', 'descricao', 'preco', 'condicao', 'categoria_id', 'localizacao', 'brand_name', 'fotos']) {
      if (body[field] !== undefined) data[field] = body[field];
    }

    if (typeof data.titulo === 'string') data.titulo = sanitizeInput(data.titulo);
    if (typeof data.descricao === 'string') data.descricao = sanitizeInput(data.descricao);
    if (typeof data.localizacao === 'string') data.localizacao = sanitizeInput(data.localizacao);
    if (data.titulo !== undefined && (String(data.titulo).length < 10 || String(data.titulo).length > 200)) {
      return res.status(400).json({ error: 'Título deve ter entre 10 e 200 caracteres.' });
    }
    if (data.descricao !== undefined && (String(data.descricao).length < 20 || String(data.descricao).length > 5000)) {
      return res.status(400).json({ error: 'Descrição deve ter entre 20 e 5000 caracteres.' });
    }
    if (data.preco !== undefined && (!Number.isFinite(Number(data.preco)) || Number(data.preco) <= 0 || Number(data.preco) > 10_000_000)) {
      return res.status(400).json({ error: 'Preço deve ser maior que 0.' });
    }
    if (data.condicao !== undefined && !['novo', 'usado', 'seminovo', 'para_pecas'].includes(String(data.condicao))) {
      return res.status(400).json({ error: 'Condição do anúncio inválida.' });
    }

    // A tela de edição recebe a marca como texto. Reaproveitamos a mesma
    // resolução usada na publicação para permitir alterar esse campo.
    if (typeof data.brand_name === 'string' && data.brand_name.trim()) {
      const brandName = data.brand_name.trim();
      const existingBrand = await database.query(
        'SELECT id FROM brands WHERE LOWER(nome) = LOWER($1)',
        [brandName]
      );
      if (existingBrand.rows.length > 0) {
        data.brand_id = existingBrand.rows[0].id;
      } else {
        const newBrand = await database.query(
          'INSERT INTO brands (nome) VALUES ($1) RETURNING id',
          [brandName]
        );
        data.brand_id = newBrand.rows[0].id;
      }
    }

    const listing = await listingRepository.update(id, vendedor_id!, data);

    if (!listing) {
      return res.status(404).json({ error: 'Anúncio não encontrado ou não autorizado' });
    }

    if (Array.isArray(data.fotos)) {
      const fotos = data.fotos
        .filter((foto: unknown) => {
          if (typeof foto !== 'string' || foto.length > 2_000) return false;
          try {
            const parsed = new URL(foto);
            return parsed.protocol === 'https:' && parsed.hostname.endsWith('cloudinary.com');
          } catch {
            return false;
          }
        })
        .slice(0, 6);
      if (!fotos.length) return res.status(400).json({ error: 'Mantenha ao menos uma foto no anúncio.' });
      await database.query('DELETE FROM listing_images WHERE listing_id = $1', [id]);
      await Promise.all(fotos.map((url: string, ordem: number) => database.query(
        'INSERT INTO listing_images (listing_id, url_imagem, ordem) VALUES ($1, $2, $3)', [id, url.trim(), ordem]
      )));
    }

    // Especificações da categoria: quando enviadas, substituem as anteriores
    // para que a edição reflita exatamente o que o vendedor preencheu.
    const camposDinamicos = body.campos_dinamicos;
    if (camposDinamicos && typeof camposDinamicos === 'object' && !Array.isArray(camposDinamicos)) {
      const entries = Object.entries(camposDinamicos)
        .filter(([chave, valor]) => typeof chave === 'string' && chave.length <= 255 && valor !== null && valor !== undefined && String(valor).trim() !== '')
        .slice(0, 150);
      await database.query('DELETE FROM listing_attributes WHERE listing_id = $1', [id]);
      await Promise.all(entries.map(([chave, valor]) => database.query(
        'INSERT INTO listing_attributes (listing_id, chave, valor) VALUES ($1, $2, $3)',
        [id, chave, sanitizeInput(String(valor)).slice(0, 500)]
      )));
    }

    return res.json(listing);
  } catch (error) {
    console.error('Erro ao atualizar anúncio:', error);
    return res.status(400).json({ error: 'Erro ao atualizar anúncio' });
  }
};

/** O vendedor pode pausar, reativar ou remover os próprios anúncios. */
export const updateMyListingStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!['ativo', 'pausado', 'removido'].includes(status)) {
      return res.status(400).json({ error: 'Você só pode pausar, reativar ou remover um anúncio.' });
    }

    const current = await database.query(
      'SELECT status FROM listings WHERE id = $1 AND vendedor_id = $2',
      [id, req.user!.id]
    );
    if (!current.rows.length) return res.status(404).json({ error: 'Anúncio não encontrado ou não autorizado.' });
    if (current.rows[0].status === 'vendido' || (current.rows[0].status === 'removido' && status !== 'ativo')) {
      return res.status(400).json({ error: 'Este anúncio não pode mais ser alterado.' });
    }

    const result = await database.query(
      'UPDATE listings SET status = $1 WHERE id = $2 AND vendedor_id = $3 RETURNING id, status',
      [status, id, req.user!.id]
    );
    return res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao alterar status do próprio anúncio:', error);
    return res.status(400).json({ error: 'Não foi possível alterar o status do anúncio.' });
  }
};

export const deleteListing = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const vendedor_id = req.user?.id;

    const deleted = await listingRepository.deleteListing(id, vendedor_id!);

    if (!deleted) {
      return res.status(404).json({ error: 'Anúncio não encontrado ou não autorizado' });
    }

    return res.json({ message: 'Anúncio deletado com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar anúncio:', error);
    return res.status(400).json({ error: 'Erro ao deletar anúncio' });
  }
};
