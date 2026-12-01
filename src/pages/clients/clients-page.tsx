import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { ErrorMessage } from "../../components/error-message";
import { NavIcon } from "../../components/icons/navigation-icons";
import {
  type NewClientFormValues,
  NewClientSchema,
} from "../../features/clients/schemas/client";
import type { Client, ClientFilter, ClientOrder } from "../shared/page-types";

function SearchIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="8.5" cy="8.5" r="5.5" />
      <path d="m13 13 4 4" />
    </svg>
  )
}

function TrendIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="m3 13 5-5 3 3 6-7M12 4h5v5" />
    </svg>
  )
}

function AlertIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="7" />
      <path d="M10 6v4M10 13.5v.1" />
    </svg>
  )
}

export function ClientsPage({
  clients,
  onAddClient,
  onSetOrderPaymentStatus,
}: {
  clients: Client[]
  onAddClient: (client: Client) => void
  onSetOrderPaymentStatus: (
    clientPhone: string,
    orderNumber: string,
    paymentStatus: ClientOrder['paymentStatus'],
  ) => void
}) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<ClientFilter>('all')
  const [isNewClientOpen, setIsNewClientOpen] = useState(false)
  const [selectedClientPhone, setSelectedClientPhone] = useState<string | null>(null)
  const [isClientOrdersOpen, setIsClientOrdersOpen] = useState(false)
  const selectedClient = clients.find((client) => client.phone === selectedClientPhone) ?? null
  const clientsWithBalance = clients.filter((client) => client.balance > 0).length
  const clientsWithDebt = clients.filter((client) => client.debt > 0).length
  const normalizedSearch = search.trim().toLocaleLowerCase('pt-BR')
  const filteredClients = clients.filter((client) => {
    const matchesSearch = [
      client.name,
      client.phone,
      client.address,
      ...(client.additionalPhones ?? []),
      ...(client.additionalAddresses ?? []),
    ].some((value) => value.toLocaleLowerCase('pt-BR').includes(normalizedSearch))
    const matchesFilter =
      filter === 'all' ||
      (filter === 'balance' && client.balance > 0) ||
      (filter === 'debt' && client.debt > 0)

    return matchesSearch && matchesFilter
  })

  const formatMoney = (value: number) =>
    value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

  const closeClientDetails = () => {
    setSelectedClientPhone(null)
    setIsClientOrdersOpen(false)
  }

  return (
    <div className="clients-page">
      <header className="clients-page__header">
        <div>
          <h1>Clientes</h1>
          <p>Gerencie seus clientes, saldos e pedidos</p>
        </div>
        <button
          className="new-order new-client"
          type="button"
          onClick={() => setIsNewClientOpen(true)}
        >
          ♙ &nbsp;Novo Cliente
        </button>
      </header>

      <section className="client-stats" aria-label="Resumo de clientes">
        <article className="client-stat">
          <span className="client-stat__icon"><NavIcon name="customers" /></span>
          <div>
            <span className="client-stat__label">Total</span>
            <strong>{clients.length}</strong>
          </div>
        </article>
        <article className="client-stat">
          <span className="client-stat__icon"><TrendIcon /></span>
          <div>
            <span className="client-stat__label">Com saldo</span>
            <strong>{clientsWithBalance}</strong>
          </div>
        </article>
        <article className="client-stat">
          <span className="client-stat__icon"><AlertIcon /></span>
          <div>
            <span className="client-stat__label">Com dívida</span>
            <strong>{clientsWithDebt}</strong>
          </div>
        </article>
      </section>

      <div className="clients-toolbar">
        <label className="client-search">
          <SearchIcon />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.currentTarget.value)}
            placeholder="Buscar por nome, endereço ou telefone..."
            aria-label="Buscar clientes por nome, endereço ou telefone"
          />
        </label>
        <div className="client-filters" aria-label="Filtrar clientes">
          <button
            className={filter === 'all' ? 'client-filter client-filter--active' : 'client-filter'}
            type="button"
            aria-pressed={filter === 'all'}
            onClick={() => setFilter('all')}
          >
            Todos <span>{clients.length}</span>
          </button>
          <button
            className={filter === 'balance' ? 'client-filter client-filter--active' : 'client-filter'}
            type="button"
            aria-pressed={filter === 'balance'}
            onClick={() => setFilter('balance')}
          >
            Com saldo <span>{clientsWithBalance}</span>
          </button>
          <button
            className={filter === 'debt' ? 'client-filter client-filter--active' : 'client-filter'}
            type="button"
            aria-pressed={filter === 'debt'}
            onClick={() => setFilter('debt')}
          >
            Com dívida <span>{clientsWithDebt}</span>
          </button>
        </div>
      </div>

      <section className="client-table-card" aria-label="Lista de clientes">
        <div className="client-table-scroll">
          <table className="client-table">
            <thead>
              <tr>
                <th scope="col">Nome</th>
                <th scope="col">Telefone</th>
                <th scope="col">Endereço principal</th>
                <th scope="col">Saldo</th>
                <th scope="col">Dívida</th>
                <th scope="col">Pedidos</th>
                <th scope="col"><span className="visually-hidden">Detalhes</span></th>
              </tr>
            </thead>
            <tbody>
              {filteredClients.map((client) => (
                <tr
                  className="client-table-row"
                  key={client.name}
                  tabIndex={0}
                  aria-label={`Ver informações de ${client.name}`}
                  onClick={() => {
                    setSelectedClientPhone(client.phone)
                    setIsClientOrdersOpen(false)
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      setSelectedClientPhone(client.phone)
                      setIsClientOrdersOpen(false)
                    }
                  }}
                >
                  <td>
                    <div className="client-name">
                      <span className="client-avatar">{client.name.charAt(0)}</span>
                      <span className="client-name__details">
                        <strong>{client.name}</strong>
                        <span className="client-status">
                          <span className="client-status__paid">● Pagos</span>
                          {client.balance > 0 && <span className="client-status__balance">● Saldo</span>}
                          {client.debt > 0 && <span className="client-status__debt">● Dívida</span>}
                        </span>
                      </span>
                    </div>
                  </td>
                  <td>{client.phone}</td>
                  <td>{client.address}</td>
                  <td className={client.balance > 0 ? 'client-amount client-amount--positive' : 'client-amount'}>
                    {formatMoney(client.balance)}
                  </td>
                  <td className={client.debt > 0 ? 'client-amount client-amount--debt' : 'client-amount'}>
                    {formatMoney(client.debt)}
                  </td>
                  <td>{client.orders}</td>
                  <td className="client-row-more" aria-label={`Detalhes de ${client.name}`}>›</td>
                </tr>
              ))}
              {filteredClients.length === 0 && (
                <tr>
                  <td className="client-empty" colSpan={7}>Nenhum cliente encontrado.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <footer className="client-table-card__footer">
          {filteredClients.length} {filteredClients.length === 1 ? 'cliente' : 'clientes'}
        </footer>
      </section>
      {isNewClientOpen && (
        <NewClientModal
          onClose={() => setIsNewClientOpen(false)}
          onSave={(client) => {
            onAddClient(client)
            setSearch('')
            setFilter('all')
            setIsNewClientOpen(false)
          }}
        />
      )}
      {selectedClient && isClientOrdersOpen ? (
        <ClientOrdersModal
          client={selectedClient}
          onBack={() => setIsClientOrdersOpen(false)}
          onClose={closeClientDetails}
          onSetPaymentStatus={(orderNumber, paymentStatus) =>
            onSetOrderPaymentStatus(selectedClient.phone, orderNumber, paymentStatus)
          }
        />
      ) : selectedClient ? (
        <ClientDetailsModal
          client={selectedClient}
          onClose={closeClientDetails}
          onViewOrders={() => setIsClientOrdersOpen(true)}
        />
      ) : null}
    </div>
  )
}

