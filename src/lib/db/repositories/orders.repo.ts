import { z } from "zod";

import {
  type AdvanceOrderStatusInput,
  AdvanceOrderStatusInputSchema,
  type CreateOrderInput,
  CreateOrderInputSchema,
  type DeleteOrderInput,
  DeleteOrderInputSchema,
  type Order,
  OrderPaymentMethodSchema,
  OrderSchema,
  OrderStatusSchema,
  type UpdateOrderInput,
  UpdateOrderInputSchema,
} from "../../../features/orders/schemas/order";
import { getDb } from "../client";

const OrderRowSchema = z.object({
  id: z.number().int().positive(),
  client_id: z.number().int().positive(),
  order_number: z.string(),
  order_date: z.string(),
  summary: z.string(),
  payment_method: OrderPaymentMethodSchema,
  total_cents: z.number().int().nonnegative(),
  paid_cents: z.number().int().nonnegative(),
  status: OrderStatusSchema,
  payment_status: z.enum(["credit", "paid"]),
  items_json: z.string(),
  delivery_time: z.string(),
  notes: z.string(),
  completed_at: z.string().nullable(),
  customer: z.string(),
  address: z.string(),
});

const OrderItemsSchema = z.array(z.string().trim().min(1));
const OrderItemRowSchema = z.object({
  order_id: z.number().int().positive(),
  item: z.string().trim().min(1),
});
const InsertIdSchema = z.object({
  lastInsertId: z.number().int().positive(),
});
const OrderNumberRowSchema = z.object({
  order_number: z.string().min(1),
});

function getLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getErrorMessage(error: unknown, action: string): Error {
  if (
    error instanceof Error &&
    (error.message.startsWith("O cliente") ||
      error.message.startsWith("O pedido") ||
      error.message.startsWith("A etapa"))
  ) {
    return error;
  }

  const detail =
    error instanceof Error
      ? ` Detalhe técnico: ${error.message}`
      : typeof error === "string"
        ? ` Detalhe técnico: ${error}`
        : "";

  return new Error(`Não foi possível ${action}. Tente novamente.${detail}`, {
    cause: error,
  });
}

function formatTime(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new Error("O horário de um pedido está inválido no banco de dados.");
  }

  return date.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDeliveryTime(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new Error("O horário de entrega de um pedido está inválido.");
  }

  return `Entregue às ${date.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  })}`;
}

export function getCurrentOrderDateKey(): string {
  return getLocalDateKey(new Date());
}

export async function listOrdersForDate(dateKey: string): Promise<Order[]> {
  try {
    const parsedDateKey = z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .parse(dateKey);
    const db = await getDb();
    const [orderRows, legacyItemRows] = await Promise.all([
      db.select<unknown[]>(
        `SELECT
          client_orders.id,
          client_orders.client_id,
          client_orders.order_number,
          client_orders.order_date,
          client_orders.summary,
          client_orders.payment_method,
          client_orders.total_cents,
          client_orders.paid_cents,
          client_orders.status,
          client_orders.payment_status,
          client_orders.items_json,
          client_orders.delivery_time,
          client_orders.notes,
          client_orders.completed_at,
          clients.name AS customer,
          COALESCE(
            NULLIF(client_orders.delivery_address, ''),
            clients.address
          ) AS address
        FROM client_orders
        INNER JOIN clients ON clients.id = client_orders.client_id
        WHERE date(client_orders.order_date, 'localtime') = $1
        ORDER BY client_orders.id`,
        [parsedDateKey],
      ),
      db.select<unknown[]>(
        "SELECT order_id, item FROM client_order_items ORDER BY position, id",
      ),
    ]);
    const rows = z.array(OrderRowSchema).parse(orderRows);
    const legacyItemsByOrder = new Map<number, string[]>();

    for (const { order_id: orderId, item } of z
      .array(OrderItemRowSchema)
      .parse(legacyItemRows)) {
      const items = legacyItemsByOrder.get(orderId) ?? [];
      items.push(item);
      legacyItemsByOrder.set(orderId, items);
    }

    return rows.map((row) => {
      const storedItems = OrderItemsSchema.parse(JSON.parse(row.items_json));
      const items =
        storedItems.length > 0
          ? storedItems
          : (legacyItemsByOrder.get(row.id) ?? []);
      const deliveredAt = row.completed_at
        ? formatDeliveryTime(row.completed_at)
        : undefined;

      return OrderSchema.parse({
        id: row.id,
        clientId: row.client_id,
        number: row.order_number.split("-").at(-1) ?? row.order_number,
        customer: row.customer,
        address: row.address,
        time: formatTime(row.order_date),
        items,
        notes: row.notes,
        payment:
          row.paid_cents === 0
            ? "Fiado"
            : row.paid_cents < row.total_cents
              ? `${row.payment_method} · Parcial`
              : row.paid_cents > row.total_cents
                ? `${row.payment_method} · Pago a mais`
                : row.payment_method,
        paymentMethod: row.payment_method,
        totalCents: row.total_cents,
        paidCents: row.paid_cents,
        deliveryTime: row.delivery_time,
        status: row.status,
        ...(deliveredAt ? { deliveredAt } : {}),
      });
    });
  } catch (error) {
    throw getErrorMessage(error, "carregar os pedidos de hoje");
  }
}

