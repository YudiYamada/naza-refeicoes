import "./App.css"

import { zodResolver } from "@hookform/resolvers/zod"
import { type FormEvent,useEffect, useState } from "react"
import { useForm } from "react-hook-form"

import { ErrorMessage } from "./components/error-message"
import {
  type NewClientFormValues,
  NewClientSchema,
} from "./features/clients/schemas/client"

type OrderItem = {
  name: string
  description?: string
  price: string
}

type Order = {
  number: string
  customer: string
  address: string
  time: string
  items: OrderItem[]
  payment: string
  total: string
  courier?: string
  deliveredAt?: string
}

type OrderColumn = {
  id: 'preparing' | 'delivery' | 'completed'
  title: string
  orders: Order[]
}

type Client = {
  name: string
  phone: string
  address: string
  additionalPhones?: string[]
  additionalAddresses?: string[]
  locationInfo?: string[]
  registeredSince?: string
  lastOrder?: string
  lifetimeOrders?: number
  recentOrders?: ClientOrder[]
  balance: number
  debt: number
  orders: number
}

type ClientOrder = {
  number: string
  date: string
  summary: string
  items: string[]
  paymentMethod: string
  total: string
  status: string
  amount: number
  paymentStatus: 'credit' | 'paid'
}

type ClientFilter = 'all' | 'balance' | 'debt'

const columns: OrderColumn[] = [
  {
    id: 'preparing',
    title: 'Em preparo',
    orders: [
      {
        number: '1043',
        customer: 'Carlos Eduardo Silva',
        address: 'Rua Augusta, 1420 - Apto 82',
        time: '14:35',
        items: [
          {
            name: '2x Marmita Executiva',
            description: 'Picanha + Arroz + Feijão Preto',
            price: 'R$ 56,00',
          },
          {
            name: '1x Suco Natural de Laranja',
            description: '500ml - Sem açúcar',
            price: 'R$ 12,00',
          },
        ],
        payment: 'Pix',
        total: 'R$ 68,00',
      },
      {
        number: '1044',
        customer: 'Mariana Albuquerque',
        address: 'Av. Paulista, 900 - Conjunto 14',
        time: '14:42',
        items: [
          {
            name: '1x Marmita Fitness',
            description: 'Frango Grelhado, Batata Doce, Brócolis',
            price: 'R$ 31,50',
          },
          {
            name: '1x Coca-Cola Zero',
            description: 'Lata 350ml',
            price: 'R$ 7,00',
          },
        ],
        payment: 'Cartão',
        total: 'R$ 38,50',
      },
      {
        number: '1045',
        customer: 'Rodrigo Mendes',
        address: 'Alameda Santos, 450 - Recepção',
        time: '14:50',
        items: [
          {
            name: '3x Marmita Tradicional',
            description: 'Feijoada Completa com Couve e Farofa',
            price: 'R$ 66,00',
          },
          {
            name: '3x Guaraná Antarctica',
            description: 'Lata 350ml gelada',
            price: 'R$ 18,00',
          },
        ],
        payment: 'Pix',
        total: 'R$ 84,00',
      },
    ],
  },
  {
    id: 'delivery',
    title: 'Saiu para entrega',
    orders: [
      {
        number: '1041',
        customer: 'Fernanda Costa Ribeiro',
        address: 'Rua Bela Cintra, 789 - Casa 2',
        time: '14:15',
        items: [
          {
            name: '1x Especial Salmão Grelhado',
            description: 'Acompanha legumes ao vapor',
            price: 'R$ 46,00',
          },
          {
            name: '1x Água Mineral sem Gás',
            price: 'R$ 6,00',
          },
        ],
        payment: 'Pix',
        total: 'R$ 52,00',
        courier: 'Motoboy: Lucas · Bag 04',
      },
      {
        number: '1042',
        customer: 'Juliana Peixoto',
        address: 'Rua Consolação, 2100 - Bloco B',
        time: '14:22',
        items: [
          {
            name: '2x Marmita Padrão',
            description: 'Bife a Cavalo, Farofa, Arroz e Feijão',
            price: 'R$ 56,00',
          },
          {
            name: '2x Suco de Maracujá',
            price: 'R$ 16,00',
          },
        ],
        payment: 'Cartão',
        total: 'R$ 72,00',
        courier: 'Motoboy: Marcos · Bag 02',
      },
    ],
  },
  {
    id: 'completed',
    title: 'Concluído',
    orders: [
      {
        number: '1040',
        customer: 'Gustavo Vasconcelos',
        address: 'Rua Haddock Lobo, 350 - Ap 41',
        time: '13:50',
        items: [
          {
            name: '1x Marmita Vegetariana',
            description: 'Lasanha de Berinjela com Salada Crua',
            price: 'R$ 31,00',
          },
          {
            name: '1x Suco Verde Detox',
            description: 'Couve, Abacaxi, Gengibre 400ml',
            price: 'R$ 10,00',
          },
        ],
        payment: 'Pix (Pago)',
        total: 'R$ 41,00',
        deliveredAt: 'Entregue às 14:28',
      },
    ],
  },
]

