import type { ReactNode } from "react";

import { ChefHatIcon, NavIcon } from "./icons/navigation-icons";

export type AppPage = "dashboard" | "orders" | "clients";

type AppSidebarProps = {
  activePage: AppPage;
  onPageChange: (page: AppPage) => void;
};

type NavItemProps = {
  page: AppPage;
  activePage: AppPage;
  icon: "dashboard" | "orders" | "customers";
  label: string;
  onPageChange: (page: AppPage) => void;
};

function NavItem({
  page,
  activePage,
  icon,
  label,
  onPageChange,
}: NavItemProps): ReactNode {
  return (
    <button
      className={activePage === page ? "nav-link nav-link--active" : "nav-link"}
      type="button"
      aria-current={activePage === page ? "page" : undefined}
      onClick={() => onPageChange(page)}
    >
      <NavIcon name={icon} />
      <span>{label}</span>
    </button>
  );
}

export function AppSidebar({ activePage, onPageChange }: AppSidebarProps) {
  return (
    <aside className="sidebar">
      <a className="brand" href="#" aria-label="Naza Refeições">
        <span className="brand__icon">
          <ChefHatIcon />
        </span>
        <span>
          Naza
          <br />
          Refeições
        </span>
      </a>

      <nav className="sidebar__nav" aria-label="Navegação principal">
        <NavItem
          page="dashboard"
          activePage={activePage}
          icon="dashboard"
          label="Dashboard"
          onPageChange={onPageChange}
        />
        <NavItem
          page="orders"
          activePage={activePage}
          icon="orders"
          label="Pedidos"
          onPageChange={onPageChange}
        />
        <NavItem
          page="clients"
          activePage={activePage}
          icon="customers"
          label="Clientes"
          onPageChange={onPageChange}
        />
      </nav>
    </aside>
  );
}
