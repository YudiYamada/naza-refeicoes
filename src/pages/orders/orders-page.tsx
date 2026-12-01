import { type FormEvent, useEffect, useState } from "react";

import { NavIcon } from "../../components/icons/navigation-icons";
import type { Order, OrderColumn } from "../shared/page-types";
import { orderColumns } from "../shared/seed-data";

function PinIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M13 6.7c0 3.7-5 7.8-5 7.8S3 10.4 3 6.7a5 5 0 1 1 10 0Z" />
      <circle cx="8" cy="6.5" r="1.5" />
    </svg>
  )
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="5.5" />
      <path d="M8 4.8V8l2.2 1.4" />
    </svg>
  )
}

function CheckCircleIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="5.5" />
      <path d="m5.5 8 1.7 1.7 3.5-3.5" />
    </svg>
  )
}

function OrderCard({ order, columnId }: { order: Order; columnId: OrderColumn['id'] }) {
  return (
    <article className={`order-card order-card--${columnId}`}>
      <div className="order-card__topline">
        <div className="order-card__number">
          {columnId === 'completed' && <CheckCircleIcon />}
          <strong>#{order.number}</strong>
        </div>
        <span className="order-card__time">
          <ClockIcon />
          {order.time}
        </span>
      </div>

      <div className="order-card__customer">
        <h3>{order.customer}</h3>
        <p className="order-card__address">
          <PinIcon />
          {order.address}
        </p>
      </div>

      <ul className="order-items">
        {order.items.map((item) => (
          <li className="order-item" key={item.name}>
            <div className="order-item__details">
              <span>{item.name}</span>
              {item.description && <small>{item.description}</small>}
            </div>
            <span className="order-item__price">{item.price}</span>
          </li>
        ))}
      </ul>

      {order.courier && (
        <div className="courier">
          <span className="courier__icon" aria-hidden="true">⌁</span>
          {order.courier}
        </div>
      )}

      <div className="order-card__summary">
        <span
          className={`payment-tag payment-tag--${columnId}${order.payment.startsWith('Cartão') ? ' payment-tag--card' : ''}`}
        >
          {order.payment}
        </span>
        <strong>{order.total}</strong>
      </div>

      {order.deliveredAt ? (
        <div className="order-card__complete">
          <CheckCircleIcon />
          {order.deliveredAt}
        </div>
      ) : columnId === 'delivery' ? (
        <div className="order-card__deliver">
          <span aria-hidden="true">←</span>
          <span>Marcar como Entregue <CheckCircleIcon /></span>
        </div>
      ) : (
        <div className="order-card__next">Saiu para Entrega <span aria-hidden="true">→</span></div>
      )}
    </article>
  )
}

function formatCurrencyInput(digits: string) {
  if (!digits) return ''

  const paddedDigits = digits.replace(/^0+(?=\d)/, '').padStart(3, '0')
  const integerPart = paddedDigits.slice(0, -2).replace(/\B(?=(\d{3})+(?!\d))/g, '.')

  return `R$ ${integerPart},${paddedDigits.slice(-2)}`
}

