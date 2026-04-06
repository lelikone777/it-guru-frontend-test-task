import { useState, type FormEvent } from 'react'

interface AddProductPayload {
  title: string
  brand: string
  sku: string
  price: number
}

interface AddProductModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (payload: AddProductPayload) => void
}

interface FormState {
  title: string
  brand: string
  sku: string
  price: string
}

const initialState: FormState = {
  title: '',
  brand: '',
  sku: '',
  price: '',
}

export function AddProductModal({
  isOpen,
  onClose,
  onSubmit,
}: AddProductModalProps) {
  const [formState, setFormState] = useState<FormState>(initialState)
  const [error, setError] = useState<string | null>(null)

  function handleClose() {
    setError(null)
    setFormState(initialState)
    onClose()
  }

  function handleChange(field: keyof FormState, value: string) {
    setFormState((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const title = formState.title.trim()
    const brand = formState.brand.trim()
    const sku = formState.sku.trim()
    const price = Number(formState.price)

    if (!title || !brand || !sku || formState.price.trim().length === 0) {
      setError('Заполните все поля.')
      return
    }

    if (Number.isNaN(price) || price <= 0) {
      setError('Цена должна быть числом больше нуля.')
      return
    }

    onSubmit({ title, brand, sku, price })
    handleClose()
  }

  if (!isOpen) {
    return null
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={handleClose}>
      <div
        aria-modal="true"
        className="modal"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
      >
        <h3>Добавить товар</h3>
        <form className="modal-form" onSubmit={handleSubmit}>
          <label>
            Наименование
            <input
              onChange={(event) => handleChange('title', event.target.value)}
              placeholder="Например, AirPods Pro"
              type="text"
              value={formState.title}
            />
          </label>
          <label>
            Вендор
            <input
              onChange={(event) => handleChange('brand', event.target.value)}
              placeholder="Например, Apple"
              type="text"
              value={formState.brand}
            />
          </label>
          <label>
            Артикул
            <input
              onChange={(event) => handleChange('sku', event.target.value)}
              placeholder="Например, APP-001"
              type="text"
              value={formState.sku}
            />
          </label>
          <label>
            Цена, ₽
            <input
              min="0"
              onChange={(event) => handleChange('price', event.target.value)}
              placeholder="0"
              step="0.01"
              type="number"
              value={formState.price}
            />
          </label>
          {error ? <p className="form-error">{error}</p> : null}
          <div className="modal-actions">
            <button className="btn-secondary" onClick={handleClose} type="button">
              Отмена
            </button>
            <button className="btn-primary" type="submit">
              Добавить
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export type { AddProductPayload }
