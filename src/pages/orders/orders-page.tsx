import { useState } from "react";

import { OrderModal } from "../../features/orders/components/order-modal";
import {
  useAdvanceOrderStatus,
  useCurrentOrderDate,
  useOrdersForDate,
} from "../../features/orders/hooks/use-orders";
import type { Order, OrderStatus } from "../../features/orders/schemas/order";
import { formatCentsToBRL } from "../../lib/utils/currency";
import { twClasses } from "../../lib/utils/tailwind-classes";

const ORDER_COLUMNS: { id: OrderStatus; title: string }[] = [
  { id: "preparing", title: "Em preparo" },
  { id: "delivery", title: "Saiu para entrega" },
  { id: "completed", title: "Concluído" },
];

function PinIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M13 6.7c0 3.7-5 7.8-5 7.8S3 10.4 3 6.7a5 5 0 1 1 10 0Z" />
      <circle cx="8" cy="6.5" r="1.5" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="5.5" />
      <path d="M8 4.8V8l2.2 1.4" />
    </svg>
  );
}

function CheckCircleIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="5.5" />
      <path d="m5.5 8 1.7 1.7 3.5-3.5" />
    </svg>
  );
}

function BackOrderStatusButton({
  ariaLabel,
  disabled,
  onClick,
}: {
  ariaLabel: string;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      className="order-card__back [&.order-card\_\_back]:[display:grid] [&.order-card\_\_back]:[height:28px] [&.order-card\_\_back]:[width:28px] [&.order-card\_\_back]:[flex:0_0_28px] [&.order-card\_\_back]:[cursor:pointer] [&.order-card\_\_back]:[place-items:center] [&.order-card\_\_back]:[border-radius:4px] [&.order-card\_\_back]:[font-size:calc(15px_*_var(--app-font-scale))] [&.order-card\_\_back]:[color:var(--palette-neutral-c6c7ca)] [&.order-card\_\_back]:[background:var(--palette-neutral-27282a)] [&.order-card\_\_back]:[border:1px_solid_var(--palette-neutral-3a3b3e)] disabled:[&.order-card\_\_back]:[cursor:default] disabled:[&.order-card\_\_back]:[opacity:0.6] [&:hover]:[background:var(--palette-neutral-303236)]"
      type="button"
      disabled={disabled}
      aria-label={ariaLabel}
      title={ariaLabel}
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
    >
      <span aria-hidden="true">←</span>
    </button>
  );
}