function NewOrderModal({ onClose }: { onClose: () => void }) {
  const [submitted, setSubmitted] = useState(false)
  const [amountDigits, setAmountDigits] = useState('')

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose])

  const currentTime = new Date().toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  })

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        className="new-order-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-order-title"
        aria-describedby="new-order-description"
      >
        <header className="new-order-modal__header">
          <span className="new-order-modal__icon">
            <NavIcon name="orders" />
          </span>
          <div className="new-order-modal__heading">
            <h2 id="new-order-title">Novo Pedido</h2>
            <p id="new-order-description">Preencha as informações operacionais da refeição</p>
          </div>
          <button className="modal-close" type="button" onClick={onClose} aria-label="Fechar">
            ×
          </button>
        </header>

        <form className="new-order-form" onSubmit={handleSubmit}>
          <div className="form-grid form-grid--times">
            <label className="form-field form-field--time">
              <span className="form-field__label">
                <span>◷ &nbsp;Horário do Pedido</span>
                <span className="field-note">♙ Automático</span>
              </span>
              <span className="time-field">
                <strong>{currentTime}</strong>
                <small>Horário atual do sistema</small>
              </span>
            </label>

            <label className="form-field form-field--time">
              <span className="form-field__label">
                <span className="label-accent">♧ &nbsp;Previsão de Entrega</span>
                <span className="field-note field-note--accent">Desejado</span>
              </span>
              <input aria-label="Previsão de Entrega" type="time" defaultValue="13:20" required />
            </label>
          </div>

          <label className="form-field">
            <span className="form-field__label">
              <span className="label-accent">♟ &nbsp;Cliente Cadastrado</span>
            </span>
            <select defaultValue="carlos">
              <option value="carlos">Carlos Eduardo Silva • Rua Augusta, 1420 (Consolação)</option>
              <option value="mariana">Mariana Albuquerque • Av. Paulista, 900</option>
              <option value="rodrigo">Rodrigo Mendes • Alameda Santos, 450</option>
            </select>
          </label>

          <label className="form-field">
            <span className="form-field__label">
              <span className="label-accent">× &nbsp;Pratos</span>
            </span>
            <textarea
              rows={2}
              placeholder={'Ex: 2x Marmita Executiva (Picanha + Feijão Preto)\n1x Suco Natural de Laranja'}
              required
            />
          </label>

          <label className="form-field">
            <span className="form-field__label">ⓘ &nbsp;Observação</span>
            <input type="text" placeholder="Sem cebola, talher descartável, ponto da carne..." />
          </label>

          <div className="form-grid form-grid--details">
            <label className="form-field">
              <span className="form-field__label">
                <span className="label-accent label-accent--green">▣ &nbsp;Valor (R$)</span>
              </span>
              <input
                aria-label="Valor em reais"
                type="text"
                inputMode="numeric"
                placeholder="R$ 0,00"
                value={formatCurrencyInput(amountDigits)}
                onChange={(event) => setAmountDigits(event.currentTarget.value.replace(/\D/g, ''))}
              />
            </label>

            <label className="form-field">
              <span className="form-field__label">▤ &nbsp;Forma de Pagamento</span>
              <select defaultValue="pix">
                <option value="pix">Pix</option>
                <option value="card">Cartão</option>
                <option value="cash">Dinheiro</option>
              </select>
            </label>
          </div>

          {submitted && (
            <p className="form-message" role="status">
              Protótipo: nenhuma informação foi salva ou enviada.
            </p>
          )}

          <footer className="new-order-form__footer">
            <button className="form-cancel" type="button" onClick={onClose}>Cancelar</button>
            <button className="form-submit" type="submit">
              <span aria-hidden="true">☷</span>
              Preparar Pedido
            </button>
            <button className="form-send" type="submit">
              <span aria-hidden="true">▸</span>
              Preparar Pedido e Enviar as Informações para Cozinha
            </button>
          </footer>
        </form>
      </section>
    </div>
  )
}
export function OrdersPage() {
  const [isNewOrderOpen, setIsNewOrderOpen] = useState(false);
  const totalOrders = orderColumns.reduce((total, column) => total + column.orders.length, 0);

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Pedidos de Hoje</h1>
          <p>{totalOrders} pedidos no total</p>
        </div>
        <button className="new-order" type="button" onClick={() => setIsNewOrderOpen(true)}>
          ＋ Novo Pedido
        </button>
      </header>

      <section className="orders-board" aria-label="Pedidos por etapa">
        {orderColumns.map((column) => (
          <section
            className={`order-column order-column--${column.id}`}
            key={column.id}
            aria-labelledby={`column-${column.id}`}
          >
            <header className="order-column__header">
              <h2 id={`column-${column.id}`}>
                <span className="status-dot" />
                {column.title}
              </h2>
              <span className="order-column__count">{column.orders.length}</span>
            </header>
            <div className="order-column__list">
              {column.orders.map((order) => (
                <OrderCard key={order.number} order={order} columnId={column.id} />
              ))}
            </div>
          </section>
        ))}
      </section>
      {isNewOrderOpen && <NewOrderModal onClose={() => setIsNewOrderOpen(false)} />}
    </>
  );
}

