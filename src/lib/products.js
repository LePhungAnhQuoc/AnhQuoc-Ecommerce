import 'server-only';
import { db } from '../prisma/db';

function parseProductId(id) {
  const productId = Number(id);
  return Number.isSafeInteger(productId) && productId > 0 ? productId : null;
}

function formatProduct(product) {
  return {
    ...product,
    price: Number(product.price),
    rating: Number(product.rating),
    discountPercentage: Number(product.discountPercentage),
  };
}

export function validateProduct(body) {
  const title = typeof body?.title === 'string' ? body.title.trim() : '';
  const description = typeof body?.description === 'string' ? body.description.trim() : '';
  const category = typeof body?.category === 'string' ? body.category.trim() : '';
  const brand = typeof body?.brand === 'string' ? body.brand.trim() : '';
  const thumbnail = typeof body?.thumbnail === 'string' ? body.thumbnail.trim() : '';
  const price = Number(body?.price);
  const stock = Number(body?.stock);

  if (!title || !description || !category || !Number.isFinite(price) || price < 0 || !Number.isInteger(stock) || stock < 0) {
    return {
      error: 'Please complete all required fields and enter a valid stock quantity.'
    };
  }

  return { value: { title, description, category, brand, thumbnail, price, stock } };
}

export async function getProducts() {
  const products = await db.orm.public.Product
    .orderBy((product) => product.id.asc())
    .all();

  return products.map(formatProduct);
}

export async function getProduct(id) {
  const productId = parseProductId(id);
  if (productId === null) return null;

  const product = await db.orm.public.Product.first({ id: productId });
  return product ? formatProduct(product) : null;
}

export async function createProduct(input) {
  const product = await db.orm.public.Product.create({
    title: input.title,
    description: input.description,
    category: input.category,
    brand: input.brand || null,
    price: input.price.toFixed(2),
    stock: input.stock,
    thumbnail: input.thumbnail || null,
    images: input.thumbnail ? [input.thumbnail] : [],
  });

  return formatProduct(product);
}

export async function updateProduct(id, input) {
  const productId = parseProductId(id);
  if (productId === null) return null;

  const currentProduct = await getProduct(productId);
  if (!currentProduct) return null;

  const thumbnail = input.thumbnail || currentProduct.thumbnail || null;
  await db.orm.public.Product.where({ id: productId }).update({
    title: input.title,
    description: input.description,
    category: input.category,
    brand: input.brand || null,
    price: input.price.toFixed(2),
    stock: input.stock,
    thumbnail,
    images: thumbnail ? [thumbnail] : [],
  });

  return getProduct(productId);
}

export async function deleteProduct(id) {
  const productId = parseProductId(id);
  if (productId === null) return false;

  const currentProduct = await db.orm.public.Product.first({ id: productId });
  if (!currentProduct) return false;

  await db.orm.public.Product.where({ id: productId }).delete();
  return true;
}