function ClientOrdersList({
  orders,
  emptyMessage,
  onSelectOrder,
}: {
  orders: ClientOrder[]
  emptyMessage: string
  onSelectOrder?: (orderNumber: string) => void
}) {
  if (orders.length === 0) {
    return <p className="client-recent-orders__empty">{emptyMessage}</p>
  }

  return (
    <ul>
      {orders.map((order) => (
        <li
          className={order.paymentStatus === 'credit' ? 'client-recent-order--credit' : undefined}
          key={order.number}
        >
          {onSelectOrder ? (
            <button
              className="client-recent-order__select"
              type="button"
              onClick={() => onSelectOrder(order.number)}
              aria-label={`Ver pedido ${order.number}`}
            >
              <ClientOrderContent order={order} />
              <span className="client-recent-order__open" aria-hidden="true">›</span>
            </button>
          ) : (
            <ClientOrderContent order={order} />
          )}
        </li>
      ))}
    </ul>
  )
}

function ClientOrderContent({ order }: { order: ClientOrder }) {
  const paymentLabel =
    order.paymentStatus === 'credit' ? 'Fiado' : `${order.status} · Pago`

  return (
    <>
      <div className="client-recent-order__details">
        <strong>{order.number}</strong>
        <span>{order.date}</span>
        <p>{order.summary}</p>
      </div>
      <div className="client-recent-order__total">
        <strong>{order.total}</strong>
        <span className={order.paymentStatus === 'credit' ? 'client-order-status--credit' : ''}>
          {paymentLabel}
        </span>
      </div>
    </>
  )
}