function OrderCard({
  order,
  columnId,
  isUpdating,
  onSetStatus,
  onEdit,
}: {
  order: Order;
  columnId: OrderStatus;
  isUpdating: boolean;
  onSetStatus: (order: Order, nextStatus: OrderStatus) => void;
  onEdit: (order: Order) => void;
}) {
  return (
    <article
      className={twClasses(
        `order-card order-card--${columnId} cursor-pointer focus-visible:outline focus-visible:outline-offset-2`,
      )}
      role="button"
      tabIndex={0}
      aria-label={`Editar comanda ${order.number} de ${order.customer}`}
      onClick={() => onEdit(order)}
      onKeyDown={(event) => {
        if (
          event.target === event.currentTarget &&
          (event.key === "Enter" || event.key === " ")
        ) {
          event.preventDefault();
          onEdit(order);
        }
      }}
    >
      <div className="order-card__topline [&.order-card\_\_topline]:[display:flex] [&.order-card\_\_topline]:[align-items:center] [&.order-card\_\_topline]:[justify-content:space-between]">
        <div className="order-card__number [&_svg]:[height:12px] [&_svg]:[width:12px] [&_svg]:[fill:none] [&_svg]:[stroke:var(--palette-green-43bf98)] [&_svg]:[stroke-width:1.7] [&.order-card\_\_number]:[display:flex] [&.order-card\_\_number]:[align-items:center] [&.order-card\_\_number]:[justify-content:flex-start] [&.order-card\_\_number]:[gap:5px] [&.order-card\_\_number]:[font-size:calc(11px_*_var(--app-font-scale))] [&.order-card\_\_number]:[color:var(--palette-neutral-e5e6e8)] min-[2000px]:[&.order-card\_\_number]:[font-size:calc(14px_*_var(--app-font-scale))]">
          {columnId === "completed" && <CheckCircleIcon />}
          <strong>#{order.number}</strong>
        </div>
        <span className="order-card__time [&_svg]:[height:10px] [&_svg]:[width:10px] [&_svg]:[flex:0_0_10px] [&_svg]:[fill:none] [&_svg]:[stroke:currentColor] [&_svg]:[stroke-width:1.7] [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round] [&.order-card\_\_time]:[display:flex] [&.order-card\_\_time]:[align-items:center] [&.order-card\_\_time]:[justify-content:flex-start] [&.order-card\_\_time]:[gap:3px] [&.order-card\_\_time]:[font-size:calc(9px_*_var(--app-font-scale))] [&.order-card\_\_time]:[font-weight:600] [&.order-card\_\_time]:[color:var(--palette-red-d5a39a)] min-[2000px]:[&.order-card\_\_time]:[font-size:calc(14px_*_var(--app-font-scale))]">
          <ClockIcon />
          {order.time} · entrega até {order.deliveryTime}
        </span>
      </div>

      <div className="order-card__customer [&_h3]:[margin:0] [&_h3]:[overflow:hidden] [&_h3]:[font-size:calc(11px_*_var(--app-font-scale))] [&_h3]:[line-height:1.35] [&_h3]:[font-weight:500] [&_h3]:[text-overflow:ellipsis] [&_h3]:[white-space:nowrap] [&_h3]:[color:var(--palette-neutral-ebebed)] [&.order-card\_\_customer]:[margin-top:9px] min-[2000px]:[&.order-card\_\_customer]:[font-size:calc(13px_*_var(--app-font-scale))]">
        <h3>{order.customer}</h3>
        <p className="order-card__address [&_svg]:[height:10px] [&_svg]:[width:10px] [&_svg]:[flex:0_0_10px] [&_svg]:[fill:none] [&_svg]:[stroke:currentColor] [&_svg]:[stroke-width:1.7] [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round] [&.order-card\_\_address]:[margin:3px_0_0] [&.order-card\_\_address]:[display:flex] [&.order-card\_\_address]:[align-items:center] [&.order-card\_\_address]:[gap:4px] [&.order-card\_\_address]:[overflow:hidden] [&.order-card\_\_address]:[font-size:calc(9px_*_var(--app-font-scale))] [&.order-card\_\_address]:[line-height:1.4] [&.order-card\_\_address]:[text-overflow:ellipsis] [&.order-card\_\_address]:[white-space:nowrap] [&.order-card\_\_address]:[color:var(--palette-red-c49a90)] min-[2000px]:[&.order-card\_\_address]:[font-size:calc(13px_*_var(--app-font-scale))] [.order-card--completed_&_svg]:[color:var(--palette-green-45bd95)] [.order-card--delivery_&_svg]:[color:var(--palette-blue-89a9f6)] [.order-card--preparing_&_svg]:[color:var(--palette-amber-d3a225)]">
          <PinIcon />
          {order.address}
        </p>
      </div>

      <ul className="order-items [&.order-items]:[margin:12px_0_0] [&.order-items]:[display:grid] [&.order-items]:[gap:5px] [&.order-items]:[padding:0] [&.order-items]:[list-style:none]">
        {order.items.map((item, index) => (
          <li
            className="order-item [&.order-item]:[display:flex] [&.order-item]:[align-items:flex-start] [&.order-item]:[justify-content:space-between] [&.order-item]:[gap:7px] [&.order-item]:[font-size:calc(9px_*_var(--app-font-scale))] [&.order-item]:[line-height:1.3] [&.order-item]:[color:var(--palette-neutral-e0e1e3)]"
            key={`${order.id}-${index}`}
          >
            <div className="order-item__details [&_small]:[padding-left:10px] [&_small]:[font-size:calc(8px_*_var(--app-font-scale))] [&_small]:[line-height:1.3] [&_small]:[color:var(--palette-neutral-c6c7ca)] [&.order-item\_\_details]:[display:grid] [&.order-item\_\_details]:[min-width:0] [&.order-item\_\_details]:[gap:2px]">
              <span>{item}</span>
            </div>
          </li>
        ))}
      </ul>

      {order.notes && (
        <p className="order-card__note [&.order-card\_\_note]:[margin:8px_0_0] [&.order-card\_\_note]:[font-size:calc(9px_*_var(--app-font-scale))] [&.order-card\_\_note]:[line-height:1.4] [&.order-card\_\_note]:[color:var(--palette-neutral-babcc1)]">
          Obs.: {order.notes}
        </p>
      )}

      <div className="order-card__summary [&_strong]:[font-size:calc(11px_*_var(--app-font-scale))] [&_strong]:[font-weight:700] [&_strong]:[color:var(--palette-neutral-e4e5e7)] [&.order-card\_\_summary]:[margin-top:12px] [&.order-card\_\_summary]:[display:flex] [&.order-card\_\_summary]:[align-items:center] [&.order-card\_\_summary]:[justify-content:space-between]">
        <span
          className={twClasses(
            `payment-tag payment-tag--${columnId}${order.payment.startsWith("Cartão") ? "payment-tag--card" : ""}`,
          )}
        >
          {order.payment}
        </span>
        <strong>{formatCentsToBRL(order.totalCents)}</strong>
      </div>

      {columnId === "completed" ? (
        <div className="order-card__status-actions [&.order-card\_\_status-actions]:[margin-top:8px] [&.order-card\_\_status-actions]:[display:flex] [&.order-card\_\_status-actions]:[align-items:center] [&.order-card\_\_status-actions]:[gap:8px]">
          <BackOrderStatusButton
            ariaLabel="Voltar uma etapa para saiu para entrega"
            disabled={isUpdating}
            onClick={() => onSetStatus(order, "delivery")}
          />
          <div className="order-card__complete [&_svg]:[height:11px] [&_svg]:[width:11px] [&_svg]:[fill:none] [&_svg]:[stroke:currentColor] [&_svg]:[stroke-width:1.8] [&.order-card\_\_complete]:[display:flex] [&.order-card\_\_complete]:[min-height:29px] [&.order-card\_\_complete]:[flex:1] [&.order-card\_\_complete]:[align-items:center] [&.order-card\_\_complete]:[justify-content:center] [&.order-card\_\_complete]:[gap:5px] [&.order-card\_\_complete]:[border-radius:4px] [&.order-card\_\_complete]:[font-size:calc(9px_*_var(--app-font-scale))] [&.order-card\_\_complete]:[font-weight:700] [&.order-card\_\_complete]:[color:var(--palette-green-4bc69f)] [&.order-card\_\_complete]:[background:var(--palette-green-164638)]">
            <CheckCircleIcon />
            {order.deliveredAt ?? "Concluído"}
          </div>
        </div>
      ) : columnId === "delivery" ? (
        <div className="order-card__status-actions [&.order-card\_\_status-actions]:[margin-top:8px] [&.order-card\_\_status-actions]:[display:flex] [&.order-card\_\_status-actions]:[align-items:center] [&.order-card\_\_status-actions]:[gap:8px]">
          <BackOrderStatusButton
            ariaLabel="Voltar uma etapa para preparo"
            disabled={isUpdating}
            onClick={() => onSetStatus(order, "preparing")}
          />
          <button
            className="order-card__deliver [&_>_span]:[display:flex] [&_>_span]:[min-height:29px] [&_>_span]:[align-items:center] [&_>_span]:[justify-content:center] [&_>_span]:[gap:5px] [&_>_span]:[border-radius:4px] [&_>_span]:[font-size:calc(9px_*_var(--app-font-scale))] [&_>_span]:[font-weight:700] [&_>_span]:[color:var(--palette-green-4bc69f)] [&_>_span]:[background:var(--palette-green-164638)] [&_svg]:[height:11px] [&_svg]:[width:11px] [&_svg]:[fill:none] [&_svg]:[stroke:currentColor] [&_svg]:[stroke-width:1.8] [&.order-card\_\_deliver]:[display:flex] [&.order-card\_\_deliver]:[min-width:0] [&.order-card\_\_deliver]:[flex:1] [&.order-card\_\_deliver]:[cursor:pointer] [&.order-card\_\_deliver]:[align-items:center] [&.order-card\_\_deliver]:[background:transparent] [&.order-card\_\_deliver]:[border:0] disabled:[&.order-card\_\_deliver]:[opacity:0.6]"
            type="button"
            disabled={isUpdating}
            onClick={(event) => {
              event.stopPropagation();
              onSetStatus(order, "completed");
            }}
          >
            <span className="w-full flex-1">
              Marcar como Entregue <CheckCircleIcon />
            </span>
          </button>
        </div>
      ) : (
        <button
          className="order-card__next [&_span]:[font-size:calc(12px_*_var(--app-font-scale))] [&.order-card\_\_next]:[margin:8px_0_0] [&.order-card\_\_next]:[display:flex] [&.order-card\_\_next]:[min-height:30px] [&.order-card\_\_next]:[width:100%] [&.order-card\_\_next]:[cursor:pointer] [&.order-card\_\_next]:[align-items:center] [&.order-card\_\_next]:[justify-content:center] [&.order-card\_\_next]:[gap:5px] [&.order-card\_\_next]:[border-radius:4px] [&.order-card\_\_next]:[font-size:calc(9px_*_var(--app-font-scale))] [&.order-card\_\_next]:[font-weight:600] [&.order-card\_\_next]:[color:var(--palette-blue-b4c8ed)] [&.order-card\_\_next]:[background:var(--palette-neutral-27282a)] [&.order-card\_\_next]:[border:0] disabled:[&.order-card\_\_next]:[opacity:0.6]"
          type="button"
          disabled={isUpdating}
          onClick={(event) => {
            event.stopPropagation();
            onSetStatus(order, "delivery");
          }}
        >
          Saiu para Entrega <span aria-hidden="true">→</span>
        </button>
      )}
    </article>
  );
}

