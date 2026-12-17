import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { NavIcon } from "../../../components/icons/navigation-icons";
import { openWhatsAppOrderMessage } from "../../../lib/tauri/whatsapp";
import { getClientAddresses } from "../../../lib/utils/address";
import { formatCentsToBRL } from "../../../lib/utils/currency";
import { useClients } from "../../clients/hooks/use-clients";
import type { Client } from "../../clients/schemas/client";
import { useAppSettings } from "../../settings/hooks/use-settings";
import {
  useCreateOrder,
  useDeleteOrder,
  useUpdateOrder,
} from "../hooks/use-orders";
import {
  CreateOrderFormSchema,
  type CreateOrderFormValues,
  type Order,
} from "../schemas/order";

const ORDER_FIELD_CLASS =
  "form-field [&_input]:[height:30px] [&_input]:[width:100%] [&_input]:[min-width:0] [&_input]:[border-radius:5px] [&_input]:[padding:0_8px] [&_input]:[color:var(--palette-neutral-e0e1e4)] [&_input]:[background:var(--palette-neutral-191a1d)] [&_input]:[border:1px_solid_var(--palette-neutral-303236)] [&_input]:[font:inherit] min-[2000px]:[&_input]:[font-size:calc(12px_*_var(--app-font-scale))] [&_input::placeholder]:[color:var(--palette-neutral-64676e)] [&_input::placeholder]:[opacity:1] [&_input:focus]:[border-color:var(--palette-blue-6861d8)] [&_input:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_input[type='date']]:[color-scheme:dark] [&_input[type='time']]:[color-scheme:dark] [&_select]:[height:30px] [&_select]:[width:100%] [&_select]:[min-width:0] [&_select]:[overflow:hidden] [&_select]:[border-radius:5px] [&_select]:[padding:0_8px] [&_select]:[text-overflow:ellipsis] [&_select]:[white-space:nowrap] [&_select]:[color:var(--palette-neutral-e0e1e4)] [&_select]:[color-scheme:dark] [&_select]:[background:var(--palette-neutral-191a1d)] [&_select]:[border:1px_solid_var(--palette-neutral-303236)] [&_select]:[font:inherit] min-[2000px]:[&_select]:[font-size:calc(12px_*_var(--app-font-scale))] [&_select:focus]:[border-color:var(--palette-blue-6861d8)] [&_select:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_textarea]:[min-height:38px] [&_textarea]:[width:100%] [&_textarea]:[min-width:0] [&_textarea]:[resize:vertical] [&_textarea]:[border-radius:5px] [&_textarea]:[padding:6px_8px] [&_textarea]:[line-height:1.45] [&_textarea]:[color:var(--palette-neutral-e0e1e4)] [&_textarea]:[background:var(--palette-neutral-191a1d)] [&_textarea]:[border:1px_solid_var(--palette-neutral-303236)] [&_textarea]:[font:inherit] min-[2000px]:[&_textarea]:[font-size:calc(12px_*_var(--app-font-scale))] [&_textarea::placeholder]:[color:var(--palette-neutral-64676e)] [&_textarea::placeholder]:[opacity:1] [&_textarea:focus]:[border-color:var(--palette-blue-6861d8)] [&_textarea:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&.form-field]:[display:grid] [&.form-field]:[min-width:0] [&.form-field]:[gap:5px] [&.form-field]:[font-size:calc(9px_*_var(--app-font-scale))] [&.form-field]:[color:var(--palette-neutral-aeb0b6)] min-[2000px]:[&.form-field]:[font-size:calc(11px_*_var(--app-font-scale))] [.new-client-form_&_input]:[height:32px]";
const ORDER_LABEL_CLASS =
  "form-field__label [&.form-field\\_\\_label]:[display:flex] [&.form-field\\_\\_label]:[min-height:12px] [&.form-field\\_\\_label]:[align-items:center] [&.form-field\\_\\_label]:[justify-content:space-between] [&.form-field\\_\\_label]:[gap:4px] [&.form-field\\_\\_label]:[font-size:calc(9px_*_var(--app-font-scale))] [&.form-field\\_\\_label]:[font-weight:600] [&.form-field\\_\\_label]:[color:var(--palette-neutral-babcc1)] min-[2000px]:[&.form-field\\_\\_label]:[font-size:calc(11px_*_var(--app-font-scale))] [.new-client-form_&]:[font-size:calc(9px_*_var(--app-font-scale))] [.new-client-form_&]:[letter-spacing:0.2px] [.new-client-form_&]:[color:var(--palette-neutral-8d929c)] [.new-client-form_&]:[text-transform:uppercase]";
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

export type OrderModalProps = {
  order?: Order;
  dateKey: string;
  initialClient?: Client;
  allowCustomOrderDate?: boolean;
  onClose: () => void;
};

