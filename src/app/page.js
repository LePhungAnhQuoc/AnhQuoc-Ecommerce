'use client';

import Image from 'next/image';
import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useCart } from '../context/CartContext';
import { useProducts } from '../context/ProductsContext';
import Toast from '../components/Toast';
import * as Utilities from './Utilities';
import QuantitySelector from '../components/QuantitySelector';

function ProductCard({ product, onAddToCart }) {
  const [quantity, setQuantity] = useState(1);

  const title = product.title || product.name;
  const price = product.price;
  const description = product.description;
  const image = product.thumbnail || product.image || (product.images && product.images[0]);

  return (
    <div className="flex flex-col justify-between rounded-xl border bg-white p-4 shadow-sm">
      <div>
        <Link href={`/products/${product.id}`} className="block">
          <div>
            {image && (
              <Image
                src={image}
                alt={title}
                width={400}
                height={300}
                unoptimized
                className="mb-4 h-48 w-full rounded-md object-cover"
              />
            )}
            <h2 className="mb-2 text-xl font-semibold">{title}</h2>
            <p className="mb-4 text-sm text-gray-600 line-clamp-2">{description}</p>
          </div>
        </Link>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2">
        <p className="text-lg font-bold text-gray-900">{Utilities.formatCurrency(price)}</p>
        <QuantitySelector
          quantity={quantity}
          productName={title}
          onIncrement={() => setQuantity((q) => q + 1)}
          onDecrement={() => setQuantity((q) => Math.max(1, q - 1))}
          onQuantityChange={(nextQuantity) => setQuantity(nextQuantity)}
        />
        <button
          type="button"
          onClick={() => onAddToCart(product, quantity)}
          className="rounded-lg bg-orange-500 px-3 py-2 text-sm font-semibold text-white hover:bg-orange-600"
        >
          Add to cart
        </button>
      </div>
    </div>
  );
}

export default function Home() {
  const [toastProduct, setToastProduct] = useState(null);
  const [selectedQuantities, setSelectedQuantities] = useState({});
  const { addToCart } = useCart();
  const { products, isLoading, hasLoaded, error, loadProducts } = useProducts();
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    loadProducts().catch((loadError) => {
      console.error('Failed to load products', loadError);
    });
  }, [loadProducts]);

  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 200);

    return () => clearTimeout(timerId);
  }, [searchQuery]);

  const handleAddToCart = (product, quantity) => {
    addToCart(product, quantity);
    setToastProduct(product);
  };

  const handleResetSearch = () => {
    setSearchQuery('');
    setDebouncedQuery('');
  };

  const searchableProducts = useMemo(() => {
    if (!Array.isArray(products)) return [];
    return products.map((product) => ({
      product,
      searchableText: Utilities.getAllValuesOfObject(product)
        .filter(Boolean)
        .join(' ')
        .toLowerCase(),
    }));
  }, [products]);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = debouncedQuery.trim().toLowerCase();
    if (!normalizedQuery) return products;

    return searchableProducts
      .filter(({ searchableText }) => searchableText.includes(normalizedQuery))
      .map(({ product }) => product);
  }, [products, searchableProducts, debouncedQuery]);

  if (isLoading || (!hasLoaded && !error)) return <p className="p-12 text-center text-lg">Loading Store...</p>;
  if (error) return <p role="alert" className="p-12 text-center text-red-700">Unable to load products: {error}</p>;

  return (
    <main className="relative mx-auto max-w-6xl p-6">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold">Featured Products</h1>
          <p className="mt-2 text-sm text-gray-600">
            {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'} found
          </p>
        </div>
        <label className="w-full sm:max-w-sm">
          <span className="mb-2 block text-sm font-semibold text-gray-700">Search products</span>
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search by name, brand, or category"
            aria-label="Search products"
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
          />
        </label>
      </div>

      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => {
            return <ProductCard key={product.id} product={product} onAddToCart={handleAddToCart} />;
          })}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 px-6 py-12 text-center">
          <h2 className="text-lg font-semibold">No products found</h2>
          <p className="mt-2 text-sm text-gray-600">
            {searchQuery.trim()
              ? `No matches for "${searchQuery.trim()}". Try a different name, brand, or category.`
              : 'Try a different name, brand, or category.'}
          </p>
          {searchQuery && (
            <button
              type="button"
              onClick={handleResetSearch}
              className="mt-4 inline-flex items-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-800 shadow-xs transition hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Reset search
            </button>
          )}
        </div>
      )}
      <Toast product={toastProduct} onClose={setToastProduct} />
    </main>
  );
}