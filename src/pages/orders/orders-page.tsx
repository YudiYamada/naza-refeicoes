import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { NavIcon } from "../../components/icons/navigation-icons";
import { useClients } from "../../features/clients/hooks/use-clients";
import type { Client } from "../../features/clients/schemas/client";
import {
  useAdvanceOrderStatus,
  useCreateOrder,
  useCurrentOrderDate,
  useDeleteOrder,
  useOrdersForDate,
  useUpdateOrder,
} from "../../features/orders/hooks/use-orders";
import {
  CreateOrderFormSchema,
  type CreateOrderFormValues,
  type Order,
  type OrderStatus,
} from "../../features/orders/schemas/order";
import { useAppSettings } from "../../features/settings/hooks/use-settings";
import { openWhatsAppOrderMessage } from "../../lib/tauri/whatsapp";
import { getClientAddresses } from "../../lib/utils/address";
import { formatCentsToBRL } from "../../lib/utils/currency";
import { twClasses } from "../../lib/utils/tailwind-classes";

const ORDER_COLUMNS: { id: OrderStatus; title: string }[] = [
  { id: "preparing", title: "Em preparo" },
  { id: "delivery", title: "Saiu para entrega" },
  { id: "completed", title: "Concluído" },
];
const ORDER_PAYMENT_FIELD_CLASS =
  "form-field [&_input]:[height:30px] [&_input]:[width:100%] [&_input]:[min-width:0] [&_input]:[border-radius:5px] [&_input]:[padding:0_8px] [&_input]:[color:var(--palette-neutral-e0e1e4)] [&_input]:[background:var(--palette-neutral-191a1d)] [&_input]:[border:1px_solid_var(--palette-neutral-303236)] [&_input]:[font:inherit] [&_input::placeholder]:[color:var(--palette-neutral-64676e)] [&_input::placeholder]:[opacity:1] [&_input:focus]:[border-color:var(--palette-blue-6861d8)] [&_input:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_select]:[height:30px] [&_select]:[width:100%] [&_select]:[min-width:0] [&_select]:[overflow:hidden] [&_select]:[border-radius:5px] [&_select]:[padding:0_8px] [&_select]:[text-overflow:ellipsis] [&_select]:[white-space:nowrap] [&_select]:[color:var(--palette-neutral-e0e1e4)] [&_select]:[color-scheme:dark] [&_select]:[background:var(--palette-neutral-191a1d)] [&_select]:[border:1px_solid_var(--palette-neutral-303236)] [&_select]:[font:inherit] [&_select:focus]:[border-color:var(--palette-blue-6861d8)] [&_select:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&.form-field]:[display:grid] [&.form-field]:[min-width:0] [&.form-field]:[gap:5px] [&.form-field]:[font-size:calc(9px_*_var(--app-font-scale))] [&.form-field]:[color:var(--palette-neutral-aeb0b6)] min-[2000px]:[&_input]:[font-size:calc(12px_*_var(--app-font-scale))] min-[2000px]:[&_select]:[font-size:calc(12px_*_var(--app-font-scale))] min-[2000px]:[&.form-field]:[font-size:calc(11px_*_var(--app-font-scale))]";
const ORDER_PAYMENT_LABEL_CLASS =
  "form-field__label [&.form-field\\_\\_label]:[display:flex] [&.form-field\\_\\_label]:[min-height:12px] [&.form-field\\_\\_label]:[align-items:center] [&.form-field\\_\\_label]:[justify-content:space-between] [&.form-field\\_\\_label]:[gap:4px] [&.form-field\\_\\_label]:[font-size:calc(9px_*_var(--app-font-scale))] [&.form-field\\_\\_label]:[font-weight:600] [&.form-field\\_\\_label]:[color:var(--palette-neutral-babcc1)] min-[2000px]:[&.form-field\\_\\_label]:[font-size:calc(11px_*_var(--app-font-scale))]";

function getPaymentCondition(
  order?: Order,
): CreateOrderFormValues["paymentCondition"] {
  if (!order) {
    return "full";
  }

  if (order.totalCents === 0 && (order.balanceUsedCents ?? 0) > 0) {
    return "full";
  }

  if (order.paymentMethod === "Fiado" || order.paidCents === 0) {
    return "fiado";
  }

  return order.paidCents === order.totalCents ? "full" : "other";
}

function buildKitchenOrderMessage({
  orderNumber,
  client,
  values,
  items,
  deliveryTime,
}: {
  orderNumber: string;
  client: Pick<Client, "name">;
  values: CreateOrderFormValues;
  items: string[];
  deliveryTime: string;
}): string {
  return [
    `PEDIDO #${orderNumber}`,
    `Entrega até: ${deliveryTime}`,
    `Cliente: ${client.name}`,
    "Itens:",
    ...items.map((item) => `- ${item}`),
    ...(values.notes ? [`Observação: ${values.notes}`] : []),
    `Total: ${formatCentsToBRL(values.totalCents)}`,
    `Endereço: ${values.deliveryAddress}`,
  ]
    .filter(Boolean)
    .join("\n");
}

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

function formatCurrencyInput(digits: string) {
  if (!digits) return "";

  const paddedDigits = digits.replace(/^0+(?=\d)/, "").padStart(3, "0");
  const integerPart = paddedDigits
    .slice(0, -2)
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  return `R$ ${integerPart},${paddedDigits.slice(-2)}`;
}

function getDefaultDeliveryTime(): string {
  const deliveryDate = new Date(Date.now() + 30 * 60 * 1000);

  return deliveryDate.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
}

function normalizeClientSearch(value: string): string {
  return value
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR");
}

