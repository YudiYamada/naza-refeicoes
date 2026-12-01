export function DashboardPage() {
  const week = [
    { day: "Seg", value: "R$ 980", x: 48, y: 129, ordersHeight: 116 },
    { day: "Ter", value: "R$ 1.120", x: 152, y: 110, ordersHeight: 137 },
    { day: "Qua", value: "R$ 1.050", x: 256, y: 119, ordersHeight: 127 },
    {
      day: "Hoje (Qui)",
      value: "R$ 1.240",
      x: 360,
      y: 81,
      ordersHeight: 160,
      current: true,
    },
    { day: "Sex", value: "R$ 1.450", x: 464, y: 75, ordersHeight: 183 },
    { day: "Sáb", value: "R$ 1.620", x: 568, y: 26, ordersHeight: 191 },
    { day: "Dom", value: "R$ 890", x: 672, y: 150, ordersHeight: 99 },
  ];
  const payments = [
    {
      name: "PIX",
      share: 54,
      amount: "R$ 670,00",
      color: "var(--palette-green-06c995)",
    },
    {
      name: "Cartão",
      share: 28,
      amount: "R$ 347,00",
      color: "var(--palette-blue-3985f4)",
    },
    {
      name: "Dinheiro",
      share: 12,
      amount: "R$ 148,80",
      color: "var(--palette-orange-f5a20b)",
    },
    {
      name: "Fiado",
      share: 6,
      amount: "R$ 74,20",
      color: "var(--palette-red-ff3158)",
    },
  ];
  const popularDishes = [
    {
      name: "Bife à Cavalo",
      count: 14,
      share: 41,
      amount: "R$ 420,00",
      color: "var(--palette-red-ff526d)",
    },
    {
      name: "Frango Fitness",
      count: 9,
      share: 26,
      amount: "R$ 252,00",
      color: "var(--palette-blue-3885f4)",
    },
    {
      name: "Frango na Chapa",
      count: 7,
      share: 21,
      amount: "R$ 224,00",
      color: "var(--palette-green-35c995)",
    },
    {
      name: "Picadinho à Jardineira",
      count: 4,
      share: 12,
      amount: "R$ 128,00",
      color: "var(--palette-blue-8fa9ff)",
    },
  ];

  return (
    <div className="dashboard-page [&.dashboard-page]:[display:flex] [&.dashboard-page]:[min-height:0] [&.dashboard-page]:[flex:1] [&.dashboard-page]:[flex-direction:column] [&.dashboard-page]:[gap:10px] max-[680px]:[&.dashboard-page]:[gap:12px]">
      <header className="dashboard-page__header [&_h1]:[margin:0] [&_h1]:[font-size:18px] [&_h1]:[line-height:1.3] [&_h1]:[font-weight:700] [&_h1]:[color:var(--palette-neutral-f0f0f2)] [&_p]:[margin:2px_0_0] [&_p]:[font-size:11px] [&_p]:[color:var(--palette-neutral-9699a1)] [&.dashboard-page\_\_header]:[display:flex] [&.dashboard-page\_\_header]:[min-height:56px] [&.dashboard-page\_\_header]:[align-items:center] [&.dashboard-page\_\_header]:[justify-content:space-between] [&.dashboard-page\_\_header]:[gap:14px] max-[680px]:[&.dashboard-page\_\_header]:[min-height:48px]">
        <div>
          <h1>Dashboard</h1>
          <p>Visão geral e desempenho do restaurante</p>
        </div>
      </header>

      <section
        className="dashboard-kpis [&.dashboard-kpis]:[display:grid] [&.dashboard-kpis]:[flex:0_0_59px] [&.dashboard-kpis]:[grid-template-columns:repeat(3,_minmax(0,_1fr))] [&.dashboard-kpis]:[gap:10px] max-[680px]:[&.dashboard-kpis]:[flex:0_0_auto] max-[680px]:[&.dashboard-kpis]:[grid-template-columns:repeat(2,_minmax(0,_1fr))]"
        aria-label="Indicadores de hoje"
      >
        <article className="dashboard-kpi [&_>_div]:[display:grid] [&_>_div]:[min-width:0] [&_>_div]:[gap:4px] [&_>_div_>_span]:[overflow:hidden] [&_>_div_>_span]:[font-size:9px] [&_>_div_>_span]:[font-weight:700] [&_>_div_>_span]:[letter-spacing:0.3px] [&_>_div_>_span]:[text-overflow:ellipsis] [&_>_div_>_span]:[white-space:nowrap] [&_>_div_>_span]:[color:var(--palette-neutral-b7bac1)] [&_>_div_>_span]:[text-transform:uppercase] [&_strong]:[font-size:20px] [&_strong]:[line-height:1] [&_strong]:[font-weight:700] [&_strong]:[color:var(--palette-neutral-e7e8eb)] [&_strong_small]:[font-size:10px] [&_strong_small]:[font-weight:500] [&_strong_small]:[color:var(--palette-neutral-a7aab1)] [&.dashboard-kpi]:[display:flex] [&.dashboard-kpi]:[min-width:0] [&.dashboard-kpi]:[align-items:center] [&.dashboard-kpi]:[justify-content:space-between] [&.dashboard-kpi]:[gap:10px] [&.dashboard-kpi]:[border-radius:7px] [&.dashboard-kpi]:[padding:10px_11px] [&.dashboard-kpi]:[background:var(--palette-neutral-202224)] max-[680px]:[&.dashboard-kpi]:[min-height:61px] max-[680px]:[&:last-child]:[grid-column:1_/_-1]">
          <div>
            <span>Faturamento do Dia</span>
            <strong>R$ 1.240,00</strong>
          </div>
          <span
            className="dashboard-kpi__icon dashboard-kpi__icon--revenue [&_svg]:[height:15px] [&_svg]:[width:15px] [&_svg]:[fill:none] [&_svg]:[stroke:currentColor] [&_svg]:[stroke-width:1.8] [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round] [&.dashboard-kpi\_\_icon]:[display:grid] [&.dashboard-kpi\_\_icon]:[height:27px] [&.dashboard-kpi\_\_icon]:[width:27px] [&.dashboard-kpi\_\_icon]:[flex:0_0_27px] [&.dashboard-kpi\_\_icon]:[place-items:center] [&.dashboard-kpi\_\_icon]:[border-radius:5px] [&.dashboard-kpi\_\_icon--revenue]:[color:var(--palette-red-ff647b)] [&.dashboard-kpi\_\_icon--revenue]:[background:var(--palette-pink-4a252f)]"
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24">
              <rect x="3" y="6" width="18" height="13" rx="2" />
              <path d="M7 6V4h12v2M12 10a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z" />
            </svg>
          </span>
        </article>
        <article className="dashboard-kpi [&_>_div]:[display:grid] [&_>_div]:[min-width:0] [&_>_div]:[gap:4px] [&_>_div_>_span]:[overflow:hidden] [&_>_div_>_span]:[font-size:9px] [&_>_div_>_span]:[font-weight:700] [&_>_div_>_span]:[letter-spacing:0.3px] [&_>_div_>_span]:[text-overflow:ellipsis] [&_>_div_>_span]:[white-space:nowrap] [&_>_div_>_span]:[color:var(--palette-neutral-b7bac1)] [&_>_div_>_span]:[text-transform:uppercase] [&_strong]:[font-size:20px] [&_strong]:[line-height:1] [&_strong]:[font-weight:700] [&_strong]:[color:var(--palette-neutral-e7e8eb)] [&_strong_small]:[font-size:10px] [&_strong_small]:[font-weight:500] [&_strong_small]:[color:var(--palette-neutral-a7aab1)] [&.dashboard-kpi]:[display:flex] [&.dashboard-kpi]:[min-width:0] [&.dashboard-kpi]:[align-items:center] [&.dashboard-kpi]:[justify-content:space-between] [&.dashboard-kpi]:[gap:10px] [&.dashboard-kpi]:[border-radius:7px] [&.dashboard-kpi]:[padding:10px_11px] [&.dashboard-kpi]:[background:var(--palette-neutral-202224)] max-[680px]:[&.dashboard-kpi]:[min-height:61px] max-[680px]:[&:last-child]:[grid-column:1_/_-1]">
          <div>
            <span>Pedidos Realizados Hoje</span>
            <strong>
              34 <small>pedidos</small>
            </strong>
          </div>
          <span
            className="dashboard-kpi__icon dashboard-kpi__icon--orders [&_svg]:[height:15px] [&_svg]:[width:15px] [&_svg]:[fill:none] [&_svg]:[stroke:currentColor] [&_svg]:[stroke-width:1.8] [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round] [&.dashboard-kpi\_\_icon]:[display:grid] [&.dashboard-kpi\_\_icon]:[height:27px] [&.dashboard-kpi\_\_icon]:[width:27px] [&.dashboard-kpi\_\_icon]:[flex:0_0_27px] [&.dashboard-kpi\_\_icon]:[place-items:center] [&.dashboard-kpi\_\_icon]:[border-radius:5px] [&.dashboard-kpi\_\_icon--orders]:[color:var(--palette-blue-79a7ff)] [&.dashboard-kpi\_\_icon--orders]:[background:var(--palette-blue-243650)]"
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24">
              <rect x="5" y="4" width="14" height="17" rx="2" />
              <path d="M9 4.5h6v3H9zM9 12h6M9 16h6" />
            </svg>
          </span>
        </article>
        <article className="dashboard-kpi [&_>_div]:[display:grid] [&_>_div]:[min-width:0] [&_>_div]:[gap:4px] [&_>_div_>_span]:[overflow:hidden] [&_>_div_>_span]:[font-size:9px] [&_>_div_>_span]:[font-weight:700] [&_>_div_>_span]:[letter-spacing:0.3px] [&_>_div_>_span]:[text-overflow:ellipsis] [&_>_div_>_span]:[white-space:nowrap] [&_>_div_>_span]:[color:var(--palette-neutral-b7bac1)] [&_>_div_>_span]:[text-transform:uppercase] [&_strong]:[font-size:20px] [&_strong]:[line-height:1] [&_strong]:[font-weight:700] [&_strong]:[color:var(--palette-neutral-e7e8eb)] [&_strong_small]:[font-size:10px] [&_strong_small]:[font-weight:500] [&_strong_small]:[color:var(--palette-neutral-a7aab1)] [&.dashboard-kpi]:[display:flex] [&.dashboard-kpi]:[min-width:0] [&.dashboard-kpi]:[align-items:center] [&.dashboard-kpi]:[justify-content:space-between] [&.dashboard-kpi]:[gap:10px] [&.dashboard-kpi]:[border-radius:7px] [&.dashboard-kpi]:[padding:10px_11px] [&.dashboard-kpi]:[background:var(--palette-neutral-202224)] max-[680px]:[&.dashboard-kpi]:[min-height:61px] max-[680px]:[&:last-child]:[grid-column:1_/_-1]">
          <div>
            <span>A Receber (Fiado)</span>
            <strong className="dashboard-kpi__debt [.dashboard-kpi_&]:[color:var(--palette-red-ff8879)]">
              R$ 215,00
            </strong>
          </div>
          <span
            className="dashboard-kpi__icon dashboard-kpi__icon--credit [&_svg]:[height:15px] [&_svg]:[width:15px] [&_svg]:[fill:none] [&_svg]:[stroke:currentColor] [&_svg]:[stroke-width:1.8] [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round] [&.dashboard-kpi\_\_icon]:[display:grid] [&.dashboard-kpi\_\_icon]:[height:27px] [&.dashboard-kpi\_\_icon]:[width:27px] [&.dashboard-kpi\_\_icon]:[flex:0_0_27px] [&.dashboard-kpi\_\_icon]:[place-items:center] [&.dashboard-kpi\_\_icon]:[border-radius:5px] [&.dashboard-kpi\_\_icon--credit]:[color:var(--palette-red-ff816d)] [&.dashboard-kpi\_\_icon--credit]:[background:var(--palette-red-482729)]"
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24">
              <rect x="4" y="6" width="16" height="14" rx="2" />
              <path d="M8 6V4h8v2M12 10v6M9.5 12.5h5" />
            </svg>
          </span>
        </article>
      </section>

      <section
        className="dashboard-middle [&.dashboard-middle]:[display:grid] [&.dashboard-middle]:[min-height:0] [&.dashboard-middle]:[flex:1_1_0] [&.dashboard-middle]:[grid-template-columns:minmax(0,_2fr)_minmax(275px,_1fr)] [&.dashboard-middle]:[gap:10px] max-[900px]:[&.dashboard-middle]:[grid-template-columns:minmax(0,_1.65fr)_minmax(240px,_1fr)] max-[680px]:[&.dashboard-middle]:[flex:0_0_auto] max-[680px]:[&.dashboard-middle]:[grid-template-columns:minmax(0,_1fr)]"
        aria-label="Desempenho semanal e formas de pagamento"
      >
        <article className="dashboard-panel dashboard-week-panel [&.dashboard-panel]:[display:flex] [&.dashboard-panel]:[min-height:0] [&.dashboard-panel]:[min-width:0] [&.dashboard-panel]:[flex-direction:column] [&.dashboard-panel]:[border-radius:7px] [&.dashboard-panel]:[padding:10px_11px] [&.dashboard-panel]:[background:var(--palette-neutral-202224)] [&.dashboard-week-panel]:[overflow:hidden] max-[680px]:[&.dashboard-week-panel]:[min-height:320px]">
          <header className="dashboard-panel__header [&_h2]:[margin:0] [&_h2]:[font-size:10px] [&_h2]:[line-height:1.35] [&_h2]:[font-weight:700] [&_h2]:[color:var(--palette-neutral-e2e3e6)] [&_p]:[margin:2px_0_0] [&_p]:[font-size:9px] [&_p]:[color:var(--palette-neutral-9699a1)] [&.dashboard-panel\_\_header]:[display:flex] [&.dashboard-panel\_\_header]:[align-items:flex-start] [&.dashboard-panel\_\_header]:[justify-content:space-between] [&.dashboard-panel\_\_header]:[gap:10px] [.dashboard-payment-panel_&_h2]:[font-size:11px] [.dashboard-payment-panel_&_p]:[font-size:10px]">
            <div>
              <h2>Faturamento &amp; Volume da Semana</h2>
              <p>Segunda a domingo com destaque para hoje</p>
            </div>
            <div className="dashboard-chart-legend [&_span]:[display:inline-flex] [&_span]:[align-items:center] [&_span]:[gap:4px] [&_span]:[font-size:8px] [&_span]:[white-space:nowrap] [&_span]:[color:var(--palette-neutral-b2b4bb)] [&.dashboard-chart-legend]:[display:flex] [&.dashboard-chart-legend]:[flex:0_0_auto] [&.dashboard-chart-legend]:[align-items:center] [&.dashboard-chart-legend]:[gap:9px] [&.dashboard-chart-legend]:[padding-top:2px]">
              <span>
                <i className="dashboard-legend-dot dashboard-legend-dot--revenue [&.dashboard-legend-dot]:[height:6px] [&.dashboard-legend-dot]:[width:6px] [&.dashboard-legend-dot]:[border-radius:1px] [&.dashboard-legend-dot--revenue]:[background:var(--palette-red-ff526d)]" />
                Faturamento (R$)
              </span>
              <span>
                <i className="dashboard-legend-dot dashboard-legend-dot--orders [&.dashboard-legend-dot]:[height:6px] [&.dashboard-legend-dot]:[width:6px] [&.dashboard-legend-dot]:[border-radius:1px] [&.dashboard-legend-dot--orders]:[background:var(--palette-neutral-71757c)]" />
                Pedidos
              </span>
            </div>
          </header>

          <svg
            className="dashboard-week-chart [&.dashboard-week-chart]:[margin-top:8px] [&.dashboard-week-chart]:[display:block] [&.dashboard-week-chart]:[min-height:130px] [&.dashboard-week-chart]:[width:100%] [&.dashboard-week-chart]:[flex:1] [&.dashboard-week-chart]:[overflow:visible] max-[680px]:[&.dashboard-week-chart]:[min-height:180px]"
            viewBox="0 0 720 220"
            role="img"
            aria-label="Gráfico de faturamento e pedidos de segunda a domingo"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient
                id="dashboard-revenue-fill"
                x1="0"
                x2="0"
                y1="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor="var(--palette-red-ff526d)"
                  stopOpacity=".28"
                />
                <stop
                  offset="100%"
                  stopColor="var(--palette-red-ff526d)"
                  stopOpacity="0"
                />
              </linearGradient>
              <filter
                id="dashboard-line-glow"
                x="-20%"
                y="-20%"
                width="140%"
                height="140%"
              >
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {[35, 90, 145, 200].map((y) => (
              <line
                className="dashboard-chart-gridline [&.dashboard-chart-gridline]:[stroke:var(--palette-neutral-343639)] [&.dashboard-chart-gridline]:[stroke-width:1] [&.dashboard-chart-gridline]:[stroke-dasharray:3_4]"
                key={y}
                x1="8"
                x2="712"
                y1={y}
                y2={y}
              />
            ))}
            <path
              d="M48 129 C84 117 115 108 152 110 S220 123 256 119 S325 127 360 81 S430 70 464 75 S541 81 568 26 S640 95 672 150 L672 200 L48 200 Z"
              fill="url(#dashboard-revenue-fill)"
            />
            {week.map((item) => (
              <rect
                className={
                  item.current
                    ? "dashboard-chart-bar dashboard-chart-bar--current [&.dashboard-chart-bar--current]:[fill:var(--palette-red-ed3153)]"
                    : "dashboard-chart-bar [fill:var(--palette-neutral-34373b)]"
                }
                key={item.day}
                x={item.x - 9}
                y={200 - item.ordersHeight}
                width="18"
                height={item.ordersHeight}
                rx="4"
              />
            ))}
            <path
              className="dashboard-chart-line [&.dashboard-chart-line]:[fill:none] [&.dashboard-chart-line]:[stroke:var(--palette-red-ff526d)] [&.dashboard-chart-line]:[stroke-width:3.5] [&.dashboard-chart-line]:[filter:drop-shadow(0_0_4px_var(--palette-rgb-255-60-92-alpha-50))] [&.dashboard-chart-line]:[stroke-linecap:round] [&.dashboard-chart-line]:[stroke-linejoin:round]"
              d="M48 129 C84 117 115 108 152 110 S220 123 256 119 S325 127 360 81 S430 70 464 75 S541 81 568 26 S640 95 672 150"
            />
            <circle
              className="dashboard-chart-point [&.dashboard-chart-point]:[fill:var(--palette-blue-d7ecff)] [&.dashboard-chart-point]:[stroke:var(--palette-red-ff526d)] [&.dashboard-chart-point]:[stroke-width:2]"
              cx="360"
              cy="81"
              r="5"
            />
          </svg>

          <div className="dashboard-week-labels [&.dashboard-week-labels]:[margin-top:3px] [&.dashboard-week-labels]:[display:grid] [&.dashboard-week-labels]:[grid-template-columns:repeat(7,_minmax(0,_1fr))] [&.dashboard-week-labels]:[gap:3px]">
            {week.map((item) => (
              <div
                className={
                  item.current
                    ? "dashboard-week-label dashboard-week-label--current [display:grid] [min-height:28px] [align-content:center] [gap:2px] [border-radius:3px] [padding:2px_1px] [text-align:center] [&_span]:[overflow:hidden] [&_span]:[font-size:8px] [&_span]:[text-overflow:ellipsis] [&_span]:[white-space:nowrap] [&_strong]:[font-size:8px] [&_strong]:[white-space:nowrap] [&_strong]:[color:var(--palette-neutral-f0f0f2)] [&.dashboard-week-label--current]:[color:var(--palette-red-ff9aa8)] [&.dashboard-week-label--current]:[background:var(--palette-neutral-40272d)] [&.dashboard-week-label--current_strong]:[font-weight:700]"
                    : "dashboard-week-label [display:grid] [min-height:28px] [align-content:center] [gap:2px] [padding:2px_1px] [text-align:center] [color:var(--palette-neutral-a5a7ad)] [&_span]:[overflow:hidden] [&_span]:[font-size:8px] [&_span]:[text-overflow:ellipsis] [&_span]:[white-space:nowrap] [&_strong]:[font-size:8px] [&_strong]:[font-weight:500] [&_strong]:[white-space:nowrap]"
                }
                key={item.day}
              >
                <span>{item.day}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
        </article>

        <article className="dashboard-panel dashboard-payment-panel [&.dashboard-panel]:[display:flex] [&.dashboard-panel]:[min-height:0] [&.dashboard-panel]:[min-width:0] [&.dashboard-panel]:[flex-direction:column] [&.dashboard-panel]:[border-radius:7px] [&.dashboard-panel]:[padding:10px_11px] [&.dashboard-panel]:[background:var(--palette-neutral-202224)] max-[680px]:[&.dashboard-payment-panel]:[min-height:280px]">
          <header className="dashboard-panel__header [&_h2]:[margin:0] [&_h2]:[font-size:10px] [&_h2]:[line-height:1.35] [&_h2]:[font-weight:700] [&_h2]:[color:var(--palette-neutral-e2e3e6)] [&_p]:[margin:2px_0_0] [&_p]:[font-size:9px] [&_p]:[color:var(--palette-neutral-9699a1)] [&.dashboard-panel\_\_header]:[display:flex] [&.dashboard-panel\_\_header]:[align-items:flex-start] [&.dashboard-panel\_\_header]:[justify-content:space-between] [&.dashboard-panel\_\_header]:[gap:10px] [.dashboard-payment-panel_&_h2]:[font-size:11px] [.dashboard-payment-panel_&_p]:[font-size:10px]">
            <div>
              <h2>Formas de Pagamento</h2>
              <p>Distribuição financeira de hoje</p>
            </div>
          </header>
          <div className="dashboard-payment-content [&.dashboard-payment-content]:[display:flex] [&.dashboard-payment-content]:[min-height:0] [&.dashboard-payment-content]:[flex:1] [&.dashboard-payment-content]:[flex-direction:column] [&.dashboard-payment-content]:[align-items:center] [&.dashboard-payment-content]:[justify-content:center] [&.dashboard-payment-content]:[gap:12px] [&.dashboard-payment-content]:[padding:8px_0_2px]">
            <div
              className="dashboard-donut [&_>_div]:[position:relative] [&_>_div]:[display:grid] [&_>_div]:[gap:3px] [&_>_div]:[text-align:center] [&_span]:[font-size:9px] [&_span]:[color:var(--palette-neutral-9da0a7)] [&_span]:[text-transform:uppercase] [&_strong]:[font-size:13px] [&_strong]:[color:var(--palette-neutral-e8e9eb)] [&.dashboard-donut]:[position:relative] [&.dashboard-donut]:[display:grid] [&.dashboard-donut]:[aspect-ratio:1] [&.dashboard-donut]:[width:min(100%,_132px)] [&.dashboard-donut]:[place-items:center] [&.dashboard-donut]:[justify-self:center] [&.dashboard-donut]:[border-radius:50%] [&::before]:[position:absolute] [&::before]:[inset:16px] [&::before]:[border-radius:50%] [&::before]:[content:''] [&::before]:[background:var(--palette-neutral-202224)]"
              role="img"
              aria-label="Distribuição: PIX 54%, Cartão 28%, Dinheiro 12%, Fiado 6%"
              style={{
                background:
                  "conic-gradient(var(--palette-green-06c995) 0 54%, var(--palette-blue-3985f4) 54% 82%, var(--palette-orange-f5a20b) 82% 94%, var(--palette-red-ff3158) 94% 100%)",
              }}
            >
              <div>
                <span>Total</span>
                <strong>R$ 1.240</strong>
              </div>
            </div>
            <ul className="dashboard-payment-list [&_li]:[display:flex] [&_li]:[align-items:center] [&_li]:[justify-content:space-between] [&_li]:[gap:7px] [&_li]:[font-size:10px] [&_li]:[color:var(--palette-neutral-b9bbc1)] [&_li_strong]:[font-size:10px] [&_li_strong]:[white-space:nowrap] [&_li_strong]:[color:var(--palette-neutral-d4d5d9)] [&_li:last-child_strong]:[color:var(--palette-red-ff8879)] [&.dashboard-payment-list]:[margin:0] [&.dashboard-payment-list]:[display:grid] [&.dashboard-payment-list]:[width:100%] [&.dashboard-payment-list]:[gap:8px] [&.dashboard-payment-list]:[padding:0] [&.dashboard-payment-list]:[list-style:none]">
              {payments.map((payment) => (
                <li key={payment.name}>
                  <span className="dashboard-payment-name [&_i]:[height:6px] [&_i]:[width:6px] [&_i]:[flex:0_0_6px] [&_i]:[border-radius:50%] [&_small]:[font-size:9px] [&_small]:[color:var(--palette-neutral-888c94)] [&.dashboard-payment-name]:[display:flex] [&.dashboard-payment-name]:[align-items:center] [&.dashboard-payment-name]:[gap:5px] [&.dashboard-payment-name]:[white-space:nowrap]">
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

      <section
        className="dashboard-bottom [&.dashboard-bottom]:[display:grid] [&.dashboard-bottom]:[min-height:0] [&.dashboard-bottom]:[flex:0_0_154px] [&.dashboard-bottom]:[grid-template-columns:minmax(0,_1.55fr)_minmax(320px,_1fr)] [&.dashboard-bottom]:[gap:10px] max-[900px]:[&.dashboard-bottom]:[grid-template-columns:minmax(0,_1.35fr)_minmax(280px,_1fr)] max-[680px]:[&.dashboard-bottom]:[flex:0_0_auto] max-[680px]:[&.dashboard-bottom]:[grid-template-columns:minmax(0,_1fr)]"
        aria-label="Produtos populares e status da operação"
      >
        <article className="dashboard-panel dashboard-dishes-panel max-[680px]:[&.dashboard-dishes-panel]:[min-height:185px] [&.dashboard-panel]:[display:flex] [&.dashboard-panel]:[min-height:0] [&.dashboard-panel]:[min-width:0] [&.dashboard-panel]:[flex-direction:column] [&.dashboard-panel]:[border-radius:7px] [&.dashboard-panel]:[padding:10px_11px] [&.dashboard-panel]:[background:var(--palette-neutral-202224)]">
          <header className="dashboard-panel__header [&_h2]:[margin:0] [&_h2]:[font-size:10px] [&_h2]:[line-height:1.35] [&_h2]:[font-weight:700] [&_h2]:[color:var(--palette-neutral-e2e3e6)] [&_p]:[margin:2px_0_0] [&_p]:[font-size:9px] [&_p]:[color:var(--palette-neutral-9699a1)] [&.dashboard-panel\_\_header]:[display:flex] [&.dashboard-panel\_\_header]:[align-items:flex-start] [&.dashboard-panel\_\_header]:[justify-content:space-between] [&.dashboard-panel\_\_header]:[gap:10px] [.dashboard-payment-panel_&_h2]:[font-size:11px] [.dashboard-payment-panel_&_p]:[font-size:10px]">
            <div>
              <h2>Pratos Mais Pedidos Hoje</h2>
              <p>Ranking de saída da cozinha e receita gerada</p>
            </div>
            <strong className="dashboard-total-portions [&.dashboard-total-portions]:[padding-top:1px] [&.dashboard-total-portions]:[font-size:8px] [&.dashboard-total-portions]:[font-weight:500] [&.dashboard-total-portions]:[white-space:nowrap] [&.dashboard-total-portions]:[color:var(--palette-neutral-aeb1b8)]">
              Total: 34 porções
            </strong>
          </header>
          <ol className="dashboard-dishes-list [&_li]:[min-width:0] [&.dashboard-dishes-list]:[margin:7px_0_0] [&.dashboard-dishes-list]:[display:grid] [&.dashboard-dishes-list]:[min-height:0] [&.dashboard-dishes-list]:[gap:5px] [&.dashboard-dishes-list]:[padding:0] [&.dashboard-dishes-list]:[list-style:none]">
            {popularDishes.map((dish, index) => (
              <li key={dish.name}>
                <div className="dashboard-dish-row [&_strong]:[min-width:54px] [&_strong]:[text-align:right] [&_strong]:[font-size:9px] [&_strong]:[white-space:nowrap] [&_strong]:[color:var(--palette-neutral-dfe0e3)] [&.dashboard-dish-row]:[display:grid] [&.dashboard-dish-row]:[grid-template-columns:15px_minmax(0,_1fr)_auto_auto] [&.dashboard-dish-row]:[align-items:center] [&.dashboard-dish-row]:[gap:5px] [&.dashboard-dish-row]:[font-size:9px] [&.dashboard-dish-row]:[line-height:1.2] [&.dashboard-dish-row]:[color:var(--palette-neutral-d5d6da)]">
                  <span
                    className="dashboard-dish-rank [&.dashboard-dish-rank]:[display:grid] [&.dashboard-dish-rank]:[height:13px] [&.dashboard-dish-rank]:[width:13px] [&.dashboard-dish-rank]:[place-items:center] [&.dashboard-dish-rank]:[border-radius:2px] [&.dashboard-dish-rank]:[font-size:8px] [&.dashboard-dish-rank]:[font-weight:700] [&.dashboard-dish-rank]:[background:var(--palette-neutral-303236)]"
                    style={{ color: dish.color }}
                  >
                    {index + 1}
                  </span>
                  <span className="dashboard-dish-name [&.dashboard-dish-name]:[overflow:hidden] [&.dashboard-dish-name]:[text-overflow:ellipsis] [&.dashboard-dish-name]:[white-space:nowrap]">
                    {dish.name}
                  </span>
                  <span className="dashboard-dish-count [&.dashboard-dish-count]:[white-space:nowrap] [&.dashboard-dish-count]:[color:var(--palette-neutral-a4a7ae)]">
                    {dish.count} vendidos ({dish.share}%)
                  </span>
                  <strong>{dish.amount}</strong>
                </div>
                <div className="dashboard-dish-track [&_span]:[display:block] [&_span]:[height:100%] [&_span]:[border-radius:inherit] [&.dashboard-dish-track]:[margin:3px_0_0_20px] [&.dashboard-dish-track]:[height:4px] [&.dashboard-dish-track]:[overflow:hidden] [&.dashboard-dish-track]:[border-radius:4px] [&.dashboard-dish-track]:[background:var(--palette-neutral-343639)]">
                  <span
                    style={{
                      width: `${dish.share}%`,
                      backgroundColor: dish.color,
                    }}
                  />
                </div>
              </li>
            ))}
          </ol>
        </article>

        <article className="dashboard-panel dashboard-operations-panel max-[680px]:[&.dashboard-operations-panel]:[min-height:165px] [&.dashboard-panel]:[display:flex] [&.dashboard-panel]:[min-height:0] [&.dashboard-panel]:[min-width:0] [&.dashboard-panel]:[flex-direction:column] [&.dashboard-panel]:[border-radius:7px] [&.dashboard-panel]:[padding:10px_11px] [&.dashboard-panel]:[background:var(--palette-neutral-202224)]">
          <header className="dashboard-panel__header [&_h2]:[margin:0] [&_h2]:[font-size:10px] [&_h2]:[line-height:1.35] [&_h2]:[font-weight:700] [&_h2]:[color:var(--palette-neutral-e2e3e6)] [&_p]:[margin:2px_0_0] [&_p]:[font-size:9px] [&_p]:[color:var(--palette-neutral-9699a1)] [&.dashboard-panel\_\_header]:[display:flex] [&.dashboard-panel\_\_header]:[align-items:flex-start] [&.dashboard-panel\_\_header]:[justify-content:space-between] [&.dashboard-panel\_\_header]:[gap:10px] [.dashboard-payment-panel_&_h2]:[font-size:11px] [.dashboard-payment-panel_&_p]:[font-size:10px]">
            <div>
              <h2>Status da Operação Agora</h2>
              <p>Fluxo da linha de entrega em tempo real</p>
            </div>
          </header>
          <div className="dashboard-operation-stats [&.dashboard-operation-stats]:[margin-top:7px] [&.dashboard-operation-stats]:[display:grid] [&.dashboard-operation-stats]:[min-height:0] [&.dashboard-operation-stats]:[flex:1] [&.dashboard-operation-stats]:[grid-template-columns:repeat(3,_minmax(0,_1fr))] [&.dashboard-operation-stats]:[align-items:end] [&.dashboard-operation-stats]:[gap:7px]">
            <article className="dashboard-operation-stat dashboard-operation-stat--preparing [&_>_span:last-child]:[overflow:hidden] [&_>_span:last-child]:[font-size:8px] [&_>_span:last-child]:[text-overflow:ellipsis] [&_>_span:last-child]:[white-space:nowrap] [&_>_span:last-child]:[color:var(--palette-neutral-c2c4c9)] [&_strong]:[font-size:17px] [&_strong]:[line-height:1] [&_strong]:[color:var(--palette-neutral-e3e4e6)] [&.dashboard-operation-stat]:[display:grid] [&.dashboard-operation-stat]:[height:72px] [&.dashboard-operation-stat]:[min-width:0] [&.dashboard-operation-stat]:[align-content:end] [&.dashboard-operation-stat]:[gap:3px] [&.dashboard-operation-stat]:[border-radius:5px] [&.dashboard-operation-stat]:[padding:7px_8px] [&.dashboard-operation-stat]:[background:var(--palette-neutral-242629)] [&.dashboard-operation-stat]:[border-bottom:2px_solid] [&.dashboard-operation-stat--preparing]:[border-color:var(--palette-red-ff526d)]">
              <span className="dashboard-operation-stat__icon [&.dashboard-operation-stat\_\_icon]:[justify-self:end] [&.dashboard-operation-stat\_\_icon]:[font-size:13px] [&.dashboard-operation-stat\_\_icon]:[line-height:1] [&.dashboard-operation-stat\_\_icon]:[font-weight:700] [.dashboard-operation-stat--completed_&]:[color:var(--palette-green-35c995)] [.dashboard-operation-stat--delivery_&]:[color:var(--palette-blue-87a9ff)] [.dashboard-operation-stat--preparing_&]:[color:var(--palette-red-ff526d)]">
                ♨
              </span>
              <strong>03</strong>
              <span>Em Preparo</span>
            </article>
            <article className="dashboard-operation-stat dashboard-operation-stat--delivery [&_>_span:last-child]:[overflow:hidden] [&_>_span:last-child]:[font-size:8px] [&_>_span:last-child]:[text-overflow:ellipsis] [&_>_span:last-child]:[white-space:nowrap] [&_>_span:last-child]:[color:var(--palette-neutral-c2c4c9)] [&_strong]:[font-size:17px] [&_strong]:[line-height:1] [&_strong]:[color:var(--palette-neutral-e3e4e6)] [&.dashboard-operation-stat]:[display:grid] [&.dashboard-operation-stat]:[height:72px] [&.dashboard-operation-stat]:[min-width:0] [&.dashboard-operation-stat]:[align-content:end] [&.dashboard-operation-stat]:[gap:3px] [&.dashboard-operation-stat]:[border-radius:5px] [&.dashboard-operation-stat]:[padding:7px_8px] [&.dashboard-operation-stat]:[background:var(--palette-neutral-242629)] [&.dashboard-operation-stat]:[border-bottom:2px_solid] [&.dashboard-operation-stat--delivery]:[border-color:var(--palette-blue-87a9ff)]">
              <span className="dashboard-operation-stat__icon [&.dashboard-operation-stat\_\_icon]:[justify-self:end] [&.dashboard-operation-stat\_\_icon]:[font-size:13px] [&.dashboard-operation-stat\_\_icon]:[line-height:1] [&.dashboard-operation-stat\_\_icon]:[font-weight:700] [.dashboard-operation-stat--completed_&]:[color:var(--palette-green-35c995)] [.dashboard-operation-stat--delivery_&]:[color:var(--palette-blue-87a9ff)] [.dashboard-operation-stat--preparing_&]:[color:var(--palette-red-ff526d)]">
                ⌁
              </span>
              <strong>02</strong>
              <span>Em Rota</span>
            </article>
            <article className="dashboard-operation-stat dashboard-operation-stat--completed [&_>_span:last-child]:[overflow:hidden] [&_>_span:last-child]:[font-size:8px] [&_>_span:last-child]:[text-overflow:ellipsis] [&_>_span:last-child]:[white-space:nowrap] [&_>_span:last-child]:[color:var(--palette-neutral-c2c4c9)] [&_strong]:[font-size:17px] [&_strong]:[line-height:1] [&_strong]:[color:var(--palette-neutral-e3e4e6)] [&.dashboard-operation-stat]:[display:grid] [&.dashboard-operation-stat]:[height:72px] [&.dashboard-operation-stat]:[min-width:0] [&.dashboard-operation-stat]:[align-content:end] [&.dashboard-operation-stat]:[gap:3px] [&.dashboard-operation-stat]:[border-radius:5px] [&.dashboard-operation-stat]:[padding:7px_8px] [&.dashboard-operation-stat]:[background:var(--palette-neutral-242629)] [&.dashboard-operation-stat]:[border-bottom:2px_solid] [&.dashboard-operation-stat--completed]:[border-color:var(--palette-green-35c995)]">
              <span className="dashboard-operation-stat__icon [&.dashboard-operation-stat\_\_icon]:[justify-self:end] [&.dashboard-operation-stat\_\_icon]:[font-size:13px] [&.dashboard-operation-stat\_\_icon]:[line-height:1] [&.dashboard-operation-stat\_\_icon]:[font-weight:700] [.dashboard-operation-stat--completed_&]:[color:var(--palette-green-35c995)] [.dashboard-operation-stat--delivery_&]:[color:var(--palette-blue-87a9ff)] [.dashboard-operation-stat--preparing_&]:[color:var(--palette-red-ff526d)]">
                ✓
              </span>
              <strong>29</strong>
              <span>Entregues</span>
            </article>
          </div>
        </article>
      </section>
    </div>
  );
}
