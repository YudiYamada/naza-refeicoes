import { z } from "zod";

import { OrderPaymentMethodSchema, OrderStatusSchema } from "../../orders/schemas/order";

const CountSchema = z.number().int().nonnegative();
const CentsSchema = CountSchema.max(Number.MAX_SAFE_INTEGER);

export const DashboardStatsSchema = z.object({
  revenueCents: CentsSchema,
  ordersCount: CountSchema,
  debtCents: CentsSchema,
  week: z.array(
    z.object({
      dateKey: z.string(),
      day: z.string(),
      revenueCents: CentsSchema,
      ordersCount: CountSchema,
      isToday: z.boolean(),
    }),
  ),
  payments: z.array(
    z.object({
      name: OrderPaymentMethodSchema,
      count: CountSchema,
      share: CountSchema,
    }),
  ),
  paymentOrdersCount: CountSchema,
  dishes: z.array(
    z.object({
      name: z.string().min(1),
      count: CountSchema,
      share: CountSchema,
    }),
  ),
  totalPortions: CountSchema,
  statuses: z.record(OrderStatusSchema, CountSchema),
});

export type DashboardStats = z.infer<typeof DashboardStatsSchema>;