function OrderModal({
  order,
  dateKey,
  onClose,
}: {
  order?: Order;
  dateKey: string;
  onClose: () => void;
}) {
  const [amountDigits, setAmountDigits] = useState(() =>
    order ? String(order.totalCents) : "",
  );
  const [paidAmountDigits, setPaidAmountDigits] = useState(() =>
    order && order.paidCents > 0 ? String(order.paidCents) : "",
  );
  const [clientSearch, setClientSearch] = useState(order?.customer ?? "");
  const [addressPickerClient, setAddressPickerClient] = useState<Client | null>(
    null,
  );
  const [pendingBalanceConfirmation, setPendingBalanceConfirmation] = useState<{
    values: CreateOrderFormValues;
    sendToKitchen: boolean;
    client: Client;
  } | null>(null);
  const [showUnregisteredClientAlert, setShowUnregisteredClientAlert] =
    useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isOpeningWhatsApp, setIsOpeningWhatsApp] = useState(false);
  const [savedKitchenMessage, setSavedKitchenMessage] = useState<string | null>(
    null,
  );
  const clientsQuery = useClients();
  const settingsQuery = useAppSettings();
  const createOrderMutation = useCreateOrder();
  const deleteOrderMutation = useDeleteOrder();
  const updateOrderMutation = useUpdateOrder();
  const clients = clientsQuery.data ?? [];
  const form = useForm<CreateOrderFormValues>({
    resolver: zodResolver(CreateOrderFormSchema),
    defaultValues: {
      clientId: order ? String(order.clientId) : "",
      deliveryAddress: order?.address ?? "",
      itemsText: order?.items.join("\n") ?? "",
      notes: order?.notes ?? "",
      deliveryTime: order?.deliveryTime ?? getDefaultDeliveryTime(),
      totalCents: order?.totalCents ?? 0,
      balanceUsedCents: order?.balanceUsedCents ?? 0,
      paymentMethod:
        order?.paymentMethod === "Fiado"
          ? "Pix"
          : (order?.paymentMethod ?? "Pix"),
      paymentCondition: getPaymentCondition(order),
      paidCents: order?.paidCents ?? 0,
    },
  });
  const selectedClientId = useWatch({
    control: form.control,
    name: "clientId",
  });
  const deliveryAddress = useWatch({
    control: form.control,
    name: "deliveryAddress",
  });
  const paymentCondition = useWatch({
    control: form.control,
    name: "paymentCondition",
  });
  const selectedClient =
    clients.find((client) => String(client.id) === selectedClientId) ?? null;
  const selectedClientAddresses = selectedClient
    ? getClientAddresses(selectedClient)
    : [];
  const pickerAddresses = addressPickerClient
    ? getClientAddresses(addressPickerClient)
    : [];

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (pendingBalanceConfirmation) {
          setPendingBalanceConfirmation(null);
          return;
        }

        if (addressPickerClient) {
          setAddressPickerClient(null);
          return;
        }

        if (showUnregisteredClientAlert) {
          setShowUnregisteredClientAlert(false);
          return;
        }

        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    addressPickerClient,
    onClose,
    pendingBalanceConfirmation,
    showUnregisteredClientAlert,
  ]);

  const currentTime = new Date().toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const applyClientSelection = (client: Client) => {
    const addresses = getClientAddresses(client);
    form.setValue("clientId", String(client.id), {
      shouldDirty: true,
    });
    form.clearErrors("clientId");

    if (addresses.length <= 1) {
      form.setValue("deliveryAddress", addresses[0] ?? "", {
        shouldDirty: true,
        shouldValidate: true,
      });
      form.clearErrors("deliveryAddress");
      setAddressPickerClient(null);
      return;
    }

    form.setValue("deliveryAddress", "", {
      shouldDirty: true,
    });
    form.clearErrors("deliveryAddress");
    setAddressPickerClient(client);
  };

  const handleSelectDeliveryAddress = (address: string) => {
    form.setValue("deliveryAddress", address, {
      shouldDirty: true,
      shouldValidate: true,
    });
    form.clearErrors("deliveryAddress");
    setAddressPickerClient(null);
  };

  const handleClientSearchChange = (value: string) => {
    setClientSearch(value);
    setShowUnregisteredClientAlert(false);
    const matchingClient = clients.find(
      (client) =>
        normalizeClientSearch(client.name) === normalizeClientSearch(value),
    );

    if (!matchingClient) {
      form.setValue("clientId", "", {
        shouldDirty: true,
      });
      form.setValue("deliveryAddress", "", {
        shouldDirty: true,
      });
      setAddressPickerClient(null);
      return;
    }

    if (String(matchingClient.id) !== form.getValues("clientId")) {
      applyClientSelection(matchingClient);
    }
  };

  const handleClientSearchBlur = () => {
    const matchingClient = clients.find(
      (client) =>
        normalizeClientSearch(client.name) ===
        normalizeClientSearch(clientSearch),
    );

    if (matchingClient) {
      setClientSearch(matchingClient.name);
      if (String(matchingClient.id) !== form.getValues("clientId")) {
        applyClientSelection(matchingClient);
      }
      setShowUnregisteredClientAlert(false);
      return;
    }

    if (clientSearch.trim()) {
      setClientSearch("");
      form.setValue("clientId", "", { shouldDirty: true });
      form.setValue("deliveryAddress", "", { shouldDirty: true });
      setAddressPickerClient(null);
      setShowUnregisteredClientAlert(true);
      form.setError("clientId", {
        type: "manual",
        message: "Apenas clientes cadastrados podem fazer um pedido.",
      });
    }
  };

  const openKitchenMessage = async (message: string) => {
    setActionError(null);
    setIsOpeningWhatsApp(true);

    try {
      await openWhatsAppOrderMessage(
        message,
        settingsQuery.data?.kitchenWhatsappNumber ?? "",
      );
      onClose();
    } catch (error) {
      const detail =
        error instanceof Error
          ? error.message
          : "Não foi possível abrir o WhatsApp.";
      setActionError(
        `O pedido já foi salvo. ${detail} Tente novamente pelo botão abaixo.`,
      );
    } finally {
      setIsOpeningWhatsApp(false);
    }
  };

  const persistOrder = (
    values: CreateOrderFormValues,
    selectedClient: Client,
    sendToKitchen: boolean,
    useBalance: boolean,
  ) => {
    setActionError(null);
    const items = values.itemsText
      .split(/\r?\n/)
      .map((item) => item.trim())
      .filter(Boolean);
    const deliveryTime = values.deliveryTime || getDefaultDeliveryTime();
    const sameClientAsOriginal = Boolean(
      order && String(order.clientId) === values.clientId,
    );
    const existingBalanceUsedCents = sameClientAsOriginal
      ? (order?.balanceUsedCents ?? 0)
      : 0;
    const discountCents = useBalance
      ? Math.min(selectedClient.balanceCents, values.totalCents)
      : 0;
    const finalTotalCents = values.totalCents - discountCents;
    const totalBalanceUsedCents = existingBalanceUsedCents + discountCents;
    const paymentMethod =
      finalTotalCents === 0
        ? values.paymentMethod === "Fiado"
          ? "Pix"
          : values.paymentMethod
        : values.paymentCondition === "fiado"
          ? "Fiado"
          : values.paymentMethod;
    const paidCents =
      finalTotalCents === 0 || values.paymentCondition === "fiado"
        ? 0
        : values.paymentCondition === "full"
          ? finalTotalCents
          : values.paidCents;
    const orderInput = {
      clientId: Number(values.clientId),
      deliveryAddress: values.deliveryAddress,
      items,
      notes: values.notes,
      deliveryTime,
      totalCents: finalTotalCents,
      balanceUsedCents: totalBalanceUsedCents,
      paymentMethod,
      paidCents,
    };
    const handleSavedOrder = (orderNumber: string) => {
      if (!sendToKitchen) {
        onClose();
        return;
      }

      const message = buildKitchenOrderMessage({
        orderNumber,
        client: selectedClient,
        values: { ...values, totalCents: finalTotalCents },
        items,
        deliveryTime,
      });
      setSavedKitchenMessage(message);
      void openKitchenMessage(message);
    };

    setPendingBalanceConfirmation(null);

    if (order) {
      updateOrderMutation.mutate(
        { ...orderInput, id: order.id, dateKey },
        { onSuccess: () => handleSavedOrder(order.number) },
      );
      return;
    }

    createOrderMutation.mutate(orderInput, { onSuccess: handleSavedOrder });
  };

  const submitOrder = (
    values: CreateOrderFormValues,
    sendToKitchen = false,
  ) => {
    if (savedKitchenMessage) {
      return;
    }

    const selectedClient = clients.find(
      (client) => String(client.id) === values.clientId,
    );

    if (!selectedClient) {
      setShowUnregisteredClientAlert(true);
      form.setError("clientId", {
        type: "manual",
        message: "Apenas clientes cadastrados podem fazer um pedido.",
      });
      return;
    }

    if (selectedClient.balanceCents > 0 && values.totalCents > 0) {
      setPendingBalanceConfirmation({
        values,
        sendToKitchen,
        client: selectedClient,
      });
      return;
    }

    persistOrder(values, selectedClient, sendToKitchen, false);
  };

  const handleSaveAndSend = () => {
    if (savedKitchenMessage) {
      void openKitchenMessage(savedKitchenMessage);
      return;
    }

    if (settingsQuery.isLoading) {
      setActionError("Aguarde o carregamento das configurações de envio.");
      return;
    }

    if (settingsQuery.error) {
      setActionError(settingsQuery.error.message);
      return;
    }

    if (!settingsQuery.data?.kitchenWhatsappNumber) {
      setActionError(
        "Configure um número de WhatsApp na aba Configurações antes de enviar o pedido para a cozinha.",
      );
      return;
    }

    void form.handleSubmit((values) => submitOrder(values, true))();
  };

  const handleDeleteOrder = () => {
    if (!order) {
      return;
    }

    const confirmed = window.confirm(
      `Tem certeza de que deseja excluir o pedido #${order.number} de ${order.customer}?\n\nEsta ação é permanente e o pedido será removido também do histórico financeiro do cliente. Não é possível desfazer.`,
    );

    if (confirmed) {
      deleteOrderMutation.mutate(
        { id: order.id, dateKey },
        { onSuccess: onClose },
      );
    }
  };

  const mutationError = order
    ? (deleteOrderMutation.error ?? updateOrderMutation.error)
    : createOrderMutation.error;
  const isSaving = order
    ? updateOrderMutation.isPending
    : createOrderMutation.isPending;
  const isDeleting = deleteOrderMutation.isPending;
  const isBusy = isSaving || isDeleting || isOpeningWhatsApp;

  return (
    <div
      className="modal-backdrop [&.modal-backdrop]:[position:fixed] [&.modal-backdrop]:[inset:0] [&.modal-backdrop]:[z-index:10] [&.modal-backdrop]:[display:grid] [&.modal-backdrop]:[place-items:center] [&.modal-backdrop]:[padding:20px] [&.modal-backdrop]:[backdrop-filter:blur(4px)] [&.modal-backdrop]:[background:var(--palette-rgb-0-0-0-alpha-76)] max-[680px]:[&.modal-backdrop]:[padding:12px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="new-order-modal [&.new-order-modal]:[max-height:calc(100vh_-_24px)] [&.new-order-modal]:[width:min(100%,_520px)] [&.new-order-modal]:[overflow-y:auto] [&.new-order-modal]:[border-radius:12px] [&.new-order-modal]:[color:var(--palette-neutral-d7d8db)] [&.new-order-modal]:[box-shadow:0_24px_80px_var(--palette-rgb-0-0-0-alpha-55)] [&.new-order-modal]:[background:var(--palette-neutral-1e1f22)] [&.new-order-modal]:[border:1px_solid_var(--palette-neutral-2c2d30)] min-[2000px]:[&.new-order-modal]:[width:min(100%,_600px)]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-order-title"
        aria-describedby="new-order-description"
      >
        <header className="new-order-modal__header [&.new-order-modal\_\_header]:[display:flex] [&.new-order-modal\_\_header]:[min-height:56px] [&.new-order-modal\_\_header]:[align-items:center] [&.new-order-modal\_\_header]:[gap:12px] [&.new-order-modal\_\_header]:[padding:12px_20px] [&.new-order-modal\_\_header]:[border-bottom:1px_solid_var(--palette-neutral-2e2f32)] max-[680px]:[&.new-order-modal\_\_header]:[padding:10px_14px]">
          <span className="new-order-modal__icon [&_svg]:[height:14px] [&_svg]:[width:14px] [&_svg]:[fill:none] [&_svg]:[stroke:currentColor] [&_svg]:[stroke-width:1.8] [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round] [&.new-order-modal\_\_icon]:[display:grid] [&.new-order-modal\_\_icon]:[height:23px] [&.new-order-modal\_\_icon]:[width:23px] [&.new-order-modal\_\_icon]:[flex:0_0_23px] [&.new-order-modal\_\_icon]:[place-items:center] [&.new-order-modal\_\_icon]:[border-radius:5px] [&.new-order-modal\_\_icon]:[color:var(--palette-red-ff526d)] [&.new-order-modal\_\_icon]:[background:var(--palette-pink-3b2029)]">
            <NavIcon name="orders" />
          </span>
          <div className="new-order-modal__heading [&_h2]:[margin:0] [&_h2]:[font-size:calc(13px_*_var(--app-font-scale))] [&_h2]:[line-height:1.3] [&_h2]:[font-weight:700] [&_h2]:[color:var(--palette-neutral-f0f0f2)] min-[2000px]:[&_h2]:[font-size:calc(15px_*_var(--app-font-scale))] [&_p]:[margin:1px_0_0] [&_p]:[overflow:hidden] [&_p]:[font-size:calc(9px_*_var(--app-font-scale))] [&_p]:[text-overflow:ellipsis] [&_p]:[white-space:nowrap] [&_p]:[color:var(--palette-neutral-92949a)] min-[2000px]:[&_p]:[font-size:calc(11px_*_var(--app-font-scale))] [&.new-order-modal\_\_heading]:[min-width:0] [&.new-order-modal\_\_heading]:[flex:1]">
            <h2 id="new-order-title">
              {order ? "Editar Comanda" : "Novo Pedido"}
            </h2>
            <p id="new-order-description">
              {order
                ? "Atualize as informações desta comanda"
                : "Preencha as informações operacionais da refeição"}
            </p>
          </div>
          <button
            className="modal-close [&.modal-close]:[display:grid] [&.modal-close]:[height:24px] [&.modal-close]:[width:24px] [&.modal-close]:[flex:0_0_24px] [&.modal-close]:[cursor:pointer] [&.modal-close]:[place-items:center] [&.modal-close]:[border-radius:4px] [&.modal-close]:[font-size:calc(18px_*_var(--app-font-scale))] [&.modal-close]:[color:var(--palette-neutral-93959b)] [&.modal-close]:[background:transparent] [&.modal-close]:[border:0] [&:hover]:[color:var(--palette-neutral-f1f1f2)] [&:hover]:[background:var(--palette-neutral-2a2b2e)]"
            type="button"
            onClick={onClose}
            aria-label="Fechar"
          >
            ×
          </button>
        </header>

        <form
          className="new-order-form [&.new-order-form]:[display:grid] [&.new-order-form]:[gap:14px] [&.new-order-form]:[padding:20px_20px_22px] max-[680px]:[&.new-order-form]:[gap:9px] max-[680px]:[&.new-order-form]:[padding:12px]"
          onSubmit={form.handleSubmit((values) => submitOrder(values))}
        >
          <div className="form-grid form-grid--times [&.form-grid]:[display:grid] [&.form-grid]:[grid-template-columns:repeat(2,_minmax(0,_1fr))] [&.form-grid]:[gap:12px] max-[680px]:[&.form-grid]:[gap:8px]">
            <div className="form-field form-field--time [&_input]:[height:30px] [&_input]:[width:100%] [&_input]:[min-width:0] [&_input]:[border-radius:5px] [&_input]:[padding:0_8px] [&_input]:[color:var(--palette-neutral-e0e1e4)] [&_input]:[background:var(--palette-neutral-191a1d)] [&_input]:[border:1px_solid_var(--palette-neutral-303236)] [&_input]:[font:inherit] min-[2000px]:[&_input]:[font-size:calc(12px_*_var(--app-font-scale))] [&_input::placeholder]:[color:var(--palette-neutral-64676e)] [&_input::placeholder]:[opacity:1] [&_input:focus]:[border-color:var(--palette-blue-6861d8)] [&_input:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_input[type='time']]:[color-scheme:dark] [&_select]:[height:30px] [&_select]:[width:100%] [&_select]:[min-width:0] [&_select]:[overflow:hidden] [&_select]:[border-radius:5px] [&_select]:[padding:0_8px] [&_select]:[text-overflow:ellipsis] [&_select]:[white-space:nowrap] [&_select]:[color:var(--palette-neutral-e0e1e4)] [&_select]:[color-scheme:dark] [&_select]:[background:var(--palette-neutral-191a1d)] [&_select]:[border:1px_solid_var(--palette-neutral-303236)] [&_select]:[font:inherit] min-[2000px]:[&_select]:[font-size:calc(12px_*_var(--app-font-scale))] [&_select:focus]:[border-color:var(--palette-blue-6861d8)] [&_select:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_textarea]:[min-height:38px] [&_textarea]:[width:100%] [&_textarea]:[min-width:0] [&_textarea]:[resize:vertical] [&_textarea]:[border-radius:5px] [&_textarea]:[padding:6px_8px] [&_textarea]:[line-height:1.45] [&_textarea]:[color:var(--palette-neutral-e0e1e4)] [&_textarea]:[background:var(--palette-neutral-191a1d)] [&_textarea]:[border:1px_solid_var(--palette-neutral-303236)] [&_textarea]:[font:inherit] min-[2000px]:[&_textarea]:[font-size:calc(12px_*_var(--app-font-scale))] [&_textarea::placeholder]:[color:var(--palette-neutral-64676e)] [&_textarea::placeholder]:[opacity:1] [&_textarea:focus]:[border-color:var(--palette-blue-6861d8)] [&_textarea:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&.form-field]:[display:grid] [&.form-field]:[min-width:0] [&.form-field]:[gap:5px] [&.form-field]:[font-size:calc(9px_*_var(--app-font-scale))] [&.form-field]:[color:var(--palette-neutral-aeb0b6)] min-[2000px]:[&.form-field]:[font-size:calc(11px_*_var(--app-font-scale))] [.new-client-form_&_input]:[height:32px]">
              <span className="form-field__label [&.form-field\_\_label]:[display:flex] [&.form-field\_\_label]:[min-height:12px] [&.form-field\_\_label]:[align-items:center] [&.form-field\_\_label]:[justify-content:space-between] [&.form-field\_\_label]:[gap:4px] [&.form-field\_\_label]:[font-size:calc(9px_*_var(--app-font-scale))] [&.form-field\_\_label]:[font-weight:600] [&.form-field\_\_label]:[color:var(--palette-neutral-babcc1)] min-[2000px]:[&.form-field\_\_label]:[font-size:calc(11px_*_var(--app-font-scale))] [.new-client-form_&]:[font-size:calc(9px_*_var(--app-font-scale))] [.new-client-form_&]:[letter-spacing:0.2px] [.new-client-form_&]:[color:var(--palette-neutral-8d929c)] [.new-client-form_&]:[text-transform:uppercase]">
                <span>◷ &nbsp;Horário do Pedido</span>
              </span>
              <span className="time-field [&_small]:[text-align:right] [&_small]:[font-size:calc(8px_*_var(--app-font-scale))] [&_small]:[color:var(--palette-neutral-85878d)] min-[2000px]:[&_small]:[font-size:calc(11px_*_var(--app-font-scale))] [&_strong]:[font-size:calc(11px_*_var(--app-font-scale))] [&_strong]:[color:var(--palette-neutral-e6e7e9)] min-[2000px]:[&_strong]:[font-size:calc(12px_*_var(--app-font-scale))] [&.time-field]:[display:flex] [&.time-field]:[min-height:34px] [&.time-field]:[width:100%] [&.time-field]:[min-width:0] [&.time-field]:[align-items:center] [&.time-field]:[justify-content:space-between] [&.time-field]:[gap:4px] [&.time-field]:[border-radius:5px] [&.time-field]:[padding:0_8px] [&.time-field]:[color:var(--palette-neutral-e0e1e4)] [&.time-field]:[background:var(--palette-neutral-191a1d)] [&.time-field]:[border:1px_solid_var(--palette-neutral-303236)] [&.time-field]:[font:inherit]">
                <strong>{currentTime}</strong>
                <small>Horário atual do sistema</small>
              </span>
            </div>

            <div className="form-field form-field--time [&_input]:[height:30px] [&_input]:[width:100%] [&_input]:[min-width:0] [&_input]:[border-radius:5px] [&_input]:[padding:0_8px] [&_input]:[color:var(--palette-neutral-e0e1e4)] [&_input]:[background:var(--palette-neutral-191a1d)] [&_input]:[border:1px_solid_var(--palette-neutral-303236)] [&_input]:[font:inherit] min-[2000px]:[&_input]:[font-size:calc(12px_*_var(--app-font-scale))] [&_input::placeholder]:[color:var(--palette-neutral-64676e)] [&_input::placeholder]:[opacity:1] [&_input:focus]:[border-color:var(--palette-blue-6861d8)] [&_input:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_input[type='time']]:[color-scheme:dark] [&_select]:[height:30px] [&_select]:[width:100%] [&_select]:[min-width:0] [&_select]:[overflow:hidden] [&_select]:[border-radius:5px] [&_select]:[padding:0_8px] [&_select]:[text-overflow:ellipsis] [&_select]:[white-space:nowrap] [&_select]:[color:var(--palette-neutral-e0e1e4)] [&_select]:[color-scheme:dark] [&_select]:[background:var(--palette-neutral-191a1d)] [&_select]:[border:1px_solid_var(--palette-neutral-303236)] [&_select]:[font:inherit] min-[2000px]:[&_select]:[font-size:calc(12px_*_var(--app-font-scale))] [&_select:focus]:[border-color:var(--palette-blue-6861d8)] [&_select:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_textarea]:[min-height:38px] [&_textarea]:[width:100%] [&_textarea]:[min-width:0] [&_textarea]:[resize:vertical] [&_textarea]:[border-radius:5px] [&_textarea]:[padding:6px_8px] [&_textarea]:[line-height:1.45] [&_textarea]:[color:var(--palette-neutral-e0e1e4)] [&_textarea]:[background:var(--palette-neutral-191a1d)] [&_textarea]:[border:1px_solid_var(--palette-neutral-303236)] [&_textarea]:[font:inherit] min-[2000px]:[&_textarea]:[font-size:calc(12px_*_var(--app-font-scale))] [&_textarea::placeholder]:[color:var(--palette-neutral-64676e)] [&_textarea::placeholder]:[opacity:1] [&_textarea:focus]:[border-color:var(--palette-blue-6861d8)] [&_textarea:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&.form-field]:[display:grid] [&.form-field]:[min-width:0] [&.form-field]:[gap:5px] [&.form-field]:[font-size:calc(9px_*_var(--app-font-scale))] [&.form-field]:[color:var(--palette-neutral-aeb0b6)] min-[2000px]:[&.form-field]:[font-size:calc(11px_*_var(--app-font-scale))] [.new-client-form_&_input]:[height:32px]">
              <span className="form-field__label [&.form-field\_\_label]:[display:flex] [&.form-field\_\_label]:[min-height:12px] [&.form-field\_\_label]:[align-items:center] [&.form-field\_\_label]:[justify-content:space-between] [&.form-field\_\_label]:[gap:4px] [&.form-field\_\_label]:[font-size:calc(9px_*_var(--app-font-scale))] [&.form-field\_\_label]:[font-weight:600] [&.form-field\_\_label]:[color:var(--palette-neutral-babcc1)] min-[2000px]:[&.form-field\_\_label]:[font-size:calc(11px_*_var(--app-font-scale))] [.new-client-form_&]:[font-size:calc(9px_*_var(--app-font-scale))] [.new-client-form_&]:[letter-spacing:0.2px] [.new-client-form_&]:[color:var(--palette-neutral-8d929c)] [.new-client-form_&]:[text-transform:uppercase]">
                <span className="label-accent [&.label-accent]:[color:var(--palette-red-f05a70)]">
                  Horário desejado pelo cliente
                </span>
              </span>
              <input
                type="time"
                {...form.register("deliveryTime")}
                aria-label="Horário desejado pelo cliente"
              />
              {form.formState.errors.deliveryTime?.message && (
                <small role="alert">
                  {form.formState.errors.deliveryTime.message}
                </small>
              )}
            </div>
          </div>

          <label className="form-field [&_input]:[height:30px] [&_input]:[width:100%] [&_input]:[min-width:0] [&_input]:[border-radius:5px] [&_input]:[padding:0_8px] [&_input]:[color:var(--palette-neutral-e0e1e4)] [&_input]:[background:var(--palette-neutral-191a1d)] [&_input]:[border:1px_solid_var(--palette-neutral-303236)] [&_input]:[font:inherit] min-[2000px]:[&_input]:[font-size:calc(12px_*_var(--app-font-scale))] [&_input::placeholder]:[color:var(--palette-neutral-64676e)] [&_input::placeholder]:[opacity:1] [&_input:focus]:[border-color:var(--palette-blue-6861d8)] [&_input:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_input[type='time']]:[color-scheme:dark] [&_select]:[height:30px] [&_select]:[width:100%] [&_select]:[min-width:0] [&_select]:[overflow:hidden] [&_select]:[border-radius:5px] [&_select]:[padding:0_8px] [&_select]:[text-overflow:ellipsis] [&_select]:[white-space:nowrap] [&_select]:[color:var(--palette-neutral-e0e1e4)] [&_select]:[color-scheme:dark] [&_select]:[background:var(--palette-neutral-191a1d)] [&_select]:[border:1px_solid_var(--palette-neutral-303236)] [&_select]:[font:inherit] min-[2000px]:[&_select]:[font-size:calc(12px_*_var(--app-font-scale))] [&_select:focus]:[border-color:var(--palette-blue-6861d8)] [&_select:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_textarea]:[min-height:38px] [&_textarea]:[width:100%] [&_textarea]:[min-width:0] [&_textarea]:[resize:vertical] [&_textarea]:[border-radius:5px] [&_textarea]:[padding:6px_8px] [&_textarea]:[line-height:1.45] [&_textarea]:[color:var(--palette-neutral-e0e1e4)] [&_textarea]:[background:var(--palette-neutral-191a1d)] [&_textarea]:[border:1px_solid_var(--palette-neutral-303236)] [&_textarea]:[font:inherit] min-[2000px]:[&_textarea]:[font-size:calc(12px_*_var(--app-font-scale))] [&_textarea::placeholder]:[color:var(--palette-neutral-64676e)] [&_textarea::placeholder]:[opacity:1] [&_textarea:focus]:[border-color:var(--palette-blue-6861d8)] [&_textarea:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&.form-field]:[display:grid] [&.form-field]:[min-width:0] [&.form-field]:[gap:5px] [&.form-field]:[font-size:calc(9px_*_var(--app-font-scale))] [&.form-field]:[color:var(--palette-neutral-aeb0b6)] min-[2000px]:[&.form-field]:[font-size:calc(11px_*_var(--app-font-scale))] [.new-client-form_&_input]:[height:32px]">
            <span className="form-field__label [&.form-field\_\_label]:[display:flex] [&.form-field\_\_label]:[min-height:12px] [&.form-field\_\_label]:[align-items:center] [&.form-field\_\_label]:[justify-content:space-between] [&.form-field\_\_label]:[gap:4px] [&.form-field\_\_label]:[font-size:calc(9px_*_var(--app-font-scale))] [&.form-field\_\_label]:[font-weight:600] [&.form-field\_\_label]:[color:var(--palette-neutral-babcc1)] min-[2000px]:[&.form-field\_\_label]:[font-size:calc(11px_*_var(--app-font-scale))] [.new-client-form_&]:[font-size:calc(9px_*_var(--app-font-scale))] [.new-client-form_&]:[letter-spacing:0.2px] [.new-client-form_&]:[color:var(--palette-neutral-8d929c)] [.new-client-form_&]:[text-transform:uppercase]">
              <span className="label-accent [&.label-accent]:[color:var(--palette-red-f05a70)]">
                Cliente Cadastrado
              </span>
              {selectedClient && selectedClient.balanceCents > 0 && (
                <span className="rounded-full bg-[var(--palette-green-164638)] px-2 py-0.5 text-[calc(9px_*_var(--app-font-scale))] font-bold text-[var(--palette-green-55d0a6)]">
                  Saldo na casa: {formatCentsToBRL(selectedClient.balanceCents)}
                </span>
              )}
            </span>
            <input type="hidden" {...form.register("clientId")} />
            <input
              id="client-search-input"
              type="text"
              list="client-search-options"
              value={clientSearch}
              placeholder={
                clientsQuery.isLoading
                  ? "Carregando clientes..."
                  : clients.length > 0
                    ? "Digite o nome do cliente"
                    : "Nenhum cliente cadastrado"
              }
              disabled={
                clientsQuery.isLoading ||
                Boolean(clientsQuery.error) ||
                clients.length === 0
              }
              onBlur={handleClientSearchBlur}
              onChange={(event) => handleClientSearchChange(event.target.value)}
            />
            <datalist id="client-search-options">
              {clients.map((client) => {
                const addresses = getClientAddresses(client);
                return (
                  <option
                    key={client.id}
                    value={client.name}
                    label={
                      addresses.length > 1
                        ? `${client.address} (+${addresses.length - 1})`
                        : client.address
                    }
                  />
                );
              })}
            </datalist>
            {form.formState.errors.clientId?.message && (
              <small role="alert">
                {form.formState.errors.clientId.message}
              </small>
            )}
            {clientsQuery.error && (
              <small role="alert">{clientsQuery.error.message}</small>
            )}
            {!clientsQuery.isLoading &&
              !clientsQuery.error &&
              clients.length === 0 && (
                <small role="status">
                  Cadastre um cliente na página Clientes antes de criar pedidos.
                </small>
              )}
          </label>

          <label className="form-field [&_input]:[height:30px] [&_input]:[width:100%] [&_input]:[min-width:0] [&_input]:[border-radius:5px] [&_input]:[padding:0_8px] [&_input]:[color:var(--palette-neutral-e0e1e4)] [&_input]:[background:var(--palette-neutral-191a1d)] [&_input]:[border:1px_solid_var(--palette-neutral-303236)] [&_input]:[font:inherit] min-[2000px]:[&_input]:[font-size:calc(12px_*_var(--app-font-scale))] [&_input::placeholder]:[color:var(--palette-neutral-64676e)] [&_input::placeholder]:[opacity:1] [&_input:focus]:[border-color:var(--palette-blue-6861d8)] [&_input:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_input[type='time']]:[color-scheme:dark] [&_select]:[height:30px] [&_select]:[width:100%] [&_select]:[min-width:0] [&_select]:[overflow:hidden] [&_select]:[border-radius:5px] [&_select]:[padding:0_8px] [&_select]:[text-overflow:ellipsis] [&_select]:[white-space:nowrap] [&_select]:[color:var(--palette-neutral-e0e1e4)] [&_select]:[color-scheme:dark] [&_select]:[background:var(--palette-neutral-191a1d)] [&_select]:[border:1px_solid_var(--palette-neutral-303236)] [&_select]:[font:inherit] min-[2000px]:[&_select]:[font-size:calc(12px_*_var(--app-font-scale))] [&_select:focus]:[border-color:var(--palette-blue-6861d8)] [&_select:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_textarea]:[min-height:38px] [&_textarea]:[width:100%] [&_textarea]:[min-width:0] [&_textarea]:[resize:vertical] [&_textarea]:[border-radius:5px] [&_textarea]:[padding:6px_8px] [&_textarea]:[line-height:1.45] [&_textarea]:[color:var(--palette-neutral-e0e1e4)] [&_textarea]:[background:var(--palette-neutral-191a1d)] [&_textarea]:[border:1px_solid_var(--palette-neutral-303236)] [&_textarea]:[font:inherit] min-[2000px]:[&_textarea]:[font-size:calc(12px_*_var(--app-font-scale))] [&_textarea::placeholder]:[color:var(--palette-neutral-64676e)] [&_textarea::placeholder]:[opacity:1] [&_textarea:focus]:[border-color:var(--palette-blue-6861d8)] [&_textarea:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&.form-field]:[display:grid] [&.form-field]:[min-width:0] [&.form-field]:[gap:5px] [&.form-field]:[font-size:calc(9px_*_var(--app-font-scale))] [&.form-field]:[color:var(--palette-neutral-aeb0b6)] min-[2000px]:[&.form-field]:[font-size:calc(11px_*_var(--app-font-scale))] [.new-client-form_&_input]:[height:32px]">
            <span className="form-field__label [&.form-field\_\_label]:[display:flex] [&.form-field\_\_label]:[min-height:12px] [&.form-field\_\_label]:[align-items:center] [&.form-field\_\_label]:[justify-content:space-between] [&.form-field\_\_label]:[gap:4px] [&.form-field\_\_label]:[font-size:calc(9px_*_var(--app-font-scale))] [&.form-field\_\_label]:[font-weight:600] [&.form-field\_\_label]:[color:var(--palette-neutral-babcc1)] min-[2000px]:[&.form-field\_\_label]:[font-size:calc(11px_*_var(--app-font-scale))] [.new-client-form_&]:[font-size:calc(9px_*_var(--app-font-scale))] [.new-client-form_&]:[letter-spacing:0.2px] [.new-client-form_&]:[color:var(--palette-neutral-8d929c)] [.new-client-form_&]:[text-transform:uppercase]">
              <span>Endereço de Entrega</span>
              {selectedClient && selectedClientAddresses.length > 1 && (
                <button
                  type="button"
                  className="cursor-pointer border-0 bg-transparent p-0 text-[calc(9px_*_var(--app-font-scale))] font-semibold text-[var(--palette-red-ff526d)] hover:underline"
                  onClick={() => setAddressPickerClient(selectedClient)}
                >
                  {deliveryAddress ? "Trocar endereço" : "Escolher endereço"}
                </button>
              )}
            </span>
            <input
              {...form.register("deliveryAddress")}
              type="text"
              readOnly
              className="cursor-default opacity-90"
              placeholder={
                selectedClient
                  ? "Selecione um endereço de entrega"
                  : "Preenchido automaticamente ao selecionar o cliente"
              }
              title="O endereço só pode ser alterado na aba Clientes."
              aria-label="Endereço de Entrega"
            />
            {form.formState.errors.deliveryAddress?.message && (
              <small role="alert">
                {form.formState.errors.deliveryAddress.message}
              </small>
            )}
          </label>

          <label className="form-field [&_input]:[height:30px] [&_input]:[width:100%] [&_input]:[min-width:0] [&_input]:[border-radius:5px] [&_input]:[padding:0_8px] [&_input]:[color:var(--palette-neutral-e0e1e4)] [&_input]:[background:var(--palette-neutral-191a1d)] [&_input]:[border:1px_solid_var(--palette-neutral-303236)] [&_input]:[font:inherit] min-[2000px]:[&_input]:[font-size:calc(12px_*_var(--app-font-scale))] [&_input::placeholder]:[color:var(--palette-neutral-64676e)] [&_input::placeholder]:[opacity:1] [&_input:focus]:[border-color:var(--palette-blue-6861d8)] [&_input:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_input[type='time']]:[color-scheme:dark] [&_select]:[height:30px] [&_select]:[width:100%] [&_select]:[min-width:0] [&_select]:[overflow:hidden] [&_select]:[border-radius:5px] [&_select]:[padding:0_8px] [&_select]:[text-overflow:ellipsis] [&_select]:[white-space:nowrap] [&_select]:[color:var(--palette-neutral-e0e1e4)] [&_select]:[color-scheme:dark] [&_select]:[background:var(--palette-neutral-191a1d)] [&_select]:[border:1px_solid_var(--palette-neutral-303236)] [&_select]:[font:inherit] min-[2000px]:[&_select]:[font-size:calc(12px_*_var(--app-font-scale))] [&_select:focus]:[border-color:var(--palette-blue-6861d8)] [&_select:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_textarea]:[min-height:38px] [&_textarea]:[width:100%] [&_textarea]:[min-width:0] [&_textarea]:[resize:vertical] [&_textarea]:[border-radius:5px] [&_textarea]:[padding:6px_8px] [&_textarea]:[line-height:1.45] [&_textarea]:[color:var(--palette-neutral-e0e1e4)] [&_textarea]:[background:var(--palette-neutral-191a1d)] [&_textarea]:[border:1px_solid_var(--palette-neutral-303236)] [&_textarea]:[font:inherit] min-[2000px]:[&_textarea]:[font-size:calc(12px_*_var(--app-font-scale))] [&_textarea::placeholder]:[color:var(--palette-neutral-64676e)] [&_textarea::placeholder]:[opacity:1] [&_textarea:focus]:[border-color:var(--palette-blue-6861d8)] [&_textarea:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&.form-field]:[display:grid] [&.form-field]:[min-width:0] [&.form-field]:[gap:5px] [&.form-field]:[font-size:calc(9px_*_var(--app-font-scale))] [&.form-field]:[color:var(--palette-neutral-aeb0b6)] min-[2000px]:[&.form-field]:[font-size:calc(11px_*_var(--app-font-scale))] [.new-client-form_&_input]:[height:32px]">
            <span className="form-field__label [&.form-field\_\_label]:[display:flex] [&.form-field\_\_label]:[min-height:12px] [&.form-field\_\_label]:[align-items:center] [&.form-field\_\_label]:[justify-content:space-between] [&.form-field\_\_label]:[gap:4px] [&.form-field\_\_label]:[font-size:calc(9px_*_var(--app-font-scale))] [&.form-field\_\_label]:[font-weight:600] [&.form-field\_\_label]:[color:var(--palette-neutral-babcc1)] min-[2000px]:[&.form-field\_\_label]:[font-size:calc(11px_*_var(--app-font-scale))] [.new-client-form_&]:[font-size:calc(9px_*_var(--app-font-scale))] [.new-client-form_&]:[letter-spacing:0.2px] [.new-client-form_&]:[color:var(--palette-neutral-8d929c)] [.new-client-form_&]:[text-transform:uppercase]">
              <span className="label-accent [&.label-accent]:[color:var(--palette-red-f05a70)]">
                Pratos
              </span>
            </span>
            <textarea
              rows={2}
              {...form.register("itemsText")}
              placeholder={
                "Ex: 2x Marmita Executiva (Picanha + Feijão Preto)\n1x Suco Natural de Laranja"
              }
            />
            {form.formState.errors.itemsText?.message && (
              <small role="alert">
                {form.formState.errors.itemsText.message}
              </small>
            )}
          </label>

          <label className="form-field [&_input]:[height:30px] [&_input]:[width:100%] [&_input]:[min-width:0] [&_input]:[border-radius:5px] [&_input]:[padding:0_8px] [&_input]:[color:var(--palette-neutral-e0e1e4)] [&_input]:[background:var(--palette-neutral-191a1d)] [&_input]:[border:1px_solid_var(--palette-neutral-303236)] [&_input]:[font:inherit] min-[2000px]:[&_input]:[font-size:calc(12px_*_var(--app-font-scale))] [&_input::placeholder]:[color:var(--palette-neutral-64676e)] [&_input::placeholder]:[opacity:1] [&_input:focus]:[border-color:var(--palette-blue-6861d8)] [&_input:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_input[type='time']]:[color-scheme:dark] [&_select]:[height:30px] [&_select]:[width:100%] [&_select]:[min-width:0] [&_select]:[overflow:hidden] [&_select]:[border-radius:5px] [&_select]:[padding:0_8px] [&_select]:[text-overflow:ellipsis] [&_select]:[white-space:nowrap] [&_select]:[color:var(--palette-neutral-e0e1e4)] [&_select]:[color-scheme:dark] [&_select]:[background:var(--palette-neutral-191a1d)] [&_select]:[border:1px_solid_var(--palette-neutral-303236)] [&_select]:[font:inherit] min-[2000px]:[&_select]:[font-size:calc(12px_*_var(--app-font-scale))] [&_select:focus]:[border-color:var(--palette-blue-6861d8)] [&_select:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_textarea]:[min-height:38px] [&_textarea]:[width:100%] [&_textarea]:[min-width:0] [&_textarea]:[resize:vertical] [&_textarea]:[border-radius:5px] [&_textarea]:[padding:6px_8px] [&_textarea]:[line-height:1.45] [&_textarea]:[color:var(--palette-neutral-e0e1e4)] [&_textarea]:[background:var(--palette-neutral-191a1d)] [&_textarea]:[border:1px_solid_var(--palette-neutral-303236)] [&_textarea]:[font:inherit] min-[2000px]:[&_textarea]:[font-size:calc(12px_*_var(--app-font-scale))] [&_textarea::placeholder]:[color:var(--palette-neutral-64676e)] [&_textarea::placeholder]:[opacity:1] [&_textarea:focus]:[border-color:var(--palette-blue-6861d8)] [&_textarea:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&.form-field]:[display:grid] [&.form-field]:[min-width:0] [&.form-field]:[gap:5px] [&.form-field]:[font-size:calc(9px_*_var(--app-font-scale))] [&.form-field]:[color:var(--palette-neutral-aeb0b6)] min-[2000px]:[&.form-field]:[font-size:calc(11px_*_var(--app-font-scale))] [.new-client-form_&_input]:[height:32px]">
            <span className="form-field__label [&.form-field\_\_label]:[display:flex] [&.form-field\_\_label]:[min-height:12px] [&.form-field\_\_label]:[align-items:center] [&.form-field\_\_label]:[justify-content:space-between] [&.form-field\_\_label]:[gap:4px] [&.form-field\_\_label]:[font-size:calc(9px_*_var(--app-font-scale))] [&.form-field\_\_label]:[font-weight:600] [&.form-field\_\_label]:[color:var(--palette-neutral-babcc1)] min-[2000px]:[&.form-field\_\_label]:[font-size:calc(11px_*_var(--app-font-scale))] [.new-client-form_&]:[font-size:calc(9px_*_var(--app-font-scale))] [.new-client-form_&]:[letter-spacing:0.2px] [.new-client-form_&]:[color:var(--palette-neutral-8d929c)] [.new-client-form_&]:[text-transform:uppercase]">
              ⓘ &nbsp;Observação
            </span>
            <input
              {...form.register("notes")}
              type="text"
              placeholder="Sem cebola, talher descartável, ponto da carne..."
            />
            {form.formState.errors.notes?.message && (
              <small role="alert">{form.formState.errors.notes.message}</small>
            )}
          </label>

          <div className="form-grid form-grid--details [&.form-grid]:[display:grid] [&.form-grid]:[grid-template-columns:repeat(2,_minmax(0,_1fr))] [&.form-grid]:[gap:12px] max-[680px]:[&.form-grid]:[gap:8px]">
            <label className="form-field [&_input]:[height:30px] [&_input]:[width:100%] [&_input]:[min-width:0] [&_input]:[border-radius:5px] [&_input]:[padding:0_8px] [&_input]:[color:var(--palette-neutral-e0e1e4)] [&_input]:[background:var(--palette-neutral-191a1d)] [&_input]:[border:1px_solid_var(--palette-neutral-303236)] [&_input]:[font:inherit] min-[2000px]:[&_input]:[font-size:calc(12px_*_var(--app-font-scale))] [&_input::placeholder]:[color:var(--palette-neutral-64676e)] [&_input::placeholder]:[opacity:1] [&_input:focus]:[border-color:var(--palette-blue-6861d8)] [&_input:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_input[type='time']]:[color-scheme:dark] [&_select]:[height:30px] [&_select]:[width:100%] [&_select]:[min-width:0] [&_select]:[overflow:hidden] [&_select]:[border-radius:5px] [&_select]:[padding:0_8px] [&_select]:[text-overflow:ellipsis] [&_select]:[white-space:nowrap] [&_select]:[color:var(--palette-neutral-e0e1e4)] [&_select]:[color-scheme:dark] [&_select]:[background:var(--palette-neutral-191a1d)] [&_select]:[border:1px_solid_var(--palette-neutral-303236)] [&_select]:[font:inherit] min-[2000px]:[&_select]:[font-size:calc(12px_*_var(--app-font-scale))] [&_select:focus]:[border-color:var(--palette-blue-6861d8)] [&_select:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_textarea]:[min-height:38px] [&_textarea]:[width:100%] [&_textarea]:[min-width:0] [&_textarea]:[resize:vertical] [&_textarea]:[border-radius:5px] [&_textarea]:[padding:6px_8px] [&_textarea]:[line-height:1.45] [&_textarea]:[color:var(--palette-neutral-e0e1e4)] [&_textarea]:[background:var(--palette-neutral-191a1d)] [&_textarea]:[border:1px_solid_var(--palette-neutral-303236)] [&_textarea]:[font:inherit] min-[2000px]:[&_textarea]:[font-size:calc(12px_*_var(--app-font-scale))] [&_textarea::placeholder]:[color:var(--palette-neutral-64676e)] [&_textarea::placeholder]:[opacity:1] [&_textarea:focus]:[border-color:var(--palette-blue-6861d8)] [&_textarea:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&.form-field]:[display:grid] [&.form-field]:[min-width:0] [&.form-field]:[gap:5px] [&.form-field]:[font-size:calc(9px_*_var(--app-font-scale))] [&.form-field]:[color:var(--palette-neutral-aeb0b6)] min-[2000px]:[&.form-field]:[font-size:calc(11px_*_var(--app-font-scale))] [.new-client-form_&_input]:[height:32px]">
              <span className="form-field__label [&.form-field\_\_label]:[display:flex] [&.form-field\_\_label]:[min-height:12px] [&.form-field\_\_label]:[align-items:center] [&.form-field\_\_label]:[justify-content:space-between] [&.form-field\_\_label]:[gap:4px] [&.form-field\_\_label]:[font-size:calc(9px_*_var(--app-font-scale))] [&.form-field\_\_label]:[font-weight:600] [&.form-field\_\_label]:[color:var(--palette-neutral-babcc1)] min-[2000px]:[&.form-field\_\_label]:[font-size:calc(11px_*_var(--app-font-scale))] [.new-client-form_&]:[font-size:calc(9px_*_var(--app-font-scale))] [.new-client-form_&]:[letter-spacing:0.2px] [.new-client-form_&]:[color:var(--palette-neutral-8d929c)] [.new-client-form_&]:[text-transform:uppercase]">
                <span className="label-accent label-accent--green [&.label-accent]:[color:var(--palette-red-f05a70)] [&.label-accent--green]:[color:var(--palette-green-53c99f)]">
                  Valor (R$)
                </span>
              </span>
              <input
                aria-label="Valor em reais"
                type="text"
                inputMode="numeric"
                placeholder="R$ 0,00"
                value={formatCurrencyInput(amountDigits)}
                onChange={(event) => {
                  const digits = event.currentTarget.value
                    .replace(/\D/g, "")
                    .slice(0, 15);
                  setAmountDigits(digits);
                  form.setValue("totalCents", Number(digits) || 0, {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                }}
              />
              {form.formState.errors.totalCents?.message && (
                <small role="alert">
                  {form.formState.errors.totalCents.message}
                </small>
              )}
            </label>

            <label className="form-field [&_input]:[height:30px] [&_input]:[width:100%] [&_input]:[min-width:0] [&_input]:[border-radius:5px] [&_input]:[padding:0_8px] [&_input]:[color:var(--palette-neutral-e0e1e4)] [&_input]:[background:var(--palette-neutral-191a1d)] [&_input]:[border:1px_solid_var(--palette-neutral-303236)] [&_input]:[font:inherit] min-[2000px]:[&_input]:[font-size:calc(12px_*_var(--app-font-scale))] [&_input::placeholder]:[color:var(--palette-neutral-64676e)] [&_input::placeholder]:[opacity:1] [&_input:focus]:[border-color:var(--palette-blue-6861d8)] [&_input:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_input[type='time']]:[color-scheme:dark] [&_select]:[height:30px] [&_select]:[width:100%] [&_select]:[min-width:0] [&_select]:[overflow:hidden] [&_select]:[border-radius:5px] [&_select]:[padding:0_8px] [&_select]:[text-overflow:ellipsis] [&_select]:[white-space:nowrap] [&_select]:[color:var(--palette-neutral-e0e1e4)] [&_select]:[color-scheme:dark] [&_select]:[background:var(--palette-neutral-191a1d)] [&_select]:[border:1px_solid_var(--palette-neutral-303236)] [&_select]:[font:inherit] min-[2000px]:[&_select]:[font-size:calc(12px_*_var(--app-font-scale))] [&_select:focus]:[border-color:var(--palette-blue-6861d8)] [&_select:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_textarea]:[min-height:38px] [&_textarea]:[width:100%] [&_textarea]:[min-width:0] [&_textarea]:[resize:vertical] [&_textarea]:[border-radius:5px] [&_textarea]:[padding:6px_8px] [&_textarea]:[line-height:1.45] [&_textarea]:[color:var(--palette-neutral-e0e1e4)] [&_textarea]:[background:var(--palette-neutral-191a1d)] [&_textarea]:[border:1px_solid_var(--palette-neutral-303236)] [&_textarea]:[font:inherit] min-[2000px]:[&_textarea]:[font-size:calc(12px_*_var(--app-font-scale))] [&_textarea::placeholder]:[color:var(--palette-neutral-64676e)] [&_textarea::placeholder]:[opacity:1] [&_textarea:focus]:[border-color:var(--palette-blue-6861d8)] [&_textarea:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&.form-field]:[display:grid] [&.form-field]:[min-width:0] [&.form-field]:[gap:5px] [&.form-field]:[font-size:calc(9px_*_var(--app-font-scale))] [&.form-field]:[color:var(--palette-neutral-aeb0b6)] min-[2000px]:[&.form-field]:[font-size:calc(11px_*_var(--app-font-scale))] [.new-client-form_&_input]:[height:32px]">
              <span className="form-field__label [&.form-field\_\_label]:[display:flex] [&.form-field\_\_label]:[min-height:12px] [&.form-field\_\_label]:[align-items:center] [&.form-field\_\_label]:[justify-content:space-between] [&.form-field\_\_label]:[gap:4px] [&.form-field\_\_label]:[font-size:calc(9px_*_var(--app-font-scale))] [&.form-field\_\_label]:[font-weight:600] [&.form-field\_\_label]:[color:var(--palette-neutral-babcc1)] min-[2000px]:[&.form-field\_\_label]:[font-size:calc(11px_*_var(--app-font-scale))] [.new-client-form_&]:[font-size:calc(9px_*_var(--app-font-scale))] [.new-client-form_&]:[letter-spacing:0.2px] [.new-client-form_&]:[color:var(--palette-neutral-8d929c)] [.new-client-form_&]:[text-transform:uppercase]">
                Forma de Pagamento
              </span>
              {paymentCondition === "fiado" ? (
                <input aria-label="Forma de pagamento" readOnly value="Fiado" />
              ) : (
                <select {...form.register("paymentMethod")}>
                  <option value="Pix">Pix</option>
                  <option value="Cartão">Cartão</option>
                  <option value="Dinheiro">Dinheiro</option>
                </select>
              )}
            </label>
          </div>

          <div className="form-grid form-grid--details [&.form-grid]:[display:grid] [&.form-grid]:[grid-template-columns:repeat(2,_minmax(0,_1fr))] [&.form-grid]:[gap:12px] max-[680px]:[&.form-grid]:[gap:8px]">
            <label className={ORDER_PAYMENT_FIELD_CLASS}>
              <span className={ORDER_PAYMENT_LABEL_CLASS}>
                Situação do pagamento
              </span>
              <select
                {...form.register("paymentCondition", {
                  onChange: () => {
                    void form.trigger("paidCents");
                  },
                })}
              >
                <option value="full">Pago totalmente</option>
                <option value="fiado">Fiado</option>
                <option value="other">Pago outro valor</option>
              </select>
              {form.formState.errors.paymentCondition?.message && (
                <small role="alert">
                  {form.formState.errors.paymentCondition.message}
                </small>
              )}
            </label>

            <label className={ORDER_PAYMENT_FIELD_CLASS}>
              <span className={ORDER_PAYMENT_LABEL_CLASS}>Valor recebido</span>
              {paymentCondition === "fiado" ? (
                <>
                  <input aria-label="Valor recebido" readOnly value="R$ 0,00" />
                  <small>O valor total ficará como dívida do cliente.</small>
                </>
              ) : paymentCondition === "full" ? (
                <input
                  aria-label="Valor recebido"
                  readOnly
                  value={formatCurrencyInput(
                    String(form.getValues("totalCents")),
                  )}
                />
              ) : (
                <>
                  <input
                    aria-label="Valor recebido"
                    type="text"
                    inputMode="numeric"
                    placeholder="R$ 0,00"
                    value={formatCurrencyInput(paidAmountDigits)}
                    onChange={(event) => {
                      const digits = event.currentTarget.value
                        .replace(/\D/g, "")
                        .slice(0, 15);
                      setPaidAmountDigits(digits);
                      form.setValue("paidCents", Number(digits) || 0, {
                        shouldDirty: true,
                        shouldValidate: true,
                      });
                    }}
                  />
                  <small>
                    Valor menor gera dívida; valor maior gera saldo para o
                    cliente.
                  </small>
                </>
              )}
              {form.formState.errors.paidCents?.message && (
                <small role="alert">
                  {form.formState.errors.paidCents.message}
                </small>
              )}
            </label>
          </div>

          {mutationError && (
            <p
              className="form-message [&.form-message]:[margin:-2px_0_0] [&.form-message]:[font-size:calc(9px_*_var(--app-font-scale))] [&.form-message]:[color:var(--palette-amber-e3b962)]"
              role="alert"
            >
              {mutationError.message}
            </p>
          )}
          {actionError && (
            <p
              className="form-message [&.form-message]:[margin:-2px_0_0] [&.form-message]:[font-size:calc(9px_*_var(--app-font-scale))] [&.form-message]:[color:var(--palette-amber-e3b962)]"
              role="alert"
            >
              {actionError}
            </p>
          )}

          <footer className="new-order-form__footer [&_button]:[min-height:30px] [&_button]:[cursor:pointer] [&_button]:[border-radius:5px] [&_button]:[font-size:calc(9px_*_var(--app-font-scale))] [&_button]:[font-weight:700] [&_button]:[border:0] [&.new-order-form\_\_footer]:[margin-top:2px] [&.new-order-form\_\_footer]:[display:grid] [&.new-order-form\_\_footer]:[grid-template-columns:1fr] [&.new-order-form\_\_footer]:[align-items:center] [&.new-order-form\_\_footer]:[gap:7px] [&.new-order-form\_\_footer]:[padding-top:9px] [&.new-order-form\_\_footer]:[border-top:1px_solid_var(--palette-neutral-2e2f32)] [.new-client-form_&]:[margin-top:1px] [.new-client-form_&]:[grid-template-columns:auto_auto] [.new-client-form_&]:[justify-content:end] [.new-client-form_&]:[gap:8px]">
            <div className="[display:flex] [align-items:center] [justify-content:space-between] [gap:8px]">
              {order && (
                <button
                  className="client-details-delete [&.client-details-delete]:[padding:0_10px] [&.client-details-delete]:[color:var(--palette-red-ff526d)] [&.client-details-delete]:[background:var(--palette-pink-3b2029)] [&.client-details-delete]:[border:1px_solid_var(--palette-red-59303a)] [&:disabled]:[cursor:wait] [&:disabled]:[opacity:0.6]"
                  type="button"
                  disabled={isBusy}
                  onClick={handleDeleteOrder}
                >
                  {isDeleting ? "Excluindo..." : "Excluir pedido"}
                </button>
              )}
              <div className="[margin-left:auto] [display:flex] [align-items:center] [justify-content:flex-end] [gap:8px]">
                <button
                  className="form-cancel [&.form-cancel]:[justify-self:end] [&.form-cancel]:[padding:0_10px] [&.form-cancel]:[color:var(--palette-neutral-a4a6ac)] [&.form-cancel]:[background:transparent] min-[2000px]:[&.form-cancel]:[font-size:calc(11px_*_var(--app-font-scale))] [&:hover]:[color:white]"
                  type="button"
                  onClick={onClose}
                >
                  Cancelar
                </button>
                <button
                  className="form-submit [&_span]:[margin-right:5px] [&_span]:[color:var(--palette-neutral-ffffff)] [&.form-submit]:[padding:0_12px] [&.form-submit]:[color:white] [&.form-submit]:[box-shadow:0_3px_10px_var(--palette-rgb-255-40-81-alpha-18)] [&.form-submit]:[background:var(--palette-red-ff2851)] min-[2000px]:[&.form-submit]:[font-size:calc(11px_*_var(--app-font-scale))] [&:hover]:[background:var(--palette-red-ff4164)] [.new-client-form_&]:[min-width:110px]"
                  type="submit"
                  disabled={
                    isBusy ||
                    savedKitchenMessage !== null ||
                    clientsQuery.isLoading ||
                    clients.length === 0
                  }
                >
                  {isSaving
                    ? "Salvando..."
                    : order
                      ? "Salvar alterações"
                      : "Salvar"}
                </button>
              </div>
            </div>
            <button
              className="form-send-whatsapp [&.form-send-whatsapp]:[color:var(--palette-green-55d0a6)] [&.form-send-whatsapp]:[background:var(--palette-green-164638)] [&:hover]:[background:var(--palette-green-1d5a48)]"
              type="button"
              onClick={handleSaveAndSend}
              disabled={
                isBusy || clientsQuery.isLoading || clients.length === 0
              }
            >
              {isOpeningWhatsApp
                ? "Abrindo WhatsApp..."
                : savedKitchenMessage
                  ? "Tentar abrir WhatsApp novamente"
                  : "Salvar e enviar para cozinha"}
            </button>
          </footer>
        </form>
      </section>
      {pendingBalanceConfirmation &&
        (() => {
          const { values, sendToKitchen, client } = pendingBalanceConfirmation;
          const discountCents = Math.min(
            client.balanceCents,
            values.totalCents,
          );
          const remainingTotalCents = values.totalCents - discountCents;
          const remainingBalanceCents = client.balanceCents - discountCents;

          return (
            <div
              className="modal-backdrop [&.modal-backdrop]:[position:fixed] [&.modal-backdrop]:[inset:0] [&.modal-backdrop]:[z-index:20] [&.modal-backdrop]:[display:grid] [&.modal-backdrop]:[place-items:center] [&.modal-backdrop]:[padding:20px] [&.modal-backdrop]:[backdrop-filter:blur(4px)] [&.modal-backdrop]:[background:var(--palette-rgb-0-0-0-alpha-76)] max-[680px]:[&.modal-backdrop]:[padding:12px]"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                  setPendingBalanceConfirmation(null);
                }
              }}
            >
              <section
                className="client-alert-card [&.client-alert-card]:[width:min(100%,_420px)] [&.client-alert-card]:[border-radius:10px] [&.client-alert-card]:[padding:20px] [&.client-alert-card]:[color:var(--palette-neutral-d7d8db)] [&.client-alert-card]:[box-shadow:0_24px_80px_var(--palette-rgb-0-0-0-alpha-55)] [&.client-alert-card]:[background:var(--palette-neutral-1e1f22)] [&.client-alert-card]:[border:1px_solid_var(--palette-neutral-2c2d30)]"
                role="dialog"
                aria-modal="true"
                aria-labelledby="use-balance-title"
                aria-describedby="use-balance-description"
              >
                <h2
                  id="use-balance-title"
                  className="[margin:0] [font-size:calc(14px_*_var(--app-font-scale))] [font-weight:700] [color:var(--palette-neutral-f0f0f2)]"
                >
                  Usar saldo na casa?
                </h2>
                <p
                  id="use-balance-description"
                  className="[margin:8px_0_14px] [font-size:calc(11px_*_var(--app-font-scale))] [line-height:1.5] [color:var(--palette-neutral-b7bac1)]"
                >
                  O cliente <strong>{client.name}</strong> tem saldo disponível.
                  Deseja descontar esse saldo do valor deste pedido?
                </p>

                <div className="grid gap-2 rounded-[8px] border border-[var(--palette-neutral-2c2e31)] bg-[var(--palette-neutral-191a1d)] p-3 text-[calc(10px_*_var(--app-font-scale))]">
                  <div className="flex items-center justify-between gap-2 text-[var(--palette-neutral-b7bac1)]">
                    <span>Valor do pedido</span>
                    <strong className="text-[var(--palette-neutral-e6e7e9)]">
                      {formatCentsToBRL(values.totalCents)}
                    </strong>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[var(--palette-neutral-b7bac1)]">
                    <span>Desconto do saldo</span>
                    <strong className="text-[var(--palette-green-55d0a6)]">
                      - {formatCentsToBRL(discountCents)}
                    </strong>
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-2 border-t border-[var(--palette-neutral-2c2e31)] pt-2 text-[calc(11px_*_var(--app-font-scale))]">
                    <span className="font-semibold text-[var(--palette-neutral-e6e7e9)]">
                      Valor restante do pedido
                    </span>
                    <strong className="text-[var(--palette-neutral-f0f0f2)]">
                      {formatCentsToBRL(remainingTotalCents)}
                    </strong>
                  </div>
                  {remainingBalanceCents > 0 && (
                    <small className="text-[calc(9px_*_var(--app-font-scale))] text-[var(--palette-neutral-969aa3)]">
                      Saldo restante do cliente após o pedido:{" "}
                      {formatCentsToBRL(remainingBalanceCents)}
                    </small>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                  <button
                    className="form-cancel [min-height:30px] [cursor:pointer] [border-radius:5px] [padding:0_10px] [font-size:calc(10px_*_var(--app-font-scale))] [font-weight:700] [color:var(--palette-neutral-a4a6ac)] [background:transparent] [border:0] [&:hover]:[color:white]"
                    type="button"
                    disabled={isBusy}
                    onClick={() => setPendingBalanceConfirmation(null)}
                  >
                    Cancelar
                  </button>
                  <button
                    className="[min-height:30px] [cursor:pointer] [border-radius:5px] [padding:0_12px] [font-size:calc(10px_*_var(--app-font-scale))] [font-weight:700] [color:var(--palette-neutral-e0e1e4)] [background:var(--palette-neutral-292b2f)] [border:1px_solid_var(--palette-neutral-34363a)] [&:hover]:[background:var(--palette-neutral-303236)]"
                    type="button"
                    disabled={isBusy}
                    onClick={() =>
                      persistOrder(values, client, sendToKitchen, false)
                    }
                  >
                    Não descontar
                  </button>
                  <button
                    className="[min-height:30px] [cursor:pointer] [border-radius:5px] [padding:0_12px] [font-size:calc(10px_*_var(--app-font-scale))] [font-weight:700] [color:var(--palette-green-55d0a6)] [background:var(--palette-green-164638)] [border:0] [&:hover]:[background:var(--palette-green-1d5a48)]"
                    type="button"
                    autoFocus
                    disabled={isBusy}
                    onClick={() =>
                      persistOrder(values, client, sendToKitchen, true)
                    }
                  >
                    Descontar {formatCentsToBRL(discountCents)}
                  </button>
                </div>
              </section>
            </div>
          );
        })()}
      {addressPickerClient && pickerAddresses.length > 1 && (
        <div
          className="modal-backdrop [&.modal-backdrop]:[position:fixed] [&.modal-backdrop]:[inset:0] [&.modal-backdrop]:[z-index:20] [&.modal-backdrop]:[display:grid] [&.modal-backdrop]:[place-items:center] [&.modal-backdrop]:[padding:20px] [&.modal-backdrop]:[backdrop-filter:blur(4px)] [&.modal-backdrop]:[background:var(--palette-rgb-0-0-0-alpha-76)] max-[680px]:[&.modal-backdrop]:[padding:12px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setAddressPickerClient(null);
            }
          }}
        >
          <section
            className="client-alert-card [&.client-alert-card]:[width:min(100%,_420px)] [&.client-alert-card]:[border-radius:10px] [&.client-alert-card]:[padding:20px] [&.client-alert-card]:[color:var(--palette-neutral-d7d8db)] [&.client-alert-card]:[box-shadow:0_24px_80px_var(--palette-rgb-0-0-0-alpha-55)] [&.client-alert-card]:[background:var(--palette-neutral-1e1f22)] [&.client-alert-card]:[border:1px_solid_var(--palette-neutral-2c2d30)]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delivery-address-picker-title"
            aria-describedby="delivery-address-picker-description"
          >
            <h2
              id="delivery-address-picker-title"
              className="[margin:0] [font-size:calc(14px_*_var(--app-font-scale))] [font-weight:700] [color:var(--palette-neutral-f0f0f2)]"
            >
              Qual endereço para entrega?
            </h2>
            <p
              id="delivery-address-picker-description"
              className="[margin:8px_0_14px] [font-size:calc(11px_*_var(--app-font-scale))] [line-height:1.5] [color:var(--palette-neutral-b7bac1)]"
            >
              O cliente <strong>{addressPickerClient.name}</strong> possui{" "}
              {pickerAddresses.length} endereços cadastrados. Selecione onde o
              pedido deve ser entregue:
            </p>
            <div className="grid gap-2">
              {pickerAddresses.map((address, index) => {
                const isSelected = deliveryAddress === address;
                return (
                  <button
                    key={`${address}-${index}`}
                    type="button"
                    autoFocus={index === 0}
                    onClick={() => handleSelectDeliveryAddress(address)}
                    className={
                      isSelected
                        ? "grid w-full cursor-pointer gap-1 rounded-[7px] border border-[var(--palette-red-ff2851)] bg-[var(--palette-pink-3b2029)] px-3 py-2.5 text-left transition-colors"
                        : "grid w-full cursor-pointer gap-1 rounded-[7px] border border-[var(--palette-neutral-303236)] bg-[var(--palette-neutral-191a1d)] px-3 py-2.5 text-left transition-colors hover:border-[var(--palette-red-ff526d)] hover:bg-[var(--palette-neutral-242629)]"
                    }
                  >
                    <span className="text-[calc(9px_*_var(--app-font-scale))] font-bold tracking-[0.2px] text-[var(--palette-red-ff6a80)] uppercase">
                      {index === 0
                        ? "Endereço principal"
                        : pickerAddresses.length > 2
                          ? `Endereço adicional ${index}`
                          : "Endereço adicional"}
                    </span>
                    <strong className="text-[calc(11px_*_var(--app-font-scale))] font-semibold text-[var(--palette-neutral-f0f0f2)]">
                      {address}
                    </strong>
                  </button>
                );
              })}
            </div>
            <div className="mt-4 flex justify-end">
              <button
                className="form-cancel [min-height:30px] [cursor:pointer] [border-radius:5px] [padding:0_12px] [font-size:calc(10px_*_var(--app-font-scale))] [font-weight:700] [color:var(--palette-neutral-a4a6ac)] [background:transparent] [border:0] [&:hover]:[color:white]"
                type="button"
                onClick={() => setAddressPickerClient(null)}
              >
                Cancelar
              </button>
            </div>
          </section>
        </div>
      )}
      {showUnregisteredClientAlert && (
        <div
          className="modal-backdrop [&.modal-backdrop]:[position:fixed] [&.modal-backdrop]:[inset:0] [&.modal-backdrop]:[z-index:20] [&.modal-backdrop]:[display:grid] [&.modal-backdrop]:[place-items:center] [&.modal-backdrop]:[padding:20px] [&.modal-backdrop]:[backdrop-filter:blur(4px)] [&.modal-backdrop]:[background:var(--palette-rgb-0-0-0-alpha-76)] max-[680px]:[&.modal-backdrop]:[padding:12px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowUnregisteredClientAlert(false);
            }
          }}
        >
          <section
            className="client-alert-card [&.client-alert-card]:[width:min(100%,_360px)] [&.client-alert-card]:[border-radius:10px] [&.client-alert-card]:[padding:20px] [&.client-alert-card]:[color:var(--palette-neutral-d7d8db)] [&.client-alert-card]:[box-shadow:0_24px_80px_var(--palette-rgb-0-0-0-alpha-55)] [&.client-alert-card]:[background:var(--palette-neutral-1e1f22)] [&.client-alert-card]:[border:1px_solid_var(--palette-neutral-2c2d30)]"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="unregistered-client-title"
            aria-describedby="unregistered-client-description"
          >
            <h2
              id="unregistered-client-title"
              className="[margin:0] [font-size:calc(14px_*_var(--app-font-scale))] [font-weight:700] [color:var(--palette-neutral-f0f0f2)]"
            >
              Cliente não cadastrado
            </h2>
            <p
              id="unregistered-client-description"
              className="[margin:8px_0_16px] [font-size:calc(11px_*_var(--app-font-scale))] [line-height:1.5] [color:var(--palette-neutral-b7bac1)]"
            >
              Apenas clientes cadastrados podem fazer um pedido.
            </p>
            <button
              className="form-submit [&_span]:[margin-right:5px] [&_span]:[color:var(--palette-neutral-ffffff)] [&.form-submit]:[min-height:30px] [&.form-submit]:[cursor:pointer] [&.form-submit]:[border-radius:5px] [&.form-submit]:[padding:0_12px] [&.form-submit]:[font-size:calc(10px_*_var(--app-font-scale))] [&.form-submit]:[font-weight:700] [&.form-submit]:[color:white] [&.form-submit]:[background:var(--palette-red-ff2851)] [&.form-submit]:[border:0] [&:hover]:[background:var(--palette-red-ff4164)]"
              type="button"
              autoFocus
              onClick={() => setShowUnregisteredClientAlert(false)}
            >
              Entendi
            </button>
          </section>
        </div>
      )}
    </div>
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
