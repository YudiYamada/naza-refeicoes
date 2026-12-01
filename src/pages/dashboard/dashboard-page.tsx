export function DashboardPage() {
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