export function OrdersPage() {
  const [isNewOrderOpen, setIsNewOrderOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const dateKey = useCurrentOrderDate();
  const ordersQuery = useOrdersForDate(dateKey);
  const advanceOrderMutation = useAdvanceOrderStatus();
  const orders = ordersQuery.data ?? [];
  const columns = ORDER_COLUMNS.map((column) => ({
    ...column,
    orders: orders.filter((order) => order.status === column.id),
  }));
  const setOrderStatus = (order: Order, nextStatus: OrderStatus) => {
    advanceOrderMutation.mutate({
      id: order.id,
      dateKey,
      currentStatus: order.status,
      nextStatus,
    });
  };
  const openNewOrder = () => {
    setEditingOrder(null);
    setIsNewOrderOpen(true);
  };
  const closeOrderModal = () => {
    setIsNewOrderOpen(false);
    setEditingOrder(null);
  };

  return (
    <>
      <header className="page-header [&_h1]:[margin:0] [&_h1]:[font-size:calc(18px_*_var(--app-font-scale))] [&_h1]:[line-height:1.3] [&_h1]:[font-weight:700] [&_h1]:[letter-spacing:-0.3px] [&_h1]:[color:var(--palette-neutral-f4f4f5)] min-[2000px]:[&_h1]:[font-size:calc(20px_*_var(--app-font-scale))] [&_p]:[margin:2px_0_0] [&_p]:[font-size:calc(11px_*_var(--app-font-scale))] [&_p]:[color:var(--palette-neutral-92949a)] min-[2000px]:[&_p]:[font-size:calc(13px_*_var(--app-font-scale))] [&.page-header]:[margin-bottom:15px] [&.page-header]:[display:flex] [&.page-header]:[min-height:56px] [&.page-header]:[align-items:center] [&.page-header]:[justify-content:space-between] [&.page-header]:[gap:16px] max-[680px]:[&.page-header]:[margin-bottom:13px] max-[680px]:[&.page-header]:[min-height:48px]">
        <div>
          <h1>Pedidos de Hoje</h1>
          <p>
            {ordersQuery.isPending
              ? "Carregando pedidos..."
              : `${orders.length} pedidos no total`}
          </p>
        </div>
        <button
          className="new-order [&.new-order]:[display:inline-flex] [&.new-order]:[min-height:28px] [&.new-order]:[cursor:pointer] [&.new-order]:[align-items:center] [&.new-order]:[justify-content:center] [&.new-order]:[border-radius:7px] [&.new-order]:[padding:0_13px] [&.new-order]:[font-size:calc(12px_*_var(--app-font-scale))] [&.new-order]:[font-weight:700] [&.new-order]:[white-space:nowrap] [&.new-order]:[color:white] [&.new-order]:[box-shadow:0_4px_12px_var(--palette-rgb-255-40-81-alpha-20)] [&.new-order]:[background:var(--palette-red-ff2851)] [&.new-order]:[border:0] min-[2000px]:[&.new-order]:[font-size:calc(13px_*_var(--app-font-scale))] [.client-details-modal\_\_footer_&]:[min-height:27px] [.client-details-modal\_\_footer_&]:[padding:0_10px] [.client-details-modal\_\_footer_&]:[font-size:calc(10px_*_var(--app-font-scale))]"
          type="button"
          onClick={openNewOrder}
        >
          ＋ Novo Pedido
        </button>
      </header>

      {(ordersQuery.error || advanceOrderMutation.error) && (
        <p className="form-message" role="alert">
          {ordersQuery.error?.message ?? advanceOrderMutation.error?.message}
        </p>
      )}

      <section
        className="orders-board [&.orders-board]:[display:grid] [&.orders-board]:[min-height:0] [&.orders-board]:[flex:1] [&.orders-board]:[grid-template-columns:repeat(3,_minmax(0,_1fr))] [&.orders-board]:[gap:12px] max-[900px]:[&.orders-board]:[gap:8px] max-[680px]:[&.orders-board]:[grid-template-columns:1fr] max-[680px]:[&.orders-board]:[gap:12px]"
        aria-label="Pedidos por etapa"
      >
        {columns.map((column) => (
          <section
            className={twClasses(`order-column order-column--${column.id}`)}
            key={column.id}
            aria-labelledby={`column-${column.id}`}
          >
            <header className="order-column__header [&_h2]:[margin:0] [&_h2]:[display:inline-flex] [&_h2]:[align-items:center] [&_h2]:[gap:6px] [&_h2]:[font-size:calc(9px_*_var(--app-font-scale))] [&_h2]:[line-height:1.4] [&_h2]:[font-weight:800] [&_h2]:[letter-spacing:0.35px] [&_h2]:[color:var(--palette-neutral-b0b2b7)] [&_h2]:[text-transform:uppercase] [&.order-column\_\_header]:[display:flex] [&.order-column\_\_header]:[min-height:24px] [&.order-column\_\_header]:[align-items:flex-start] [&.order-column\_\_header]:[justify-content:space-between] [&.order-column\_\_header]:[border-bottom:1px_solid_var(--palette-neutral-2e3032)] min-[2000px]:[&.order-column\_\_header]:[font-size:calc(13px_*_var(--app-font-scale))] [.order-column--completed_&_h2]:[color:var(--palette-green-53cba7)] [.order-column--delivery_&_h2]:[color:var(--palette-blue-9ab8ff)] [.order-column--preparing_&_h2]:[color:var(--palette-amber-e4ad27)]">
              <h2 id={`column-${column.id}`}>
                <span className="status-dot [&.status-dot]:[height:6px] [&.status-dot]:[width:6px] [&.status-dot]:[border-radius:50%] [.order-column--completed_&]:[background:var(--palette-green-39c79c)] [.order-column--delivery_&]:[background:var(--palette-blue-82a8ff)] [.order-column--preparing_&]:[box-shadow:0_0_7px_var(--palette-rgb-244-181-28-alpha-30)] [.order-column--preparing_&]:[background:var(--palette-amber-f4b51c)]" />
                {column.title}
              </h2>
              <span className="order-column__count [&.order-column\_\_count]:[display:grid] [&.order-column\_\_count]:[height:13px] [&.order-column\_\_count]:[min-width:17px] [&.order-column\_\_count]:[place-items:center] [&.order-column\_\_count]:[border-radius:10px] [&.order-column\_\_count]:[font-size:calc(9px_*_var(--app-font-scale))] [&.order-column\_\_count]:[font-weight:700] [&.order-column\_\_count]:[color:var(--palette-amber-d3a82b)] [&.order-column\_\_count]:[background:var(--palette-neutral-292a2c)] [.order-column--completed_&]:[color:var(--palette-green-53cba7)] [.order-column--delivery_&]:[color:var(--palette-blue-96b5ff)]">
                {column.orders.length}
              </span>
            </header>
            <div className="order-column__list [&.order-column\_\_list]:[display:flex] [&.order-column\_\_list]:[min-height:0] [&.order-column\_\_list]:[scrollbar-width:thin] [&.order-column\_\_list]:[scrollbar-color:var(--palette-neutral-3a3b3e)_transparent] [&.order-column\_\_list]:[flex-direction:column] [&.order-column\_\_list]:[gap:8px] [&.order-column\_\_list]:[overflow-y:auto] [&.order-column\_\_list]:[padding:7px_1px_14px]">
              {ordersQuery.isError ? null : ordersQuery.isPending ? (
                <p role="status">Carregando pedidos...</p>
              ) : column.orders.length > 0 ? (
                column.orders.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    columnId={column.id}
                    isUpdating={
                      advanceOrderMutation.isPending &&
                      advanceOrderMutation.variables?.id === order.id
                    }
                    onSetStatus={setOrderStatus}
                    onEdit={setEditingOrder}
                  />
                ))
              ) : (
                <p role="status">Nenhum pedido nesta etapa hoje.</p>
              )}
            </div>
          </section>
        ))}
      </section>
      {(isNewOrderOpen || editingOrder) && (
        <OrderModal
          order={editingOrder ?? undefined}
          dateKey={dateKey}
          onClose={closeOrderModal}
        />
      )}
    </>
  );
}
