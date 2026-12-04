import type { ReactNode } from "react";

import { ChefHatIcon, NavIcon } from "./icons/navigation-icons";

export type AppPage = "dashboard" | "orders" | "clients" | "settings";

type AppSidebarProps = {
  activePage: AppPage;
  onPageChange: (page: AppPage) => void;
};

type NavItemProps = {
  page: AppPage;
  activePage: AppPage;
  icon: "dashboard" | "orders" | "customers" | "settings";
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
      className={
        activePage === page
          ? "nav-link nav-link--active [display:flex] [min-height:36px] [width:100%] [cursor:pointer] [align-items:center] [gap:10px] [border-radius:7px] [padding:0_11px] [text-align:left] [font-size:calc(13px_*_var(--app-font-scale))] [font-weight:700] [color:white] [box-shadow:0_4px_12px_var(--palette-rgb-255-40-81-alpha-18)] [background:var(--palette-red-ff2851)] [border:0] [text-decoration:none] max-[680px]:[min-height:34px] max-[680px]:[justify-content:center] max-[680px]:[gap:0] max-[680px]:[padding:0_9px] min-[2000px]:[min-height:40px] min-[2000px]:[font-size:calc(15px_*_var(--app-font-scale))] max-[680px]:[&_span]:[display:none] [&_svg]:[height:16px] [&_svg]:[width:16px] [&_svg]:[flex:0_0_16px] [&_svg]:[fill:none] [&_svg]:[stroke:currentColor] [&_svg]:[stroke-width:1.6] [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round] max-[680px]:[&_svg]:[height:17px] max-[680px]:[&_svg]:[width:17px]"
          : "nav-link [display:flex] [min-height:36px] [width:100%] [cursor:pointer] [align-items:center] [gap:10px] [border-radius:7px] [padding:0_11px] [text-align:left] [font-size:calc(13px_*_var(--app-font-scale))] [color:var(--palette-neutral-a7a9ae)] [background:transparent] [border:0] [text-decoration:none] max-[680px]:[min-height:34px] max-[680px]:[justify-content:center] max-[680px]:[gap:0] max-[680px]:[padding:0_9px] min-[2000px]:[min-height:40px] min-[2000px]:[font-size:calc(15px_*_var(--app-font-scale))] max-[680px]:[&_span]:[display:none] [&_svg]:[height:16px] [&_svg]:[width:16px] [&_svg]:[flex:0_0_16px] [&_svg]:[fill:none] [&_svg]:[stroke:currentColor] [&_svg]:[stroke-width:1.6] [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round] max-[680px]:[&_svg]:[height:17px] max-[680px]:[&_svg]:[width:17px]"
      }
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
    <aside className="sidebar [&.sidebar]:[display:flex] [&.sidebar]:[flex:0_0_165px] [&.sidebar]:[flex-direction:column] [&.sidebar]:[padding:14px_10px] [&.sidebar]:[background:var(--palette-neutral-202123)] [&.sidebar]:[border-right:1px_solid_var(--palette-neutral-303134)] max-[900px]:[&.sidebar]:[flex-basis:145px] max-[680px]:[&.sidebar]:[flex:0_0_auto] max-[680px]:[&.sidebar]:[flex-direction:row] max-[680px]:[&.sidebar]:[align-items:center] max-[680px]:[&.sidebar]:[justify-content:space-between] max-[680px]:[&.sidebar]:[gap:12px] max-[680px]:[&.sidebar]:[padding:10px_12px] max-[680px]:[&.sidebar]:[border-bottom:1px_solid_var(--palette-neutral-303134)] max-[680px]:[&.sidebar]:[border-right:0] min-[2000px]:[&.sidebar]:[flex-basis:180px]">
      <a
        className="brand max-[680px]:[&_br]:[display:none] [&.brand]:[display:flex] [&.brand]:[align-items:flex-start] [&.brand]:[gap:10px] [&.brand]:[padding:0_6px_22px] [&.brand]:[font-size:calc(16px_*_var(--app-font-scale))] [&.brand]:[line-height:1.35] [&.brand]:[font-weight:700] [&.brand]:[color:var(--palette-neutral-f5f5f6)] [&.brand]:[text-decoration:none] max-[680px]:[&.brand]:[align-items:center] max-[680px]:[&.brand]:[gap:7px] max-[680px]:[&.brand]:[padding:0] max-[680px]:[&.brand]:[font-size:calc(13px_*_var(--app-font-scale))] min-[2000px]:[&.brand]:[font-size:calc(18px_*_var(--app-font-scale))]"
        href="#"
        aria-label="Naza Refeições"
      >
        <span className="brand__icon [&_svg]:[width:100%] [&_svg]:[fill:none] [&_svg]:[stroke:currentColor] [&_svg]:[stroke-width:1.8] [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round] [&.brand\_\_icon]:[display:inline-flex] [&.brand\_\_icon]:[height:23px] [&.brand\_\_icon]:[width:20px] [&.brand\_\_icon]:[color:var(--palette-red-ff3158)] max-[680px]:[&.brand\_\_icon]:[height:20px] max-[680px]:[&.brand\_\_icon]:[width:19px]">
          <ChefHatIcon />
        </span>
        <span>
          Naza
          <br />
          Refeições
        </span>
      </a>

      <nav
        className="sidebar__nav [&.sidebar\_\_nav]:[display:grid] [&.sidebar\_\_nav]:[gap:5px] max-[680px]:[&.sidebar\_\_nav]:[display:flex] max-[680px]:[&.sidebar\_\_nav]:[gap:4px]"
        aria-label="Navegação principal"
      >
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
      <nav
        className="sidebar__settings [&.sidebar\_\_settings]:[margin-top:auto] max-[680px]:[&.sidebar\_\_settings]:[margin-top:0] max-[680px]:[&.sidebar\_\_settings]:[margin-left:auto]"
        aria-label="Configurações"
      >
        <NavItem
          page="settings"
          activePage={activePage}
          icon="settings"
          label="Configurações"
          onPageChange={onPageChange}
        />
      </nav>
    </aside>
  );
}
