import { zodResolver } from "@hookform/resolvers/zod";
import { isTauri } from "@tauri-apps/api/core";
import { useEffect, useRef, useState } from "react";
import {
  type FieldErrors,
  useFieldArray,
  useForm,
  type UseFormRegister,
  useWatch,
} from "react-hook-form";

import { ErrorMessage } from "../../components/error-message";
import { NavIcon } from "../../components/icons/navigation-icons";
import {
  useClients,
  useCreateClient,
  useDeleteClient,
  useUpdateClient,
  useUpdateClientOrderPayment,
} from "../../features/clients/hooks/use-clients";
import {
  type Client,
  type ClientFilter,
  type ClientOrder,
  NewClientFormSchema,
  type NewClientFormValues,
  type NewClientInput,
} from "../../features/clients/schemas/client";
import { OrderModal } from "../../features/orders/components/order-modal";
import { useCurrentOrderDate } from "../../features/orders/hooks/use-orders";
import {
  formatClientAddress,
  parseClientAddress,
} from "../../lib/utils/address";
import {
  normalizeClientName,
  normalizePhoneForComparison,
} from "../../lib/utils/client-identity";
import { formatCentsToBRL } from "../../lib/utils/currency";
import { formatBrazilianPhoneInput } from "../../lib/utils/phone";

const CLIENT_ADDRESS_FIELD_CLASS =
  "form-field [&_input]:[height:32px] [&_input]:[width:100%] [&_input]:[min-width:0] [&_input]:[border-radius:5px] [&_input]:[padding:0_8px] [&_input]:[color:var(--palette-neutral-e0e1e4)] [&_input]:[background:var(--palette-neutral-191a1d)] [&_input]:[border:1px_solid_var(--palette-neutral-303236)] [&_input]:[font:inherit] [&_input::placeholder]:[color:var(--palette-neutral-64676e)] [&_input::placeholder]:[opacity:1] [&_input:focus]:[border-color:var(--palette-blue-6861d8)] [&_input:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&.form-field]:[display:grid] [&.form-field]:[min-width:0] [&.form-field]:[gap:5px] [&.form-field]:[font-size:calc(9px_*_var(--app-font-scale))] [&.form-field]:[color:var(--palette-neutral-aeb0b6)] min-[2000px]:[&_input]:[font-size:calc(12px_*_var(--app-font-scale))] min-[2000px]:[&.form-field]:[font-size:calc(11px_*_var(--app-font-scale))]";
const CLIENT_ADDRESS_LABEL_CLASS =
  "form-field__label [&.form-field\\_\\_label]:[display:flex] [&.form-field\\_\\_label]:[min-height:12px] [&.form-field\\_\\_label]:[align-items:center] [&.form-field\\_\\_label]:[justify-content:space-between] [&.form-field\\_\\_label]:[gap:4px] [&.form-field\\_\\_label]:[font-size:calc(9px_*_var(--app-font-scale))] [&.form-field\\_\\_label]:[font-weight:600] [&.form-field\\_\\_label]:[color:var(--palette-neutral-babcc1)] min-[2000px]:[&.form-field\\_\\_label]:[font-size:calc(11px_*_var(--app-font-scale))] [.new-client-form_&]:[font-size:calc(9px_*_var(--app-font-scale))] [.new-client-form_&]:[letter-spacing:0.2px] [.new-client-form_&]:[color:var(--palette-neutral-8d929c)] [.new-client-form_&]:[text-transform:uppercase]";
const CLIENT_SUGGESTIONS_CLASS =
  "client-suggestions [&.client-suggestions]:[display:grid] [&.client-suggestions]:[gap:5px] [&.client-suggestions]:[border-radius:6px] [&.client-suggestions]:[padding:7px_8px] [&.client-suggestions]:[background:var(--palette-neutral-191a1d)] [&.client-suggestions]:[border:1px_solid_var(--palette-neutral-303236)] [&_p]:[margin:0] [&_p]:[font-size:calc(8px_*_var(--app-font-scale))] [&_p]:[font-weight:600] [&_p]:[color:var(--palette-red-ff5260)] [&_ul]:[display:grid] [&_ul]:[gap:3px] [&_ul]:[margin:0] [&_ul]:[padding:0] [&_ul]:[list-style:none] [&_li]:[display:flex] [&_li]:[align-items:center] [&_li]:[justify-content:space-between] [&_li]:[gap:8px] [&_li]:[font-size:calc(8px_*_var(--app-font-scale))] [&_li]:[color:var(--palette-neutral-babcc1)] [&_li_strong]:[font-weight:600] [&_li_span]:[color:var(--palette-neutral-858992)]";

function SearchIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="8.5" cy="8.5" r="5.5" />
      <path d="m13 13 4 4" />
    </svg>
  );
}

function TrendIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="m3 13 5-5 3 3 6-7M12 4h5v5" />
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="7" />
      <path d="M10 6v4M10 13.5v.1" />
    </svg>
  );
}