const clients: Client[] = [
  {
    name: 'Maria Silva',
    phone: '(11) 91234-5678',
    address: 'Rua das Flores, 123 - Centro',
    locationInfo: [
      'São Paulo - SP • CEP 01001-000',
      'Ref: Próximo à Praça Central, portão verde',
    ],
    registeredSince: 'Outubro de 2023',
    lastOrder: 'Hoje, às 12:15',
    lifetimeOrders: 14,
    recentOrders: [
      {
        number: '#1084',
        date: 'Hoje, 12:15',
        summary: '2x Prato Executivo Bife a Cavalo + Coca Zero',
        items: ['2x Prato Executivo Bife a Cavalo', '1x Coca Zero'],
        paymentMethod: 'Pix',
        total: 'R$ 56,00',
        status: 'Entregue',
        amount: 56,
        paymentStatus: 'paid',
      },
      {
        number: '#1071',
        date: 'Ontem, 11:50',
        summary: '1x Marmita Especial Frango Grelhado + Suco',
        items: ['1x Marmita Especial de Frango Grelhado', '1x Suco Natural'],
        paymentMethod: 'Cartão',
        total: 'R$ 32,00',
        status: 'Entregue',
        amount: 32,
        paymentStatus: 'paid',
      },
      {
        number: '#1049',
        date: '18/10, 12:30',
        summary: '2x Marmita Fitness Patinho Moído + Legumes',
        items: ['2x Marmita Fitness de Patinho Moído', 'Acompanhamento de legumes'],
        paymentMethod: 'Pix',
        total: 'R$ 64,00',
        status: 'Concluído',
        amount: 64,
        paymentStatus: 'paid',
      },
    ],
    balance: 0,
    debt: 0,
    orders: 2,
  },
  {
    name: 'João Costa',
    phone: '(11) 99876-5432',
    address: 'Av. Paulista, 1000 - Bela Vista',
    balance: 15,
    debt: 0,
    orders: 3,
  },
  {
    name: 'Ana Pereira',
    phone: '(11) 98765-4321',
    address: 'Rua do Ouro, 88 - Jardins',
    recentOrders: [
      {
        number: '#1078',
        date: 'Ontem, 13:10',
        summary: '1x Marmita Família + Suco',
        items: ['1x Marmita Família', '1x Suco Natural'],
        paymentMethod: 'Fiado',
        total: 'R$ 38,00',
        status: 'Fiado',
        amount: 38,
        paymentStatus: 'credit',
      },
    ],
    balance: 0,
    debt: 38,
    orders: 1,
  },
  {
    name: 'Carlos Almeida',
    phone: '(11) 97654-3210',
    address: 'Rua Haddock Lobo, 200',
    balance: 0,
    debt: 0,
    orders: 2,
  },
  {
    name: 'Beatriz Santos',
    phone: '(11) 96543-2109',
    address: 'Praça da Sé, 1 - Apto 402',
    balance: 5,
    debt: 0,
    orders: 1,
  },
  {
    name: 'Lucas Mendes',
    phone: '(11) 95432-1098',
    address: 'Rua da Consolação, 2500',
    recentOrders: [
      {
        number: '#1062',
        date: '20/10, 12:30',
        summary: '1x Marmita Padrão',
        items: ['1x Marmita Padrão'],
        paymentMethod: 'Fiado',
        total: 'R$ 12,50',
        status: 'Fiado',
        amount: 12.5,
        paymentStatus: 'credit',
      },
    ],
    balance: 0,
    debt: 12.5,
    orders: 2,
  },
]

function ChefHatIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6.5 13.2a4.1 4.1 0 0 1 .8-8.1 5 5 0 0 1 9.4 0 4.1 4.1 0 0 1 .8 8.1v5.3h-11z" />
      <path d="M6.5 16h11M9 8.2a3.1 3.1 0 0 1 3-2" />
    </svg>
  )
}