export async function createOrder(rawInput: CreateOrderInput): Promise<string> {
  try {
    const input = CreateOrderInputSchema.parse(rawInput);
    const db = await getDb();
    const dateKey = getCurrentOrderDateKey();
    const summary = input.notes
      ? `${input.items.join(", ")} — Observação: ${input.notes}`
      : input.items.join(", ");

    const result = await db.execute(
      `INSERT INTO client_orders (
        client_id,
        order_number,
        order_date,
        summary,
        payment_method,
        total_cents,
        paid_cents,
        status,
        payment_status,
        items_json,
        delivery_time,
        delivery_address,
        notes
      ) VALUES (
        $1,
        $2 || '-' || printf('%03d', (
          SELECT COALESCE(
            MAX(CAST(substr(order_number, length($2) + 2) AS INTEGER)),
            0
          ) + 1
          FROM client_orders
          WHERE date(order_date, 'localtime') = $2
        )),
        $3, $4, $5, $6, $7, 'preparing', $8, $9, $10, $11, $12
      )`,
      [
        input.clientId,
        dateKey,
        new Date().toISOString(),
        summary,
        input.paymentMethod,
        input.totalCents,
        input.paidCents,
        input.paidCents < input.totalCents ? "credit" : "paid",
        JSON.stringify(input.items),
        input.deliveryTime,
        input.deliveryAddress,
        input.notes,
      ],
    );
    const insertedId = InsertIdSchema.parse(result).lastInsertId;
    const rows = z
      .array(OrderNumberRowSchema)
      .parse(
        await db.select<unknown[]>(
          "SELECT order_number FROM client_orders WHERE id = $1",
          [insertedId],
        ),
      );
    const orderNumber = rows[0]?.order_number;

    if (!orderNumber) {
      throw new Error(
        "O pedido foi salvo, mas o número não pôde ser recuperado.",
      );
    }

    return orderNumber.split("-").at(-1) ?? orderNumber;
  } catch (error) {
    throw getErrorMessage(error, "cadastrar o pedido");
  }
}

export async function updateOrder(rawInput: UpdateOrderInput): Promise<void> {
  try {
    const input = UpdateOrderInputSchema.parse(rawInput);
    const db = await getDb();
    const summary = input.notes
      ? `${input.items.join(", ")} — Observação: ${input.notes}`
      : input.items.join(", ");
    const result = await db.execute(
      `UPDATE client_orders
      SET client_id = $1,
          summary = $2,
          payment_method = $3,
          total_cents = $4,
          paid_cents = $5,
          payment_status = $6,
          items_json = $7,
          delivery_time = $8,
          delivery_address = $9,
          notes = $10
      WHERE id = $11
        AND date(order_date, 'localtime') = $12`,
      [
        input.clientId,
        summary,
        input.paymentMethod,
        input.totalCents,
        input.paidCents,
        input.paidCents < input.totalCents ? "credit" : "paid",
        JSON.stringify(input.items),
        input.deliveryTime,
        input.deliveryAddress,
        input.notes,
        input.id,
        input.dateKey,
      ],
    );

    if (result.rowsAffected === 0) {
      throw new Error("O pedido não foi encontrado hoje para edição.");
    }
  } catch (error) {
    throw getErrorMessage(error, "editar o pedido");
  }
}

export async function deleteOrder(rawInput: DeleteOrderInput): Promise<void> {
  try {
    const input = DeleteOrderInputSchema.parse(rawInput);
    const db = await getDb();
    const result = await db.execute(
      `DELETE FROM client_orders
      WHERE id = $1
        AND date(order_date, 'localtime') = $2`,
      [input.id, input.dateKey],
    );

    if (result.rowsAffected === 0) {
      throw new Error("O pedido não foi encontrado hoje para exclusão.");
    }
  } catch (error) {
    throw getErrorMessage(error, "excluir o pedido");
  }
}

export async function advanceOrderStatus(
  rawInput: AdvanceOrderStatusInput,
): Promise<void> {
  try {
    const input = AdvanceOrderStatusInputSchema.parse(rawInput);
    const db = await getDb();
    const completedAt =
      input.nextStatus === "completed" ? new Date().toISOString() : null;
    const result = await db.execute(
      `UPDATE client_orders
      SET status = $1,
          completed_at = CASE WHEN $1 = 'completed' THEN $2 ELSE NULL END
      WHERE id = $3
        AND status = $4
        AND date(order_date, 'localtime') = $5`,
      [
        input.nextStatus,
        completedAt,
        input.id,
        input.currentStatus,
        input.dateKey,
      ],
    );

    if (result.rowsAffected === 0) {
      throw new Error(
        "O pedido não foi encontrado hoje ou já foi atualizado por outra operação.",
      );
    }
  } catch (error) {
    throw getErrorMessage(error, "atualizar a etapa do pedido");
  }
}
