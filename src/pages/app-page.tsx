import { useState } from "react";

import { type AppPage, AppSidebar } from "../components/app-sidebar";
import { twClasses } from "../lib/utils/tailwind-classes";
import { ClientsPage } from "./clients/clients-page";
import { DashboardPage } from "./dashboard/dashboard-page";
import { OrdersPage } from "./orders/orders-page";

export default function AppPageRoot() {
  const [activePage, setActivePage] = useState<AppPage>("dashboard");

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
          <ClientsPage />
        )}
      </section>
    </main>
  );
}
