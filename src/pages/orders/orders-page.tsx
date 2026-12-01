import { type FormEvent, useEffect, useState } from "react";

import { NavIcon } from "../../components/icons/navigation-icons";
import { twClasses } from "../../lib/utils/tailwind-classes";
import type { Order, OrderColumn } from "../shared/page-types";
import { orderColumns } from "../shared/seed-data";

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

function OrderCard({
  order,
  columnId,
}: {
  order: Order;
  columnId: OrderColumn["id"];
}) {
  return (
    <article className={twClasses(`order-card order-card--${columnId}`)}>
      <div className="order-card__topline [&.order-card\_\_topline]:[display:flex] [&.order-card\_\_topline]:[align-items:center] [&.order-card\_\_topline]:[justify-content:space-between]">
        <div className="order-card__number [&_svg]:[height:12px] [&_svg]:[width:12px] [&_svg]:[fill:none] [&_svg]:[stroke:var(--palette-green-43bf98)] [&_svg]:[stroke-width:1.7] [&.order-card\_\_number]:[display:flex] [&.order-card\_\_number]:[align-items:center] [&.order-card\_\_number]:[justify-content:flex-start] [&.order-card\_\_number]:[gap:5px] [&.order-card\_\_number]:[font-size:11px] [&.order-card\_\_number]:[color:var(--palette-neutral-e5e6e8)] min-[2000px]:[&.order-card\_\_number]:[font-size:14px]">
          {columnId === "completed" && <CheckCircleIcon />}
          <strong>#{order.number}</strong>
        </div>
        <span className="order-card__time [&_svg]:[height:10px] [&_svg]:[width:10px] [&_svg]:[flex:0_0_10px] [&_svg]:[fill:none] [&_svg]:[stroke:currentColor] [&_svg]:[stroke-width:1.7] [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round] [&.order-card\_\_time]:[display:flex] [&.order-card\_\_time]:[align-items:center] [&.order-card\_\_time]:[justify-content:flex-start] [&.order-card\_\_time]:[gap:3px] [&.order-card\_\_time]:[font-size:9px] [&.order-card\_\_time]:[font-weight:600] [&.order-card\_\_time]:[color:var(--palette-red-d5a39a)] min-[2000px]:[&.order-card\_\_time]:[font-size:14px]">
          <ClockIcon />
          {order.time}
        </span>
      </div>

      <div className="order-card__customer [&_h3]:[margin:0] [&_h3]:[overflow:hidden] [&_h3]:[font-size:11px] [&_h3]:[line-height:1.35] [&_h3]:[font-weight:500] [&_h3]:[text-overflow:ellipsis] [&_h3]:[white-space:nowrap] [&_h3]:[color:var(--palette-neutral-ebebed)] [&.order-card\_\_customer]:[margin-top:9px] min-[2000px]:[&.order-card\_\_customer]:[font-size:13px]">
        <h3>{order.customer}</h3>
        <p className="order-card__address [&_svg]:[height:10px] [&_svg]:[width:10px] [&_svg]:[flex:0_0_10px] [&_svg]:[fill:none] [&_svg]:[stroke:currentColor] [&_svg]:[stroke-width:1.7] [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round] [&.order-card\_\_address]:[margin:3px_0_0] [&.order-card\_\_address]:[display:flex] [&.order-card\_\_address]:[align-items:center] [&.order-card\_\_address]:[gap:4px] [&.order-card\_\_address]:[overflow:hidden] [&.order-card\_\_address]:[font-size:9px] [&.order-card\_\_address]:[line-height:1.4] [&.order-card\_\_address]:[text-overflow:ellipsis] [&.order-card\_\_address]:[white-space:nowrap] [&.order-card\_\_address]:[color:var(--palette-red-c49a90)] min-[2000px]:[&.order-card\_\_address]:[font-size:13px] [.order-card--completed_&_svg]:[color:var(--palette-green-45bd95)] [.order-card--delivery_&_svg]:[color:var(--palette-blue-89a9f6)] [.order-card--preparing_&_svg]:[color:var(--palette-amber-d3a225)]">
          <PinIcon />
          {order.address}
        </p>
      </div>

      <ul className="order-items [&.order-items]:[margin:12px_0_0] [&.order-items]:[display:grid] [&.order-items]:[gap:5px] [&.order-items]:[padding:0] [&.order-items]:[list-style:none]">
        {order.items.map((item) => (
          <li
            className="order-item [&.order-item]:[display:flex] [&.order-item]:[align-items:flex-start] [&.order-item]:[justify-content:space-between] [&.order-item]:[gap:7px] [&.order-item]:[font-size:9px] [&.order-item]:[line-height:1.3] [&.order-item]:[color:var(--palette-neutral-e0e1e3)]"
            key={item.name}
          >
            <div className="order-item__details [&_small]:[padding-left:10px] [&_small]:[font-size:8px] [&_small]:[line-height:1.3] [&_small]:[color:var(--palette-neutral-c6c7ca)] [&.order-item\_\_details]:[display:grid] [&.order-item\_\_details]:[min-width:0] [&.order-item\_\_details]:[gap:2px]">
              <span>{item.name}</span>
              {item.description && <small>{item.description}</small>}
            </div>
            <span className="order-item__price [&.order-item\_\_price]:[flex:0_0_auto] [&.order-item\_\_price]:[font-size:8px] [&.order-item\_\_price]:[font-weight:600] [&.order-item\_\_price]:[white-space:nowrap] [&.order-item\_\_price]:[color:var(--palette-red-d7c2bd)]">
              {item.price}
            </span>
          </li>
        ))}
      </ul>

      {order.courier && (
        <div className="courier [&.courier]:[margin:10px_-2px_0] [&.courier]:[display:flex] [&.courier]:[align-items:center] [&.courier]:[gap:5px] [&.courier]:[border-radius:3px] [&.courier]:[padding:7px_6px] [&.courier]:[font-size:9px] [&.courier]:[font-weight:600] [&.courier]:[color:var(--palette-red-d3a39a)] [&.courier]:[background:var(--palette-neutral-2b2c2e)]">
          <span
            className="courier__icon [&.courier\_\_icon]:[font-size:14px] [&.courier\_\_icon]:[line-height:0.8] [&.courier\_\_icon]:[color:var(--palette-blue-9db5d7)]"
            aria-hidden="true"
          >
            ⌁
          </span>
          {order.courier}
        </div>
      )}

      <div className="order-card__summary [&_strong]:[font-size:11px] [&_strong]:[font-weight:700] [&_strong]:[color:var(--palette-neutral-e4e5e7)] [&.order-card\_\_summary]:[margin-top:12px] [&.order-card\_\_summary]:[display:flex] [&.order-card\_\_summary]:[align-items:center] [&.order-card\_\_summary]:[justify-content:space-between]">
        <span
          className={twClasses(
            `payment-tag payment-tag--${columnId}${order.payment.startsWith("Cartão") ? "payment-tag--card" : ""}`,
          )}
        >
          {order.payment}
        </span>
        <strong>{order.total}</strong>
      </div>

      {order.deliveredAt ? (
        <div className="order-card__complete [&_svg]:[height:11px] [&_svg]:[width:11px] [&_svg]:[fill:none] [&_svg]:[stroke:currentColor] [&_svg]:[stroke-width:1.8] [&.order-card\_\_complete]:[margin-top:8px] [&.order-card\_\_complete]:[display:flex] [&.order-card\_\_complete]:[min-height:29px] [&.order-card\_\_complete]:[flex:1] [&.order-card\_\_complete]:[align-items:center] [&.order-card\_\_complete]:[justify-content:center] [&.order-card\_\_complete]:[gap:5px] [&.order-card\_\_complete]:[border-radius:4px] [&.order-card\_\_complete]:[font-size:9px] [&.order-card\_\_complete]:[font-weight:700] [&.order-card\_\_complete]:[color:var(--palette-green-4bc69f)] [&.order-card\_\_complete]:[background:var(--palette-green-164638)]">
          <CheckCircleIcon />
          {order.deliveredAt}
        </div>
      ) : columnId === "delivery" ? (
        <div className="order-card__deliver [&_>_span:first-child]:[font-size:14px] [&_>_span:first-child]:[color:var(--palette-red-d5a39a)] [&_>_span:last-child]:[display:flex] [&_>_span:last-child]:[min-height:29px] [&_>_span:last-child]:[flex:1] [&_>_span:last-child]:[align-items:center] [&_>_span:last-child]:[justify-content:center] [&_>_span:last-child]:[gap:5px] [&_>_span:last-child]:[border-radius:4px] [&_>_span:last-child]:[font-size:9px] [&_>_span:last-child]:[font-weight:700] [&_>_span:last-child]:[color:var(--palette-green-4bc69f)] [&_>_span:last-child]:[background:var(--palette-green-164638)] [&_svg]:[height:11px] [&_svg]:[width:11px] [&_svg]:[fill:none] [&_svg]:[stroke:currentColor] [&_svg]:[stroke-width:1.8] [&.order-card\_\_deliver]:[margin-top:8px] [&.order-card\_\_deliver]:[display:flex] [&.order-card\_\_deliver]:[align-items:center] [&.order-card\_\_deliver]:[gap:8px]">
          <span aria-hidden="true">←</span>
          <span>
            Marcar como Entregue <CheckCircleIcon />
          </span>
        </div>
      ) : (
        <div className="order-card__next [&_span]:[font-size:12px] [&.order-card\_\_next]:[margin:8px_0_0] [&.order-card\_\_next]:[display:flex] [&.order-card\_\_next]:[min-height:30px] [&.order-card\_\_next]:[align-items:center] [&.order-card\_\_next]:[justify-content:center] [&.order-card\_\_next]:[gap:5px] [&.order-card\_\_next]:[border-radius:4px] [&.order-card\_\_next]:[font-size:9px] [&.order-card\_\_next]:[font-weight:600] [&.order-card\_\_next]:[color:var(--palette-blue-b4c8ed)] [&.order-card\_\_next]:[background:var(--palette-neutral-27282a)]">
          Saiu para Entrega <span aria-hidden="true">→</span>
        </div>
      )}
    </article>
  );
}