function ClientDetailsModal({
  client,
  onClose,
  onViewOrders,
}: {
  client: Client
  onClose: () => void
  onViewOrders: () => void
}) {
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

  const formatMoney = (value: number) =>
    value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        className="client-details-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="client-details-title"
      >
        <header className="client-details-modal__header">
          <div>
            <h2 id="client-details-title">{client.name}</h2>
            <p>
              Cliente desde {client.registeredSince ?? 'data não informada'}
              {client.lastOrder && <> &nbsp;·&nbsp; Último pedido: {client.lastOrder}</>}
            </p>
          </div>
          <button className="modal-close" type="button" onClick={onClose} aria-label="Fechar">
            ×
          </button>
        </header>

        <div className="client-details-modal__content">
          <section className="client-detail-stats" aria-label="Resumo do cliente">
            <article>
              <span>Saldo na casa</span>
              <strong className={client.balance > 0 ? 'is-positive' : ''}>
                {formatMoney(client.balance)}
              </strong>
            </article>
            <article>
              <span>Dívida / Débitos</span>
              <strong className={client.debt > 0 ? 'is-debt' : ''}>
                {formatMoney(client.debt)}
              </strong>
            </article>
            <article>
              <span>Total de pedidos</span>
              <strong>{client.lifetimeOrders ?? client.orders}</strong>
            </article>
          </section>

          <section className="client-detail-panel">
            <h3><span className="client-detail-icon">♧</span> Contato &amp; Comunicação</h3>
            <div className="client-detail-contact">
              <div>
                <strong>{client.phone}</strong>
                <small>Telefone Principal / Celular</small>
                {client.additionalPhones?.map((phone) => (
                  <small key={phone}>{phone}</small>
                ))}
              </div>
              <button type="button" className="client-detail-action">▢ &nbsp;Mensagem</button>
            </div>
          </section>

          <section className="client-detail-panel">
            <h3><span className="client-detail-icon">◎</span> Endereço Principal</h3>
            <address>
              <strong>{client.address}</strong>
              {(client.locationInfo ?? ['Endereço cadastrado pelo cliente']).map((line) => (
                <small key={line}>{line}</small>
              ))}
            </address>
            {client.additionalAddresses?.map((address) => (
              <address className="client-detail-extra-address" key={address}>
                <strong>{address}</strong>
                <small>Endereço adicional</small>
              </address>
            ))}
          </section>

          <section className="client-recent-orders">
            <header>
              <h3><span className="client-detail-icon">◷</span> Últimos Pedidos</h3>
              <button type="button" onClick={onViewOrders}>Ver pedidos completos</button>
            </header>
            <ClientOrdersList
              orders={client.recentOrders ?? []}
              emptyMessage="Nenhum pedido recente cadastrado."
            />
          </section>
        </div>

        <footer className="client-details-modal__footer">
          <button className="client-details-back" type="button" onClick={onClose}>Voltar</button>
          <div>
            <button className="client-details-edit" type="button">▧ &nbsp;Editar Cliente</button>
            <button className="new-order" type="button">＋ &nbsp;Criar Pedido</button>
          </div>
        </footer>
      </section>
    </div>
  )
}

