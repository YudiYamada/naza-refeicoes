export function twClasses(...values: Array<string | undefined>): string {
  const classNames = values.flatMap(
    (value) => value?.split(/\s+/).filter(Boolean) ?? [],
  );
  return classNames
    .flatMap((className) => [
      className,
      ...(tailwindUtilities[className] ?? []),
    ])
    .join(" ");
}

const tailwindUtilities: Record<string, string[]> = {
  "order-card": [
    "[&.order-card]:[flex:0_0_auto]",
    "[&.order-card]:[border-radius:7px]",
    "[&.order-card]:[padding:11px_10px_9px]",
    "[&.order-card]:[box-shadow:0_2px_5px_var(--palette-rgb-0-0-0-alpha-8)]",
    "[&.order-card]:[background:var(--palette-neutral-242527)]",
    "[&.order-card]:[border-left:2px_solid_transparent]",
    "max-[680px]:[&.order-card]:[padding-right:10px]",
    "max-[680px]:[&.order-card]:[padding-left:10px]",
    "max-[900px]:[&.order-card]:[padding-right:7px]",
    "max-[900px]:[&.order-card]:[padding-left:7px]",
  ],
  "order-card--completed": [
    "[&.order-card--completed]:[border-left-color:var(--palette-green-37bd92)]",
  ],
  "order-card--delivery": [
    "[&.order-card--delivery]:[border-left-color:var(--palette-blue-8caaff)]",
  ],
  "order-card--preparing": [
    "[&.order-card--preparing]:[border-left-color:var(--palette-amber-d99d13)]",
  ],
  "order-column": [
    "[&.order-column]:[display:flex]",
    "[&.order-column]:[min-width:0]",
    "[&.order-column]:[flex-direction:column]",
    "[&.order-column]:[overflow:hidden]",
    "[&.order-column]:[border-radius:8px_8px_0_0]",
    "[&.order-column]:[padding:10px_9px_0]",
    "[&.order-column]:[background:var(--palette-neutral-1b1c1e)]",
    "max-[680px]:[&.order-column]:[max-height:430px]",
    "max-[680px]:[&.order-column]:[border-radius:8px]",
    "max-[680px]:[&.order-column]:[padding:10px_9px_0]",
    "max-[900px]:[&.order-column]:[padding-right:6px]",
    "max-[900px]:[&.order-column]:[padding-left:6px]",
  ],
  "payment-tag": [
    "[&.payment-tag]:[display:inline-flex]",
    "[&.payment-tag]:[min-height:15px]",
    "[&.payment-tag]:[align-items:center]",
    "[&.payment-tag]:[border-radius:2px]",
    "[&.payment-tag]:[padding:0_5px]",
    "[&.payment-tag]:[font-size:calc(8px_*_var(--app-font-scale))]",
    "[&.payment-tag]:[font-weight:700]",
    "[&.payment-tag]:[color:var(--palette-green-48c49d)]",
    "[&.payment-tag]:[background:var(--palette-green-164638)]",
  ],
  "payment-tag--card": [
    "[&.payment-tag--card]:[color:var(--palette-blue-8fb5f5)]",
    "[&.payment-tag--card]:[background:var(--palette-blue-203d62)]",
  ],
  "payment-tag--completed": [
    "[&.payment-tag--completed]:[color:var(--palette-green-48c49d)]",
    "[&.payment-tag--completed]:[background:var(--palette-green-164638)]",
  ],
  "payment-tag--delivery": [
    "[&.payment-tag--delivery]:[color:var(--palette-green-48c49d)]",
    "[&.payment-tag--delivery]:[background:var(--palette-green-164638)]",
  ],
  workspace: [
    "[&.workspace]:[display:flex]",
    "[&.workspace]:[min-width:0]",
    "[&.workspace]:[flex:1]",
    "[&.workspace]:[flex-direction:column]",
    "[&.workspace]:[padding:16px_16px_16px]",
    "max-[680px]:[&.workspace]:[min-height:0]",
    "max-[680px]:[&.workspace]:[padding:22px_12px_16px]",
    "max-[900px]:[&.workspace]:[padding-right:10px]",
    "max-[900px]:[&.workspace]:[padding-left:10px]",
  ],
  "workspace--clients": [
    "[&.workspace--clients]:[padding-top:16px]",
    "max-[680px]:[&.workspace--clients]:[padding-top:22px]",
  ],
  "workspace--dashboard": [
    "[&.workspace--dashboard]:[padding:16px_16px_14px]",
    "max-[680px]:[&.workspace--dashboard]:[padding-top:22px]",
    "max-[900px]:[&.workspace--dashboard]:[padding-right:10px]",
    "max-[900px]:[&.workspace--dashboard]:[padding-left:10px]",
  ],
};
