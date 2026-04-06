import { useDeferredValue, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { fetchProducts } from '../api/products'
import { AddProductModal, type AddProductPayload } from '../components/AddProductModal'
import { LoaderBar } from '../components/LoaderBar'
import { useAuth } from '../context/AuthContext'
import { readSortState, saveSortState } from '../lib/storage'
import type { Product, SortField, SortState } from '../types'

const sortLabel: Record<SortField, string> = {
  title: 'Наименование',
  brand: 'Вендор',
  sku: 'Артикул',
  rating: 'Оценка',
  price: 'Цена, ₽',
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price)
}

function formatRating(rating: number): string {
  return rating.toFixed(2)
}

function filterLocalProducts(products: Product[], query: string): Product[] {
  const normalizedQuery = query.trim().toLowerCase()

  if (!normalizedQuery) {
    return products
  }

  return products.filter((product) => {
    return (
      product.title.toLowerCase().includes(normalizedQuery) ||
      product.brand.toLowerCase().includes(normalizedQuery) ||
      product.sku.toLowerCase().includes(normalizedQuery)
    )
  })
}

function sortProducts(products: Product[], sortState: SortState): Product[] {
  const field = sortState.field
  if (field === null) {
    return products
  }

  const direction = sortState.order === 'asc' ? 1 : -1

  return [...products].sort((left, right) => {
    if (field === 'price' || field === 'rating') {
      return (left[field] - right[field]) * direction
    }

    return left[field].localeCompare(right[field], 'ru') * direction
  })
}

export function ProductsPage() {
  const { logout } = useAuth()

  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const [products, setProducts] = useState<Product[]>([])
  const [localProducts, setLocalProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [refreshToken, setRefreshToken] = useState(0)
  const [sortState, setSortState] = useState<SortState>(() => {
    return readSortState() ?? { field: null, order: 'asc' }
  })

  useEffect(() => {
    saveSortState(sortState)
  }, [sortState])

  useEffect(() => {
    let isCancelled = false

    async function loadProducts() {
      setIsLoading(true)
      setError(null)

      try {
        const response = await fetchProducts(deferredQuery)
        if (!isCancelled) {
          setProducts(response.products)
        }
      } catch {
        if (!isCancelled) {
          setError('Не удалось загрузить товары. Попробуйте обновить список.')
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false)
        }
      }
    }

    void loadProducts()

    return () => {
      isCancelled = true
    }
  }, [deferredQuery, refreshToken])

  function handleSort(field: SortField) {
    setSortState((prev) => {
      if (prev.field !== field) {
        return { field, order: 'asc' }
      }

      if (prev.order === 'asc') {
        return { field, order: 'desc' }
      }

      return { field: null, order: 'asc' }
    })
  }

  function getSortMark(field: SortField): string {
    if (sortState.field !== field) {
      return '↕'
    }

    return sortState.order === 'asc' ? '↑' : '↓'
  }

  function handleAddProduct(payload: AddProductPayload) {
    setLocalProducts((prev) => [
      {
        id: Date.now(),
        title: payload.title,
        brand: payload.brand,
        sku: payload.sku,
        price: payload.price,
        rating: 5,
        thumbnail: '',
      },
      ...prev,
    ])

    toast.success('Товар добавлен в таблицу.')
  }

  const visibleLocalProducts = filterLocalProducts(localProducts, deferredQuery)
  const tableRows = sortProducts([...visibleLocalProducts, ...products], sortState)

  return (
    <main className="screen">
      <header className="top-panel">
        <div className="top-panel__line top-panel__line--dark">
          <span>Aiti Guru</span>
          <button className="logout-btn" onClick={logout} type="button">
            Выйти
          </button>
        </div>
      </header>

      <section className="products-page">
        <div className="products-heading">
          <h1>Товары</h1>
          <div className="search-wrap">
            <input
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Найти"
              type="search"
              value={query}
            />
          </div>
        </div>

        <section className="table-card">
          <div className="table-card__header">
            <strong>Все позиции</strong>
            <div className="table-actions">
              <button
                className="icon-btn"
                onClick={() => setRefreshToken((value) => value + 1)}
                type="button"
              >
                ↻
              </button>
              <button className="btn-primary small" onClick={() => setIsModalOpen(true)} type="button">
                Добавить
              </button>
            </div>
          </div>

          <LoaderBar active={isLoading} />

          {error ? <p className="table-error">{error}</p> : null}

          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>
                    <input disabled type="checkbox" />
                  </th>
                  {(Object.keys(sortLabel) as SortField[]).map((field) => (
                    <th key={field}>
                      <button
                        className="sort-btn"
                        onClick={() => handleSort(field)}
                        type="button"
                      >
                        {sortLabel[field]}
                        <span>{getSortMark(field)}</span>
                      </button>
                    </th>
                  ))}
                  <th />
                </tr>
              </thead>
              <tbody>
                {tableRows.map((product) => {
                  const isLowRating = product.rating < 3.5

                  return (
                    <tr key={product.id}>
                      <td>
                        <input type="checkbox" />
                      </td>
                      <td>
                        <div className="product-cell">
                          <div className="product-image">
                            {product.thumbnail ? (
                              <img alt={product.title} src={product.thumbnail} />
                            ) : (
                              <span />
                            )}
                          </div>
                          <span>{product.title}</span>
                        </div>
                      </td>
                      <td>{product.brand}</td>
                      <td>{product.sku}</td>
                      <td className={isLowRating ? 'rating-low' : undefined}>
                        {formatRating(product.rating)}
                      </td>
                      <td>{formatPrice(product.price)}</td>
                      <td className="row-actions">
                        <button className="row-plus" type="button">
                          +
                        </button>
                        <button className="row-stub" type="button">
                          •••
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="table-footer">
            <span>
              Показано 1-{tableRows.length} из {tableRows.length}
            </span>
            <div className="pagination-stub">
              <button disabled type="button">
                ‹
              </button>
              <button aria-current="page" type="button">
                1
              </button>
              <button disabled type="button">
                ›
              </button>
            </div>
          </div>
        </section>
      </section>

      <AddProductModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddProduct}
      />
    </main>
  )
}