function ClientOrdersModal({
  client,
  onBack,
  onClose,
  onSetPaymentStatus,
}: {
  client: Client
  onBack: () => void
  onClose: () => void
  onSetPaymentStatus: (
    orderNumber: string,
    paymentStatus: ClientOrder['paymentStatus'],
  ) => void
}) {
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

  const orders = client.recentOrders ?? []

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        className="client-details-modal client-orders-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="client-orders-title"
      >
        <header className="client-details-modal__header">
          <div>
            <h2 id="client-orders-title">Pedidos de {client.name}</h2>
            <p>{orders.length} {orders.length === 1 ? 'pedido' : 'pedidos'} · detalhes completos</p>
          </div>
          <button className="modal-close" type="button" onClick={onClose} aria-label="Fechar">
            ×
          </button>
        </header>

        <div className="client-details-modal__content client-orders-modal__content">
          {orders.length === 0 ? (
            <p className="client-recent-orders__empty">
              Nenhum pedido registrado para {client.name}.
            </p>
          ) : orders.map((order) => (
            <article className="client-order-card" key={order.number}>
              <header className="client-order-card__header">
                <div>
                  <h3>Pedido {order.number}</h3>
                  <span>{order.date}</span>
                </div>
              </header>

              <div className="client-order-card__content">
                <section className="client-detail-panel">
                  <h3><span className="client-detail-icon">▤</span> Descrição completa do pedido</h3>
                  <p className="client-order-description">{order.summary}</p>
                  <ul className="client-order-items">
                    {order.items.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </section>

                <section className="client-detail-panel">
                  <h3><span className="client-detail-icon">◎</span> Dados da entrega</h3>
                  <address className="client-order-address">
                    <strong>{client.name}</strong>
                    <small>{client.address}</small>
                  </address>
                </section>

                <section className="client-order-payment">
                  <div>
                    <span>Forma de pagamento</span>
                    <strong>{order.paymentMethod}</strong>
                  </div>
                  <div>
                    <span>Status</span>
                    <strong className={order.paymentStatus === 'credit' ? 'is-debt' : 'is-positive'}>
                      {order.paymentStatus === 'credit' ? 'Fiado · Pendente' : 'Pago'}
                    </strong>
                  </div>
                  <div>
                    <span>Total do pedido</span>
                    <strong>{order.total}</strong>
                  </div>
                </section>
              </div>

              <footer className="client-order-card__footer">
                <div className="client-order-status-actions">
                  <button
                    className="mark-order-credit"
                    type="button"
                    disabled={order.paymentStatus === 'credit'}
                    aria-pressed={order.paymentStatus === 'credit'}
                    onClick={() => onSetPaymentStatus(order.number, 'credit')}
                  >
                    Marcar como Fiado
                  </button>
                  <button
                    className="mark-order-paid"
                    type="button"
                    disabled={order.paymentStatus === 'paid'}
                    aria-pressed={order.paymentStatus === 'paid'}
                    onClick={() => onSetPaymentStatus(order.number, 'paid')}
                  >
                    Marcar como pago
                  </button>
                </div>
              </footer>
            </article>
          ))}
        </div>

        <footer className="client-details-modal__footer">
          <button className="client-details-back" type="button" onClick={onBack}>
            ← &nbsp;Voltar ao Perfil
          </button>
          <button className="client-details-back" type="button" onClick={onClose}>Fechar</button>
        </footer>
      </section>
    </div>
  )
}