export function ClientsPage() {
  const isTauriRuntime = isTauri();
  const clientsQuery = useClients(isTauriRuntime);
  const createClientMutation = useCreateClient();
  const deleteClientMutation = useDeleteClient();
  const updateClientMutation = useUpdateClient();
  const updatePaymentMutation = useUpdateClientOrderPayment();
  const clients = clientsQuery.data ?? [];
  const clientsErrorMessage = !isTauriRuntime
    ? "A página de clientes usa o SQLite local do Tauri. Abra o aplicativo desktop para acessar os dados."
    : clientsQuery.isError
      ? clientsQuery.error.message
      : null;
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<ClientFilter>("all");
  const [isNewClientOpen, setIsNewClientOpen] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState<number | null>(null);
  const [isClientOrdersOpen, setIsClientOrdersOpen] = useState(false);
  const [isEditingClient, setIsEditingClient] = useState(false);
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const currentOrderDate = useCurrentOrderDate();
  const selectedClient =
    clients.find((client) => client.id === selectedClientId) ?? null;
  const clientsWithBalance = clients.filter(
    (client) => client.balanceCents > 0,
  ).length;
  const clientsWithDebt = clients.filter(
    (client) => client.debtCents > 0,
  ).length;
  const normalizedSearch = search.trim().toLocaleLowerCase("pt-BR");
  const filteredClients = clients.filter((client) => {
    const matchesSearch = [
      client.name,
      client.phone,
      client.address,
      ...(client.additionalPhones ?? []),
      ...(client.additionalAddresses ?? []),
    ].some((value) =>
      value.toLocaleLowerCase("pt-BR").includes(normalizedSearch),
    );
    const matchesFilter =
      filter === "all" ||
      (filter === "balance" && client.balanceCents > 0) ||
      (filter === "debt" && client.debtCents > 0);

    return matchesSearch && matchesFilter;
  });

  const closeClientDetails = () => {
    deleteClientMutation.reset();
    setSelectedClientId(null);
    setIsClientOrdersOpen(false);
    setIsEditingClient(false);
    setIsCreatingOrder(false);
  };

  return (
    <div className="clients-page [&.clients-page]:[display:flex] [&.clients-page]:[min-height:0] [&.clients-page]:[flex:1] [&.clients-page]:[flex-direction:column] [&.clients-page]:[gap:15px] max-[900px]:[&.clients-page]:[gap:12px] max-[680px]:[&.clients-page]:[min-height:650px] max-[680px]:[&.clients-page]:[gap:12px]">
      <header className="clients-page__header [&_h1]:[margin:0] [&_h1]:[font-size:calc(18px_*_var(--app-font-scale))] [&_h1]:[line-height:1.3] [&_h1]:[font-weight:700] [&_h1]:[letter-spacing:-0.3px] [&_h1]:[color:var(--palette-neutral-f4f4f5)] [&_p]:[margin:2px_0_0] [&_p]:[font-size:calc(11px_*_var(--app-font-scale))] [&_p]:[color:var(--palette-neutral-92949a)] [&.clients-page\_\_header]:[display:flex] [&.clients-page\_\_header]:[min-height:56px] [&.clients-page\_\_header]:[align-items:center] [&.clients-page\_\_header]:[justify-content:space-between] [&.clients-page\_\_header]:[gap:16px] max-[680px]:[&.clients-page\_\_header]:[min-height:48px]">
        <div>
          <h1>Clientes</h1>
          <p>Gerencie seus clientes, saldos e pedidos</p>
        </div>
        <button
          className="new-order new-client [&.new-client]:[min-height:28px] [&.new-client]:[padding:0_13px] [&.new-order]:[display:inline-flex] [&.new-order]:[min-height:28px] [&.new-order]:[cursor:pointer] [&.new-order]:[align-items:center] [&.new-order]:[justify-content:center] [&.new-order]:[border-radius:7px] [&.new-order]:[padding:0_13px] [&.new-order]:[font-size:calc(12px_*_var(--app-font-scale))] [&.new-order]:[font-weight:700] [&.new-order]:[white-space:nowrap] [&.new-order]:[color:white] [&.new-order]:[box-shadow:0_4px_12px_var(--palette-rgb-255-40-81-alpha-20)] [&.new-order]:[background:var(--palette-red-ff2851)] [&.new-order]:[border:0] min-[2000px]:[&.new-order]:[font-size:calc(13px_*_var(--app-font-scale))] [.client-details-modal\_\_footer_&]:[min-height:27px] [.client-details-modal\_\_footer_&]:[padding:0_10px] [.client-details-modal\_\_footer_&]:[font-size:calc(10px_*_var(--app-font-scale))]"
          type="button"
          disabled={!isTauriRuntime}
          onClick={() => {
            createClientMutation.reset();
            setIsNewClientOpen(true);
          }}
        >
          ＋ Novo Cliente
        </button>
      </header>
      {clientsQuery.isSuccess && (
        <>
          <section
            className="client-stats [&.client-stats]:[display:grid] [&.client-stats]:[grid-template-columns:repeat(3,_minmax(0,_1fr))] [&.client-stats]:[gap:10px] max-[680px]:[&.client-stats]:[gap:6px]"
            aria-label="Resumo de clientes"
          >
            <article className="client-stat [&_strong]:[margin-top:1px] [&_strong]:[display:block] [&_strong]:[font-size:calc(18px_*_var(--app-font-scale))] [&_strong]:[line-height:1.1] [&_strong]:[font-weight:700] [&_strong]:[color:var(--palette-neutral-f1f1f2)] [&.client-stat]:[display:flex] [&.client-stat]:[min-height:64px] [&.client-stat]:[min-width:0] [&.client-stat]:[align-items:center] [&.client-stat]:[gap:12px] [&.client-stat]:[border-radius:9px] [&.client-stat]:[padding:10px_14px] [&.client-stat]:[background:var(--palette-neutral-202124)] [&.client-stat]:[border:1px_solid_var(--palette-neutral-292a2d)] max-[900px]:[&.client-stat]:[padding-right:10px] max-[900px]:[&.client-stat]:[padding-left:10px] max-[680px]:[&.client-stat]:[min-height:58px] max-[680px]:[&.client-stat]:[gap:7px] max-[680px]:[&.client-stat]:[padding:8px]">
              <span className="client-stat__icon [&_svg]:[height:18px] [&_svg]:[width:18px] [&_svg]:[fill:none] [&_svg]:[stroke:currentColor] [&_svg]:[stroke-width:1.7] [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round] [&.client-stat\_\_icon]:[display:grid] [&.client-stat\_\_icon]:[height:33px] [&.client-stat\_\_icon]:[width:33px] [&.client-stat\_\_icon]:[flex:0_0_33px] [&.client-stat\_\_icon]:[place-items:center] [&.client-stat\_\_icon]:[border-radius:8px] [&.client-stat\_\_icon]:[color:var(--palette-neutral-9da6b6)] [&.client-stat\_\_icon]:[background:var(--palette-neutral-282a2e)] max-[680px]:[&.client-stat\_\_icon]:[height:27px] max-[680px]:[&.client-stat\_\_icon]:[width:27px] max-[680px]:[&.client-stat\_\_icon]:[flex-basis:27px]">
                <NavIcon name="customers" />
              </span>
              <div>
                <span className="client-stat__label [&.client-stat\_\_label]:[display:block] [&.client-stat\_\_label]:[font-size:calc(9px_*_var(--app-font-scale))] [&.client-stat\_\_label]:[line-height:1.3] [&.client-stat\_\_label]:[font-weight:700] [&.client-stat\_\_label]:[letter-spacing:0.3px] [&.client-stat\_\_label]:[color:var(--palette-neutral-8e929a)] [&.client-stat\_\_label]:[text-transform:uppercase]">
                  Total
                </span>
                <strong>{clients.length}</strong>
              </div>
            </article>
            <article className="client-stat [&_strong]:[margin-top:1px] [&_strong]:[display:block] [&_strong]:[font-size:calc(18px_*_var(--app-font-scale))] [&_strong]:[line-height:1.1] [&_strong]:[font-weight:700] [&_strong]:[color:var(--palette-neutral-f1f1f2)] [&.client-stat]:[display:flex] [&.client-stat]:[min-height:64px] [&.client-stat]:[min-width:0] [&.client-stat]:[align-items:center] [&.client-stat]:[gap:12px] [&.client-stat]:[border-radius:9px] [&.client-stat]:[padding:10px_14px] [&.client-stat]:[background:var(--palette-neutral-202124)] [&.client-stat]:[border:1px_solid_var(--palette-neutral-292a2d)] max-[900px]:[&.client-stat]:[padding-right:10px] max-[900px]:[&.client-stat]:[padding-left:10px] max-[680px]:[&.client-stat]:[min-height:58px] max-[680px]:[&.client-stat]:[gap:7px] max-[680px]:[&.client-stat]:[padding:8px]">
              <span className="client-stat__icon [&_svg]:[height:18px] [&_svg]:[width:18px] [&_svg]:[fill:none] [&_svg]:[stroke:currentColor] [&_svg]:[stroke-width:1.7] [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round] [&.client-stat\_\_icon]:[display:grid] [&.client-stat\_\_icon]:[height:33px] [&.client-stat\_\_icon]:[width:33px] [&.client-stat\_\_icon]:[flex:0_0_33px] [&.client-stat\_\_icon]:[place-items:center] [&.client-stat\_\_icon]:[border-radius:8px] [&.client-stat\_\_icon]:[color:var(--palette-neutral-9da6b6)] [&.client-stat\_\_icon]:[background:var(--palette-neutral-282a2e)] max-[680px]:[&.client-stat\_\_icon]:[height:27px] max-[680px]:[&.client-stat\_\_icon]:[width:27px] max-[680px]:[&.client-stat\_\_icon]:[flex-basis:27px]">
                <TrendIcon />
              </span>
              <div>
                <span className="client-stat__label [&.client-stat\_\_label]:[display:block] [&.client-stat\_\_label]:[font-size:calc(9px_*_var(--app-font-scale))] [&.client-stat\_\_label]:[line-height:1.3] [&.client-stat\_\_label]:[font-weight:700] [&.client-stat\_\_label]:[letter-spacing:0.3px] [&.client-stat\_\_label]:[color:var(--palette-neutral-8e929a)] [&.client-stat\_\_label]:[text-transform:uppercase]">
                  Com saldo
                </span>
                <strong>{clientsWithBalance}</strong>
              </div>
            </article>
            <article className="client-stat [&_strong]:[margin-top:1px] [&_strong]:[display:block] [&_strong]:[font-size:calc(18px_*_var(--app-font-scale))] [&_strong]:[line-height:1.1] [&_strong]:[font-weight:700] [&_strong]:[color:var(--palette-neutral-f1f1f2)] [&.client-stat]:[display:flex] [&.client-stat]:[min-height:64px] [&.client-stat]:[min-width:0] [&.client-stat]:[align-items:center] [&.client-stat]:[gap:12px] [&.client-stat]:[border-radius:9px] [&.client-stat]:[padding:10px_14px] [&.client-stat]:[background:var(--palette-neutral-202124)] [&.client-stat]:[border:1px_solid_var(--palette-neutral-292a2d)] max-[900px]:[&.client-stat]:[padding-right:10px] max-[900px]:[&.client-stat]:[padding-left:10px] max-[680px]:[&.client-stat]:[min-height:58px] max-[680px]:[&.client-stat]:[gap:7px] max-[680px]:[&.client-stat]:[padding:8px]">
              <span className="client-stat__icon [&_svg]:[height:18px] [&_svg]:[width:18px] [&_svg]:[fill:none] [&_svg]:[stroke:currentColor] [&_svg]:[stroke-width:1.7] [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round] [&.client-stat\_\_icon]:[display:grid] [&.client-stat\_\_icon]:[height:33px] [&.client-stat\_\_icon]:[width:33px] [&.client-stat\_\_icon]:[flex:0_0_33px] [&.client-stat\_\_icon]:[place-items:center] [&.client-stat\_\_icon]:[border-radius:8px] [&.client-stat\_\_icon]:[color:var(--palette-neutral-9da6b6)] [&.client-stat\_\_icon]:[background:var(--palette-neutral-282a2e)] max-[680px]:[&.client-stat\_\_icon]:[height:27px] max-[680px]:[&.client-stat\_\_icon]:[width:27px] max-[680px]:[&.client-stat\_\_icon]:[flex-basis:27px]">
                <AlertIcon />
              </span>
              <div>
                <span className="client-stat__label [&.client-stat\_\_label]:[display:block] [&.client-stat\_\_label]:[font-size:calc(9px_*_var(--app-font-scale))] [&.client-stat\_\_label]:[line-height:1.3] [&.client-stat\_\_label]:[font-weight:700] [&.client-stat\_\_label]:[letter-spacing:0.3px] [&.client-stat\_\_label]:[color:var(--palette-neutral-8e929a)] [&.client-stat\_\_label]:[text-transform:uppercase]">
                  Com dívida
                </span>
                <strong>{clientsWithDebt}</strong>
              </div>
            </article>
          </section>

          <div className="clients-toolbar [&.clients-toolbar]:[display:flex] [&.clients-toolbar]:[align-items:center] [&.clients-toolbar]:[gap:10px] max-[680px]:[&.clients-toolbar]:[flex-direction:column] max-[680px]:[&.clients-toolbar]:[align-items:stretch]">
            <label className="client-search [&_input]:[width:100%] [&_input]:[min-width:0] [&_input]:[padding:0] [&_input]:[font-size:calc(10px_*_var(--app-font-scale))] [&_input]:[color:var(--palette-neutral-e4e5e7)] [&_input]:[outline:0] [&_input]:[background:transparent] [&_input]:[border:0] [&_input::-webkit-search-cancel-button]:[cursor:pointer] [&_input::placeholder]:[color:var(--palette-neutral-858992)] [&_input::placeholder]:[opacity:1] [&_svg]:[height:12px] [&_svg]:[width:12px] [&_svg]:[flex:0_0_12px] [&_svg]:[fill:none] [&_svg]:[stroke:currentColor] [&_svg]:[stroke-width:1.7] [&_svg]:[stroke-linecap:round] [&.client-search]:[display:flex] [&.client-search]:[min-height:28px] [&.client-search]:[min-width:0] [&.client-search]:[flex:1] [&.client-search]:[align-items:center] [&.client-search]:[gap:8px] [&.client-search]:[border-radius:8px] [&.client-search]:[padding:0_10px] [&.client-search]:[color:var(--palette-neutral-727985)] [&.client-search]:[background:var(--palette-neutral-202124)] [&.client-search]:[border:1px_solid_var(--palette-neutral-2b2d30)]">
              <SearchIcon />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.currentTarget.value)}
                placeholder="Buscar por nome, endereço ou telefone..."
                aria-label="Buscar clientes por nome, endereço ou telefone"
              />
            </label>
            <div
              className="client-filters [&.client-filters]:[display:flex] [&.client-filters]:[flex:0_0_auto] [&.client-filters]:[align-items:center] [&.client-filters]:[gap:6px] max-[680px]:[&.client-filters]:[justify-content:space-between]"
              aria-label="Filtrar clientes"
            >
              <button
                className={
                  filter === "all"
                    ? "client-filter client-filter--active [display:inline-flex] [min-height:24px] [cursor:pointer] [align-items:center] [gap:6px] [border-radius:20px] [border-color:var(--palette-red-ff2851)] [padding:0_10px] [font-size:calc(10px_*_var(--app-font-scale))] [font-weight:700] [white-space:nowrap] [color:white] [background:var(--palette-red-ff2851)] [border:1px_solid_var(--palette-neutral-282a2d)] max-[680px]:[justify-content:center] max-[680px]:[padding:0_8px] [&_span]:[color:white]"
                    : "client-filter [display:inline-flex] [min-height:24px] [cursor:pointer] [align-items:center] [gap:6px] [border-radius:20px] [padding:0_10px] [font-size:calc(10px_*_var(--app-font-scale))] [white-space:nowrap] [color:var(--palette-neutral-aeb1b7)] [background:var(--palette-neutral-242629)] [border:1px_solid_var(--palette-neutral-282a2d)] max-[680px]:[justify-content:center] max-[680px]:[padding:0_8px] [&_span]:[color:var(--palette-neutral-d3d5d9)]"
                }
                type="button"
                aria-pressed={filter === "all"}
                onClick={() => setFilter("all")}
              >
                Todos <span>{clients.length}</span>
              </button>
              <button
                className={
                  filter === "balance"
                    ? "client-filter client-filter--active [display:inline-flex] [min-height:24px] [cursor:pointer] [align-items:center] [gap:6px] [border-radius:20px] [border-color:var(--palette-red-ff2851)] [padding:0_10px] [font-size:calc(10px_*_var(--app-font-scale))] [font-weight:700] [white-space:nowrap] [color:white] [background:var(--palette-red-ff2851)] [border:1px_solid_var(--palette-neutral-282a2d)] max-[680px]:[justify-content:center] max-[680px]:[padding:0_8px] [&_span]:[color:white]"
                    : "client-filter [display:inline-flex] [min-height:24px] [cursor:pointer] [align-items:center] [gap:6px] [border-radius:20px] [padding:0_10px] [font-size:calc(10px_*_var(--app-font-scale))] [white-space:nowrap] [color:var(--palette-neutral-aeb1b7)] [background:var(--palette-neutral-242629)] [border:1px_solid_var(--palette-neutral-282a2d)] max-[680px]:[justify-content:center] max-[680px]:[padding:0_8px] [&_span]:[color:var(--palette-neutral-d3d5d9)]"
                }
                type="button"
                aria-pressed={filter === "balance"}
                onClick={() => setFilter("balance")}
              >
                Com saldo <span>{clientsWithBalance}</span>
              </button>
              <button
                className={
                  filter === "debt"
                    ? "client-filter client-filter--active [display:inline-flex] [min-height:24px] [cursor:pointer] [align-items:center] [gap:6px] [border-radius:20px] [border-color:var(--palette-red-ff2851)] [padding:0_10px] [font-size:calc(10px_*_var(--app-font-scale))] [font-weight:700] [white-space:nowrap] [color:white] [background:var(--palette-red-ff2851)] [border:1px_solid_var(--palette-neutral-282a2d)] max-[680px]:[justify-content:center] max-[680px]:[padding:0_8px] [&_span]:[color:white]"
                    : "client-filter [display:inline-flex] [min-height:24px] [cursor:pointer] [align-items:center] [gap:6px] [border-radius:20px] [padding:0_10px] [font-size:calc(10px_*_var(--app-font-scale))] [white-space:nowrap] [color:var(--palette-neutral-aeb1b7)] [background:var(--palette-neutral-242629)] [border:1px_solid_var(--palette-neutral-282a2d)] max-[680px]:[justify-content:center] max-[680px]:[padding:0_8px] [&_span]:[color:var(--palette-neutral-d3d5d9)]"
                }
                type="button"
                aria-pressed={filter === "debt"}
                onClick={() => setFilter("debt")}
              >
                Com dívida <span>{clientsWithDebt}</span>
              </button>
            </div>
          </div>
        </>
      )}

      <section
        className="client-table-card [&.client-table-card]:[display:flex] [&.client-table-card]:[min-height:0] [&.client-table-card]:[flex:1] [&.client-table-card]:[flex-direction:column] [&.client-table-card]:[overflow:hidden] [&.client-table-card]:[border-radius:10px] [&.client-table-card]:[background:var(--palette-neutral-1e1f22)] [&.client-table-card]:[border:1px_solid_var(--palette-neutral-292a2d)] max-[680px]:[&.client-table-card]:[min-height:350px]"
        aria-label="Lista de clientes"
      >
        {clientsErrorMessage ? (
          <ErrorMessage message={clientsErrorMessage} />
        ) : clientsQuery.isPending ? (
          <p role="status">Carregando clientes...</p>
        ) : (
          <>
            <div className="client-table-scroll [&.client-table-scroll]:[min-height:0] [&.client-table-scroll]:[flex:1] [&.client-table-scroll]:[overflow:auto]">
              <table className="client-table [&_tbody_tr:last-child_td]:[border-bottom:0] [&_td]:[height:45px] [&_td]:[padding:6px_16px] [&_td]:[white-space:nowrap] [&_td]:[border-bottom:1px_solid_var(--palette-neutral-282a2d)] max-[900px]:[&_td]:[padding-right:11px] max-[900px]:[&_td]:[padding-left:11px] min-[2000px]:[&_td]:[font-size:calc(13px_*_var(--app-font-scale))] [&_td:first-child]:[min-width:210px] [&_th]:[height:31px] [&_th]:[padding:0_16px] [&_th]:[font-size:calc(9px_*_var(--app-font-scale))] [&_th]:[font-weight:700] [&_th]:[white-space:nowrap] [&_th]:[color:var(--palette-neutral-808793)] [&_th]:[text-transform:uppercase] [&_th]:[background:var(--palette-neutral-202124)] [&_th]:[border-bottom:1px_solid_var(--palette-neutral-2b2d30)] max-[900px]:[&_th]:[padding-right:11px] max-[900px]:[&_th]:[padding-left:11px] min-[2000px]:[&_th]:[font-size:calc(13px_*_var(--app-font-scale))] [&.client-table]:[width:100%] [&.client-table]:[min-width:720px] [&.client-table]:[border-collapse:collapse] [&.client-table]:[text-align:left] [&.client-table]:[font-size:calc(11px_*_var(--app-font-scale))] [&.client-table]:[color:var(--palette-neutral-aeb2ba)]">
                <thead>
                  <tr>
                    <th scope="col">Nome</th>
                    <th scope="col">Telefone</th>
                    <th scope="col">Endereço principal</th>
                    <th scope="col">Saldo</th>
                    <th scope="col">Dívida</th>
                    <th scope="col">Pedidos</th>
                    <th scope="col">
                      <span className="visually-hidden [&.visually-hidden]:[position:absolute] [&.visually-hidden]:[height:1px] [&.visually-hidden]:[width:1px] [&.visually-hidden]:[overflow:hidden] [&.visually-hidden]:[white-space:nowrap] [&.visually-hidden]:[clip-path:inset(50%)] [&.visually-hidden]:[clip:rect(0,_0,_0,_0)]">
                        Detalhes
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredClients.map((client) => (
                    <tr
                      className="client-table-row [&.client-table-row]:[cursor:pointer] [&.client-table-row]:[outline:none] [&:focus-visible]:[box-shadow:inset_0_0_0_1px_var(--palette-blue-685fd5)] [&:focus-visible]:[background:var(--palette-neutral-242629)] [&:hover]:[background:var(--palette-neutral-242629)]"
                      key={client.id}
                      tabIndex={0}
                      aria-label={`Ver informações de ${client.name}`}
                      onClick={() => {
                        setSelectedClientId(client.id);
                        setIsClientOrdersOpen(false);
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          setSelectedClientId(client.id);
                          setIsClientOrdersOpen(false);
                        }
                      }}
                    >
                      <td>
                        <div className="client-name [&.client-name]:[display:flex] [&.client-name]:[align-items:center] [&.client-name]:[gap:9px] min-[2000px]:[&.client-name]:[font-size:calc(13px_*_var(--app-font-scale))]">
                          <span className="client-avatar [&.client-avatar]:[display:grid] [&.client-avatar]:[height:22px] [&.client-avatar]:[width:22px] [&.client-avatar]:[flex:0_0_22px] [&.client-avatar]:[place-items:center] [&.client-avatar]:[border-radius:50%] [&.client-avatar]:[font-size:calc(10px_*_var(--app-font-scale))] [&.client-avatar]:[font-weight:700] [&.client-avatar]:[color:var(--palette-neutral-c1c5ce)] [&.client-avatar]:[background:var(--palette-neutral-2b2d32)]">
                            {client.name.charAt(0)}
                          </span>
                          <span className="client-name__details [&_strong]:[font-size:calc(11px_*_var(--app-font-scale))] [&_strong]:[font-weight:600] [&_strong]:[color:var(--palette-neutral-e1e2e4)] [&.client-name\_\_details]:[display:grid] [&.client-name\_\_details]:[gap:2px]">
                            <strong>{client.name}</strong>
                            <span className="client-status [&.client-status]:[display:flex] [&.client-status]:[gap:5px] [&.client-status]:[font-size:calc(9px_*_var(--app-font-scale))] [&.client-status]:[line-height:1] min-[2000px]:[&.client-status]:[font-size:calc(14px_*_var(--app-font-scale))]">
                              <span className="client-status__paid [&.client-status\_\_paid]:[color:var(--palette-green-36bd8f)]">
                                ● Pagos
                              </span>
                              {client.balanceCents > 0 && (
                                <span className="client-status__balance [&.client-status\_\_balance]:[color:var(--palette-green-36bd8f)]">
                                  ● Saldo
                                </span>
                              )}
                              {client.debtCents > 0 && (
                                <span className="client-status__debt [&.client-status\_\_debt]:[color:var(--palette-red-ff3c5a)]">
                                  ● Dívida
                                </span>
                              )}
                            </span>
                          </span>
                        </div>
                      </td>
                      <td>
                        <span>{client.phone}</span>
                        {client.additionalPhones.length > 0 && (
                          <span
                            className="ml-1.5 rounded bg-[var(--palette-neutral-282a2e)] px-1.5 py-0.5 text-[calc(8px_*_var(--app-font-scale))] font-semibold text-[var(--palette-neutral-9da1a9)]"
                            title={`${client.additionalPhones.length} telefone(s) adicional(is)`}
                          >
                            +{client.additionalPhones.length}
                          </span>
                        )}
                      </td>
                      <td>
                        <span>{client.address}</span>
                        {client.additionalAddresses.length > 0 && (
                          <span
                            className="ml-1.5 rounded bg-[var(--palette-neutral-282a2e)] px-1.5 py-0.5 text-[calc(8px_*_var(--app-font-scale))] font-semibold text-[var(--palette-neutral-9da1a9)]"
                            title={`${client.additionalAddresses.length} endereço(s) adicional(is)`}
                          >
                            +{client.additionalAddresses.length}
                          </span>
                        )}
                      </td>
                      <td
                        className={
                          client.balanceCents > 0
                            ? "client-amount client-amount--positive [font-weight:700] [color:var(--palette-green-36bd8f)]"
                            : "client-amount [color:var(--palette-neutral-c1c4cb)]"
                        }
                      >
                        {formatCentsToBRL(client.balanceCents)}
                      </td>
                      <td
                        className={
                          client.debtCents > 0
                            ? "client-amount client-amount--debt [font-weight:700] [color:var(--palette-red-ff3158)]"
                            : "client-amount [color:var(--palette-neutral-c1c4cb)]"
                        }
                      >
                        {formatCentsToBRL(client.debtCents)}
                      </td>
                      <td>{client.orders}</td>
                      <td
                        className="client-row-more [&.client-row-more]:[width:30px] [&.client-row-more]:[text-align:center] [&.client-row-more]:[font-size:calc(19px_*_var(--app-font-scale))!important] [&.client-row-more]:[color:var(--palette-neutral-777d87)!important]"
                        aria-label={`Detalhes de ${client.name}`}
                      >
                        ›
                      </td>
                    </tr>
                  ))}
                  {filteredClients.length === 0 && clients.length > 0 && (
                    <tr>
                      <td
                        className="client-empty [&.client-empty]:[height:80px!important] [&.client-empty]:[text-align:center] [&.client-empty]:[color:var(--palette-neutral-969aa2)]"
                        colSpan={7}
                      >
                        Nenhum cliente encontrado.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <footer className="client-table-card__footer [&.client-table-card\_\_footer]:[display:flex] [&.client-table-card\_\_footer]:[min-height:28px] [&.client-table-card\_\_footer]:[align-items:center] [&.client-table-card\_\_footer]:[padding:0_16px] [&.client-table-card\_\_footer]:[font-size:calc(9px_*_var(--app-font-scale))] [&.client-table-card\_\_footer]:[color:var(--palette-neutral-808793)] [&.client-table-card\_\_footer]:[border-top:1px_solid_var(--palette-neutral-292a2d)] min-[2000px]:[&.client-table-card\_\_footer]:[font-size:calc(13px_*_var(--app-font-scale))]">
              {filteredClients.length}{" "}
              {filteredClients.length === 1 ? "cliente" : "clientes"}
            </footer>
          </>
        )}
      </section>
      {isNewClientOpen && (
        <NewClientModal
          existingClients={clients}
          isSaving={createClientMutation.isPending}
          errorMessage={createClientMutation.error?.message}
          onClose={() => setIsNewClientOpen(false)}
          onSave={(input) => {
            createClientMutation.mutate(input, {
              onSuccess: () => {
                setSearch("");
                setFilter("all");
                setIsNewClientOpen(false);
              },
            });
          }}
        />
      )}
      {selectedClient &&
      isClientOrdersOpen &&
      !isEditingClient &&
      !isCreatingOrder ? (
        <ClientOrdersModal
          client={selectedClient}
          isUpdatingPayment={updatePaymentMutation.isPending}
          errorMessage={updatePaymentMutation.error?.message}
          onBack={() => setIsClientOrdersOpen(false)}
          onClose={closeClientDetails}
          onSetPaymentStatus={(orderNumber, paymentStatus) =>
            updatePaymentMutation.mutate({
              clientId: selectedClient.id,
              orderNumber,
              paymentStatus,
            })
          }
        />
      ) : selectedClient && !isEditingClient && !isCreatingOrder ? (
        <ClientDetailsModal
          client={selectedClient}
          canCreateOrder={isTauriRuntime}
          onClose={closeClientDetails}
          onViewOrders={() => setIsClientOrdersOpen(true)}
          onEdit={() => {
            updateClientMutation.reset();
            deleteClientMutation.reset();
            setIsEditingClient(true);
          }}
          onCreateOrder={() => setIsCreatingOrder(true)}
        />
      ) : null}
      {selectedClient && isCreatingOrder && (
        <OrderModal
          dateKey={currentOrderDate}
          initialClient={selectedClient}
          allowCustomOrderDate
          onClose={() => setIsCreatingOrder(false)}
        />
      )}
      {selectedClient && isEditingClient && (
        <NewClientModal
          client={selectedClient}
          isDeleting={deleteClientMutation.isPending}
          isSaving={updateClientMutation.isPending}
          errorMessage={updateClientMutation.error?.message}
          deleteErrorMessage={deleteClientMutation.error?.message}
          onClose={() => setIsEditingClient(false)}
          onDelete={() =>
            deleteClientMutation.mutate(selectedClient.id, {
              onSuccess: closeClientDetails,
            })
          }
          onSave={(input) => {
            updateClientMutation.mutate(
              {
                ...input,
                id: selectedClient.id,
              },
              { onSuccess: () => setIsEditingClient(false) },
            );
          }}
        />
      )}
    </div>
  );
}

