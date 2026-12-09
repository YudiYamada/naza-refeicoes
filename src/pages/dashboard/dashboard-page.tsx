import { useDashboardStats } from "../../features/dashboard/hooks/use-dashboard-stats";
import { formatCentsToBRL } from "../../lib/utils/currency";

const PAYMENT_COLORS: Record<string, string> = {
  Pix: "var(--palette-green-06c995)",
  Cartão: "var(--palette-blue-3985f4)",
  Dinheiro: "var(--palette-orange-f5a20b)",
  Fiado: "var(--palette-red-ff3158)",
};

const DISH_COLORS = [
  "var(--palette-red-ff526d)",
  "var(--palette-blue-3885f4)",
  "var(--palette-green-35c995)",
  "var(--palette-blue-8fa9ff)",
];

export function DashboardPage() {
  const dashboardQuery = useDashboardStats();
  const stats = dashboardQuery.data;
  const weekRevenueMax = Math.max(
    ...(stats?.week.map((day) => day.revenueCents) ?? [0]),
    1,
  );
  const weekOrdersMax = Math.max(
    ...(stats?.week.map((day) => day.ordersCount) ?? [0]),
    1,
  );
  const week = (stats?.week ?? []).map((item, index, days) => ({
    ...item,
    day: item.isToday ? `Hoje (${item.day})` : item.day,
    value: formatCentsToBRL(item.revenueCents),
    x: days.length === 1 ? 360 : 48 + (index * 624) / (days.length - 1),
    y: 185 - (item.revenueCents / weekRevenueMax) * 150,
    ordersHeight:
      item.ordersCount === 0
        ? 0
        : 18 + (item.ordersCount / weekOrdersMax) * 150,
    current: item.isToday,
  }));
  const revenuePath = week
    .map((item, index) => `${index === 0 ? "M" : "L"}${item.x} ${item.y}`)
    .join(" ");
  const revenueAreaPath = week.length
    ? `${revenuePath} L${week.at(-1)?.x} 200 L${week[0].x} 200 Z`
    : "";
  const paymentGradient = (stats?.payments ?? []).reduce(
    (gradient, payment, index, payments) => {
      const previousShare = payments
        .slice(0, index)
        .reduce((total, entry) => total + entry.count, 0);
      const start =
        stats && stats.paymentOrdersCount > 0
          ? (previousShare / stats.paymentOrdersCount) * 100
          : 0;
      const end =
        stats && stats.paymentOrdersCount > 0
          ? ((previousShare + payment.count) / stats.paymentOrdersCount) * 100
          : 0;
      const color =
        PAYMENT_COLORS[payment.name] ?? "var(--palette-neutral-71757c)";

      return [...gradient, `${color} ${start}% ${end}%`];
    },
    [] as string[],
  );
  const operationStatuses = [
    {
      name: "preparing" as const,
      label: "Em Preparo",
      icon: "♨",
      className: "preparing",
    },
    {
      name: "delivery" as const,
      label: "Em Rota",
      icon: "⌁",
      className: "delivery",
    },
    {
      name: "completed" as const,
      label: "Entregues",
      icon: "✓",
      className: "completed",
    },
  ];

  return (
    <div className="dashboard-page [&.dashboard-page]:[display:flex] [&.dashboard-page]:[min-height:0] [&.dashboard-page]:[flex:1] [&.dashboard-page]:[scrollbar-width:thin] [&.dashboard-page]:[scrollbar-color:var(--palette-neutral-3a3b3e)_transparent] [&.dashboard-page]:[flex-direction:column] [&.dashboard-page]:[gap:10px] [&.dashboard-page]:[overflow-y:auto] max-[680px]:[&.dashboard-page]:[gap:12px]">
      <header className="dashboard-page__header [&_h1]:[margin:0] [&_h1]:[font-size:calc(18px_*_var(--app-font-scale))] [&_h1]:[line-height:1.3] [&_h1]:[font-weight:700] [&_h1]:[color:var(--palette-neutral-f0f0f2)] [&_p]:[margin:2px_0_0] [&_p]:[font-size:calc(11px_*_var(--app-font-scale))] [&_p]:[color:var(--palette-neutral-9699a1)] [&.dashboard-page\_\_header]:[display:flex] [&.dashboard-page\_\_header]:[min-height:56px] [&.dashboard-page\_\_header]:[align-items:center] [&.dashboard-page\_\_header]:[justify-content:space-between] [&.dashboard-page\_\_header]:[gap:14px] max-[680px]:[&.dashboard-page\_\_header]:[min-height:48px]">
        <div>
          <h1>Dashboard</h1>
          <p>Visão geral e desempenho do restaurante</p>
        </div>
      </header>

      {dashboardQuery.isError && (
        <p className="form-message" role="alert">
          {dashboardQuery.error.message}
        </p>
      )}

      <section
        className="dashboard-kpis [&.dashboard-kpis]:[display:grid] [&.dashboard-kpis]:[flex:0_0_auto] [&.dashboard-kpis]:[grid-template-columns:repeat(3,_minmax(0,_1fr))] [&.dashboard-kpis]:[gap:10px] max-[680px]:[&.dashboard-kpis]:[flex:0_0_auto] max-[680px]:[&.dashboard-kpis]:[grid-template-columns:repeat(2,_minmax(0,_1fr))]"
        aria-label="Indicadores de hoje"
      >
        <article className="dashboard-kpi [&_>_div]:[display:grid] [&_>_div]:[min-width:0] [&_>_div]:[gap:4px] [&_>_div_>_span]:[overflow:hidden] [&_>_div_>_span]:[font-size:calc(9px_*_var(--app-font-scale))] [&_>_div_>_span]:[font-weight:700] [&_>_div_>_span]:[letter-spacing:0.3px] [&_>_div_>_span]:[text-overflow:ellipsis] [&_>_div_>_span]:[white-space:nowrap] [&_>_div_>_span]:[color:var(--palette-neutral-b7bac1)] [&_>_div_>_span]:[text-transform:uppercase] [&_strong]:[font-size:calc(20px_*_var(--app-font-scale))] [&_strong]:[line-height:1.1] [&_strong]:[font-weight:700] [&_strong]:[color:var(--palette-neutral-e7e8eb)] [&_strong_small]:[font-size:calc(10px_*_var(--app-font-scale))] [&_strong_small]:[font-weight:500] [&_strong_small]:[color:var(--palette-neutral-a7aab1)] [&.dashboard-kpi]:[display:flex] [&.dashboard-kpi]:[min-height:59px] [&.dashboard-kpi]:[min-width:0] [&.dashboard-kpi]:[align-items:center] [&.dashboard-kpi]:[justify-content:space-between] [&.dashboard-kpi]:[gap:10px] [&.dashboard-kpi]:[border-radius:7px] [&.dashboard-kpi]:[padding:10px_11px] [&.dashboard-kpi]:[background:var(--palette-neutral-202224)] max-[680px]:[&.dashboard-kpi]:[min-height:61px] max-[680px]:[&:last-child]:[grid-column:1_/_-1]">
          <div>
            <span>Faturamento do Dia</span>
            <strong>{formatCentsToBRL(stats?.revenueCents ?? 0)}</strong>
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
        <article className="dashboard-kpi [&_>_div]:[display:grid] [&_>_div]:[min-width:0] [&_>_div]:[gap:4px] [&_>_div_>_span]:[overflow:hidden] [&_>_div_>_span]:[font-size:calc(9px_*_var(--app-font-scale))] [&_>_div_>_span]:[font-weight:700] [&_>_div_>_span]:[letter-spacing:0.3px] [&_>_div_>_span]:[text-overflow:ellipsis] [&_>_div_>_span]:[white-space:nowrap] [&_>_div_>_span]:[color:var(--palette-neutral-b7bac1)] [&_>_div_>_span]:[text-transform:uppercase] [&_strong]:[font-size:calc(20px_*_var(--app-font-scale))] [&_strong]:[line-height:1.1] [&_strong]:[font-weight:700] [&_strong]:[color:var(--palette-neutral-e7e8eb)] [&_strong_small]:[font-size:calc(10px_*_var(--app-font-scale))] [&_strong_small]:[font-weight:500] [&_strong_small]:[color:var(--palette-neutral-a7aab1)] [&.dashboard-kpi]:[display:flex] [&.dashboard-kpi]:[min-height:59px] [&.dashboard-kpi]:[min-width:0] [&.dashboard-kpi]:[align-items:center] [&.dashboard-kpi]:[justify-content:space-between] [&.dashboard-kpi]:[gap:10px] [&.dashboard-kpi]:[border-radius:7px] [&.dashboard-kpi]:[padding:10px_11px] [&.dashboard-kpi]:[background:var(--palette-neutral-202224)] max-[680px]:[&.dashboard-kpi]:[min-height:61px] max-[680px]:[&:last-child]:[grid-column:1_/_-1]">
          <div>
            <span>Pedidos Realizados Hoje</span>
            <strong>
              {stats?.ordersCount ?? 0} <small>pedidos</small>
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
        <article className="dashboard-kpi [&_>_div]:[display:grid] [&_>_div]:[min-width:0] [&_>_div]:[gap:4px] [&_>_div_>_span]:[overflow:hidden] [&_>_div_>_span]:[font-size:calc(9px_*_var(--app-font-scale))] [&_>_div_>_span]:[font-weight:700] [&_>_div_>_span]:[letter-spacing:0.3px] [&_>_div_>_span]:[text-overflow:ellipsis] [&_>_div_>_span]:[white-space:nowrap] [&_>_div_>_span]:[color:var(--palette-neutral-b7bac1)] [&_>_div_>_span]:[text-transform:uppercase] [&_strong]:[font-size:calc(20px_*_var(--app-font-scale))] [&_strong]:[line-height:1.1] [&_strong]:[font-weight:700] [&_strong]:[color:var(--palette-neutral-e7e8eb)] [&_strong_small]:[font-size:calc(10px_*_var(--app-font-scale))] [&_strong_small]:[font-weight:500] [&_strong_small]:[color:var(--palette-neutral-a7aab1)] [&.dashboard-kpi]:[display:flex] [&.dashboard-kpi]:[min-height:59px] [&.dashboard-kpi]:[min-width:0] [&.dashboard-kpi]:[align-items:center] [&.dashboard-kpi]:[justify-content:space-between] [&.dashboard-kpi]:[gap:10px] [&.dashboard-kpi]:[border-radius:7px] [&.dashboard-kpi]:[padding:10px_11px] [&.dashboard-kpi]:[background:var(--palette-neutral-202224)] max-[680px]:[&.dashboard-kpi]:[min-height:61px] max-[680px]:[&:last-child]:[grid-column:1_/_-1]">
          <div>
            <span>A Receber (Fiado)</span>
            <strong className="dashboard-kpi__debt [.dashboard-kpi_&]:[color:var(--palette-red-ff8879)]">
              {formatCentsToBRL(stats?.debtCents ?? 0)}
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
        className="dashboard-middle [&.dashboard-middle]:[display:grid] [&.dashboard-middle]:[min-height:320px] [&.dashboard-middle]:[flex:1_1_0] [&.dashboard-middle]:[grid-template-columns:minmax(0,_2fr)_minmax(275px,_1fr)] [&.dashboard-middle]:[gap:10px] max-[900px]:[&.dashboard-middle]:[grid-template-columns:minmax(0,_1.65fr)_minmax(240px,_1fr)] max-[680px]:[&.dashboard-middle]:[min-height:0] max-[680px]:[&.dashboard-middle]:[flex:0_0_auto] max-[680px]:[&.dashboard-middle]:[grid-template-columns:minmax(0,_1fr)]"
        aria-label="Desempenho semanal e formas de pagamento"
      >
        <article className="dashboard-panel dashboard-week-panel [&.dashboard-panel]:[display:flex] [&.dashboard-panel]:[min-height:0] [&.dashboard-panel]:[min-width:0] [&.dashboard-panel]:[flex-direction:column] [&.dashboard-panel]:[border-radius:7px] [&.dashboard-panel]:[padding:10px_11px] [&.dashboard-panel]:[background:var(--palette-neutral-202224)] [&.dashboard-week-panel]:[overflow:hidden] max-[680px]:[&.dashboard-week-panel]:[min-height:320px]">
          <header className="dashboard-panel__header [&_h2]:[margin:0] [&_h2]:[font-size:calc(10px_*_var(--app-font-scale))] [&_h2]:[line-height:1.35] [&_h2]:[font-weight:700] [&_h2]:[color:var(--palette-neutral-e2e3e6)] [&_p]:[margin:2px_0_0] [&_p]:[font-size:calc(9px_*_var(--app-font-scale))] [&_p]:[color:var(--palette-neutral-9699a1)] [&.dashboard-panel\_\_header]:[display:flex] [&.dashboard-panel\_\_header]:[align-items:flex-start] [&.dashboard-panel\_\_header]:[justify-content:space-between] [&.dashboard-panel\_\_header]:[gap:10px] [.dashboard-payment-panel_&_h2]:[font-size:calc(11px_*_var(--app-font-scale))] [.dashboard-payment-panel_&_p]:[font-size:calc(10px_*_var(--app-font-scale))]">
            <div>
              <h2>Faturamento &amp; Volume da Semana</h2>
              <p>Segunda a domingo com destaque para hoje</p>
            </div>
            <div className="dashboard-chart-legend [&_span]:[display:inline-flex] [&_span]:[align-items:center] [&_span]:[gap:4px] [&_span]:[font-size:calc(8px_*_var(--app-font-scale))] [&_span]:[white-space:nowrap] [&_span]:[color:var(--palette-neutral-b2b4bb)] [&.dashboard-chart-legend]:[display:flex] [&.dashboard-chart-legend]:[flex:0_0_auto] [&.dashboard-chart-legend]:[align-items:center] [&.dashboard-chart-legend]:[gap:9px] [&.dashboard-chart-legend]:[padding-top:2px]">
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
            <path d={revenueAreaPath} fill="url(#dashboard-revenue-fill)" />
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
              d={revenuePath}
            />
            {week
              .filter((item) => item.current)
              .map((item) => (
                <circle
                  className="dashboard-chart-point [&.dashboard-chart-point]:[fill:var(--palette-blue-d7ecff)] [&.dashboard-chart-point]:[stroke:var(--palette-red-ff526d)] [&.dashboard-chart-point]:[stroke-width:2]"
                  key={item.day}
                  cx={item.x}
                  cy={item.y}
                  r="5"
                />
              ))}
          </svg>

          <div className="dashboard-week-labels [&.dashboard-week-labels]:[margin-top:3px] [&.dashboard-week-labels]:[display:grid] [&.dashboard-week-labels]:[grid-template-columns:repeat(7,_minmax(0,_1fr))] [&.dashboard-week-labels]:[gap:3px]">
            {week.map((item) => (
              <div
                className={
                  item.current
                    ? "dashboard-week-label dashboard-week-label--current [display:grid] [min-height:28px] [align-content:center] [gap:2px] [border-radius:3px] [padding:2px_1px] [text-align:center] [&_span]:[overflow:hidden] [&_span]:[font-size:calc(8px_*_var(--app-font-scale))] [&_span]:[text-overflow:ellipsis] [&_span]:[white-space:nowrap] [&_strong]:[font-size:calc(8px_*_var(--app-font-scale))] [&_strong]:[white-space:nowrap] [&_strong]:[color:var(--palette-neutral-f0f0f2)] [&.dashboard-week-label--current]:[color:var(--palette-red-ff9aa8)] [&.dashboard-week-label--current]:[background:var(--palette-neutral-40272d)] [&.dashboard-week-label--current_strong]:[font-weight:700]"
                    : "dashboard-week-label [display:grid] [min-height:28px] [align-content:center] [gap:2px] [padding:2px_1px] [text-align:center] [color:var(--palette-neutral-a5a7ad)] [&_span]:[overflow:hidden] [&_span]:[font-size:calc(8px_*_var(--app-font-scale))] [&_span]:[text-overflow:ellipsis] [&_span]:[white-space:nowrap] [&_strong]:[font-size:calc(8px_*_var(--app-font-scale))] [&_strong]:[font-weight:500] [&_strong]:[white-space:nowrap]"
                }
                key={item.day}
              >
                <span>{item.day}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
        </article>

        <article className="dashboard-panel dashboard-payment-panel [&.dashboard-panel]:[display:flex] [&.dashboard-panel]:[min-height:0] [&.dashboard-panel]:[min-width:0] [&.dashboard-panel]:[flex-direction:column] [&.dashboard-panel]:[border-radius:7px] [&.dashboard-panel]:[padding:10px_11px] [&.dashboard-panel]:[background:var(--palette-neutral-202224)] max-[680px]:[&.dashboard-payment-panel]:[min-height:450px]">
          <header className="dashboard-panel__header [&_h2]:[margin:0] [&_h2]:[font-size:calc(10px_*_var(--app-font-scale))] [&_h2]:[line-height:1.35] [&_h2]:[font-weight:700] [&_h2]:[color:var(--palette-neutral-e2e3e6)] [&_p]:[margin:2px_0_0] [&_p]:[font-size:calc(9px_*_var(--app-font-scale))] [&_p]:[color:var(--palette-neutral-9699a1)] [&.dashboard-panel\_\_header]:[display:flex] [&.dashboard-panel\_\_header]:[align-items:flex-start] [&.dashboard-panel\_\_header]:[justify-content:space-between] [&.dashboard-panel\_\_header]:[gap:10px] [.dashboard-payment-panel_&_h2]:[font-size:calc(11px_*_var(--app-font-scale))] [.dashboard-payment-panel_&_p]:[font-size:calc(10px_*_var(--app-font-scale))]">
            <div>
              <h2>Formas de Pagamento</h2>
              <p>Métodos mais usados hoje</p>
            </div>
          </header>
          <div className="dashboard-payment-content [&.dashboard-payment-content]:[display:flex] [&.dashboard-payment-content]:[min-height:0] [&.dashboard-payment-content]:[flex:1] [&.dashboard-payment-content]:[flex-direction:column] [&.dashboard-payment-content]:[align-items:center] [&.dashboard-payment-content]:[justify-content:center] [&.dashboard-payment-content]:[gap:12px] [&.dashboard-payment-content]:[padding:8px_0_2px]">
            <div
              className="dashboard-donut [&_>_div]:[position:relative] [&_>_div]:[display:grid] [&_>_div]:[gap:3px] [&_>_div]:[text-align:center] [&_span]:[font-size:calc(14px_*_var(--app-font-scale))] [&_span]:[color:var(--palette-neutral-9da0a7)] [&_span]:[text-transform:uppercase] [&_strong]:[font-size:calc(24px_*_var(--app-font-scale))] [&_strong]:[color:var(--palette-neutral-e8e9eb)] [&.dashboard-donut]:[position:relative] [&.dashboard-donut]:[display:grid] [&.dashboard-donut]:[aspect-ratio:1] [&.dashboard-donut]:[width:min(100%,_27vh,_290px)] [&.dashboard-donut]:[place-items:center] [&.dashboard-donut]:[justify-self:center] [&.dashboard-donut]:[border-radius:50%] [&::before]:[position:absolute] [&::before]:[inset:30px] [&::before]:[border-radius:50%] [&::before]:[content:''] [&::before]:[background:var(--palette-neutral-202224)]"
              role="img"
              aria-label="Distribuição das formas de pagamento usadas hoje"
              style={{
                background: paymentGradient.length
                  ? `conic-gradient(${paymentGradient.join(", ")})`
                  : "var(--palette-neutral-343639)",
              }}
            >
              <div>
                <span>Pedidos</span>
                <strong>{stats?.paymentOrdersCount ?? 0}</strong>
              </div>
            </div>
            <ul className="dashboard-payment-list [&_li]:[display:flex] [&_li]:[align-items:center] [&_li]:[justify-content:space-between] [&_li]:[gap:7px] [&_li]:[font-size:calc(10px_*_var(--app-font-scale))] [&_li]:[color:var(--palette-neutral-b9bbc1)] [&_li_strong]:[font-size:calc(10px_*_var(--app-font-scale))] [&_li_strong]:[white-space:nowrap] [&_li_strong]:[color:var(--palette-neutral-d4d5d9)] [&.dashboard-payment-list]:[margin:0] [&.dashboard-payment-list]:[display:grid] [&.dashboard-payment-list]:[width:100%] [&.dashboard-payment-list]:[gap:8px] [&.dashboard-payment-list]:[padding:0] [&.dashboard-payment-list]:[list-style:none]">
              {(stats?.payments ?? []).map((payment) => (
                <li key={payment.name}>
                  <span className="dashboard-payment-name [&_i]:[height:6px] [&_i]:[width:6px] [&_i]:[flex:0_0_6px] [&_i]:[border-radius:50%] [&_small]:[font-size:calc(9px_*_var(--app-font-scale))] [&_small]:[color:var(--palette-neutral-888c94)] [&.dashboard-payment-name]:[display:flex] [&.dashboard-payment-name]:[align-items:center] [&.dashboard-payment-name]:[gap:5px] [&.dashboard-payment-name]:[white-space:nowrap]">
                    <i
                      style={{
                        backgroundColor:
                          PAYMENT_COLORS[payment.name] ??
                          "var(--palette-neutral-71757c)",
                      }}
                    />
                    {payment.name} <small>({payment.share}%)</small>
                  </span>
                  <strong
                    className={
                      payment.name === "Fiado"
                        ? "[color:var(--palette-red-ff8879)]"
                        : undefined
                    }
                  >
                    {payment.count} pedidos
                  </strong>
                </li>
              ))}
              {stats?.payments.length === 0 && (
                <li>Nenhum pagamento registrado hoje.</li>
              )}
            </ul>
          </div>
        </article>
      </section>

      <section
        className="dashboard-bottom [&.dashboard-bottom]:[display:grid] [&.dashboard-bottom]:[min-height:154px] [&.dashboard-bottom]:[flex:0_0_auto] [&.dashboard-bottom]:[grid-template-columns:minmax(0,_1.55fr)_minmax(320px,_1fr)] [&.dashboard-bottom]:[gap:10px] max-[900px]:[&.dashboard-bottom]:[grid-template-columns:minmax(0,_1.35fr)_minmax(280px,_1fr)] max-[680px]:[&.dashboard-bottom]:[min-height:0] max-[680px]:[&.dashboard-bottom]:[flex:0_0_auto] max-[680px]:[&.dashboard-bottom]:[grid-template-columns:minmax(0,_1fr)]"
        aria-label="Produtos populares e status da operação"
      >
        <article className="dashboard-panel dashboard-dishes-panel max-[680px]:[&.dashboard-dishes-panel]:[min-height:185px] [&.dashboard-panel]:[display:flex] [&.dashboard-panel]:[min-height:0] [&.dashboard-panel]:[min-width:0] [&.dashboard-panel]:[flex-direction:column] [&.dashboard-panel]:[border-radius:7px] [&.dashboard-panel]:[padding:10px_11px] [&.dashboard-panel]:[background:var(--palette-neutral-202224)]">
          <header className="dashboard-panel__header [&_h2]:[margin:0] [&_h2]:[font-size:calc(10px_*_var(--app-font-scale))] [&_h2]:[line-height:1.35] [&_h2]:[font-weight:700] [&_h2]:[color:var(--palette-neutral-e2e3e6)] [&_p]:[margin:2px_0_0] [&_p]:[font-size:calc(9px_*_var(--app-font-scale))] [&_p]:[color:var(--palette-neutral-9699a1)] [&.dashboard-panel\_\_header]:[display:flex] [&.dashboard-panel\_\_header]:[align-items:flex-start] [&.dashboard-panel\_\_header]:[justify-content:space-between] [&.dashboard-panel\_\_header]:[gap:10px] [.dashboard-payment-panel_&_h2]:[font-size:calc(11px_*_var(--app-font-scale))] [.dashboard-payment-panel_&_p]:[font-size:calc(10px_*_var(--app-font-scale))]">
            <div>
              <h2>Pratos Mais Pedidos Hoje</h2>
              <p>Ranking dos pratos vendidos hoje</p>
            </div>
            <strong className="dashboard-total-portions [&.dashboard-total-portions]:[padding-top:1px] [&.dashboard-total-portions]:[font-size:calc(8px_*_var(--app-font-scale))] [&.dashboard-total-portions]:[font-weight:500] [&.dashboard-total-portions]:[white-space:nowrap] [&.dashboard-total-portions]:[color:var(--palette-neutral-aeb1b8)]">
              Total: {stats?.totalPortions ?? 0} porções
            </strong>
          </header>
          <ol className="dashboard-dishes-list [&_li]:[min-width:0] [&.dashboard-dishes-list]:[margin:7px_0_0] [&.dashboard-dishes-list]:[display:grid] [&.dashboard-dishes-list]:[min-height:0] [&.dashboard-dishes-list]:[gap:5px] [&.dashboard-dishes-list]:[padding:0] [&.dashboard-dishes-list]:[list-style:none]">
            {(stats?.dishes ?? []).map((dish, index) => (
              <li key={dish.name}>
                <div className="dashboard-dish-row [&.dashboard-dish-row]:[display:grid] [&.dashboard-dish-row]:[grid-template-columns:15px_minmax(0,_1fr)_auto] [&.dashboard-dish-row]:[align-items:center] [&.dashboard-dish-row]:[gap:5px] [&.dashboard-dish-row]:[font-size:calc(9px_*_var(--app-font-scale))] [&.dashboard-dish-row]:[line-height:1.2] [&.dashboard-dish-row]:[color:var(--palette-neutral-d5d6da)]">
                  <span
                    className="dashboard-dish-rank [&.dashboard-dish-rank]:[display:grid] [&.dashboard-dish-rank]:[height:13px] [&.dashboard-dish-rank]:[width:13px] [&.dashboard-dish-rank]:[place-items:center] [&.dashboard-dish-rank]:[border-radius:2px] [&.dashboard-dish-rank]:[font-size:calc(8px_*_var(--app-font-scale))] [&.dashboard-dish-rank]:[font-weight:700] [&.dashboard-dish-rank]:[background:var(--palette-neutral-303236)]"
                    style={{
                      color:
                        DISH_COLORS[index] ?? "var(--palette-neutral-71757c)",
                    }}
                  >
                    {index + 1}
                  </span>
                  <span className="dashboard-dish-name [&.dashboard-dish-name]:[overflow:hidden] [&.dashboard-dish-name]:[text-overflow:ellipsis] [&.dashboard-dish-name]:[white-space:nowrap]">
                    {dish.name}
                  </span>
                  <span className="dashboard-dish-count [&.dashboard-dish-count]:[white-space:nowrap] [&.dashboard-dish-count]:[color:var(--palette-neutral-a4a7ae)]">
                    {dish.count} vendidos ({dish.share}%)
                  </span>
                </div>
                <div className="dashboard-dish-track [&_span]:[display:block] [&_span]:[height:100%] [&_span]:[border-radius:inherit] [&.dashboard-dish-track]:[margin:3px_0_0_20px] [&.dashboard-dish-track]:[height:4px] [&.dashboard-dish-track]:[overflow:hidden] [&.dashboard-dish-track]:[border-radius:4px] [&.dashboard-dish-track]:[background:var(--palette-neutral-343639)]">
                  <span
                    style={{
                      width: `${dish.share}%`,
                      backgroundColor:
                        DISH_COLORS[index] ?? "var(--palette-neutral-71757c)",
                    }}
                  />
                </div>
              </li>
            ))}
            {stats?.dishes.length === 0 && (
              <li className="dashboard-dish-count">
                Nenhum prato vendido hoje.
              </li>
            )}
          </ol>
        </article>

        <article className="dashboard-panel dashboard-operations-panel max-[680px]:[&.dashboard-operations-panel]:[min-height:165px] [&.dashboard-panel]:[display:flex] [&.dashboard-panel]:[min-height:0] [&.dashboard-panel]:[min-width:0] [&.dashboard-panel]:[flex-direction:column] [&.dashboard-panel]:[border-radius:7px] [&.dashboard-panel]:[padding:10px_11px] [&.dashboard-panel]:[background:var(--palette-neutral-202224)]">
          <header className="dashboard-panel__header [&_h2]:[margin:0] [&_h2]:[font-size:calc(10px_*_var(--app-font-scale))] [&_h2]:[line-height:1.35] [&_h2]:[font-weight:700] [&_h2]:[color:var(--palette-neutral-e2e3e6)] [&_p]:[margin:2px_0_0] [&_p]:[font-size:calc(9px_*_var(--app-font-scale))] [&_p]:[color:var(--palette-neutral-9699a1)] [&.dashboard-panel\_\_header]:[display:flex] [&.dashboard-panel\_\_header]:[align-items:flex-start] [&.dashboard-panel\_\_header]:[justify-content:space-between] [&.dashboard-panel\_\_header]:[gap:10px] [.dashboard-payment-panel_&_h2]:[font-size:calc(11px_*_var(--app-font-scale))] [.dashboard-payment-panel_&_p]:[font-size:calc(10px_*_var(--app-font-scale))]">
            <div>
              <h2>Status da Operação Agora</h2>
              <p>Fluxo da linha de entrega em tempo real</p>
            </div>
          </header>
          <div className="dashboard-operation-stats [&.dashboard-operation-stats]:[margin-top:7px] [&.dashboard-operation-stats]:[display:grid] [&.dashboard-operation-stats]:[min-height:0] [&.dashboard-operation-stats]:[flex:1] [&.dashboard-operation-stats]:[grid-template-columns:repeat(3,_minmax(0,_1fr))] [&.dashboard-operation-stats]:[align-items:stretch] [&.dashboard-operation-stats]:[gap:7px]">
            {operationStatuses.map((status) => (
              <article
                className={`dashboard-operation-stat dashboard-operation-stat--${status.className} [&_>_span:last-child]:[overflow:hidden] [&_>_span:last-child]:[font-size:calc(8px_*_var(--app-font-scale))] [&_>_span:last-child]:[line-height:1.25] [&_>_span:last-child]:[text-overflow:ellipsis] [&_>_span:last-child]:[white-space:nowrap] [&_>_span:last-child]:[color:var(--palette-neutral-c2c4c9)] [&_strong]:[font-size:calc(17px_*_var(--app-font-scale))] [&_strong]:[line-height:1.1] [&_strong]:[color:var(--palette-neutral-e3e4e6)] [&.dashboard-operation-stat]:[display:grid] [&.dashboard-operation-stat]:[min-height:72px] [&.dashboard-operation-stat]:[min-width:0] [&.dashboard-operation-stat]:[align-content:end] [&.dashboard-operation-stat]:[gap:3px] [&.dashboard-operation-stat]:[border-radius:5px] [&.dashboard-operation-stat]:[padding:7px_8px] [&.dashboard-operation-stat]:[background:var(--palette-neutral-242629)] [&.dashboard-operation-stat]:[border-bottom:2px_solid] [&.dashboard-operation-stat--completed]:[border-color:var(--palette-green-35c995)] [&.dashboard-operation-stat--delivery]:[border-color:var(--palette-blue-87a9ff)] [&.dashboard-operation-stat--preparing]:[border-color:var(--palette-red-ff526d)]`}
                key={status.name}
              >
                <span className="dashboard-operation-stat__icon [&.dashboard-operation-stat\_\_icon]:[justify-self:end] [&.dashboard-operation-stat\_\_icon]:[font-size:calc(13px_*_var(--app-font-scale))] [&.dashboard-operation-stat\_\_icon]:[line-height:1] [&.dashboard-operation-stat\_\_icon]:[font-weight:700] [.dashboard-operation-stat--completed_&]:[color:var(--palette-green-35c995)] [.dashboard-operation-stat--delivery_&]:[color:var(--palette-blue-87a9ff)] [.dashboard-operation-stat--preparing_&]:[color:var(--palette-red-ff526d)]">
                  {status.icon}
                </span>
                <strong>
                  {String(stats?.statuses[status.name] ?? 0).padStart(2, "0")}
                </strong>
                <span>{status.label}</span>
              </article>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}