function NewClientModal({
  onClose,
  onSave,
}: {
  onClose: () => void
  onSave: (client: Client) => void
}) {
  const [additionalPhoneCount, setAdditionalPhoneCount] = useState(0)
  const [additionalAddressCount, setAdditionalAddressCount] = useState(0)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<NewClientFormValues>({
    resolver: zodResolver(NewClientSchema),
    defaultValues: {
      additionalPhones: [],
      additionalAddresses: [],
    },
  })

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

  const submitClient = (values: NewClientFormValues) => {
    onSave({
      name: values.name,
      phone: values.phone,
      address: values.address,
      additionalPhones: values.additionalPhones?.filter(Boolean),
      additionalAddresses: values.additionalAddresses?.filter(Boolean),
      balance: 0,
      debt: 0,
      orders: 0,
    })
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        className="new-order-modal new-client-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-client-title"
        aria-describedby="new-client-description"
      >
        <header className="new-order-modal__header">
          <span className="new-order-modal__icon new-client-modal__icon">
            <NavIcon name="customers" />
            <span aria-hidden="true">+</span>
          </span>
          <div className="new-order-modal__heading">
            <h2 id="new-client-title">Novo Cliente</h2>
            <p id="new-client-description">Preencha as informações cadastrais e financeiras do cliente</p>
          </div>
          <button className="modal-close" type="button" onClick={onClose} aria-label="Fechar">
            ×
          </button>
        </header>

        <form className="new-order-form new-client-form" onSubmit={handleSubmit(submitClient)}>
          <label className="form-field">
            <span className="form-field__label">Nome completo <span className="required-mark">*</span></span>
            <input
              {...register("name")}
              type="text"
              placeholder="Ex: Maria Silva"
              autoComplete="name"
            />
            {errors.name && <ErrorMessage message={errors.name.message ?? "Nome inválido"} />}
          </label>

          <div className="form-field">
            <label className="form-field__label" htmlFor="client-phone">
              Telefone / WhatsApp <span className="required-mark">*</span>
            </label>
            <input
              {...register("phone")}
              id="client-phone"
              type="tel"
              placeholder="Ex: (11) 91234-5678"
              autoComplete="tel"
            />
            {errors.phone && <ErrorMessage message={errors.phone.message ?? "Telefone inválido"} />}
            {Array.from({ length: additionalPhoneCount }, (_, index) => (
              <input
                key={index}
                {...register(`additionalPhones.${index}`)}
                type="tel"
                placeholder="Telefone adicional"
                aria-label={`Telefone adicional ${index + 1}`}
              />
            ))}
            <button
              className="additional-field-button"
              type="button"
              onClick={() => setAdditionalPhoneCount((count) => count + 1)}
            >
              <span aria-hidden="true">＋</span> Adicionar outro telefone
            </button>
          </div>

          <div className="client-address-group">
            <label className="form-field">
              <span className="form-field__label">
                Endereço principal <span className="required-mark">*</span>
              </span>
              <input
                {...register("address")}
                type="text"
                placeholder="Ex: Rua General Gurgel, 118 - Riozinho. Restaurante Naza Refeições"
                autoComplete="street-address"
              />
              {errors.address && <ErrorMessage message={errors.address.message ?? "Endereço inválido"} />}
            </label>
            {Array.from({ length: additionalAddressCount }, (_, index) => (
              <label className="form-field" key={index}>
                <span className="form-field__label">Endereço adicional {index + 1}</span>
                <input
                  {...register(`additionalAddresses.${index}`)}
                  type="text"
                  placeholder="Informe outro endereço"
                />
              </label>
            ))}
            <div className="client-address-group__footer">
              <button
                className="additional-field-button"
                type="button"
                onClick={() => setAdditionalAddressCount((count) => count + 1)}
              >
                <span aria-hidden="true">＋</span> Adicionar outro endereço
              </button>
              <span>Opcional (trabalho, entrega alternativa)</span>
            </div>
          </div>

          <footer className="new-order-form__footer">
            <button className="form-cancel" type="button" onClick={onClose}>Cancelar</button>
            <button className="form-submit" type="submit">
              <span aria-hidden="true">▣</span>
              Salvar Cliente
            </button>
          </footer>
        </form>
      </section>
    </div>
  )
}
