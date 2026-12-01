import { useState } from "react";

import { type AppPage, AppSidebar } from "../components/app-sidebar";
import { twClasses } from "../lib/utils/tailwind-classes";
import { ClientsPage } from "./clients/clients-page";
import { DashboardPage } from "./dashboard/dashboard-page";
import { OrdersPage } from "./orders/orders-page";
import type { Client, ClientOrder } from "./shared/page-types";
import { initialClients } from "./shared/seed-data";

export default function AppPageRoot() {
  const [activePage, setActivePage] = useState<AppPage>("dashboard");
  const [clientList, setClientList] = useState(initialClients);

  const handleSetOrderPaymentStatus = (
    clientPhone: string,
    orderNumber: string,
    paymentStatus: ClientOrder["paymentStatus"],
  ) => {
    setClientList((currentClients) =>
      currentClients.map((client) => {
        if (client.phone !== clientPhone) return client;

        const recentOrders = client.recentOrders ?? [];
        const orderToUpdate = recentOrders.find(
          (order) => order.number === orderNumber,
        );
        if (!orderToUpdate || orderToUpdate.paymentStatus === paymentStatus)
          return client;

        const debtChange =
          paymentStatus === "paid"
            ? -orderToUpdate.amount
            : orderToUpdate.amount;

        return {
          ...client,
          debt: Math.max(0, Math.round((client.debt + debtChange) * 100) / 100),
          recentOrders: recentOrders.map((order) =>
            order.number === orderNumber
              ? {
                  ...order,
                  paymentStatus,
                  status: paymentStatus === "paid" ? "Pago" : "Fiado",
                  ...(paymentStatus === "credit"
                    ? { paymentMethod: "Fiado" }
                    : {}),
                }
              : order,
          ),
        };
      }),
    );
  };

  const handleAddClient = (client: Client) => {
    setClientList((currentClients) => [...currentClients, client]);
  };

  return (
    <main className="app-shell [&.app-shell]:[display:flex] [&.app-shell]:[height:calc(100vh_-_12px)] [&.app-shell]:[min-height:620px] [&.app-shell]:[width:100%] [&.app-shell]:[overflow:hidden] [&.app-shell]:[border-radius:12px] [&.app-shell]:[box-shadow:0_0_0_1px_var(--palette-rgb-0-0-0-alpha-35)] [&.app-shell]:[background:var(--palette-neutral-17181a)] [&.app-shell]:[border:1px_solid_var(--palette-neutral-3a3b3e)] max-[680px]:[&.app-shell]:[height:auto] max-[680px]:[&.app-shell]:[min-height:100vh] max-[680px]:[&.app-shell]:[flex-direction:column] max-[680px]:[&.app-shell]:[border-radius:0] max-[680px]:[&.app-shell]:[border:0]">
      <AppSidebar activePage={activePage} onPageChange={setActivePage} />
      <section
        className={twClasses(
          `workspace ${activePage === "clients" ? "workspace--clients" : ""}${activePage === "dashboard" ? "workspace--dashboard" : ""}`,
        )}
      >
        {activePage === "dashboard" ? (
          <DashboardPage />
        ) : activePage === "orders" ? (
          <OrdersPage />
        ) : (
          <ClientsPage
            clients={clientList}
            onAddClient={handleAddClient}
            onSetOrderPaymentStatus={handleSetOrderPaymentStatus}
          />
        )}
      </section>
    </main>
  );
}