export function OrderModal({
  order,
  dateKey,
  initialClient,
  allowCustomOrderDate = false,
  onClose,
}: OrderModalProps) {
  const initialClientAddresses = initialClient
    ? getClientAddresses(initialClient)
    : [];
  const [amountDigits, setAmountDigits] = useState(() =>
    order ? String(order.totalCents) : "",
  );
  const [paidAmountDigits, setPaidAmountDigits] = useState(() =>
    order && order.paidCents > 0 ? String(order.paidCents) : "",
  );
  const [clientSearch, setClientSearch] = useState(
    order?.customer ?? initialClient?.name ?? "",
  );
  const [addressPickerClient, setAddressPickerClient] = useState<Client | null>(
    () =>
      !order && initialClient && initialClientAddresses.length > 1
        ? initialClient
        : null,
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
      clientId: order
        ? String(order.clientId)
        : initialClient
          ? String(initialClient.id)
          : "",
      deliveryAddress:
        order?.address ??
        (initialClient && initialClientAddresses.length <= 1
          ? (initialClientAddresses[0] ?? "")
          : ""),
      itemsText: order?.items.join("\n") ?? "",
      notes: order?.notes ?? "",
      deliveryTime: order?.deliveryTime ?? getDefaultDeliveryTime(),
      orderDate: dateKey,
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
    clients.find((client) => String(client.id) === selectedClientId) ??
    (initialClient && String(initialClient.id) === selectedClientId
      ? initialClient
      : null);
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
    client: Client,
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
      ? Math.min(client.balanceCents, values.totalCents)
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
      ...(allowCustomOrderDate && values.orderDate
        ? { orderDate: values.orderDate }
        : {}),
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
        client,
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

    if (allowCustomOrderDate && !values.orderDate) {
      form.setError("orderDate", {
        type: "manual",
        message: "Informe a data do pedido",
      });
      return;
    }

    const matchingClient =
      clients.find((client) => String(client.id) === values.clientId) ??
      (initialClient && String(initialClient.id) === values.clientId
        ? initialClient
        : undefined);

    if (!matchingClient) {
      setShowUnregisteredClientAlert(true);
      form.setError("clientId", {
        type: "manual",
        message: "Apenas clientes cadastrados podem fazer um pedido.",
      });
      return;
    }

    if (matchingClient.balanceCents > 0 && values.totalCents > 0) {
      setPendingBalanceConfirmation({
        values,
        sendToKitchen,
        client: matchingClient,
      });
      return;
    }

    persistOrder(values, matchingClient, sendToKitchen, false);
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
            {allowCustomOrderDate ? (
              <label className={`${ORDER_FIELD_CLASS} form-field--time`}>
                <span className={ORDER_LABEL_CLASS}>
                  <span className="label-accent [&.label-accent]:[color:var(--palette-red-f05a70)]">
                    Data do Pedido
                  </span>
                </span>
                <input
                  type="date"
                  {...form.register("orderDate")}
                  aria-label="Data do Pedido"
                />
                {form.formState.errors.orderDate?.message && (
                  <small role="alert">
                    {form.formState.errors.orderDate.message}
                  </small>
                )}
              </label>
            ) : (
              <div className={`${ORDER_FIELD_CLASS} form-field--time`}>
                <span className={ORDER_LABEL_CLASS}>
                  <span>◷ &nbsp;Horário do Pedido</span>
                </span>
                <span className="time-field [&_small]:[text-align:right] [&_small]:[font-size:calc(8px_*_var(--app-font-scale))] [&_small]:[color:var(--palette-neutral-85878d)] min-[2000px]:[&_small]:[font-size:calc(11px_*_var(--app-font-scale))] [&_strong]:[font-size:calc(11px_*_var(--app-font-scale))] [&_strong]:[color:var(--palette-neutral-e6e7e9)] min-[2000px]:[&_strong]:[font-size:calc(12px_*_var(--app-font-scale))] [&.time-field]:[display:flex] [&.time-field]:[min-height:34px] [&.time-field]:[width:100%] [&.time-field]:[min-width:0] [&.time-field]:[align-items:center] [&.time-field]:[justify-content:space-between] [&.time-field]:[gap:4px] [&.time-field]:[border-radius:5px] [&.time-field]:[padding:0_8px] [&.time-field]:[color:var(--palette-neutral-e0e1e4)] [&.time-field]:[background:var(--palette-neutral-191a1d)] [&.time-field]:[border:1px_solid_var(--palette-neutral-303236)] [&.time-field]:[font:inherit]">
                  <strong>{currentTime}</strong>
                  <small>Horário atual do sistema</small>
                </span>
              </div>
            )}

            <div className={`${ORDER_FIELD_CLASS} form-field--time`}>
              <span className={ORDER_LABEL_CLASS}>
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

          <label className={ORDER_FIELD_CLASS}>
            <span className={ORDER_LABEL_CLASS}>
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

          <label className={ORDER_FIELD_CLASS}>
            <span className={ORDER_LABEL_CLASS}>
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

          <label className={ORDER_FIELD_CLASS}>
            <span className={ORDER_LABEL_CLASS}>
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

          <label className={ORDER_FIELD_CLASS}>
            <span className={ORDER_LABEL_CLASS}>ⓘ &nbsp;Observação</span>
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
            <label className={ORDER_FIELD_CLASS}>
              <span className={ORDER_LABEL_CLASS}>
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

            <label className={ORDER_FIELD_CLASS}>
              <span className={ORDER_LABEL_CLASS}>Forma de Pagamento</span>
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