function ClientOrdersList({
  orders,
  emptyMessage,
  onSelectOrder,
}: {
  orders: ClientOrder[];
  emptyMessage: string;
  onSelectOrder?: (orderNumber: string) => void;
}) {
  if (orders.length === 0) {
    return (
      <p className="client-recent-orders__empty [&.client-recent-orders\_\_empty]:[border-radius:8px] [&.client-recent-orders\_\_empty]:[padding:14px] [&.client-recent-orders\_\_empty]:[text-align:center] [&.client-recent-orders\_\_empty]:[font-size:calc(9px_*_var(--app-font-scale))] [&.client-recent-orders\_\_empty]:[color:var(--palette-neutral-92969f)] [&.client-recent-orders\_\_empty]:[border:1px_solid_var(--palette-neutral-2c2e31)]">
        {emptyMessage}
      </p>
    );
  }

  return (
    <ul>
      {orders.map((order) => (
        <li
          className={
            order.paymentStatus === "credit"
              ? "client-recent-order--credit [min-height:67px!important]"
              : undefined
          }
          key={order.number}
        >
          {onSelectOrder ? (
            <button
              className="client-recent-order__select [&.client-recent-order\_\_select]:[display:flex] [&.client-recent-order\_\_select]:[width:100%] [&.client-recent-order\_\_select]:[min-width:0] [&.client-recent-order\_\_select]:[cursor:pointer] [&.client-recent-order\_\_select]:[align-items:center] [&.client-recent-order\_\_select]:[justify-content:space-between] [&.client-recent-order\_\_select]:[gap:8px] [&.client-recent-order\_\_select]:[text-align:left] [&.client-recent-order\_\_select]:[background:transparent] [&.client-recent-order\_\_select]:[border:0] [&:focus-visible]:[border-radius:4px] [&:focus-visible]:[outline:1px_solid_var(--palette-red-ff526d)]"
              type="button"
              onClick={() => onSelectOrder(order.number)}
              aria-label={`Ver pedido ${order.number}`}
            >
              <ClientOrderContent order={order} />
              <span
                className="client-recent-order__open [&.client-recent-order\_\_open]:[flex:0_0_auto] [&.client-recent-order\_\_open]:[font-size:calc(18px_*_var(--app-font-scale))] [&.client-recent-order\_\_open]:[color:var(--palette-neutral-858b95)]"
                aria-hidden="true"
              >
                ›
              </span>
            </button>
          ) : (
            <ClientOrderContent order={order} />
          )}
        </li>
      ))}
    </ul>
  );
}

