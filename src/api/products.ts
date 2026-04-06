import { httpRequest } from './http'
import type { Product, ProductsResponse } from '../types'

interface ApiProduct {
  id: number
  title: string
  price: number
  rating: number
  brand?: string
  sku?: string
  thumbnail?: string
}

interface ApiProductsResponse {
  products: ApiProduct[]
  total: number
  skip: number
  limit: number
}

function mapProduct(product: ApiProduct): Product {
  return {
    id: product.id,
    title: product.title,
    brand: product.brand ?? 'Без вендора',
    sku: product.sku ?? `SKU-${product.id}`,
    rating: product.rating,
    price: product.price,
    thumbnail: product.thumbnail ?? '',
  }
}

function buildProductsPath(search: string): string {
  const query = search.trim()

  if (query.length === 0) {
    return '/products?limit=120'
  }

  return `/products/search?q=${encodeURIComponent(query)}&limit=120`
}

export async function fetchProducts(search: string): Promise<ProductsResponse> {
  const response = await httpRequest<ApiProductsResponse>(buildProductsPath(search))

  return {
    ...response,
    products: response.products.map(mapProduct),
  }
}