function NavIcon({ name }: { name: 'dashboard' | 'orders' | 'customers' }) {
  if (name === 'dashboard') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="4" y="4" width="6" height="6" rx="1" />
        <rect x="14" y="4" width="6" height="6" rx="1" />
        <rect x="4" y="14" width="6" height="6" rx="1" />
        <rect x="14" y="14" width="6" height="6" rx="1" />
      </svg>
    )
  }

  if (name === 'orders') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="6" y="4" width="12" height="17" rx="2" />
        <path d="M9 4.5h6v3H9zM9 12h6M9 16h6" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M16 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20M9.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM17 3.2a4 4 0 0 1 0 7.6M21 20v-1.5a4 4 0 0 0-3-3.9" />
    </svg>
  )
}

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

function ClientsPage({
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

function DashboardPage() {
  const week = [
    { day: 'Seg', value: 'R$ 980', x: 48, y: 129, ordersHeight: 116 },
    { day: 'Ter', value: 'R$ 1.120', x: 152, y: 110, ordersHeight: 137 },
    { day: 'Qua', value: 'R$ 1.050', x: 256, y: 119, ordersHeight: 127 },
    { day: 'Hoje (Qui)', value: 'R$ 1.240', x: 360, y: 81, ordersHeight: 160, current: true },
    { day: 'Sex', value: 'R$ 1.450', x: 464, y: 75, ordersHeight: 183 },
    { day: 'Sáb', value: 'R$ 1.620', x: 568, y: 26, ordersHeight: 191 },
    { day: 'Dom', value: 'R$ 890', x: 672, y: 150, ordersHeight: 99 },
  ]
  const payments = [
    { name: 'PIX', share: 54, amount: 'R$ 670,00', color: '#06c995' },
    { name: 'Cartão', share: 28, amount: 'R$ 347,00', color: '#3985f4' },
    { name: 'Dinheiro', share: 12, amount: 'R$ 148,80', color: '#f5a20b' },
    { name: 'Fiado', share: 6, amount: 'R$ 74,20', color: '#ff3158' },
  ]
  const popularDishes = [
    { name: 'Bife à Cavalo', count: 14, share: 41, amount: 'R$ 420,00', color: '#ff526d' },
    { name: 'Frango Fitness', count: 9, share: 26, amount: 'R$ 252,00', color: '#3885f4' },
    { name: 'Frango na Chapa', count: 7, share: 21, amount: 'R$ 224,00', color: '#35c995' },
    { name: 'Picadinho à Jardineira', count: 4, share: 12, amount: 'R$ 128,00', color: '#8fa9ff' },
  ]

  return (
    <div className="dashboard-page">
      <header className="dashboard-page__header">
        <div>
          <h1>Dashboard</h1>
          <p>Visão geral e desempenho do restaurante</p>
        </div>
      </header>

      <section className="dashboard-kpis" aria-label="Indicadores de hoje">
        <article className="dashboard-kpi">
          <div>
            <span>Faturamento do Dia</span>
            <strong>R$ 1.240,00</strong>
          </div>
          <span className="dashboard-kpi__icon dashboard-kpi__icon--revenue" aria-hidden="true">
            <svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M7 6V4h12v2M12 10a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z" /></svg>
          </span>
        </article>
        <article className="dashboard-kpi">
          <div>
            <span>Pedidos Realizados Hoje</span>
            <strong>34 <small>pedidos</small></strong>
          </div>
          <span className="dashboard-kpi__icon dashboard-kpi__icon--orders" aria-hidden="true">
            <svg viewBox="0 0 24 24"><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4.5h6v3H9zM9 12h6M9 16h6" /></svg>
          </span>
        </article>
        <article className="dashboard-kpi">
          <div>
            <span>A Receber (Fiado)</span>
            <strong className="dashboard-kpi__debt">R$ 215,00</strong>
          </div>
          <span className="dashboard-kpi__icon dashboard-kpi__icon--credit" aria-hidden="true">
            <svg viewBox="0 0 24 24"><rect x="4" y="6" width="16" height="14" rx="2" /><path d="M8 6V4h8v2M12 10v6M9.5 12.5h5" /></svg>
          </span>
        </article>
      </section>

      <section className="dashboard-middle" aria-label="Desempenho semanal e formas de pagamento">
        <article className="dashboard-panel dashboard-week-panel">
          <header className="dashboard-panel__header">
            <div>
              <h2>Faturamento &amp; Volume da Semana</h2>
              <p>Segunda a domingo com destaque para hoje</p>
            </div>
            <div className="dashboard-chart-legend">
              <span><i className="dashboard-legend-dot dashboard-legend-dot--revenue" />Faturamento (R$)</span>
              <span><i className="dashboard-legend-dot dashboard-legend-dot--orders" />Pedidos</span>
            </div>
          </header>

          <svg
            className="dashboard-week-chart"
            viewBox="0 0 720 220"
            role="img"
            aria-label="Gráfico de faturamento e pedidos de segunda a domingo"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="dashboard-revenue-fill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#ff526d" stopOpacity=".28" />
                <stop offset="100%" stopColor="#ff526d" stopOpacity="0" />
              </linearGradient>
              <filter id="dashboard-line-glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
            </defs>
            {[35, 90, 145, 200].map((y) => (
              <line className="dashboard-chart-gridline" key={y} x1="8" x2="712" y1={y} y2={y} />
            ))}
            <path
              d="M48 129 C84 117 115 108 152 110 S220 123 256 119 S325 127 360 81 S430 70 464 75 S541 81 568 26 S640 95 672 150 L672 200 L48 200 Z"
              fill="url(#dashboard-revenue-fill)"
            />
            {week.map((item) => (
              <rect
                className={item.current ? 'dashboard-chart-bar dashboard-chart-bar--current' : 'dashboard-chart-bar'}
                key={item.day}
                x={item.x - 9}
                y={200 - item.ordersHeight}
                width="18"
                height={item.ordersHeight}
                rx="4"
              />
            ))}
            <path
              className="dashboard-chart-line"
              d="M48 129 C84 117 115 108 152 110 S220 123 256 119 S325 127 360 81 S430 70 464 75 S541 81 568 26 S640 95 672 150"
            />
            <circle className="dashboard-chart-point" cx="360" cy="81" r="5" />
          </svg>

          <div className="dashboard-week-labels">
            {week.map((item) => (
              <div
                className={item.current ? 'dashboard-week-label dashboard-week-label--current' : 'dashboard-week-label'}
                key={item.day}
              >
                <span>{item.day}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
        </article>

        <article className="dashboard-panel dashboard-payment-panel">
          <header className="dashboard-panel__header">
            <div>
              <h2>Formas de Pagamento</h2>
              <p>Distribuição financeira de hoje</p>
            </div>
          </header>
          <div className="dashboard-payment-content">
            <div
              className="dashboard-donut"
              role="img"
              aria-label="Distribuição: PIX 54%, Cartão 28%, Dinheiro 12%, Fiado 6%"
              style={{
                background: 'conic-gradient(#06c995 0 54%, #3985f4 54% 82%, #f5a20b 82% 94%, #ff3158 94% 100%)',
              }}
            >
              <div>
                <span>Total</span>
                <strong>R$ 1.240</strong>
              </div>
            </div>
            <ul className="dashboard-payment-list">
              {payments.map((payment) => (
                <li key={payment.name}>
                  <span className="dashboard-payment-name">
                    <i style={{ backgroundColor: payment.color }} />
                    {payment.name} <small>({payment.share}%)</small>
                  </span>
                  <strong>{payment.amount}</strong>
                </li>
              ))}
            </ul>
          </div>
        </article>
      </section>

      <section className="dashboard-bottom" aria-label="Produtos populares e status da operação">
        <article className="dashboard-panel dashboard-dishes-panel">
          <header className="dashboard-panel__header">
            <div>
              <h2>Pratos Mais Pedidos Hoje</h2>
              <p>Ranking de saída da cozinha e receita gerada</p>
            </div>
            <strong className="dashboard-total-portions">Total: 34 porções</strong>
          </header>
          <ol className="dashboard-dishes-list">
            {popularDishes.map((dish, index) => (
              <li key={dish.name}>
                <div className="dashboard-dish-row">
                  <span className="dashboard-dish-rank" style={{ color: dish.color }}>
                    {index + 1}
                  </span>
                  <span className="dashboard-dish-name">{dish.name}</span>
                  <span className="dashboard-dish-count">{dish.count} vendidos ({dish.share}%)</span>
                  <strong>{dish.amount}</strong>
                </div>
                <div className="dashboard-dish-track">
                  <span style={{ width: `${dish.share}%`, backgroundColor: dish.color }} />
                </div>
              </li>
            ))}
          </ol>
        </article>

        <article className="dashboard-panel dashboard-operations-panel">
          <header className="dashboard-panel__header">
            <div>
              <h2>Status da Operação Agora</h2>
              <p>Fluxo da linha de entrega em tempo real</p>
            </div>
          </header>
          <div className="dashboard-operation-stats">
            <article className="dashboard-operation-stat dashboard-operation-stat--preparing">
              <span className="dashboard-operation-stat__icon">♨</span>
              <strong>03</strong>
              <span>Em Preparo</span>
            </article>
            <article className="dashboard-operation-stat dashboard-operation-stat--delivery">
              <span className="dashboard-operation-stat__icon">⌁</span>
              <strong>02</strong>
              <span>Em Rota</span>
            </article>
            <article className="dashboard-operation-stat dashboard-operation-stat--completed">
              <span className="dashboard-operation-stat__icon">✓</span>
              <strong>29</strong>
              <span>Entregues</span>
            </article>
          </div>
        </article>
      </section>
    </div>
  )
}

function App() {
  const [isNewOrderOpen, setIsNewOrderOpen] = useState(false)
  const [activePage, setActivePage] = useState<'dashboard' | 'orders' | 'clients'>('dashboard')
  const [clientList, setClientList] = useState(clients)
  const totalOrders = columns.reduce((total, column) => total + column.orders.length, 0)

  const handleSetOrderPaymentStatus = (
    clientPhone: string,
    orderNumber: string,
    paymentStatus: ClientOrder['paymentStatus'],
  ) => {
    setClientList((currentClients) =>
      currentClients.map((client) => {
        if (client.phone !== clientPhone) return client

        const recentOrders = client.recentOrders ?? []
        const orderToUpdate = recentOrders.find((order) => order.number === orderNumber)
        if (!orderToUpdate || orderToUpdate.paymentStatus === paymentStatus) return client

        const debtChange =
          paymentStatus === 'paid' ? -orderToUpdate.amount : orderToUpdate.amount

        return {
          ...client,
          debt: Math.max(0, Math.round((client.debt + debtChange) * 100) / 100),
          recentOrders: recentOrders.map((order) =>
            order.number === orderNumber
              ? {
                  ...order,
                  paymentStatus,
                  status: paymentStatus === 'paid' ? 'Pago' : 'Fiado',
                  ...(paymentStatus === 'credit' ? { paymentMethod: 'Fiado' } : {}),
                }
              : order,
          ),
        }
      }),
    )
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="Naza Refeições">
          <span className="brand__icon"><ChefHatIcon /></span>
          <span>Naza<br />Refeições</span>
        </a>

        <nav className="sidebar__nav" aria-label="Navegação principal">
          <button
            className={activePage === 'dashboard' ? 'nav-link nav-link--active' : 'nav-link'}
            type="button"
            aria-current={activePage === 'dashboard' ? 'page' : undefined}
            onClick={() => {
              setActivePage('dashboard')
              setIsNewOrderOpen(false)
            }}
          >
            <NavIcon name="dashboard" />
            <span>Dashboard</span>
          </button>
          <button
            className={activePage === 'orders' ? 'nav-link nav-link--active' : 'nav-link'}
            type="button"
            aria-current={activePage === 'orders' ? 'page' : undefined}
            onClick={() => {
              setActivePage('orders')
              setIsNewOrderOpen(false)
            }}
          >
            <NavIcon name="orders" />
            <span>Pedidos</span>
          </button>
          <button
            className={activePage === 'clients' ? 'nav-link nav-link--active' : 'nav-link'}
            type="button"
            aria-current={activePage === 'clients' ? 'page' : undefined}
            onClick={() => {
              setActivePage('clients')
              setIsNewOrderOpen(false)
            }}
          >
            <NavIcon name="customers" />
            <span>Clientes</span>
          </button>
        </nav>
      </aside>

      <section className={`workspace${activePage === 'clients' ? ' workspace--clients' : ''}${activePage === 'dashboard' ? ' workspace--dashboard' : ''}`}>
        {activePage === 'dashboard' ? (
          <DashboardPage />
        ) : activePage === 'orders' ? (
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
              {columns.map((column) => (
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
          </>
        ) : (
          <ClientsPage
            clients={clientList}
            onAddClient={(client) => setClientList((currentClients) => [...currentClients, client])}
            onSetOrderPaymentStatus={handleSetOrderPaymentStatus}
          />
        )}
      </section>
      {activePage === 'orders' && isNewOrderOpen && (
        <NewOrderModal onClose={() => setIsNewOrderOpen(false)} />
      )}
    </main>
  )
}

export default App