function ClientOrderContent({ order }: { order: ClientOrder }) {
  const paymentLabel =
    order.paymentStatus === "credit"
      ? "Fiado"
      : order.status === "Fiado" || order.status === "Pago"
        ? "Pago"
        : `${order.status} · Pago`;

  return (
    <>
      <div className="client-recent-order__details [&_>_strong]:[flex:0_0_auto] [&_>_strong]:[font-size:calc(9px_*_var(--app-font-scale))] [&_>_strong]:[color:var(--palette-neutral-e1e2e4)] [&_p]:[margin:0] [&_p]:[overflow:hidden] [&_p]:[text-overflow:ellipsis] [&_p]:[white-space:nowrap] [&.client-recent-order\_\_details]:[display:flex] [&.client-recent-order\_\_details]:[min-width:0] [&.client-recent-order\_\_details]:[align-items:center] [&.client-recent-order\_\_details]:[gap:7px] [&.client-recent-order\_\_details]:[font-size:calc(9px_*_var(--app-font-scale))] [&.client-recent-order\_\_details]:[color:var(--palette-neutral-9da1a9)] [.client-recent-order\_\_select:hover_&_>_strong]:[color:var(--palette-red-ff6a80)]">
        <strong>{order.number}</strong>
        <span>{order.date}</span>
        <p>{order.summary}</p>
      </div>
      <div className="client-recent-order__total [&_span]:[border-radius:10px] [&_span]:[padding:3px_6px] [&_span]:[font-size:calc(8px_*_var(--app-font-scale))] [&_span]:[color:var(--palette-green-48c49d)] [&_span]:[background:var(--palette-green-164638)] [&_strong]:[font-size:calc(9px_*_var(--app-font-scale))] [&_strong]:[color:var(--palette-neutral-e1e2e4)] [&.client-recent-order\_\_total]:[display:grid] [&.client-recent-order\_\_total]:[flex:0_0_auto] [&.client-recent-order\_\_total]:[justify-items:end] [&.client-recent-order\_\_total]:[gap:4px]">
        <strong>{formatCentsToBRL(order.totalCents)}</strong>
        <span
          className={
            order.paymentStatus === "credit"
              ? "client-order-status--credit [.client-recent-order\\_\\_total_&]:[color:var(--palette-red-ff7587)] [.client-recent-order\\_\\_total_&]:[background:var(--palette-red-4b2930)]"
              : ""
          }
        >
          {paymentLabel}
        </span>
      </div>
    </>
  );
}

function ClientDetailsModal({
  client,
  canCreateOrder,
  onClose,
  onViewOrders,
  onEdit,
  onCreateOrder,
}: {
  client: Client;
  canCreateOrder: boolean;
  onClose: () => void;
  onViewOrders: () => void;
  onEdit: () => void;
  onCreateOrder: () => void;
}) {
  const additionalPhones = client.additionalPhones.filter(Boolean);
  const additionalAddresses = client.additionalAddresses.filter(Boolean);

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

  return (
    <div
      className="modal-backdrop [&.modal-backdrop]:[position:fixed] [&.modal-backdrop]:[inset:0] [&.modal-backdrop]:[z-index:10] [&.modal-backdrop]:[display:grid] [&.modal-backdrop]:[place-items:center] [&.modal-backdrop]:[padding:20px] [&.modal-backdrop]:[backdrop-filter:blur(4px)] [&.modal-backdrop]:[background:var(--palette-rgb-0-0-0-alpha-76)] max-[680px]:[&.modal-backdrop]:[padding:12px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="client-details-modal [&.client-details-modal]:[display:flex] [&.client-details-modal]:[max-height:calc(100vh_-_40px)] [&.client-details-modal]:[width:min(100%,_530px)] [&.client-details-modal]:[flex-direction:column] [&.client-details-modal]:[overflow:hidden] [&.client-details-modal]:[border-radius:12px] [&.client-details-modal]:[color:var(--palette-neutral-d7d8db)] [&.client-details-modal]:[box-shadow:0_24px_80px_var(--palette-rgb-0-0-0-alpha-55)] [&.client-details-modal]:[background:var(--palette-neutral-1e1f22)] [&.client-details-modal]:[border:1px_solid_var(--palette-neutral-2c2d30)]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="client-details-title"
      >
        <header className="client-details-modal__header [&_h2]:[margin:0] [&_h2]:[font-size:calc(17px_*_var(--app-font-scale))] [&_h2]:[line-height:1.3] [&_h2]:[font-weight:700] [&_h2]:[color:var(--palette-neutral-f0f0f2)] [&_p]:[margin:3px_0_0] [&_p]:[font-size:calc(9px_*_var(--app-font-scale))] [&_p]:[color:var(--palette-neutral-92969f)] [&.client-details-modal\_\_header]:[display:flex] [&.client-details-modal\_\_header]:[min-height:82px] [&.client-details-modal\_\_header]:[align-items:flex-start] [&.client-details-modal\_\_header]:[justify-content:space-between] [&.client-details-modal\_\_header]:[gap:16px] [&.client-details-modal\_\_header]:[padding:22px_27px_15px] [&.client-details-modal\_\_header]:[border-bottom:1px_solid_var(--palette-neutral-2c2e31)]">
          <div>
            <h2 id="client-details-title">{client.name}</h2>
            <p>
              Cliente desde{" "}
              {new Intl.DateTimeFormat("pt-BR", {
                month: "long",
                year: "numeric",
              }).format(new Date(client.registeredAt))}
              {client.lastOrder && (
                <> &nbsp;·&nbsp; Último pedido: {client.lastOrder}</>
              )}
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

        <div className="client-details-modal__content [&.client-details-modal\_\_content]:[display:grid] [&.client-details-modal\_\_content]:[min-height:0] [&.client-details-modal\_\_content]:[scrollbar-width:thin] [&.client-details-modal\_\_content]:[scrollbar-color:var(--palette-neutral-3a3b3e)_transparent] [&.client-details-modal\_\_content]:[gap:11px] [&.client-details-modal\_\_content]:[overflow-y:auto] [&.client-details-modal\_\_content]:[padding:14px_16px]">
          <section
            className="client-detail-stats [&_article]:[display:grid] [&_article]:[min-height:62px] [&_article]:[align-content:center] [&_article]:[gap:5px] [&_article]:[border-radius:8px] [&_article]:[padding:9px_10px] [&_article]:[background:var(--palette-neutral-1c1d20)] [&_article]:[border:1px_solid_var(--palette-neutral-2c2e31)] [&_article_span]:[font-size:calc(9px_*_var(--app-font-scale))] [&_article_span]:[line-height:1.2] [&_article_span]:[color:var(--palette-neutral-9398a1)] [&_article_span]:[text-transform:uppercase] [&_article_strong]:[font-size:calc(16px_*_var(--app-font-scale))] [&_article_strong]:[line-height:1.1] [&_article_strong]:[color:var(--palette-neutral-e7e8ea)] [&.client-detail-stats]:[display:grid] [&.client-detail-stats]:[grid-template-columns:repeat(3,_minmax(0,_1fr))] [&.client-detail-stats]:[gap:8px]"
            aria-label="Resumo do cliente"
          >
            <article>
              <span>Saldo na casa</span>
              <strong
                className={
                  client.balanceCents > 0
                    ? "is-positive [.client-detail-stats_&]:[color:var(--palette-green-32c18f)]"
                    : ""
                }
              >
                {formatCentsToBRL(client.balanceCents)}
              </strong>
            </article>
            <article>
              <span>Dívida / Débitos</span>
              <strong
                className={
                  client.debtCents > 0
                    ? "is-debt [.client-detail-stats_&]:[color:var(--palette-red-ff3158)]"
                    : ""
                }
              >
                {formatCentsToBRL(client.debtCents)}
              </strong>
            </article>
            <article>
              <span>Total de pedidos</span>
              <strong>{client.lifetimeOrders ?? client.orders}</strong>
            </article>
          </section>

          <section className="client-detail-panel [&_address]:[display:grid] [&_address]:[gap:3px] [&_address]:[font-style:normal] [&_address_small]:[font-size:calc(9px_*_var(--app-font-scale))] [&_address_small]:[color:var(--palette-neutral-969aa3)] [&_address_strong]:[font-size:calc(10px_*_var(--app-font-scale))] [&_address_strong]:[font-weight:600] [&_address_strong]:[color:var(--palette-neutral-e1e2e4)] [&_h3]:[margin:0_0_9px] [&_h3]:[display:flex] [&_h3]:[align-items:center] [&_h3]:[gap:5px] [&_h3]:[font-size:calc(9px_*_var(--app-font-scale))] [&_h3]:[font-weight:700] [&_h3]:[letter-spacing:0.2px] [&_h3]:[color:var(--palette-neutral-9297a1)] [&_h3]:[text-transform:uppercase] [&.client-detail-panel]:[border-radius:8px] [&.client-detail-panel]:[padding:11px_12px] [&.client-detail-panel]:[background:var(--palette-neutral-1c1d20)] [&.client-detail-panel]:[border:1px_solid_var(--palette-neutral-2c2e31)]">
            <h3>
              <span className="client-detail-icon [&.client-detail-icon]:[font-size:calc(12px_*_var(--app-font-scale))] [&.client-detail-icon]:[color:var(--palette-red-ff3158)]">
                ♧
              </span>{" "}
              Contato &amp; Comunicação
            </h3>
            <div className="client-detail-contact [&_small]:[font-size:calc(9px_*_var(--app-font-scale))] [&_small]:[color:var(--palette-neutral-969aa3)] [&_strong]:[font-size:calc(10px_*_var(--app-font-scale))] [&_strong]:[font-weight:600] [&_strong]:[color:var(--palette-neutral-e1e2e4)] [&.client-detail-contact]:[display:flex] [&.client-detail-contact]:[align-items:flex-start] [&.client-detail-contact]:[justify-content:space-between] [&.client-detail-contact]:[gap:12px]">
              <div className="min-w-0 flex-1">
                <div className="grid gap-[3px]">
                  <strong>{client.phone}</strong>
                  <small>Telefone Principal / Celular</small>
                </div>
                {additionalPhones.map((phone, index) => (
                  <div
                    className="mt-[9px] grid gap-[3px] border-t border-[var(--palette-neutral-2c2e31)] pt-[8px]"
                    key={`${phone}-${index}`}
                  >
                    <strong>{phone}</strong>
                    <small>
                      {additionalPhones.length > 1
                        ? `Telefone adicional ${index + 1}`
                        : "Telefone adicional"}
                    </small>
                  </div>
                ))}
              </div>
              <button
                type="button"
                className="client-detail-action [&.client-detail-action]:[min-height:24px] [&.client-detail-action]:[border-radius:6px] [&.client-detail-action]:[padding:0_9px] [&.client-detail-action]:[font-size:calc(9px_*_var(--app-font-scale))] [&.client-detail-action]:[color:var(--palette-neutral-c1c4cb)] [&.client-detail-action]:[background:var(--palette-neutral-292b2f)] [&.client-detail-action]:[border:0]"
              >
                ▢ &nbsp;Mensagem
              </button>
            </div>
          </section>

          <section className="client-detail-panel [&_address]:[display:grid] [&_address]:[gap:3px] [&_address]:[font-style:normal] [&_address_small]:[font-size:calc(9px_*_var(--app-font-scale))] [&_address_small]:[color:var(--palette-neutral-969aa3)] [&_address_strong]:[font-size:calc(10px_*_var(--app-font-scale))] [&_address_strong]:[font-weight:600] [&_address_strong]:[color:var(--palette-neutral-e1e2e4)] [&_h3]:[margin:0_0_9px] [&_h3]:[display:flex] [&_h3]:[align-items:center] [&_h3]:[gap:5px] [&_h3]:[font-size:calc(9px_*_var(--app-font-scale))] [&_h3]:[font-weight:700] [&_h3]:[letter-spacing:0.2px] [&_h3]:[color:var(--palette-neutral-9297a1)] [&_h3]:[text-transform:uppercase] [&.client-detail-panel]:[border-radius:8px] [&.client-detail-panel]:[padding:11px_12px] [&.client-detail-panel]:[background:var(--palette-neutral-1c1d20)] [&.client-detail-panel]:[border:1px_solid_var(--palette-neutral-2c2e31)]">
            <h3>
              <span className="client-detail-icon [&.client-detail-icon]:[font-size:calc(12px_*_var(--app-font-scale))] [&.client-detail-icon]:[color:var(--palette-red-ff3158)]">
                ◎
              </span>{" "}
              {additionalAddresses.length > 0
                ? "Endereços"
                : "Endereço Principal"}
            </h3>
            <address>
              <strong>{client.address}</strong>
              <small>Endereço principal</small>
              {client.locationInfo.map((line, index) => (
                <small key={`${line}-${index}`}>{line}</small>
              ))}
            </address>
            {additionalAddresses.map((address, index) => (
              <address
                className="client-detail-extra-address [&.client-detail-extra-address]:[margin-top:9px] [&.client-detail-extra-address]:[padding-top:8px] [&.client-detail-extra-address]:[border-top:1px_solid_var(--palette-neutral-2c2e31)]"
                key={`${address}-${index}`}
              >
                <strong>{address}</strong>
                <small>
                  {additionalAddresses.length > 1
                    ? `Endereço adicional ${index + 1}`
                    : "Endereço adicional"}
                </small>
              </address>
            ))}
          </section>

          <section className="client-recent-orders [&_>_header]:[margin:0_0_6px] [&_>_header]:[display:flex] [&_>_header]:[align-items:center] [&_>_header]:[justify-content:space-between] [&_>_header]:[gap:8px] [&_>_header_button]:[cursor:pointer] [&_>_header_button]:[padding:0] [&_>_header_button]:[font-size:calc(9px_*_var(--app-font-scale))] [&_>_header_button]:[color:var(--palette-red-ff3158)] [&_>_header_button]:[background:transparent] [&_>_header_button]:[border:0] [&_h3]:[margin:0] [&_h3]:[display:flex] [&_h3]:[align-items:center] [&_h3]:[gap:5px] [&_h3]:[font-size:calc(9px_*_var(--app-font-scale))] [&_h3]:[font-weight:700] [&_h3]:[letter-spacing:0.2px] [&_h3]:[color:var(--palette-neutral-9297a1)] [&_h3]:[text-transform:uppercase] [&_li]:[display:flex] [&_li]:[min-height:51px] [&_li]:[align-items:center] [&_li]:[justify-content:space-between] [&_li]:[gap:10px] [&_li]:[padding:7px_10px] [&_li]:[border-bottom:1px_solid_var(--palette-neutral-2c2e31)] [&_li:last-child]:[border-bottom:0] [&_ul]:[margin:0] [&_ul]:[overflow:hidden] [&_ul]:[border-radius:8px] [&_ul]:[padding:0] [&_ul]:[background:var(--palette-neutral-1c1d20)] [&_ul]:[border:1px_solid_var(--palette-neutral-2c2e31)] [&_ul]:[list-style:none] [&.client-recent-orders]:[min-width:0]">
            <header>
              <h3>
                <span className="client-detail-icon [&.client-detail-icon]:[font-size:calc(12px_*_var(--app-font-scale))] [&.client-detail-icon]:[color:var(--palette-red-ff3158)]">
                  ◷
                </span>{" "}
                Últimos Pedidos
              </h3>
              <button type="button" onClick={onViewOrders}>
                Ver pedidos completos
              </button>
            </header>
            <ClientOrdersList
              orders={client.recentOrders ?? []}
              emptyMessage="Nenhum pedido recente cadastrado."
            />
          </section>
        </div>

        <footer className="client-details-modal__footer [&_>_div]:[display:flex] [&_>_div]:[align-items:center] [&_>_div]:[gap:8px] [&.client-details-modal\_\_footer]:[display:flex] [&.client-details-modal\_\_footer]:[min-height:52px] [&.client-details-modal\_\_footer]:[align-items:center] [&.client-details-modal\_\_footer]:[justify-content:space-between] [&.client-details-modal\_\_footer]:[gap:12px] [&.client-details-modal\_\_footer]:[padding:9px_14px] [&.client-details-modal\_\_footer]:[border-top:1px_solid_var(--palette-neutral-2c2e31)] max-[680px]:[&.client-details-modal\_\_footer]:[gap:7px] max-[680px]:[&.client-details-modal\_\_footer]:[padding-right:8px] max-[680px]:[&.client-details-modal\_\_footer]:[padding-left:8px]">
          <button
            className="client-details-back [&.client-details-back]:[min-height:27px] [&.client-details-back]:[border-radius:6px] [&.client-details-back]:[padding:0_11px] [&.client-details-back]:[font-size:calc(9px_*_var(--app-font-scale))] [&.client-details-back]:[color:var(--palette-neutral-b7bac1)] [&.client-details-back]:[background:transparent] [&.client-details-back]:[border:1px_solid_var(--palette-neutral-34363a)] max-[680px]:[&.client-details-back]:[padding-right:7px] max-[680px]:[&.client-details-back]:[padding-left:7px] max-[680px]:[&.client-details-back]:[white-space:nowrap]"
            type="button"
            onClick={onClose}
          >
            Voltar
          </button>
          <div>
            <button
              className="client-details-edit [&.client-details-edit]:[min-height:27px] [&.client-details-edit]:[border-radius:6px] [&.client-details-edit]:[padding:0_10px] [&.client-details-edit]:[font-size:calc(9px_*_var(--app-font-scale))] [&.client-details-edit]:[color:var(--palette-neutral-c1c4cb)] [&.client-details-edit]:[background:var(--palette-neutral-292b2f)] [&.client-details-edit]:[border:0]"
              type="button"
              onClick={onEdit}
            >
              ▧ &nbsp;Editar Cliente
            </button>
            <button
              className="new-order [&.new-order]:[display:inline-flex] [&.new-order]:[min-height:28px] [&.new-order]:[cursor:pointer] [&.new-order]:[align-items:center] [&.new-order]:[justify-content:center] [&.new-order]:[border-radius:7px] [&.new-order]:[padding:0_13px] [&.new-order]:[font-size:calc(12px_*_var(--app-font-scale))] [&.new-order]:[font-weight:700] [&.new-order]:[white-space:nowrap] [&.new-order]:[color:white] [&.new-order]:[box-shadow:0_4px_12px_var(--palette-rgb-255-40-81-alpha-20)] [&.new-order]:[background:var(--palette-red-ff2851)] [&.new-order]:[border:0] min-[2000px]:[&.new-order]:[font-size:calc(13px_*_var(--app-font-scale))] [.client-details-modal\_\_footer_&]:[min-height:27px] [.client-details-modal\_\_footer_&]:[padding:0_10px] [.client-details-modal\_\_footer_&]:[font-size:calc(10px_*_var(--app-font-scale))]"
              type="button"
              disabled={!canCreateOrder}
              onClick={onCreateOrder}
            >
              ＋ &nbsp;Criar Pedido
            </button>
          </div>
        </footer>
      </section>
    </div>
  );
}