function formatCurrencyInput(digits: string) {
  if (!digits) return "";

  const paddedDigits = digits.replace(/^0+(?=\d)/, "").padStart(3, "0");
  const integerPart = paddedDigits
    .slice(0, -2)
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  return `R$ ${integerPart},${paddedDigits.slice(-2)}`;
}

function NewOrderModal({ onClose }: { onClose: () => void }) {
  const [submitted, setSubmitted] = useState(false);
  const [amountDigits, setAmountDigits] = useState("");

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const currentTime = new Date().toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <div
      className="modal-backdrop [&.modal-backdrop]:[position:fixed] [&.modal-backdrop]:[inset:0] [&.modal-backdrop]:[z-index:10] [&.modal-backdrop]:[display:grid] [&.modal-backdrop]:[place-items:center] [&.modal-backdrop]:[padding:20px] [&.modal-backdrop]:[backdrop-filter:blur(4px)] [&.modal-backdrop]:[background:var(--palette-rgb-0-0-0-alpha-76)] max-[680px]:[&.modal-backdrop]:[padding:12px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="new-order-modal [&.new-order-modal]:[width:min(100%,_380px)] [&.new-order-modal]:[overflow:hidden] [&.new-order-modal]:[border-radius:12px] [&.new-order-modal]:[color:var(--palette-neutral-d7d8db)] [&.new-order-modal]:[box-shadow:0_24px_80px_var(--palette-rgb-0-0-0-alpha-55)] [&.new-order-modal]:[background:var(--palette-neutral-1e1f22)] [&.new-order-modal]:[border:1px_solid_var(--palette-neutral-2c2d30)] min-[2000px]:[&.new-order-modal]:[width:min(100%,_430px)]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-order-title"
        aria-describedby="new-order-description"
      >
        <header className="new-order-modal__header [&.new-order-modal\_\_header]:[display:flex] [&.new-order-modal\_\_header]:[min-height:48px] [&.new-order-modal\_\_header]:[align-items:center] [&.new-order-modal\_\_header]:[gap:9px] [&.new-order-modal\_\_header]:[padding:10px_15px] [&.new-order-modal\_\_header]:[border-bottom:1px_solid_var(--palette-neutral-2e2f32)]">
          <span className="new-order-modal__icon [&_svg]:[height:14px] [&_svg]:[width:14px] [&_svg]:[fill:none] [&_svg]:[stroke:currentColor] [&_svg]:[stroke-width:1.8] [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round] [&.new-order-modal\_\_icon]:[display:grid] [&.new-order-modal\_\_icon]:[height:23px] [&.new-order-modal\_\_icon]:[width:23px] [&.new-order-modal\_\_icon]:[flex:0_0_23px] [&.new-order-modal\_\_icon]:[place-items:center] [&.new-order-modal\_\_icon]:[border-radius:5px] [&.new-order-modal\_\_icon]:[color:var(--palette-red-ff526d)] [&.new-order-modal\_\_icon]:[background:var(--palette-pink-3b2029)]">
            <NavIcon name="orders" />
          </span>
          <div className="new-order-modal__heading [&_h2]:[margin:0] [&_h2]:[font-size:13px] [&_h2]:[line-height:1.3] [&_h2]:[font-weight:700] [&_h2]:[color:var(--palette-neutral-f0f0f2)] min-[2000px]:[&_h2]:[font-size:15px] [&_p]:[margin:1px_0_0] [&_p]:[overflow:hidden] [&_p]:[font-size:9px] [&_p]:[text-overflow:ellipsis] [&_p]:[white-space:nowrap] [&_p]:[color:var(--palette-neutral-92949a)] min-[2000px]:[&_p]:[font-size:11px] [&.new-order-modal\_\_heading]:[min-width:0] [&.new-order-modal\_\_heading]:[flex:1]">
            <h2 id="new-order-title">Novo Pedido</h2>
            <p id="new-order-description">
              Preencha as informações operacionais da refeição
            </p>
          </div>
          <button
            className="modal-close [&.modal-close]:[display:grid] [&.modal-close]:[height:24px] [&.modal-close]:[width:24px] [&.modal-close]:[flex:0_0_24px] [&.modal-close]:[cursor:pointer] [&.modal-close]:[place-items:center] [&.modal-close]:[border-radius:4px] [&.modal-close]:[font-size:18px] [&.modal-close]:[color:var(--palette-neutral-93959b)] [&.modal-close]:[background:transparent] [&.modal-close]:[border:0] [&:hover]:[color:var(--palette-neutral-f1f1f2)] [&:hover]:[background:var(--palette-neutral-2a2b2e)]"
            type="button"
            onClick={onClose}
            aria-label="Fechar"
          >
            ×
          </button>
        </header>

        <form
          className="new-order-form [&.new-order-form]:[display:grid] [&.new-order-form]:[gap:10px] [&.new-order-form]:[padding:14px_15px_15px] max-[680px]:[&.new-order-form]:[gap:9px] max-[680px]:[&.new-order-form]:[padding:12px]"
          onSubmit={handleSubmit}
        >
          <div className="form-grid form-grid--times [&.form-grid]:[display:grid] [&.form-grid]:[grid-template-columns:repeat(2,_minmax(0,_1fr))] [&.form-grid]:[gap:8px]">
            <label className="form-field form-field--time [&_input]:[height:30px] [&_input]:[width:100%] [&_input]:[min-width:0] [&_input]:[border-radius:5px] [&_input]:[padding:0_8px] [&_input]:[color:var(--palette-neutral-e0e1e4)] [&_input]:[background:var(--palette-neutral-191a1d)] [&_input]:[border:1px_solid_var(--palette-neutral-303236)] [&_input]:[font:inherit] min-[2000px]:[&_input]:[font-size:12px] [&_input::placeholder]:[color:var(--palette-neutral-64676e)] [&_input::placeholder]:[opacity:1] [&_input:focus]:[border-color:var(--palette-blue-6861d8)] [&_input:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_input[type='time']]:[color-scheme:dark] [&_select]:[height:30px] [&_select]:[width:100%] [&_select]:[min-width:0] [&_select]:[overflow:hidden] [&_select]:[border-radius:5px] [&_select]:[padding:0_8px] [&_select]:[text-overflow:ellipsis] [&_select]:[white-space:nowrap] [&_select]:[color:var(--palette-neutral-e0e1e4)] [&_select]:[color-scheme:dark] [&_select]:[background:var(--palette-neutral-191a1d)] [&_select]:[border:1px_solid_var(--palette-neutral-303236)] [&_select]:[font:inherit] min-[2000px]:[&_select]:[font-size:12px] [&_select:focus]:[border-color:var(--palette-blue-6861d8)] [&_select:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_textarea]:[min-height:38px] [&_textarea]:[width:100%] [&_textarea]:[min-width:0] [&_textarea]:[resize:vertical] [&_textarea]:[border-radius:5px] [&_textarea]:[padding:6px_8px] [&_textarea]:[line-height:1.45] [&_textarea]:[color:var(--palette-neutral-e0e1e4)] [&_textarea]:[background:var(--palette-neutral-191a1d)] [&_textarea]:[border:1px_solid_var(--palette-neutral-303236)] [&_textarea]:[font:inherit] min-[2000px]:[&_textarea]:[font-size:12px] [&_textarea::placeholder]:[color:var(--palette-neutral-64676e)] [&_textarea::placeholder]:[opacity:1] [&_textarea:focus]:[border-color:var(--palette-blue-6861d8)] [&_textarea:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&.form-field]:[display:grid] [&.form-field]:[min-width:0] [&.form-field]:[gap:5px] [&.form-field]:[font-size:9px] [&.form-field]:[color:var(--palette-neutral-aeb0b6)] min-[2000px]:[&.form-field]:[font-size:11px] [.new-client-form_&_input]:[height:32px]">
              <span className="form-field__label [&.form-field\_\_label]:[display:flex] [&.form-field\_\_label]:[min-height:12px] [&.form-field\_\_label]:[align-items:center] [&.form-field\_\_label]:[justify-content:space-between] [&.form-field\_\_label]:[gap:4px] [&.form-field\_\_label]:[font-size:9px] [&.form-field\_\_label]:[font-weight:600] [&.form-field\_\_label]:[color:var(--palette-neutral-babcc1)] min-[2000px]:[&.form-field\_\_label]:[font-size:11px] [.new-client-form_&]:[font-size:9px] [.new-client-form_&]:[letter-spacing:0.2px] [.new-client-form_&]:[color:var(--palette-neutral-8d929c)] [.new-client-form_&]:[text-transform:uppercase]">
                <span>◷ &nbsp;Horário do Pedido</span>
                <span className="field-note [&.field-note]:[font-size:8px] [&.field-note]:[font-weight:500] [&.field-note]:[color:var(--palette-neutral-9da0a6)] min-[2000px]:[&.field-note]:[font-size:11px]">
                  ♙ Automático
                </span>
              </span>
              <span className="time-field [&_small]:[text-align:right] [&_small]:[font-size:8px] [&_small]:[color:var(--palette-neutral-85878d)] min-[2000px]:[&_small]:[font-size:11px] [&_strong]:[font-size:11px] [&_strong]:[color:var(--palette-neutral-e6e7e9)] min-[2000px]:[&_strong]:[font-size:12px] [&.time-field]:[display:flex] [&.time-field]:[min-height:34px] [&.time-field]:[width:100%] [&.time-field]:[min-width:0] [&.time-field]:[align-items:center] [&.time-field]:[justify-content:space-between] [&.time-field]:[gap:4px] [&.time-field]:[border-radius:5px] [&.time-field]:[padding:0_8px] [&.time-field]:[color:var(--palette-neutral-e0e1e4)] [&.time-field]:[background:var(--palette-neutral-191a1d)] [&.time-field]:[border:1px_solid_var(--palette-neutral-303236)] [&.time-field]:[font:inherit]">
                <strong>{currentTime}</strong>
                <small>Horário atual do sistema</small>
              </span>
            </label>

            <label className="form-field form-field--time [&_input]:[height:30px] [&_input]:[width:100%] [&_input]:[min-width:0] [&_input]:[border-radius:5px] [&_input]:[padding:0_8px] [&_input]:[color:var(--palette-neutral-e0e1e4)] [&_input]:[background:var(--palette-neutral-191a1d)] [&_input]:[border:1px_solid_var(--palette-neutral-303236)] [&_input]:[font:inherit] min-[2000px]:[&_input]:[font-size:12px] [&_input::placeholder]:[color:var(--palette-neutral-64676e)] [&_input::placeholder]:[opacity:1] [&_input:focus]:[border-color:var(--palette-blue-6861d8)] [&_input:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_input[type='time']]:[color-scheme:dark] [&_select]:[height:30px] [&_select]:[width:100%] [&_select]:[min-width:0] [&_select]:[overflow:hidden] [&_select]:[border-radius:5px] [&_select]:[padding:0_8px] [&_select]:[text-overflow:ellipsis] [&_select]:[white-space:nowrap] [&_select]:[color:var(--palette-neutral-e0e1e4)] [&_select]:[color-scheme:dark] [&_select]:[background:var(--palette-neutral-191a1d)] [&_select]:[border:1px_solid_var(--palette-neutral-303236)] [&_select]:[font:inherit] min-[2000px]:[&_select]:[font-size:12px] [&_select:focus]:[border-color:var(--palette-blue-6861d8)] [&_select:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_textarea]:[min-height:38px] [&_textarea]:[width:100%] [&_textarea]:[min-width:0] [&_textarea]:[resize:vertical] [&_textarea]:[border-radius:5px] [&_textarea]:[padding:6px_8px] [&_textarea]:[line-height:1.45] [&_textarea]:[color:var(--palette-neutral-e0e1e4)] [&_textarea]:[background:var(--palette-neutral-191a1d)] [&_textarea]:[border:1px_solid_var(--palette-neutral-303236)] [&_textarea]:[font:inherit] min-[2000px]:[&_textarea]:[font-size:12px] [&_textarea::placeholder]:[color:var(--palette-neutral-64676e)] [&_textarea::placeholder]:[opacity:1] [&_textarea:focus]:[border-color:var(--palette-blue-6861d8)] [&_textarea:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&.form-field]:[display:grid] [&.form-field]:[min-width:0] [&.form-field]:[gap:5px] [&.form-field]:[font-size:9px] [&.form-field]:[color:var(--palette-neutral-aeb0b6)] min-[2000px]:[&.form-field]:[font-size:11px] [.new-client-form_&_input]:[height:32px]">
              <span className="form-field__label [&.form-field\_\_label]:[display:flex] [&.form-field\_\_label]:[min-height:12px] [&.form-field\_\_label]:[align-items:center] [&.form-field\_\_label]:[justify-content:space-between] [&.form-field\_\_label]:[gap:4px] [&.form-field\_\_label]:[font-size:9px] [&.form-field\_\_label]:[font-weight:600] [&.form-field\_\_label]:[color:var(--palette-neutral-babcc1)] min-[2000px]:[&.form-field\_\_label]:[font-size:11px] [.new-client-form_&]:[font-size:9px] [.new-client-form_&]:[letter-spacing:0.2px] [.new-client-form_&]:[color:var(--palette-neutral-8d929c)] [.new-client-form_&]:[text-transform:uppercase]">
                <span className="label-accent [&.label-accent]:[color:var(--palette-red-f05a70)]">
                  ♧ &nbsp;Previsão de Entrega
                </span>
                <span className="field-note field-note--accent [&.field-note]:[font-size:8px] [&.field-note]:[font-weight:500] [&.field-note]:[color:var(--palette-neutral-9da0a6)] min-[2000px]:[&.field-note]:[font-size:11px] [&.field-note--accent]:[color:var(--palette-red-ff4965)]">
                  Desejado
                </span>
              </span>
              <input
                aria-label="Previsão de Entrega"
                type="time"
                defaultValue="13:20"
                required
              />
            </label>
          </div>

          <label className="form-field [&_input]:[height:30px] [&_input]:[width:100%] [&_input]:[min-width:0] [&_input]:[border-radius:5px] [&_input]:[padding:0_8px] [&_input]:[color:var(--palette-neutral-e0e1e4)] [&_input]:[background:var(--palette-neutral-191a1d)] [&_input]:[border:1px_solid_var(--palette-neutral-303236)] [&_input]:[font:inherit] min-[2000px]:[&_input]:[font-size:12px] [&_input::placeholder]:[color:var(--palette-neutral-64676e)] [&_input::placeholder]:[opacity:1] [&_input:focus]:[border-color:var(--palette-blue-6861d8)] [&_input:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_input[type='time']]:[color-scheme:dark] [&_select]:[height:30px] [&_select]:[width:100%] [&_select]:[min-width:0] [&_select]:[overflow:hidden] [&_select]:[border-radius:5px] [&_select]:[padding:0_8px] [&_select]:[text-overflow:ellipsis] [&_select]:[white-space:nowrap] [&_select]:[color:var(--palette-neutral-e0e1e4)] [&_select]:[color-scheme:dark] [&_select]:[background:var(--palette-neutral-191a1d)] [&_select]:[border:1px_solid_var(--palette-neutral-303236)] [&_select]:[font:inherit] min-[2000px]:[&_select]:[font-size:12px] [&_select:focus]:[border-color:var(--palette-blue-6861d8)] [&_select:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_textarea]:[min-height:38px] [&_textarea]:[width:100%] [&_textarea]:[min-width:0] [&_textarea]:[resize:vertical] [&_textarea]:[border-radius:5px] [&_textarea]:[padding:6px_8px] [&_textarea]:[line-height:1.45] [&_textarea]:[color:var(--palette-neutral-e0e1e4)] [&_textarea]:[background:var(--palette-neutral-191a1d)] [&_textarea]:[border:1px_solid_var(--palette-neutral-303236)] [&_textarea]:[font:inherit] min-[2000px]:[&_textarea]:[font-size:12px] [&_textarea::placeholder]:[color:var(--palette-neutral-64676e)] [&_textarea::placeholder]:[opacity:1] [&_textarea:focus]:[border-color:var(--palette-blue-6861d8)] [&_textarea:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&.form-field]:[display:grid] [&.form-field]:[min-width:0] [&.form-field]:[gap:5px] [&.form-field]:[font-size:9px] [&.form-field]:[color:var(--palette-neutral-aeb0b6)] min-[2000px]:[&.form-field]:[font-size:11px] [.new-client-form_&_input]:[height:32px]">
            <span className="form-field__label [&.form-field\_\_label]:[display:flex] [&.form-field\_\_label]:[min-height:12px] [&.form-field\_\_label]:[align-items:center] [&.form-field\_\_label]:[justify-content:space-between] [&.form-field\_\_label]:[gap:4px] [&.form-field\_\_label]:[font-size:9px] [&.form-field\_\_label]:[font-weight:600] [&.form-field\_\_label]:[color:var(--palette-neutral-babcc1)] min-[2000px]:[&.form-field\_\_label]:[font-size:11px] [.new-client-form_&]:[font-size:9px] [.new-client-form_&]:[letter-spacing:0.2px] [.new-client-form_&]:[color:var(--palette-neutral-8d929c)] [.new-client-form_&]:[text-transform:uppercase]">
              <span className="label-accent [&.label-accent]:[color:var(--palette-red-f05a70)]">
                ♟ &nbsp;Cliente Cadastrado
              </span>
            </span>
            <select defaultValue="carlos">
              <option value="carlos">
                Carlos Eduardo Silva • Rua Augusta, 1420 (Consolação)
              </option>
              <option value="mariana">
                Mariana Albuquerque • Av. Paulista, 900
              </option>
              <option value="rodrigo">
                Rodrigo Mendes • Alameda Santos, 450
              </option>
            </select>
          </label>

          <label className="form-field [&_input]:[height:30px] [&_input]:[width:100%] [&_input]:[min-width:0] [&_input]:[border-radius:5px] [&_input]:[padding:0_8px] [&_input]:[color:var(--palette-neutral-e0e1e4)] [&_input]:[background:var(--palette-neutral-191a1d)] [&_input]:[border:1px_solid_var(--palette-neutral-303236)] [&_input]:[font:inherit] min-[2000px]:[&_input]:[font-size:12px] [&_input::placeholder]:[color:var(--palette-neutral-64676e)] [&_input::placeholder]:[opacity:1] [&_input:focus]:[border-color:var(--palette-blue-6861d8)] [&_input:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_input[type='time']]:[color-scheme:dark] [&_select]:[height:30px] [&_select]:[width:100%] [&_select]:[min-width:0] [&_select]:[overflow:hidden] [&_select]:[border-radius:5px] [&_select]:[padding:0_8px] [&_select]:[text-overflow:ellipsis] [&_select]:[white-space:nowrap] [&_select]:[color:var(--palette-neutral-e0e1e4)] [&_select]:[color-scheme:dark] [&_select]:[background:var(--palette-neutral-191a1d)] [&_select]:[border:1px_solid_var(--palette-neutral-303236)] [&_select]:[font:inherit] min-[2000px]:[&_select]:[font-size:12px] [&_select:focus]:[border-color:var(--palette-blue-6861d8)] [&_select:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_textarea]:[min-height:38px] [&_textarea]:[width:100%] [&_textarea]:[min-width:0] [&_textarea]:[resize:vertical] [&_textarea]:[border-radius:5px] [&_textarea]:[padding:6px_8px] [&_textarea]:[line-height:1.45] [&_textarea]:[color:var(--palette-neutral-e0e1e4)] [&_textarea]:[background:var(--palette-neutral-191a1d)] [&_textarea]:[border:1px_solid_var(--palette-neutral-303236)] [&_textarea]:[font:inherit] min-[2000px]:[&_textarea]:[font-size:12px] [&_textarea::placeholder]:[color:var(--palette-neutral-64676e)] [&_textarea::placeholder]:[opacity:1] [&_textarea:focus]:[border-color:var(--palette-blue-6861d8)] [&_textarea:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&.form-field]:[display:grid] [&.form-field]:[min-width:0] [&.form-field]:[gap:5px] [&.form-field]:[font-size:9px] [&.form-field]:[color:var(--palette-neutral-aeb0b6)] min-[2000px]:[&.form-field]:[font-size:11px] [.new-client-form_&_input]:[height:32px]">
            <span className="form-field__label [&.form-field\_\_label]:[display:flex] [&.form-field\_\_label]:[min-height:12px] [&.form-field\_\_label]:[align-items:center] [&.form-field\_\_label]:[justify-content:space-between] [&.form-field\_\_label]:[gap:4px] [&.form-field\_\_label]:[font-size:9px] [&.form-field\_\_label]:[font-weight:600] [&.form-field\_\_label]:[color:var(--palette-neutral-babcc1)] min-[2000px]:[&.form-field\_\_label]:[font-size:11px] [.new-client-form_&]:[font-size:9px] [.new-client-form_&]:[letter-spacing:0.2px] [.new-client-form_&]:[color:var(--palette-neutral-8d929c)] [.new-client-form_&]:[text-transform:uppercase]">
              <span className="label-accent [&.label-accent]:[color:var(--palette-red-f05a70)]">
                × &nbsp;Pratos
              </span>
            </span>
            <textarea
              rows={2}
              placeholder={
                "Ex: 2x Marmita Executiva (Picanha + Feijão Preto)\n1x Suco Natural de Laranja"
              }
              required
            />
          </label>

          <label className="form-field [&_input]:[height:30px] [&_input]:[width:100%] [&_input]:[min-width:0] [&_input]:[border-radius:5px] [&_input]:[padding:0_8px] [&_input]:[color:var(--palette-neutral-e0e1e4)] [&_input]:[background:var(--palette-neutral-191a1d)] [&_input]:[border:1px_solid_var(--palette-neutral-303236)] [&_input]:[font:inherit] min-[2000px]:[&_input]:[font-size:12px] [&_input::placeholder]:[color:var(--palette-neutral-64676e)] [&_input::placeholder]:[opacity:1] [&_input:focus]:[border-color:var(--palette-blue-6861d8)] [&_input:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_input[type='time']]:[color-scheme:dark] [&_select]:[height:30px] [&_select]:[width:100%] [&_select]:[min-width:0] [&_select]:[overflow:hidden] [&_select]:[border-radius:5px] [&_select]:[padding:0_8px] [&_select]:[text-overflow:ellipsis] [&_select]:[white-space:nowrap] [&_select]:[color:var(--palette-neutral-e0e1e4)] [&_select]:[color-scheme:dark] [&_select]:[background:var(--palette-neutral-191a1d)] [&_select]:[border:1px_solid_var(--palette-neutral-303236)] [&_select]:[font:inherit] min-[2000px]:[&_select]:[font-size:12px] [&_select:focus]:[border-color:var(--palette-blue-6861d8)] [&_select:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_textarea]:[min-height:38px] [&_textarea]:[width:100%] [&_textarea]:[min-width:0] [&_textarea]:[resize:vertical] [&_textarea]:[border-radius:5px] [&_textarea]:[padding:6px_8px] [&_textarea]:[line-height:1.45] [&_textarea]:[color:var(--palette-neutral-e0e1e4)] [&_textarea]:[background:var(--palette-neutral-191a1d)] [&_textarea]:[border:1px_solid_var(--palette-neutral-303236)] [&_textarea]:[font:inherit] min-[2000px]:[&_textarea]:[font-size:12px] [&_textarea::placeholder]:[color:var(--palette-neutral-64676e)] [&_textarea::placeholder]:[opacity:1] [&_textarea:focus]:[border-color:var(--palette-blue-6861d8)] [&_textarea:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&.form-field]:[display:grid] [&.form-field]:[min-width:0] [&.form-field]:[gap:5px] [&.form-field]:[font-size:9px] [&.form-field]:[color:var(--palette-neutral-aeb0b6)] min-[2000px]:[&.form-field]:[font-size:11px] [.new-client-form_&_input]:[height:32px]">
            <span className="form-field__label [&.form-field\_\_label]:[display:flex] [&.form-field\_\_label]:[min-height:12px] [&.form-field\_\_label]:[align-items:center] [&.form-field\_\_label]:[justify-content:space-between] [&.form-field\_\_label]:[gap:4px] [&.form-field\_\_label]:[font-size:9px] [&.form-field\_\_label]:[font-weight:600] [&.form-field\_\_label]:[color:var(--palette-neutral-babcc1)] min-[2000px]:[&.form-field\_\_label]:[font-size:11px] [.new-client-form_&]:[font-size:9px] [.new-client-form_&]:[letter-spacing:0.2px] [.new-client-form_&]:[color:var(--palette-neutral-8d929c)] [.new-client-form_&]:[text-transform:uppercase]">
              ⓘ &nbsp;Observação
            </span>
            <input
              type="text"
              placeholder="Sem cebola, talher descartável, ponto da carne..."
            />
          </label>

          <div className="form-grid form-grid--details [&.form-grid]:[display:grid] [&.form-grid]:[grid-template-columns:repeat(2,_minmax(0,_1fr))] [&.form-grid]:[gap:8px]">
            <label className="form-field [&_input]:[height:30px] [&_input]:[width:100%] [&_input]:[min-width:0] [&_input]:[border-radius:5px] [&_input]:[padding:0_8px] [&_input]:[color:var(--palette-neutral-e0e1e4)] [&_input]:[background:var(--palette-neutral-191a1d)] [&_input]:[border:1px_solid_var(--palette-neutral-303236)] [&_input]:[font:inherit] min-[2000px]:[&_input]:[font-size:12px] [&_input::placeholder]:[color:var(--palette-neutral-64676e)] [&_input::placeholder]:[opacity:1] [&_input:focus]:[border-color:var(--palette-blue-6861d8)] [&_input:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_input[type='time']]:[color-scheme:dark] [&_select]:[height:30px] [&_select]:[width:100%] [&_select]:[min-width:0] [&_select]:[overflow:hidden] [&_select]:[border-radius:5px] [&_select]:[padding:0_8px] [&_select]:[text-overflow:ellipsis] [&_select]:[white-space:nowrap] [&_select]:[color:var(--palette-neutral-e0e1e4)] [&_select]:[color-scheme:dark] [&_select]:[background:var(--palette-neutral-191a1d)] [&_select]:[border:1px_solid_var(--palette-neutral-303236)] [&_select]:[font:inherit] min-[2000px]:[&_select]:[font-size:12px] [&_select:focus]:[border-color:var(--palette-blue-6861d8)] [&_select:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_textarea]:[min-height:38px] [&_textarea]:[width:100%] [&_textarea]:[min-width:0] [&_textarea]:[resize:vertical] [&_textarea]:[border-radius:5px] [&_textarea]:[padding:6px_8px] [&_textarea]:[line-height:1.45] [&_textarea]:[color:var(--palette-neutral-e0e1e4)] [&_textarea]:[background:var(--palette-neutral-191a1d)] [&_textarea]:[border:1px_solid_var(--palette-neutral-303236)] [&_textarea]:[font:inherit] min-[2000px]:[&_textarea]:[font-size:12px] [&_textarea::placeholder]:[color:var(--palette-neutral-64676e)] [&_textarea::placeholder]:[opacity:1] [&_textarea:focus]:[border-color:var(--palette-blue-6861d8)] [&_textarea:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&.form-field]:[display:grid] [&.form-field]:[min-width:0] [&.form-field]:[gap:5px] [&.form-field]:[font-size:9px] [&.form-field]:[color:var(--palette-neutral-aeb0b6)] min-[2000px]:[&.form-field]:[font-size:11px] [.new-client-form_&_input]:[height:32px]">
              <span className="form-field__label [&.form-field\_\_label]:[display:flex] [&.form-field\_\_label]:[min-height:12px] [&.form-field\_\_label]:[align-items:center] [&.form-field\_\_label]:[justify-content:space-between] [&.form-field\_\_label]:[gap:4px] [&.form-field\_\_label]:[font-size:9px] [&.form-field\_\_label]:[font-weight:600] [&.form-field\_\_label]:[color:var(--palette-neutral-babcc1)] min-[2000px]:[&.form-field\_\_label]:[font-size:11px] [.new-client-form_&]:[font-size:9px] [.new-client-form_&]:[letter-spacing:0.2px] [.new-client-form_&]:[color:var(--palette-neutral-8d929c)] [.new-client-form_&]:[text-transform:uppercase]">
                <span className="label-accent label-accent--green [&.label-accent]:[color:var(--palette-red-f05a70)] [&.label-accent--green]:[color:var(--palette-green-53c99f)]">
                  ▣ &nbsp;Valor (R$)
                </span>
              </span>
              <input
                aria-label="Valor em reais"
                type="text"
                inputMode="numeric"
                placeholder="R$ 0,00"
                value={formatCurrencyInput(amountDigits)}
                onChange={(event) =>
                  setAmountDigits(event.currentTarget.value.replace(/\D/g, ""))
                }
              />
            </label>

            <label className="form-field [&_input]:[height:30px] [&_input]:[width:100%] [&_input]:[min-width:0] [&_input]:[border-radius:5px] [&_input]:[padding:0_8px] [&_input]:[color:var(--palette-neutral-e0e1e4)] [&_input]:[background:var(--palette-neutral-191a1d)] [&_input]:[border:1px_solid_var(--palette-neutral-303236)] [&_input]:[font:inherit] min-[2000px]:[&_input]:[font-size:12px] [&_input::placeholder]:[color:var(--palette-neutral-64676e)] [&_input::placeholder]:[opacity:1] [&_input:focus]:[border-color:var(--palette-blue-6861d8)] [&_input:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_input[type='time']]:[color-scheme:dark] [&_select]:[height:30px] [&_select]:[width:100%] [&_select]:[min-width:0] [&_select]:[overflow:hidden] [&_select]:[border-radius:5px] [&_select]:[padding:0_8px] [&_select]:[text-overflow:ellipsis] [&_select]:[white-space:nowrap] [&_select]:[color:var(--palette-neutral-e0e1e4)] [&_select]:[color-scheme:dark] [&_select]:[background:var(--palette-neutral-191a1d)] [&_select]:[border:1px_solid_var(--palette-neutral-303236)] [&_select]:[font:inherit] min-[2000px]:[&_select]:[font-size:12px] [&_select:focus]:[border-color:var(--palette-blue-6861d8)] [&_select:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_textarea]:[min-height:38px] [&_textarea]:[width:100%] [&_textarea]:[min-width:0] [&_textarea]:[resize:vertical] [&_textarea]:[border-radius:5px] [&_textarea]:[padding:6px_8px] [&_textarea]:[line-height:1.45] [&_textarea]:[color:var(--palette-neutral-e0e1e4)] [&_textarea]:[background:var(--palette-neutral-191a1d)] [&_textarea]:[border:1px_solid_var(--palette-neutral-303236)] [&_textarea]:[font:inherit] min-[2000px]:[&_textarea]:[font-size:12px] [&_textarea::placeholder]:[color:var(--palette-neutral-64676e)] [&_textarea::placeholder]:[opacity:1] [&_textarea:focus]:[border-color:var(--palette-blue-6861d8)] [&_textarea:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&.form-field]:[display:grid] [&.form-field]:[min-width:0] [&.form-field]:[gap:5px] [&.form-field]:[font-size:9px] [&.form-field]:[color:var(--palette-neutral-aeb0b6)] min-[2000px]:[&.form-field]:[font-size:11px] [.new-client-form_&_input]:[height:32px]">
              <span className="form-field__label [&.form-field\_\_label]:[display:flex] [&.form-field\_\_label]:[min-height:12px] [&.form-field\_\_label]:[align-items:center] [&.form-field\_\_label]:[justify-content:space-between] [&.form-field\_\_label]:[gap:4px] [&.form-field\_\_label]:[font-size:9px] [&.form-field\_\_label]:[font-weight:600] [&.form-field\_\_label]:[color:var(--palette-neutral-babcc1)] min-[2000px]:[&.form-field\_\_label]:[font-size:11px] [.new-client-form_&]:[font-size:9px] [.new-client-form_&]:[letter-spacing:0.2px] [.new-client-form_&]:[color:var(--palette-neutral-8d929c)] [.new-client-form_&]:[text-transform:uppercase]">
                ▤ &nbsp;Forma de Pagamento
              </span>
              <select defaultValue="pix">
                <option value="pix">Pix</option>
                <option value="card">Cartão</option>
                <option value="cash">Dinheiro</option>
              </select>
            </label>
          </div>

          {submitted && (
            <p
              className="form-message [&.form-message]:[margin:-2px_0_0] [&.form-message]:[font-size:9px] [&.form-message]:[color:var(--palette-amber-e3b962)]"
              role="status"
            >
              Protótipo: nenhuma informação foi salva ou enviada.
            </p>
          )}

          <footer className="new-order-form__footer [&_button]:[min-height:30px] [&_button]:[cursor:pointer] [&_button]:[border-radius:5px] [&_button]:[font-size:9px] [&_button]:[font-weight:700] [&_button]:[border:0] [&.new-order-form\_\_footer]:[margin-top:2px] [&.new-order-form\_\_footer]:[display:grid] [&.new-order-form\_\_footer]:[grid-template-columns:1fr_1fr] [&.new-order-form\_\_footer]:[align-items:center] [&.new-order-form\_\_footer]:[gap:7px] [&.new-order-form\_\_footer]:[padding-top:9px] [&.new-order-form\_\_footer]:[border-top:1px_solid_var(--palette-neutral-2e2f32)] max-[680px]:[&.new-order-form\_\_footer]:[grid-template-columns:auto_auto] [.new-client-form_&]:[margin-top:1px] [.new-client-form_&]:[grid-template-columns:auto_auto] [.new-client-form_&]:[justify-content:end] [.new-client-form_&]:[gap:8px]">
            <button
              className="form-cancel [&.form-cancel]:[justify-self:end] [&.form-cancel]:[padding:0_10px] [&.form-cancel]:[color:var(--palette-neutral-a4a6ac)] [&.form-cancel]:[background:transparent] min-[2000px]:[&.form-cancel]:[font-size:11px] [&:hover]:[color:white]"
              type="button"
              onClick={onClose}
            >
              Cancelar
            </button>
            <button
              className="form-submit [&_span]:[margin-right:5px] [&_span]:[color:var(--palette-neutral-ffffff)] [&.form-submit]:[padding:0_12px] [&.form-submit]:[color:white] [&.form-submit]:[box-shadow:0_3px_10px_var(--palette-rgb-255-40-81-alpha-18)] [&.form-submit]:[background:var(--palette-red-ff2851)] min-[2000px]:[&.form-submit]:[font-size:11px] [&:hover]:[background:var(--palette-red-ff4164)] [.new-client-form_&]:[min-width:110px]"
              type="submit"
            >
              <span aria-hidden="true">☷</span>
              Preparar Pedido
            </button>
            <button
              className="form-send [&_span]:[margin-right:5px] [&_span]:[color:var(--palette-red-ff526d)] [&.form-send]:[grid-column:1_/_-1] [&.form-send]:[justify-self:end] [&.form-send]:[padding:0_11px] [&.form-send]:[color:var(--palette-neutral-c1c2c6)] [&.form-send]:[background:var(--palette-neutral-27282b)] max-[680px]:[&.form-send]:[min-height:34px!important] max-[680px]:[&.form-send]:[justify-self:stretch]"
              type="submit"
            >
              <span aria-hidden="true">▸</span>
              Preparar Pedido e Enviar as Informações para Cozinha
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}
export function OrdersPage() {
  const [isNewOrderOpen, setIsNewOrderOpen] = useState(false);
  const totalOrders = orderColumns.reduce(
    (total, column) => total + column.orders.length,
    0,
  );

  return (
    <>
      <header className="page-header [&_h1]:[margin:0] [&_h1]:[font-size:18px] [&_h1]:[line-height:1.3] [&_h1]:[font-weight:700] [&_h1]:[letter-spacing:-0.3px] [&_h1]:[color:var(--palette-neutral-f4f4f5)] min-[2000px]:[&_h1]:[font-size:20px] [&_p]:[margin:2px_0_0] [&_p]:[font-size:11px] [&_p]:[color:var(--palette-neutral-92949a)] min-[2000px]:[&_p]:[font-size:13px] [&.page-header]:[margin-bottom:15px] [&.page-header]:[display:flex] [&.page-header]:[min-height:56px] [&.page-header]:[align-items:center] [&.page-header]:[justify-content:space-between] [&.page-header]:[gap:16px] max-[680px]:[&.page-header]:[margin-bottom:13px] max-[680px]:[&.page-header]:[min-height:48px]">
        <div>
          <h1>Pedidos de Hoje</h1>
          <p>{totalOrders} pedidos no total</p>
        </div>
        <button
          className="new-order [&.new-order]:[display:inline-flex] [&.new-order]:[min-height:28px] [&.new-order]:[cursor:pointer] [&.new-order]:[align-items:center] [&.new-order]:[justify-content:center] [&.new-order]:[border-radius:7px] [&.new-order]:[padding:0_13px] [&.new-order]:[font-size:12px] [&.new-order]:[font-weight:700] [&.new-order]:[white-space:nowrap] [&.new-order]:[color:white] [&.new-order]:[box-shadow:0_4px_12px_var(--palette-rgb-255-40-81-alpha-20)] [&.new-order]:[background:var(--palette-red-ff2851)] [&.new-order]:[border:0] min-[2000px]:[&.new-order]:[font-size:13px] [.client-details-modal\_\_footer_&]:[min-height:27px] [.client-details-modal\_\_footer_&]:[padding:0_10px] [.client-details-modal\_\_footer_&]:[font-size:10px]"
          type="button"
          onClick={() => setIsNewOrderOpen(true)}
        >
          ＋ Novo Pedido
        </button>
      </header>

      <section
        className="orders-board [&.orders-board]:[display:grid] [&.orders-board]:[min-height:0] [&.orders-board]:[flex:1] [&.orders-board]:[grid-template-columns:repeat(3,_minmax(0,_1fr))] [&.orders-board]:[gap:12px] max-[900px]:[&.orders-board]:[gap:8px] max-[680px]:[&.orders-board]:[grid-template-columns:1fr] max-[680px]:[&.orders-board]:[gap:12px]"
        aria-label="Pedidos por etapa"
      >
        {orderColumns.map((column) => (
          <section
            className={twClasses(`order-column order-column--${column.id}`)}
            key={column.id}
            aria-labelledby={`column-${column.id}`}
          >
            <header className="order-column__header [&_h2]:[margin:0] [&_h2]:[display:inline-flex] [&_h2]:[align-items:center] [&_h2]:[gap:6px] [&_h2]:[font-size:9px] [&_h2]:[line-height:1.4] [&_h2]:[font-weight:800] [&_h2]:[letter-spacing:0.35px] [&_h2]:[color:var(--palette-neutral-b0b2b7)] [&_h2]:[text-transform:uppercase] [&.order-column\_\_header]:[display:flex] [&.order-column\_\_header]:[min-height:24px] [&.order-column\_\_header]:[align-items:flex-start] [&.order-column\_\_header]:[justify-content:space-between] [&.order-column\_\_header]:[border-bottom:1px_solid_var(--palette-neutral-2e3032)] min-[2000px]:[&.order-column\_\_header]:[font-size:13px] [.order-column--completed_&_h2]:[color:var(--palette-green-53cba7)] [.order-column--delivery_&_h2]:[color:var(--palette-blue-9ab8ff)] [.order-column--preparing_&_h2]:[color:var(--palette-amber-e4ad27)]">
              <h2 id={`column-${column.id}`}>
                <span className="status-dot [&.status-dot]:[height:6px] [&.status-dot]:[width:6px] [&.status-dot]:[border-radius:50%] [.order-column--completed_&]:[background:var(--palette-green-39c79c)] [.order-column--delivery_&]:[background:var(--palette-blue-82a8ff)] [.order-column--preparing_&]:[box-shadow:0_0_7px_var(--palette-rgb-244-181-28-alpha-30)] [.order-column--preparing_&]:[background:var(--palette-amber-f4b51c)]" />
                {column.title}
              </h2>
              <span className="order-column__count [&.order-column\_\_count]:[display:grid] [&.order-column\_\_count]:[height:13px] [&.order-column\_\_count]:[min-width:17px] [&.order-column\_\_count]:[place-items:center] [&.order-column\_\_count]:[border-radius:10px] [&.order-column\_\_count]:[font-size:9px] [&.order-column\_\_count]:[font-weight:700] [&.order-column\_\_count]:[color:var(--palette-amber-d3a82b)] [&.order-column\_\_count]:[background:var(--palette-neutral-292a2c)] [.order-column--completed_&]:[color:var(--palette-green-53cba7)] [.order-column--delivery_&]:[color:var(--palette-blue-96b5ff)]">
                {column.orders.length}
              </span>
            </header>
            <div className="order-column__list [&.order-column\_\_list]:[display:flex] [&.order-column\_\_list]:[min-height:0] [&.order-column\_\_list]:[scrollbar-width:thin] [&.order-column\_\_list]:[scrollbar-color:var(--palette-neutral-3a3b3e)_transparent] [&.order-column\_\_list]:[flex-direction:column] [&.order-column\_\_list]:[gap:8px] [&.order-column\_\_list]:[overflow-y:auto] [&.order-column\_\_list]:[padding:7px_1px_14px]">
              {column.orders.map((order) => (
                <OrderCard
                  key={order.number}
                  order={order}
                  columnId={column.id}
                />
              ))}
            </div>
          </section>
        ))}
      </section>
      {isNewOrderOpen && (
        <NewOrderModal onClose={() => setIsNewOrderOpen(false)} />
      )}
    </>
  );
}
