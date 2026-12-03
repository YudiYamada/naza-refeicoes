import { z } from "zod";

import {
  type DashboardStats,
  DashboardStatsSchema,
} from "../../../features/dashboard/schemas/dashboard";
import {
  OrderPaymentMethodSchema,
  OrderStatusSchema,
} from "../../../features/orders/schemas/order";
import { getDb } from "../client";

const DashboardOrderRowSchema = z.object({
  id: z.number().int().positive(),
  order_date: z.string(),
  payment_method: OrderPaymentMethodSchema,
  total_cents: z.number().int().nonnegative(),
  paid_cents: z.number().int().nonnegative(),
  status: OrderStatusSchema,
  items_json: z.string(),
});
const LegacyItemRowSchema = z.object({
  order_id: z.number().int().positive(),
  item: z.string().trim().min(1),
});
const DebtRowSchema = z.object({
  debt_cents: z.number().int().nonnegative(),
});
const OrderItemsSchema = z.array(z.string().trim().min(1));

function getLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getWeekdays(dateKey: string) {
  const [year, month, day] = dateKey.split("-").map(Number);
  const selectedDate = new Date(year, month - 1, day, 12);

  if (
    Number.isNaN(selectedDate.getTime()) ||
    getLocalDateKey(selectedDate) !== dateKey
  ) {
    throw new Error("A data informada para o dashboard é inválida.");
  }

  const monday = new Date(selectedDate);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));

  return Array.from({ length: 7 }, (_, index) => {
    const weekday = new Date(monday);
    weekday.setDate(monday.getDate() + index);

    return {
      dateKey: getLocalDateKey(weekday),
      day: weekday.toLocaleDateString("pt-BR", { weekday: "short" })
        .replace(".", "")
        .replace(/^./, (letter) => letter.toLocaleUpperCase("pt-BR")),
      revenueCents: 0,
      ordersCount: 0,
      isToday: getLocalDateKey(weekday) === dateKey,
    };
  });
}

function getErrorMessage(error: unknown): Error {
  const detail =
    error instanceof Error
      ? ` Detalhe técnico: ${error.message}`
      : typeof error === "string"
        ? ` Detalhe técnico: ${error}`
        : "";

  return new Error(`Não foi possível carregar os indicadores do dashboard.${detail}`, {
    cause: error,
  });
}

export async function getDashboardStats(
  dateKey: string,
): Promise<DashboardStats> {
  try {
    const parsedDateKey = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).parse(dateKey);
    const week = getWeekdays(parsedDateKey);
    const startDate = week[0].dateKey;
    const weekdayEndDate = week[week.length - 1].dateKey;
    const endDate =
      parsedDateKey > weekdayEndDate ? parsedDateKey : weekdayEndDate;
    const db = await getDb();
    const [orderRows, legacyItemRows, debtRows] = await Promise.all([
      db.select<unknown[]>(
        `SELECT
          id,
          order_date,
          payment_method,
          total_cents,
          paid_cents,
          status,
          items_json
        FROM client_orders
        WHERE date(order_date, 'localtime') BETWEEN $1 AND $2
        ORDER BY id`,
        [startDate, endDate],
      ),
      db.select<unknown[]>(
        `SELECT client_order_items.order_id, client_order_items.item
        FROM client_order_items
        INNER JOIN client_orders ON client_orders.id = client_order_items.order_id
        WHERE date(client_orders.order_date, 'localtime') BETWEEN $1 AND $2
        ORDER BY client_order_items.position, client_order_items.id`,
        [startDate, endDate],
      ),
      db.select<unknown[]>(`
        SELECT COALESCE(SUM(
          CASE
            WHEN total_cents > paid_cents THEN total_cents - paid_cents
            ELSE 0
          END
        ), 0) AS debt_cents
        FROM client_orders
      `),
    ]);

    const orders = z.array(DashboardOrderRowSchema).parse(orderRows);
    const legacyItemsByOrder = new Map<number, string[]>();

    for (const { order_id: orderId, item } of z
      .array(LegacyItemRowSchema)
      .parse(legacyItemRows)) {
      const items = legacyItemsByOrder.get(orderId) ?? [];
      items.push(item);
      legacyItemsByOrder.set(orderId, items);
    }

    const weekByDate = new Map(week.map((weekday) => [weekday.dateKey, weekday]));
    const paymentTotals = new Map<
      string,
      { count: number }
    >();
    const dishCounts = new Map<string, number>();
    const statuses = {
      preparing: 0,
      delivery: 0,
      completed: 0,
    };
    let revenueCents = 0;
    let ordersCount = 0;
    let totalPortions = 0;

    for (const order of orders) {
      const orderDate = new Date(order.order_date);

      if (Number.isNaN(orderDate.getTime())) {
        throw new Error("A data de um pedido está inválida no banco de dados.");
      }

      const orderDateKey = getLocalDateKey(orderDate);
      const weekday = weekByDate.get(orderDateKey);

      if (weekday) {
        weekday.revenueCents += order.total_cents;
        weekday.ordersCount += 1;
      }

      if (orderDateKey !== parsedDateKey) {
        continue;
      }

      revenueCents += order.total_cents;
      ordersCount += 1;
      statuses[order.status] += 1;

      const payment = paymentTotals.get(order.payment_method) ?? {
        count: 0,
      };
      payment.count += 1;
      paymentTotals.set(order.payment_method, payment);

      const storedItems = OrderItemsSchema.parse(JSON.parse(order.items_json));
      const items =
        storedItems.length > 0
          ? storedItems
          : (legacyItemsByOrder.get(order.id) ?? []);
      totalPortions += items.length;

      for (const item of items) {
        dishCounts.set(item, (dishCounts.get(item) ?? 0) + 1);
      }
    }

    const debt = DebtRowSchema.parse(z.array(DebtRowSchema).parse(debtRows)[0]);
    const payments = Array.from(paymentTotals, ([name, totals]) => ({
      name: OrderPaymentMethodSchema.parse(name),
      ...totals,
      share: ordersCount === 0 ? 0 : Math.round((totals.count / ordersCount) * 100),
    })).sort((left, right) => right.count - left.count);
    const dishes = Array.from(dishCounts, ([name, count]) => ({
      name,
      count,
      share: totalPortions === 0 ? 0 : Math.round((count / totalPortions) * 100),
    }))
      .sort((left, right) => right.count - left.count)
      .slice(0, 4);

    return DashboardStatsSchema.parse({
      revenueCents,
      ordersCount,
      debtCents: debt.debt_cents,
      week,
      payments,
      paymentOrdersCount: ordersCount,
      dishes,
      totalPortions,
      statuses,
    });
  } catch (error) {
    throw getErrorMessage(error);
  }
}
