import "../App.css";

import { useState } from "react";

import { type AppPage,AppSidebar } from "../components/app-sidebar";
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
        const orderToUpdate = recentOrders.find((order) => order.number === orderNumber);
        if (!orderToUpdate || orderToUpdate.paymentStatus === paymentStatus) return client;

        const debtChange = paymentStatus === "paid" ? -orderToUpdate.amount : orderToUpdate.amount;

        return {
          ...client,
          debt: Math.max(0, Math.round((client.debt + debtChange) * 100) / 100),
          recentOrders: recentOrders.map((order) =>
            order.number === orderNumber
              ? {
                  ...order,
                  paymentStatus,
                  status: paymentStatus === "paid" ? "Pago" : "Fiado",
                  ...(paymentStatus === "credit" ? { paymentMethod: "Fiado" } : {}),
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
    <main className="app-shell">
      <AppSidebar activePage={activePage} onPageChange={setActivePage} />
      <section
        className={`workspace${activePage === "clients" ? " workspace--clients" : ""}${activePage === "dashboard" ? " workspace--dashboard" : ""}`}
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
