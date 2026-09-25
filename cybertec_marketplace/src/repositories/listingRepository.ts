import database from '../config/database';
import { Listing } from '../models/types';

interface ListingData {
  titulo: string;
  descricao: string;
  preco: number;
  condicao: string;
  categoria_id: number;
  brand_id: number;
  localizacao: string;
  status?: string;
  vendedor_id: string;
  destacado?: boolean;
}

interface FilterOptions {
  categoria_id?: number;
  brand_id?: number;
  preco_min?: number;
  preco_max?: number;
  condicao?: string;
  localizacao?: string;
}

export const findAll = async (
  skip: number,
  limit: number,
  filtros: FilterOptions = {}
): Promise<Listing[]> => {
  let query = `SELECT listings.*, categories.nome AS categoria_nome, users.nome AS vendedor_nome, (
    SELECT url_imagem
    FROM listing_images
    WHERE listing_id = listings.id
    ORDER BY ordem ASC
    LIMIT 1
  ) AS foto_principal, ARRAY(
    SELECT url_imagem
    FROM listing_images
    WHERE listing_id = listings.id
    ORDER BY ordem ASC
  ) AS fotos
  FROM listings
  INNER JOIN categories ON categories.id = listings.categoria_id
  INNER JOIN users ON users.id = listings.vendedor_id
  WHERE listings.status = $1`;
  const params: any[] = ['ativo'];
  let paramIndex = 2;

  if (filtros.categoria_id !== undefined) {
    query += ` AND categoria_id = $${paramIndex}`;
    params.push(filtros.categoria_id);
    paramIndex++;
  }

  if (filtros.brand_id !== undefined) {
    query += ` AND brand_id = $${paramIndex}`;
    params.push(filtros.brand_id);
    paramIndex++;
  }

  if (filtros.preco_min !== undefined) {
    query += ` AND preco >= $${paramIndex}`;
    params.push(filtros.preco_min);
    paramIndex++;
  }

  if (filtros.preco_max !== undefined) {
    query += ` AND preco <= $${paramIndex}`;
    params.push(filtros.preco_max);
    paramIndex++;
  }

  if (filtros.condicao) {
    query += ` AND condicao = $${paramIndex}`;
    params.push(filtros.condicao);
    paramIndex++;
  }

  if (filtros.localizacao) {
    query += ` AND localizacao = $${paramIndex}`;
    params.push(filtros.localizacao);
    paramIndex++;
  }

  query += ` ORDER BY destacado DESC, criado_em DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
  params.push(limit, skip);

  const result = await database.query(query, params);
  return result.rows;
};

export const findBySeller = async (vendedorId: string): Promise<Listing[]> => {
  const result = await database.query(
    `SELECT listings.*, categories.nome AS categoria_nome, users.nome AS vendedor_nome, (
      SELECT url_imagem FROM listing_images
      WHERE listing_id = listings.id
      ORDER BY ordem ASC LIMIT 1
    ) AS foto_principal, ARRAY(
      SELECT url_imagem FROM listing_images
      WHERE listing_id = listings.id
      ORDER BY ordem ASC
    ) AS fotos
    FROM listings
    INNER JOIN categories ON categories.id = listings.categoria_id
    INNER JOIN users ON users.id = listings.vendedor_id
    WHERE listings.vendedor_id = $1
    ORDER BY listings.criado_em DESC`,
    [vendedorId]
  );
  return result.rows;
};

export const findById = async (id: string): Promise<Listing | null> => {
  const result = await database.query(
    `SELECT listings.*, categories.nome AS categoria_nome, brands.nome AS brand_nome,
      users.nome AS vendedor_nome
     FROM listings
     INNER JOIN categories ON categories.id = listings.categoria_id
     INNER JOIN brands ON brands.id = listings.brand_id
     INNER JOIN users ON users.id = listings.vendedor_id
     WHERE listings.id = $1`,
    [id]
  );
  return result.rows.length > 0 ? result.rows[0] : null;
};

export const create = async (data: ListingData): Promise<Listing> => {
  const result = await database.query(
    'INSERT INTO listings (titulo, descricao, preco, condicao, categoria_id, brand_id, localizacao, vendedor_id, status, destacado) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *',
    [
      data.titulo,
      data.descricao,
      data.preco,
      data.condicao,
      data.categoria_id,
      data.brand_id,
      data.localizacao,
      data.vendedor_id,
      data.status || 'pendente_aprovacao',
      false,
    ]
  );
  return result.rows[0];
};

export const update = async (id: string, vendedor_id: string, data: Partial<ListingData>): Promise<Listing | null> => {
  const updates: string[] = [];
  const params: any[] = [];
  let paramIndex = 1;

  if (data.titulo !== undefined) {
    updates.push(`titulo = $${paramIndex}`);
    params.push(data.titulo);
    paramIndex++;
  }

  if (data.descricao !== undefined) {
    updates.push(`descricao = $${paramIndex}`);
    params.push(data.descricao);
    paramIndex++;
  }

  if (data.preco !== undefined) {
    updates.push(`preco_anterior = CASE WHEN preco <> $${paramIndex} THEN preco ELSE preco_anterior END`);
    updates.push(`preco = $${paramIndex}`);
    params.push(data.preco);
    paramIndex++;
  }

  if (data.condicao !== undefined) {
    updates.push(`condicao = $${paramIndex}`);
    params.push(data.condicao);
    paramIndex++;
  }

  if (data.categoria_id !== undefined) {
    updates.push(`categoria_id = $${paramIndex}`);
    params.push(data.categoria_id);
    paramIndex++;
  }

  if (data.brand_id !== undefined) {
    updates.push(`brand_id = $${paramIndex}`);
    params.push(data.brand_id);
    paramIndex++;
  }

  if (data.localizacao !== undefined) {
    updates.push(`localizacao = $${paramIndex}`);
    params.push(data.localizacao);
    paramIndex++;
  }

  if (updates.length === 0) return null;

  params.push(id, vendedor_id);
  const query = `UPDATE listings SET ${updates.join(', ')} WHERE id = $${paramIndex} AND vendedor_id = $${paramIndex + 1} RETURNING *`;

  const result = await database.query(query, params);
  return result.rows.length > 0 ? result.rows[0] : null;
};

export const deleteListing = async (id: string, vendedor_id: string): Promise<boolean> => {
  const result = await database.query(
    'DELETE FROM listings WHERE id = $1 AND vendedor_id = $2',
    [id, vendedor_id]
  );
  return result.rowCount! > 0;
};