function ClientOrdersModal({
  client,
  isUpdatingPayment,
  errorMessage,
  onBack,
  onClose,
  onSetPaymentStatus,
}: {
  client: Client;
  isUpdatingPayment: boolean;
  errorMessage?: string;
  onBack: () => void;
  onClose: () => void;
  onSetPaymentStatus: (
    orderNumber: string,
    paymentStatus: ClientOrder["paymentStatus"],
  ) => void;
}) {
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

  const orders = client.recentOrders ?? [];

  return (
    <div
      className="modal-backdrop [&.modal-backdrop]:[position:fixed] [&.modal-backdrop]:[inset:0] [&.modal-backdrop]:[z-index:10] [&.modal-backdrop]:[display:grid] [&.modal-backdrop]:[place-items:center] [&.modal-backdrop]:[padding:20px] [&.modal-backdrop]:[backdrop-filter:blur(4px)] [&.modal-backdrop]:[background:var(--palette-rgb-0-0-0-alpha-76)] max-[680px]:[&.modal-backdrop]:[padding:12px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="client-details-modal client-orders-modal [&.client-details-modal]:[display:flex] [&.client-details-modal]:[max-height:calc(100vh_-_40px)] [&.client-details-modal]:[width:min(100%,_530px)] [&.client-details-modal]:[flex-direction:column] [&.client-details-modal]:[overflow:hidden] [&.client-details-modal]:[border-radius:12px] [&.client-details-modal]:[color:var(--palette-neutral-d7d8db)] [&.client-details-modal]:[box-shadow:0_24px_80px_var(--palette-rgb-0-0-0-alpha-55)] [&.client-details-modal]:[background:var(--palette-neutral-1e1f22)] [&.client-details-modal]:[border:1px_solid_var(--palette-neutral-2c2d30)] [&.client-orders-modal]:[max-height:calc(100vh_-_28px)] [&.client-orders-modal]:[width:min(100%,_560px)]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="client-orders-title"
      >
        <header className="client-details-modal__header [&_h2]:[margin:0] [&_h2]:[font-size:calc(17px_*_var(--app-font-scale))] [&_h2]:[line-height:1.3] [&_h2]:[font-weight:700] [&_h2]:[color:var(--palette-neutral-f0f0f2)] [&_p]:[margin:3px_0_0] [&_p]:[font-size:calc(9px_*_var(--app-font-scale))] [&_p]:[color:var(--palette-neutral-92969f)] [&.client-details-modal\_\_header]:[display:flex] [&.client-details-modal\_\_header]:[min-height:82px] [&.client-details-modal\_\_header]:[align-items:flex-start] [&.client-details-modal\_\_header]:[justify-content:space-between] [&.client-details-modal\_\_header]:[gap:16px] [&.client-details-modal\_\_header]:[padding:22px_27px_15px] [&.client-details-modal\_\_header]:[border-bottom:1px_solid_var(--palette-neutral-2c2e31)]">
          <div>
            <h2 id="client-orders-title">Pedidos de {client.name}</h2>
            <p>
              {orders.length} {orders.length === 1 ? "pedido" : "pedidos"} ·
              detalhes completos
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

        <div className="client-details-modal__content client-orders-modal__content [&.client-details-modal\_\_content]:[display:grid] [&.client-details-modal\_\_content]:[min-height:0] [&.client-details-modal\_\_content]:[scrollbar-width:thin] [&.client-details-modal\_\_content]:[scrollbar-color:var(--palette-neutral-3a3b3e)_transparent] [&.client-details-modal\_\_content]:[gap:11px] [&.client-details-modal\_\_content]:[overflow-y:auto] [&.client-details-modal\_\_content]:[padding:14px_16px] [&.client-orders-modal\_\_content]:[display:flex] [&.client-orders-modal\_\_content]:[flex:1] [&.client-orders-modal\_\_content]:[flex-direction:column] [&.client-orders-modal\_\_content]:[gap:12px]">
          {errorMessage && <ErrorMessage message={errorMessage} />}
          {orders.length === 0 ? (
            <p className="client-recent-orders__empty [&.client-recent-orders\_\_empty]:[border-radius:8px] [&.client-recent-orders\_\_empty]:[padding:14px] [&.client-recent-orders\_\_empty]:[text-align:center] [&.client-recent-orders\_\_empty]:[font-size:calc(9px_*_var(--app-font-scale))] [&.client-recent-orders\_\_empty]:[color:var(--palette-neutral-92969f)] [&.client-recent-orders\_\_empty]:[border:1px_solid_var(--palette-neutral-2c2e31)]">
              Nenhum pedido registrado para {client.name}.
            </p>
          ) : (
            orders.map((order) => (
              <article
                className="client-order-card [&.client-order-card]:[flex:0_0_auto] [&.client-order-card]:[overflow:hidden] [&.client-order-card]:[border-radius:8px] [&.client-order-card]:[background:var(--palette-neutral-1b1c1f)] [&.client-order-card]:[border:1px_solid_var(--palette-neutral-2c2e31)]"
                key={order.number}
              >
                <header className="client-order-card__header [&_h3]:[margin:0] [&_h3]:[font-size:calc(11px_*_var(--app-font-scale))] [&_h3]:[font-weight:700] [&_h3]:[color:var(--palette-neutral-e7e8ea)] [&_span]:[margin-top:3px] [&_span]:[display:block] [&_span]:[font-size:calc(9px_*_var(--app-font-scale))] [&_span]:[color:var(--palette-neutral-92969f)] [&.client-order-card\_\_header]:[display:flex] [&.client-order-card\_\_header]:[align-items:center] [&.client-order-card\_\_header]:[justify-content:space-between] [&.client-order-card\_\_header]:[padding:10px_12px] [&.client-order-card\_\_header]:[background:var(--palette-neutral-202124)] [&.client-order-card\_\_header]:[border-bottom:1px_solid_var(--palette-neutral-2c2e31)]">
                  <div>
                    <h3>Pedido {order.number}</h3>
                    <span>{order.date}</span>
                  </div>
                </header>

                <div className="client-order-card__content [&.client-order-card\_\_content]:[display:grid] [&.client-order-card\_\_content]:[gap:10px] [&.client-order-card\_\_content]:[padding:11px]">
                  <section className="client-detail-panel [&_address]:[display:grid] [&_address]:[gap:3px] [&_address]:[font-style:normal] [&_address_small]:[font-size:calc(9px_*_var(--app-font-scale))] [&_address_small]:[color:var(--palette-neutral-969aa3)] [&_address_strong]:[font-size:calc(10px_*_var(--app-font-scale))] [&_address_strong]:[font-weight:600] [&_address_strong]:[color:var(--palette-neutral-e1e2e4)] [&_h3]:[margin:0_0_9px] [&_h3]:[display:flex] [&_h3]:[align-items:center] [&_h3]:[gap:5px] [&_h3]:[font-size:calc(9px_*_var(--app-font-scale))] [&_h3]:[font-weight:700] [&_h3]:[letter-spacing:0.2px] [&_h3]:[color:var(--palette-neutral-9297a1)] [&_h3]:[text-transform:uppercase] [&.client-detail-panel]:[border-radius:8px] [&.client-detail-panel]:[padding:11px_12px] [&.client-detail-panel]:[background:var(--palette-neutral-1c1d20)] [&.client-detail-panel]:[border:1px_solid_var(--palette-neutral-2c2e31)]">
                    <h3>
                      <span className="client-detail-icon [&.client-detail-icon]:[font-size:calc(12px_*_var(--app-font-scale))] [&.client-detail-icon]:[color:var(--palette-red-ff3158)]">
                        ▤
                      </span>{" "}
                      Descrição completa do pedido
                    </h3>
                    <p className="client-order-description [&.client-order-description]:[margin:0_0_8px] [&.client-order-description]:[font-size:calc(11px_*_var(--app-font-scale))] [&.client-order-description]:[font-weight:600] [&.client-order-description]:[color:var(--palette-neutral-dfe0e3)]">
                      {order.summary}
                    </p>
                    <ul className="client-order-items [&_li]:[border-radius:4px] [&_li]:[padding:6px_8px] [&_li]:[background:var(--palette-neutral-222427)] [&.client-order-items]:[margin:0] [&.client-order-items]:[display:grid] [&.client-order-items]:[gap:5px] [&.client-order-items]:[padding:0] [&.client-order-items]:[font-size:calc(10px_*_var(--app-font-scale))] [&.client-order-items]:[color:var(--palette-neutral-aeb2ba)] [&.client-order-items]:[list-style:none]">
                      {order.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </section>

                  <section className="client-detail-panel [&_address]:[display:grid] [&_address]:[gap:3px] [&_address]:[font-style:normal] [&_address_small]:[font-size:calc(9px_*_var(--app-font-scale))] [&_address_small]:[color:var(--palette-neutral-969aa3)] [&_address_strong]:[font-size:calc(10px_*_var(--app-font-scale))] [&_address_strong]:[font-weight:600] [&_address_strong]:[color:var(--palette-neutral-e1e2e4)] [&_h3]:[margin:0_0_9px] [&_h3]:[display:flex] [&_h3]:[align-items:center] [&_h3]:[gap:5px] [&_h3]:[font-size:calc(9px_*_var(--app-font-scale))] [&_h3]:[font-weight:700] [&_h3]:[letter-spacing:0.2px] [&_h3]:[color:var(--palette-neutral-9297a1)] [&_h3]:[text-transform:uppercase] [&.client-detail-panel]:[border-radius:8px] [&.client-detail-panel]:[padding:11px_12px] [&.client-detail-panel]:[background:var(--palette-neutral-1c1d20)] [&.client-detail-panel]:[border:1px_solid_var(--palette-neutral-2c2e31)]">
                    <h3>
                      <span className="client-detail-icon [&.client-detail-icon]:[font-size:calc(12px_*_var(--app-font-scale))] [&.client-detail-icon]:[color:var(--palette-red-ff3158)]">
                        ◎
                      </span>{" "}
                      Dados da entrega
                    </h3>
                    <address className="client-order-address [&_small]:[font-size:calc(9px_*_var(--app-font-scale))] [&_small]:[color:var(--palette-neutral-969aa3)] [&_strong]:[font-size:calc(10px_*_var(--app-font-scale))] [&_strong]:[color:var(--palette-neutral-e1e2e4)] [&.client-order-address]:[display:grid] [&.client-order-address]:[gap:4px] [&.client-order-address]:[font-style:normal]">
                      <strong>{client.name}</strong>
                      <small>{order.deliveryAddress || client.address}</small>
                    </address>
                  </section>

                  <section className="client-order-payment [&_>_div]:[display:grid] [&_>_div]:[gap:5px] [&_>_div]:[border-radius:7px] [&_>_div]:[padding:10px] [&_>_div]:[background:var(--palette-neutral-1c1d20)] [&_>_div]:[border:1px_solid_var(--palette-neutral-2c2e31)] [&_span]:[font-size:calc(9px_*_var(--app-font-scale))] [&_span]:[color:var(--palette-neutral-9297a1)] [&_span]:[text-transform:uppercase] [&_strong]:[font-size:calc(11px_*_var(--app-font-scale))] [&_strong]:[color:var(--palette-neutral-e7e8ea)] [&.client-order-payment]:[display:grid] [&.client-order-payment]:[grid-template-columns:repeat(3,_minmax(0,_1fr))] [&.client-order-payment]:[gap:8px]">
                    <div>
                      <span>Forma de pagamento</span>
                      <strong>{order.paymentMethod}</strong>
                    </div>
                    <div>
                      <span>Status</span>
                      <strong
                        className={
                          order.paymentStatus === "credit"
                            ? "is-debt [.client-detail-stats_&]:[color:var(--palette-red-ff3158)]"
                            : "is-positive [.client-detail-stats_&]:[color:var(--palette-green-32c18f)]"
                        }
                      >
                        {order.paymentStatus === "credit"
                          ? order.paidCents > 0
                            ? `Pago parcialmente · falta ${formatCentsToBRL(
                                order.totalCents - order.paidCents,
                              )}`
                            : "Fiado · Pendente"
                          : order.paidCents > order.totalCents
                            ? `Pago a mais · saldo ${formatCentsToBRL(
                                order.paidCents - order.totalCents,
                              )}`
                            : "Pago"}
                      </strong>
                    </div>
                    <div>
                      <span>Total do pedido</span>
                      <strong>{formatCentsToBRL(order.totalCents)}</strong>
                      {(order.balanceUsedCents ?? 0) > 0 && (
                        <small className="text-[calc(8px_*_var(--app-font-scale))] text-[var(--palette-green-32c18f)]">
                          Descontado{" "}
                          {formatCentsToBRL(order.balanceUsedCents ?? 0)} do
                          saldo
                        </small>
                      )}
                    </div>
                  </section>
                </div>

                <footer className="client-order-card__footer [&.client-order-card\_\_footer]:[display:flex] [&.client-order-card\_\_footer]:[justify-content:flex-end] [&.client-order-card\_\_footer]:[padding:8px_11px] [&.client-order-card\_\_footer]:[background:var(--palette-neutral-202124)] [&.client-order-card\_\_footer]:[border-top:1px_solid_var(--palette-neutral-2c2e31)]">
                  <div className="client-order-status-actions [&.client-order-status-actions]:[display:flex] [&.client-order-status-actions]:[flex:0_0_auto] [&.client-order-status-actions]:[align-items:center] [&.client-order-status-actions]:[gap:7px] max-[680px]:[&.client-order-status-actions]:[gap:4px]">
                    <button
                      className="mark-order-credit [&.mark-order-credit]:[min-height:29px] [&.mark-order-credit]:[cursor:pointer] [&.mark-order-credit]:[border-radius:6px] [&.mark-order-credit]:[padding:0_12px] [&.mark-order-credit]:[font-size:calc(10px_*_var(--app-font-scale))] [&.mark-order-credit]:[font-weight:700] [&.mark-order-credit]:[color:var(--palette-orange-e4be73)] [&.mark-order-credit]:[background:var(--palette-neutral-332a1b)] [&.mark-order-credit]:[border:1px_solid_var(--palette-amber-554729)] max-[680px]:[&.mark-order-credit]:[padding-right:7px] max-[680px]:[&.mark-order-credit]:[padding-left:7px] max-[680px]:[&.mark-order-credit]:[font-size:calc(9px_*_var(--app-font-scale))] max-[680px]:[&.mark-order-credit]:[white-space:nowrap] [&:disabled]:[cursor:default] [&:disabled]:[border-color:var(--palette-neutral-34363a)] [&:disabled]:[color:var(--palette-neutral-898e97)] [&:disabled]:[background:var(--palette-neutral-28292c)] [&:hover]:[background:var(--palette-orange-443821)]"
                      type="button"
                      disabled={
                        isUpdatingPayment || order.paymentStatus === "credit"
                      }
                      aria-pressed={order.paymentStatus === "credit"}
                      onClick={() => onSetPaymentStatus(order.number, "credit")}
                    >
                      Marcar como Fiado
                    </button>
                    <button
                      className="mark-order-paid [&.mark-order-paid]:[min-height:29px] [&.mark-order-paid]:[cursor:pointer] [&.mark-order-paid]:[border-radius:6px] [&.mark-order-paid]:[padding:0_12px] [&.mark-order-paid]:[font-size:calc(10px_*_var(--app-font-scale))] [&.mark-order-paid]:[font-weight:700] [&.mark-order-paid]:[color:var(--palette-green-55d0a6)] [&.mark-order-paid]:[background:var(--palette-green-164638)] [&.mark-order-paid]:[border:0] max-[680px]:[&.mark-order-paid]:[padding-right:7px] max-[680px]:[&.mark-order-paid]:[padding-left:7px] max-[680px]:[&.mark-order-paid]:[font-size:calc(9px_*_var(--app-font-scale))] max-[680px]:[&.mark-order-paid]:[white-space:nowrap] [&:disabled]:[cursor:default] [&:disabled]:[border-color:var(--palette-neutral-34363a)] [&:disabled]:[color:var(--palette-neutral-898e97)] [&:disabled]:[background:var(--palette-neutral-28292c)] [&:hover]:[background:var(--palette-green-1d5a48)]"
                      type="button"
                      disabled={
                        isUpdatingPayment || order.paymentStatus === "paid"
                      }
                      aria-pressed={order.paymentStatus === "paid"}
                      onClick={() => onSetPaymentStatus(order.number, "paid")}
                    >
                      Marcar como pago
                    </button>
                  </div>
                </footer>
              </article>
            ))
          )}
        </div>

        <footer className="client-details-modal__footer [&_>_div]:[display:flex] [&_>_div]:[align-items:center] [&_>_div]:[gap:8px] [&.client-details-modal\_\_footer]:[display:flex] [&.client-details-modal\_\_footer]:[min-height:52px] [&.client-details-modal\_\_footer]:[align-items:center] [&.client-details-modal\_\_footer]:[justify-content:space-between] [&.client-details-modal\_\_footer]:[gap:12px] [&.client-details-modal\_\_footer]:[padding:9px_14px] [&.client-details-modal\_\_footer]:[border-top:1px_solid_var(--palette-neutral-2c2e31)] max-[680px]:[&.client-details-modal\_\_footer]:[gap:7px] max-[680px]:[&.client-details-modal\_\_footer]:[padding-right:8px] max-[680px]:[&.client-details-modal\_\_footer]:[padding-left:8px]">
          <button
            className="client-details-back [&.client-details-back]:[min-height:27px] [&.client-details-back]:[border-radius:6px] [&.client-details-back]:[padding:0_11px] [&.client-details-back]:[font-size:calc(9px_*_var(--app-font-scale))] [&.client-details-back]:[color:var(--palette-neutral-b7bac1)] [&.client-details-back]:[background:transparent] [&.client-details-back]:[border:1px_solid_var(--palette-neutral-34363a)] max-[680px]:[&.client-details-back]:[padding-right:7px] max-[680px]:[&.client-details-back]:[padding-left:7px] max-[680px]:[&.client-details-back]:[white-space:nowrap]"
            type="button"
            onClick={onBack}
          >
            ← &nbsp;Voltar ao Perfil
          </button>
          <button
            className="client-details-back [&.client-details-back]:[min-height:27px] [&.client-details-back]:[border-radius:6px] [&.client-details-back]:[padding:0_11px] [&.client-details-back]:[font-size:calc(9px_*_var(--app-font-scale))] [&.client-details-back]:[color:var(--palette-neutral-b7bac1)] [&.client-details-back]:[background:transparent] [&.client-details-back]:[border:1px_solid_var(--palette-neutral-34363a)] max-[680px]:[&.client-details-back]:[padding-right:7px] max-[680px]:[&.client-details-back]:[padding-left:7px] max-[680px]:[&.client-details-back]:[white-space:nowrap]"
            type="button"
            onClick={onClose}
          >
            Fechar
          </button>
        </footer>
      </section>
    </div>
  );
}

function ClientSuggestions({
  clients,
  message,
}: {
  clients: Client[];
  message: string;
}) {
  if (clients.length === 0) {
    return null;
  }

  return (
    <div className={CLIENT_SUGGESTIONS_CLASS} role="status" aria-live="polite">
      <p>{message}</p>
      <ul>
        {clients.map((client) => (
          <li key={client.id}>
            <strong>{client.name}</strong>
            <span>{client.phone}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function AddressFieldsGroup({
  register,
  prefix,
  errors,
}: {
  register: UseFormRegister<NewClientFormValues>;
  prefix?: `additionalAddresses.${number}`;
  errors?: FieldErrors<{
    street: string;
    number: string;
    neighborhood: string;
    complement: string;
  }>;
}) {
  const fieldPath = <
    T extends "street" | "number" | "neighborhood" | "complement",
  >(
    field: T,
  ) => (prefix ? (`${prefix}.${field}` as const) : field);
  const numberRegistration = register(fieldPath("number"));

  return (
    <div className="[display:grid] [grid-template-columns:1fr_1fr_1fr] [gap:7px] max-[400px]:[grid-template-columns:1fr]">
      <label
        className={`${CLIENT_ADDRESS_FIELD_CLASS} [grid-column:span_2] max-[400px]:[grid-column:1_/_-1]`}
      >
        <span className={CLIENT_ADDRESS_LABEL_CLASS}>Logradouro</span>
        <input
          {...register(fieldPath("street"))}
          type="text"
          placeholder="Ex: Rua General Gurjão"
          autoComplete="address-line1"
        />
        {errors?.street && (
          <ErrorMessage
            message={errors.street.message ?? "Informe o logradouro"}
          />
        )}
      </label>
      <label className={CLIENT_ADDRESS_FIELD_CLASS}>
        <span className={CLIENT_ADDRESS_LABEL_CLASS}>Número</span>
        <input
          {...numberRegistration}
          onChange={(event) => {
            event.currentTarget.value = event.currentTarget.value
              .replace(/\D/g, "")
              .slice(0, 10);
            void numberRegistration.onChange(event);
          }}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={10}
          placeholder="S/N"
        />
        {errors?.number && (
          <ErrorMessage message={errors.number.message ?? "Número inválido"} />
        )}
      </label>
      <label className={CLIENT_ADDRESS_FIELD_CLASS}>
        <span className={CLIENT_ADDRESS_LABEL_CLASS}>Bairro</span>
        <input
          {...register(fieldPath("neighborhood"))}
          type="text"
          placeholder="Ex: Riozinho"
          autoComplete="address-level3"
        />
        {errors?.neighborhood && (
          <ErrorMessage
            message={errors.neighborhood.message ?? "Informe o bairro"}
          />
        )}
      </label>
      <label
        className={`${CLIENT_ADDRESS_FIELD_CLASS} [grid-column:span_2] max-[400px]:[grid-column:1_/_-1]`}
      >
        <span className={CLIENT_ADDRESS_LABEL_CLASS}>Complemento</span>
        <input
          {...register(fieldPath("complement"))}
          type="text"
          placeholder="Ex: Restaurante Naza Refeições"
          autoComplete="address-line2"
        />
        {errors?.complement && (
          <ErrorMessage
            message={errors.complement.message ?? "Complemento inválido"}
          />
        )}
      </label>
    </div>
  );
}

function NewClientModal({
  client,
  existingClients = [],
  isDeleting = false,
  isSaving,
  errorMessage,
  deleteErrorMessage,
  onClose,
  onDelete,
  onSave,
}: {
  client?: Client;
  existingClients?: Client[];
  isDeleting?: boolean;
  isSaving: boolean;
  errorMessage?: string;
  deleteErrorMessage?: string;
  onClose: () => void;
  onDelete?: () => void;
  onSave: (input: NewClientInput) => void;
}) {
  const [additionalPhoneCount, setAdditionalPhoneCount] = useState(
    client?.additionalPhones.length ?? 0,
  );
  const addressParts = parseClientAddress(client?.address ?? "");
  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    control,
    formState: { errors, dirtyFields },
  } = useForm<NewClientFormValues>({
    resolver: zodResolver(NewClientFormSchema),
    defaultValues: {
      name: client?.name ?? "",
      phone: formatBrazilianPhoneInput(client?.phone ?? ""),
      ...addressParts,
      additionalPhones:
        client?.additionalPhones.map(formatBrazilianPhoneInput) ?? [],
      additionalAddresses:
        client?.additionalAddresses.map((address) => ({
          ...parseClientAddress(address),
          originalAddress: address,
        })) ?? [],
    },
  });
  const {
    fields: additionalAddressFields,
    append: appendAdditionalAddress,
    remove: removeAdditionalAddress,
  } = useFieldArray({
    control,
    name: "additionalAddresses",
  });
  const primaryPhoneRegistration = register("phone");
  const nameQuery = normalizeClientName(useWatch({ control, name: "name" }));
  const phoneQuery = normalizePhoneForComparison(
    useWatch({ control, name: "phone" }),
  );
  const nameSuggestions =
    !client && nameQuery.length >= 2
      ? existingClients
          .filter((existingClient) =>
            normalizeClientName(existingClient.name).startsWith(nameQuery),
          )
          .slice(0, 5)
      : [];
  const phoneSuggestions =
    !client && phoneQuery.length >= 3
      ? existingClients
          .filter((existingClient) =>
            normalizePhoneForComparison(existingClient.phone).startsWith(
              phoneQuery,
            ),
          )
          .slice(0, 5)
      : [];
  const submissionInProgress = useRef(false);
  const wasSaving = useRef(isSaving);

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

  useEffect(() => {
    if (wasSaving.current && !isSaving) {
      submissionInProgress.current = false;
    }

    wasSaving.current = isSaving;
  }, [isSaving]);

  const submitClient = ({
    street,
    number,
    neighborhood,
    complement,
    ...values
  }: NewClientFormValues) => {
    if (isSaving || submissionInProgress.current) {
      return;
    }

    submissionInProgress.current = true;
    const addressWasChanged = [
      dirtyFields.street,
      dirtyFields.number,
      dirtyFields.neighborhood,
      dirtyFields.complement,
    ].some(Boolean);

    onSave({
      name: values.name,
      phone: values.phone,
      address:
        client && !addressWasChanged
          ? client.address
          : formatClientAddress({ street, number, neighborhood, complement }),
      additionalPhones: values.additionalPhones
        ?.slice(0, additionalPhoneCount)
        .map((phone) => phone.trim())
        .filter(Boolean),
      additionalAddresses: values.additionalAddresses
        ?.map((entry) => {
          if (entry.originalAddress) {
            const parsedOriginal = parseClientAddress(entry.originalAddress);
            const isUnchanged =
              entry.street.trim() === parsedOriginal.street &&
              entry.number.trim() === parsedOriginal.number &&
              entry.neighborhood.trim() === parsedOriginal.neighborhood &&
              entry.complement.trim() === parsedOriginal.complement;

            if (isUnchanged) {
              return entry.originalAddress;
            }
          }

          return formatClientAddress(entry);
        })
        .filter(Boolean),
    });
  };

  const removeAdditionalPhone = (index: number) => {
    const additionalPhones = getValues("additionalPhones") ?? [];
    setValue(
      "additionalPhones",
      additionalPhones.filter((_, currentIndex) => currentIndex !== index),
      { shouldDirty: true },
    );
    setAdditionalPhoneCount((count) => Math.max(count - 1, 0));
  };

  return (
    <div
      className="modal-backdrop [&.modal-backdrop]:[position:fixed] [&.modal-backdrop]:[inset:0] [&.modal-backdrop]:[z-index:10] [&.modal-backdrop]:[display:grid] [&.modal-backdrop]:[place-items:center] [&.modal-backdrop]:[padding:20px] [&.modal-backdrop]:[backdrop-filter:blur(4px)] [&.modal-backdrop]:[background:var(--palette-rgb-0-0-0-alpha-76)] max-[680px]:[&.modal-backdrop]:[padding:12px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="new-order-modal new-client-modal [&.new-client-modal]:[max-height:calc(100vh_-_24px)] [&.new-client-modal]:[width:min(100%,_380px)] [&.new-client-modal]:[overflow-y:auto] [&.new-order-modal]:[border-radius:12px] [&.new-order-modal]:[color:var(--palette-neutral-d7d8db)] [&.new-order-modal]:[box-shadow:0_24px_80px_var(--palette-rgb-0-0-0-alpha-55)] [&.new-order-modal]:[background:var(--palette-neutral-1e1f22)] [&.new-order-modal]:[border:1px_solid_var(--palette-neutral-2c2d30)] min-[2000px]:[&.new-order-modal]:[width:min(100%,_430px)]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-client-title"
        aria-describedby="new-client-description"
      >
        <header className="new-order-modal__header [&.new-order-modal\_\_header]:[display:flex] [&.new-order-modal\_\_header]:[min-height:48px] [&.new-order-modal\_\_header]:[align-items:center] [&.new-order-modal\_\_header]:[gap:9px] [&.new-order-modal\_\_header]:[padding:10px_15px] [&.new-order-modal\_\_header]:[border-bottom:1px_solid_var(--palette-neutral-2e2f32)]">
          <span className="new-order-modal__icon new-client-modal__icon [&_>_span]:[position:absolute] [&_>_span]:[top:0] [&_>_span]:[right:-2px] [&_>_span]:[font-size:calc(10px_*_var(--app-font-scale))] [&_>_span]:[font-weight:800] [&_>_span]:[color:var(--palette-red-ff526d)] [&_svg]:[height:14px] [&_svg]:[width:14px] [&_svg]:[fill:none] [&_svg]:[stroke:currentColor] [&_svg]:[stroke-width:1.8] [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round] [&.new-client-modal\_\_icon]:[position:relative] [&.new-order-modal\_\_icon]:[display:grid] [&.new-order-modal\_\_icon]:[height:23px] [&.new-order-modal\_\_icon]:[width:23px] [&.new-order-modal\_\_icon]:[flex:0_0_23px] [&.new-order-modal\_\_icon]:[place-items:center] [&.new-order-modal\_\_icon]:[border-radius:5px] [&.new-order-modal\_\_icon]:[color:var(--palette-red-ff526d)] [&.new-order-modal\_\_icon]:[background:var(--palette-pink-3b2029)]">
            <NavIcon name="customers" />
            <span aria-hidden="true">+</span>
          </span>
          <div className="new-order-modal__heading [&_h2]:[margin:0] [&_h2]:[font-size:calc(13px_*_var(--app-font-scale))] [&_h2]:[line-height:1.3] [&_h2]:[font-weight:700] [&_h2]:[color:var(--palette-neutral-f0f0f2)] min-[2000px]:[&_h2]:[font-size:calc(15px_*_var(--app-font-scale))] [&_p]:[margin:1px_0_0] [&_p]:[overflow:hidden] [&_p]:[font-size:calc(9px_*_var(--app-font-scale))] [&_p]:[text-overflow:ellipsis] [&_p]:[white-space:nowrap] [&_p]:[color:var(--palette-neutral-92949a)] min-[2000px]:[&_p]:[font-size:calc(11px_*_var(--app-font-scale))] [&.new-order-modal\_\_heading]:[min-width:0] [&.new-order-modal\_\_heading]:[flex:1]">
            <h2 id="new-client-title">
              {client ? "Editar Cliente" : "Novo Cliente"}
            </h2>
            <p id="new-client-description">
              {client
                ? "Atualize as informações cadastrais do cliente"
                : "Preencha as informações cadastrais do cliente"}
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
          className="new-order-form new-client-form [&.new-client-form]:[gap:11px] [&.new-client-form]:[padding:14px_16px_15px] [&.new-order-form]:[display:grid] [&.new-order-form]:[gap:10px] [&.new-order-form]:[padding:14px_15px_15px] max-[680px]:[&.new-order-form]:[gap:9px] max-[680px]:[&.new-order-form]:[padding:12px]"
          onSubmit={(event) => {
            if (isSaving || submissionInProgress.current) {
              event.preventDefault();
              return;
            }

            void handleSubmit(submitClient)(event);
          }}
        >
          {errorMessage && <ErrorMessage message={errorMessage} />}
          {deleteErrorMessage && <ErrorMessage message={deleteErrorMessage} />}
          <label className="form-field [&_input]:[height:30px] [&_input]:[width:100%] [&_input]:[min-width:0] [&_input]:[border-radius:5px] [&_input]:[padding:0_8px] [&_input]:[color:var(--palette-neutral-e0e1e4)] [&_input]:[background:var(--palette-neutral-191a1d)] [&_input]:[border:1px_solid_var(--palette-neutral-303236)] [&_input]:[font:inherit] min-[2000px]:[&_input]:[font-size:calc(12px_*_var(--app-font-scale))] [&_input::placeholder]:[color:var(--palette-neutral-64676e)] [&_input::placeholder]:[opacity:1] [&_input:focus]:[border-color:var(--palette-blue-6861d8)] [&_input:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_input[type='time']]:[color-scheme:dark] [&_select]:[height:30px] [&_select]:[width:100%] [&_select]:[min-width:0] [&_select]:[overflow:hidden] [&_select]:[border-radius:5px] [&_select]:[padding:0_8px] [&_select]:[text-overflow:ellipsis] [&_select]:[white-space:nowrap] [&_select]:[color:var(--palette-neutral-e0e1e4)] [&_select]:[color-scheme:dark] [&_select]:[background:var(--palette-neutral-191a1d)] [&_select]:[border:1px_solid_var(--palette-neutral-303236)] [&_select]:[font:inherit] min-[2000px]:[&_select]:[font-size:calc(12px_*_var(--app-font-scale))] [&_select:focus]:[border-color:var(--palette-blue-6861d8)] [&_select:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_textarea]:[min-height:38px] [&_textarea]:[width:100%] [&_textarea]:[min-width:0] [&_textarea]:[resize:vertical] [&_textarea]:[border-radius:5px] [&_textarea]:[padding:6px_8px] [&_textarea]:[line-height:1.45] [&_textarea]:[color:var(--palette-neutral-e0e1e4)] [&_textarea]:[background:var(--palette-neutral-191a1d)] [&_textarea]:[border:1px_solid_var(--palette-neutral-303236)] [&_textarea]:[font:inherit] min-[2000px]:[&_textarea]:[font-size:calc(12px_*_var(--app-font-scale))] [&_textarea::placeholder]:[color:var(--palette-neutral-64676e)] [&_textarea::placeholder]:[opacity:1] [&_textarea:focus]:[border-color:var(--palette-blue-6861d8)] [&_textarea:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&.form-field]:[display:grid] [&.form-field]:[min-width:0] [&.form-field]:[gap:5px] [&.form-field]:[font-size:calc(9px_*_var(--app-font-scale))] [&.form-field]:[color:var(--palette-neutral-aeb0b6)] min-[2000px]:[&.form-field]:[font-size:calc(11px_*_var(--app-font-scale))] [.new-client-form_&_input]:[height:32px]">
            <span className="form-field__label [&.form-field\_\_label]:[display:flex] [&.form-field\_\_label]:[min-height:12px] [&.form-field\_\_label]:[align-items:center] [&.form-field\_\_label]:[justify-content:space-between] [&.form-field\_\_label]:[gap:4px] [&.form-field\_\_label]:[font-size:calc(9px_*_var(--app-font-scale))] [&.form-field\_\_label]:[font-weight:600] [&.form-field\_\_label]:[color:var(--palette-neutral-babcc1)] min-[2000px]:[&.form-field\_\_label]:[font-size:calc(11px_*_var(--app-font-scale))] [.new-client-form_&]:[font-size:calc(9px_*_var(--app-font-scale))] [.new-client-form_&]:[letter-spacing:0.2px] [.new-client-form_&]:[color:var(--palette-neutral-8d929c)] [.new-client-form_&]:[text-transform:uppercase]">
              Nome completo
            </span>
            <input
              {...register("name")}
              type="text"
              placeholder="Ex: Maria Silva"
              autoComplete="name"
            />
            <ClientSuggestions
              clients={nameSuggestions}
              message="Clientes já cadastrados com nome semelhante"
            />
            {errors.name && (
              <ErrorMessage message={errors.name.message ?? "Nome inválido"} />
            )}
          </label>

          <div className="form-field [&_input]:[height:30px] [&_input]:[width:100%] [&_input]:[min-width:0] [&_input]:[border-radius:5px] [&_input]:[padding:0_8px] [&_input]:[color:var(--palette-neutral-e0e1e4)] [&_input]:[background:var(--palette-neutral-191a1d)] [&_input]:[border:1px_solid_var(--palette-neutral-303236)] [&_input]:[font:inherit] min-[2000px]:[&_input]:[font-size:calc(12px_*_var(--app-font-scale))] [&_input::placeholder]:[color:var(--palette-neutral-64676e)] [&_input::placeholder]:[opacity:1] [&_input:focus]:[border-color:var(--palette-blue-6861d8)] [&_input:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_input[type='time']]:[color-scheme:dark] [&_select]:[height:30px] [&_select]:[width:100%] [&_select]:[min-width:0] [&_select]:[overflow:hidden] [&_select]:[border-radius:5px] [&_select]:[padding:0_8px] [&_select]:[text-overflow:ellipsis] [&_select]:[white-space:nowrap] [&_select]:[color:var(--palette-neutral-e0e1e4)] [&_select]:[color-scheme:dark] [&_select]:[background:var(--palette-neutral-191a1d)] [&_select]:[border:1px_solid_var(--palette-neutral-303236)] [&_select]:[font:inherit] min-[2000px]:[&_select]:[font-size:calc(12px_*_var(--app-font-scale))] [&_select:focus]:[border-color:var(--palette-blue-6861d8)] [&_select:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&_textarea]:[min-height:38px] [&_textarea]:[width:100%] [&_textarea]:[min-width:0] [&_textarea]:[resize:vertical] [&_textarea]:[border-radius:5px] [&_textarea]:[padding:6px_8px] [&_textarea]:[line-height:1.45] [&_textarea]:[color:var(--palette-neutral-e0e1e4)] [&_textarea]:[background:var(--palette-neutral-191a1d)] [&_textarea]:[border:1px_solid_var(--palette-neutral-303236)] [&_textarea]:[font:inherit] min-[2000px]:[&_textarea]:[font-size:calc(12px_*_var(--app-font-scale))] [&_textarea::placeholder]:[color:var(--palette-neutral-64676e)] [&_textarea::placeholder]:[opacity:1] [&_textarea:focus]:[border-color:var(--palette-blue-6861d8)] [&_textarea:focus]:[outline:2px_solid_var(--palette-rgb-104-97-216-alpha-20)] [&.form-field]:[display:grid] [&.form-field]:[min-width:0] [&.form-field]:[gap:5px] [&.form-field]:[font-size:calc(9px_*_var(--app-font-scale))] [&.form-field]:[color:var(--palette-neutral-aeb0b6)] min-[2000px]:[&.form-field]:[font-size:calc(11px_*_var(--app-font-scale))] [.new-client-form_&_input]:[height:32px]">
            <label
              className="form-field__label [&.form-field\_\_label]:[display:flex] [&.form-field\_\_label]:[min-height:12px] [&.form-field\_\_label]:[align-items:center] [&.form-field\_\_label]:[justify-content:space-between] [&.form-field\_\_label]:[gap:4px] [&.form-field\_\_label]:[font-size:calc(9px_*_var(--app-font-scale))] [&.form-field\_\_label]:[font-weight:600] [&.form-field\_\_label]:[color:var(--palette-neutral-babcc1)] min-[2000px]:[&.form-field\_\_label]:[font-size:calc(11px_*_var(--app-font-scale))] [.new-client-form_&]:[font-size:calc(9px_*_var(--app-font-scale))] [.new-client-form_&]:[letter-spacing:0.2px] [.new-client-form_&]:[color:var(--palette-neutral-8d929c)] [.new-client-form_&]:[text-transform:uppercase]"
              htmlFor="client-phone"
            >
              Telefone / WhatsApp
            </label>
            <input
              {...primaryPhoneRegistration}
              onChange={(event) => {
                event.currentTarget.value = formatBrazilianPhoneInput(
                  event.currentTarget.value,
                );
                void primaryPhoneRegistration.onChange(event);
              }}
              id="client-phone"
              type="tel"
              placeholder="Ex: (11) 91234-5678"
              autoComplete="tel"
            />
            {errors.phone && (
              <ErrorMessage
                message={errors.phone.message ?? "Telefone inválido"}
              />
            )}
            <ClientSuggestions
              clients={phoneSuggestions}
              message="Clientes já cadastrados com telefone semelhante"
            />
            {Array.from({ length: additionalPhoneCount }, (_, index) => {
              const phoneRegistration = register(`additionalPhones.${index}`);

              return (
                <div className="grid gap-1" key={index}>
                  <div className="[display:flex] [align-items:center] [gap:6px]">
                    <input
                      className="[min-width:0] [flex:1]"
                      {...phoneRegistration}
                      onChange={(event) => {
                        event.currentTarget.value = formatBrazilianPhoneInput(
                          event.currentTarget.value,
                        );
                        void phoneRegistration.onChange(event);
                      }}
                      type="tel"
                      placeholder="Telefone adicional"
                      aria-label={`Telefone adicional ${index + 1}`}
                    />
                    <button
                      className="additional-field-remove [&.additional-field-remove]:[min-height:24px] [&.additional-field-remove]:[cursor:pointer] [&.additional-field-remove]:[border-radius:5px] [&.additional-field-remove]:[padding:0_8px] [&.additional-field-remove]:[font-size:calc(8px_*_var(--app-font-scale))] [&.additional-field-remove]:[font-weight:600] [&.additional-field-remove]:[color:var(--palette-red-ff5260)] [&.additional-field-remove]:[background:var(--palette-pink-3b2029)] [&.additional-field-remove]:[border:1px_solid_var(--palette-red-59303a)]"
                      type="button"
                      onClick={() => removeAdditionalPhone(index)}
                    >
                      Remover
                    </button>
                  </div>
                  {errors.additionalPhones?.[index]?.message && (
                    <ErrorMessage
                      message={errors.additionalPhones[index].message}
                    />
                  )}
                </div>
              );
            })}
            <button
              className="additional-field-button [&_span]:[font-size:calc(11px_*_var(--app-font-scale))] [&_span]:[color:var(--palette-red-ff4260)] [&.additional-field-button]:[display:inline-flex] [&.additional-field-button]:[min-height:21px] [&.additional-field-button]:[cursor:pointer] [&.additional-field-button]:[align-items:center] [&.additional-field-button]:[gap:5px] [&.additional-field-button]:[justify-self:start] [&.additional-field-button]:[border-radius:5px] [&.additional-field-button]:[padding:0_8px] [&.additional-field-button]:[font-size:calc(9px_*_var(--app-font-scale))] [&.additional-field-button]:[font-weight:600] [&.additional-field-button]:[color:var(--palette-neutral-b7bac1)] [&.additional-field-button]:[background:var(--palette-neutral-1b1c1f)] [&.additional-field-button]:[border:1px_solid_var(--palette-neutral-303236)] [&:hover]:[border-color:var(--palette-neutral-484a50)] [&:hover]:[color:var(--palette-neutral-f0f0f1)]"
              type="button"
              onClick={() => setAdditionalPhoneCount((count) => count + 1)}
            >
              <span aria-hidden="true">＋</span> Adicionar outro telefone
            </button>
          </div>

          <div className="client-address-group [&.client-address-group]:[display:grid] [&.client-address-group]:[gap:5px] [&.client-address-group]:[border-radius:0] [&.client-address-group]:[padding:0] [&.client-address-group]:[background:transparent] [&.client-address-group]:[border:0]">
            <AddressFieldsGroup register={register} errors={errors} />
            {additionalAddressFields.map((field, index) => (
              <div
                className="mt-1.5 grid gap-[6px] border-t border-[var(--palette-neutral-2c2e31)] pt-2.5"
                key={field.id}
              >
                <div className="[display:flex] [align-items:center] [justify-content:space-between] [gap:6px]">
                  <span className={CLIENT_ADDRESS_LABEL_CLASS}>
                    Endereço adicional {index + 1}
                  </span>
                  <button
                    className="additional-field-remove [&.additional-field-remove]:[min-height:24px] [&.additional-field-remove]:[cursor:pointer] [&.additional-field-remove]:[border-radius:5px] [&.additional-field-remove]:[padding:0_8px] [&.additional-field-remove]:[font-size:calc(8px_*_var(--app-font-scale))] [&.additional-field-remove]:[font-weight:600] [&.additional-field-remove]:[color:var(--palette-red-ff5260)] [&.additional-field-remove]:[background:var(--palette-pink-3b2029)] [&.additional-field-remove]:[border:1px_solid_var(--palette-red-59303a)]"
                    type="button"
                    onClick={() => removeAdditionalAddress(index)}
                  >
                    Remover
                  </button>
                </div>
                <AddressFieldsGroup
                  register={register}
                  prefix={`additionalAddresses.${index}`}
                  errors={errors.additionalAddresses?.[index]}
                />
              </div>
            ))}
            <div className="client-address-group__footer [&_>_span]:[text-align:right] [&_>_span]:[font-size:calc(8px_*_var(--app-font-scale))] [&_>_span]:[color:var(--palette-neutral-747983)] [&.client-address-group\_\_footer]:[display:flex] [&.client-address-group\_\_footer]:[align-items:center] [&.client-address-group\_\_footer]:[justify-content:space-between] [&.client-address-group\_\_footer]:[gap:8px]">
              <button
                className="additional-field-button [&_span]:[font-size:calc(11px_*_var(--app-font-scale))] [&_span]:[color:var(--palette-red-ff4260)] [&.additional-field-button]:[display:inline-flex] [&.additional-field-button]:[min-height:21px] [&.additional-field-button]:[cursor:pointer] [&.additional-field-button]:[align-items:center] [&.additional-field-button]:[gap:5px] [&.additional-field-button]:[justify-self:start] [&.additional-field-button]:[border-radius:5px] [&.additional-field-button]:[padding:0_8px] [&.additional-field-button]:[font-size:calc(9px_*_var(--app-font-scale))] [&.additional-field-button]:[font-weight:600] [&.additional-field-button]:[color:var(--palette-neutral-b7bac1)] [&.additional-field-button]:[background:var(--palette-neutral-1b1c1f)] [&.additional-field-button]:[border:1px_solid_var(--palette-neutral-303236)] [&:hover]:[border-color:var(--palette-neutral-484a50)] [&:hover]:[color:var(--palette-neutral-f0f0f1)]"
                type="button"
                onClick={() =>
                  appendAdditionalAddress({
                    street: "",
                    number: "",
                    neighborhood: "",
                    complement: "",
                  })
                }
              >
                <span aria-hidden="true">＋</span> Adicionar outro endereço
              </button>
              <span>Opcional (trabalho, entrega alternativa)</span>
            </div>
          </div>

          <footer className="new-order-form__footer [&_button]:[min-height:30px] [&_button]:[cursor:pointer] [&_button]:[border-radius:5px] [&_button]:[font-size:calc(9px_*_var(--app-font-scale))] [&_button]:[font-weight:700] [&_button]:[border:0] [&.new-order-form\_\_footer]:[margin-top:2px] [&.new-order-form\_\_footer]:[display:flex] [&.new-order-form\_\_footer]:[align-items:center] [&.new-order-form\_\_footer]:[justify-content:space-between] [&.new-order-form\_\_footer]:[gap:8px] [&.new-order-form\_\_footer]:[padding-top:9px] [&.new-order-form\_\_footer]:[border-top:1px_solid_var(--palette-neutral-2e2f32)] [.new-client-form_&]:[margin-top:1px]">
            {client && onDelete && (
              <button
                className="client-details-delete [&.client-details-delete]:[padding:0_10px] [&.client-details-delete]:[color:var(--palette-red-ff526d)] [&.client-details-delete]:[background:var(--palette-pink-3b2029)] [&.client-details-delete]:[border:1px_solid_var(--palette-red-59303a)] [&:disabled]:[cursor:wait] [&:disabled]:[opacity:0.6]"
                type="button"
                disabled={isDeleting}
                onClick={() => {
                  const confirmed = window.confirm(
                    `Tem certeza de que deseja excluir o cliente "${client.name}"?\n\nEsta ação é permanente e excluirá todos os dados deste cliente, incluindo contatos, endereços, pedidos, itens dos pedidos e histórico financeiro. Não é possível desfazer.`,
                  );

                  if (confirmed) {
                    onDelete();
                  }
                }}
              >
                {isDeleting ? "Excluindo..." : "Excluir Cliente"}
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
                disabled={isSaving}
              >
                {isSaving
                  ? "Salvando..."
                  : client
                    ? "Salvar alterações"
                    : "Salvar Cliente"}
              </button>
            </div>
          </footer>
        </form>
      </section>
    </div>
  );
}
