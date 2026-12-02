import { z } from "zod";

import {
  type Client,
  ClientSchema,
  type NewClientInput,
  NewClientSchema,
  type UpdateClientInput,
  type UpdateClientOrderPaymentInput,
  UpdateClientOrderPaymentSchema,
  UpdateClientSchema,
} from "../../../features/clients/schemas/client";
import {
  normalizeClientName,
  normalizePhoneForComparison,
} from "../../utils/client-identity";
import { getDb } from "../client";

const ClientRowSchema = z.object({
  id: z.number().int().positive(),
  name: z.string(),
  phone: z.string(),
  address: z.string(),
  balance_cents: z.number().int().nonnegative(),
  orders_count: z.number().int().nonnegative(),
  lifetime_orders: z.number().int().nonnegative(),
  registered_at: z.string(),
  debt_cents: z.number().int().nonnegative().nullable(),
});

const ClientIdentityRowSchema = z.object({
  id: z.number().int().positive(),
  name: z.string(),
  phone: z.string(),
});

const ContactRowSchema = z.object({
  client_id: z.number().int().positive(),
  phone: z.string(),
});

const AddressRowSchema = z.object({
  client_id: z.number().int().positive(),
  address: z.string(),
});

const LocationInfoRowSchema = z.object({
  client_id: z.number().int().positive(),
  info: z.string(),
});

const OrderRowSchema = z.object({
  id: z.number().int().positive(),
  client_id: z.number().int().positive(),
  order_number: z.string(),
  order_date: z.string(),
  summary: z.string(),
  payment_method: z.string(),
  total_cents: z.number().int().nonnegative(),
  paid_cents: z.number().int().nonnegative(),
  status: z.string(),
  payment_status: z.enum(["credit", "paid"]),
  items_json: z.string(),
});

const OrderItemRowSchema = z.object({
  order_id: z.number().int().positive(),
  item: z.string(),
});

const InsertIdSchema = z.object({
  lastInsertId: z.number().int().positive(),
});

function getErrorDetail(error: unknown): string | null {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === "string") {
    return error;
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }

  return null;
}

function getErrorMessage(error: unknown, action: string): Error {
  if (
    error instanceof Error &&
    (error.message.startsWith("Não foi possível reverter") ||
      error.message.startsWith("O cliente") ||
      error.message.startsWith("O pedido"))
  ) {
    return error;
  }

  const errorDetail = getErrorDetail(error);
  const detail = errorDetail ? ` Detalhe técnico: ${errorDetail}` : "";

  return new Error(`Não foi possível ${action}. Tente novamente.${detail}`, {
    cause: error,
  });
}

async function ensureUniqueClientIdentity(
  db: Awaited<ReturnType<typeof getDb>>,
  name: string,
  phone: string,
  excludedClientId?: number,
): Promise<void> {
  const rows = ClientIdentityRowSchema.array().parse(
    await db.select<unknown[]>("SELECT id, name, phone FROM clients"),
  );
  const normalizedName = normalizeClientName(name);
  const normalizedPhone = normalizePhoneForComparison(phone);
  const duplicate = rows.some(
    (client) =>
      client.id !== excludedClientId &&
      normalizeClientName(client.name) === normalizedName &&
      normalizePhoneForComparison(client.phone) === normalizedPhone,
  );

  if (duplicate) {
    throw new Error("O cliente com este nome e telefone já está cadastrado.");
  }
}

async function withTransaction<T>(operation: () => Promise<T>): Promise<T> {
  const db = await getDb();
  await db.execute("BEGIN IMMEDIATE");

  try {
    const result = await operation();
    await db.execute("COMMIT");
    return result;
  } catch (error) {
    try {
      await db.execute("ROLLBACK");
    } catch (rollbackError) {
      throw new Error(
        "Não foi possível reverter a operação no banco de dados.",
        {
          cause: rollbackError,
        },
      );
    }

    throw error;
  }
}

async function insertClientDetails(
  clientId: number,
  additionalPhones: string[],
  additionalAddresses: string[],
  locationInfo: string[] = [],
): Promise<void> {
  const db = await getDb();

  for (const [position, phone] of additionalPhones.entries()) {
    await db.execute(
      "INSERT INTO client_phones (client_id, phone, position) VALUES ($1, $2, $3)",
      [clientId, phone, position],
    );
  }

  for (const [position, address] of additionalAddresses.entries()) {
    await db.execute(
      "INSERT INTO client_addresses (client_id, address, position) VALUES ($1, $2, $3)",
      [clientId, address, position],
    );
  }

  for (const [position, info] of locationInfo.entries()) {
    await db.execute(
      "INSERT INTO client_location_info (client_id, info, position) VALUES ($1, $2, $3)",
      [clientId, info, position],
    );
  }
}

export async function listClients(): Promise<Client[]> {
  try {
    const db = await getDb();

    const [
      clientRows,
      phoneRows,
      addressRows,
      locationRows,
      orderRows,
      itemRows,
    ] = await Promise.all([
      db.select<unknown[]>(`
          SELECT
            clients.id,
            clients.name,
            clients.phone,
            clients.address,
            clients.balance_cents + COALESCE((
              SELECT SUM(
                CASE
                  WHEN client_orders.paid_cents > client_orders.total_cents
                  THEN client_orders.paid_cents - client_orders.total_cents
                  ELSE 0
                END
              )
              FROM client_orders
              WHERE client_orders.client_id = clients.id
            ), 0) AS balance_cents,
            clients.orders_count,
            clients.lifetime_orders,
            clients.registered_at,
            (
              SELECT SUM(
                CASE
                  WHEN client_orders.total_cents > client_orders.paid_cents
                  THEN client_orders.total_cents - client_orders.paid_cents
                  ELSE 0
                END
              )
              FROM client_orders
              WHERE client_orders.client_id = clients.id
            ) AS debt_cents
          FROM clients
          ORDER BY clients.name COLLATE NOCASE
        `),
      db.select<unknown[]>(
        "SELECT client_id, phone FROM client_phones ORDER BY position, id",
      ),
      db.select<unknown[]>(
        "SELECT client_id, address FROM client_addresses ORDER BY position, id",
      ),
      db.select<unknown[]>(
        "SELECT client_id, info FROM client_location_info ORDER BY position, id",
      ),
      db.select<unknown[]>(`
          SELECT
            id, client_id, order_number, order_date, summary, payment_method,
            total_cents, paid_cents, status, payment_status, items_json
          FROM client_orders
          ORDER BY id DESC
        `),
      db.select<unknown[]>(
        "SELECT order_id, item FROM client_order_items ORDER BY position, id",
      ),
    ]);

    const clients = z.array(ClientRowSchema).parse(clientRows);
    const phones = z.array(ContactRowSchema).parse(phoneRows);
    const addresses = z.array(AddressRowSchema).parse(addressRows);
    const locationInfo = z.array(LocationInfoRowSchema).parse(locationRows);
    const orders = z.array(OrderRowSchema).parse(orderRows);
    const orderItems = z.array(OrderItemRowSchema).parse(itemRows);
    const parsedClients = clients.map((client) => {
      const recentOrders = orders
        .filter((order) => order.client_id === client.id)
        .map((order) => {
          const storedItems = z.array(z.string()).parse(
            JSON.parse(order.items_json),
          );
          const legacyItems = orderItems
            .filter((item) => item.order_id === order.id)
            .map((item) => item.item);

          return {
            number: order.order_number,
            date: order.order_date,
            summary: order.summary,
            items: storedItems.length > 0 ? storedItems : legacyItems,
            paymentMethod: order.payment_method,
            totalCents: order.total_cents,
            paidCents: order.paid_cents,
            status: order.status,
            paymentStatus: order.payment_status,
          };
        });

      return ClientSchema.parse({
        id: client.id,
        name: client.name,
        phone: client.phone,
        address: client.address,
        additionalPhones: phones
          .filter((contact) => contact.client_id === client.id)
          .map((contact) => contact.phone),
        additionalAddresses: addresses
          .filter((entry) => entry.client_id === client.id)
          .map((entry) => entry.address),
        locationInfo: locationInfo
          .filter((entry) => entry.client_id === client.id)
          .map((entry) => entry.info),
        registeredAt: client.registered_at,
        ...(recentOrders[0] ? { lastOrder: recentOrders[0].date } : {}),
        lifetimeOrders: client.lifetime_orders,
        recentOrders,
        balanceCents: client.balance_cents,
        debtCents: client.debt_cents ?? 0,
        orders: client.orders_count,
      });
    });

    return parsedClients;
  } catch (error) {
    throw getErrorMessage(error, "carregar os clientes");
  }
}

export async function createClient(rawInput: NewClientInput): Promise<void> {
  try {
    const input = NewClientSchema.parse(rawInput);
    const db = await getDb();
    await ensureUniqueClientIdentity(db, input.name, input.phone);
    const result = await db.execute(
      `INSERT INTO clients (
        name, phone, address, balance_cents, orders_count, lifetime_orders, registered_at
      ) VALUES ($1, $2, $3, 0, 0, 0, $4)`,
      [input.name, input.phone, input.address, new Date().toISOString()],
    );
    const clientId = InsertIdSchema.parse(result).lastInsertId;
    await insertClientDetails(
      clientId,
      input.additionalPhones ?? [],
      input.additionalAddresses ?? [],
    );
  } catch (error) {
    throw getErrorMessage(error, "cadastrar o cliente");
  }
}

export async function deleteClient(clientId: number): Promise<void> {
  try {
    const id = z.number().int().positive().parse(clientId);
    const db = await getDb();
    const result = await db.execute("DELETE FROM clients WHERE id = $1", [id]);

    if (result.rowsAffected === 0) {
      throw new Error("O cliente não foi encontrado.");
    }
  } catch (error) {
    throw getErrorMessage(error, "excluir o cliente");
  }
}

export async function updateClient(rawInput: UpdateClientInput): Promise<void> {
  try {
    const input = UpdateClientSchema.parse(rawInput);
    const db = await getDb();
    await withTransaction(async () => {
      await ensureUniqueClientIdentity(
        db,
        input.name,
        input.phone,
        input.id,
      );
      const result = await db.execute(
        `UPDATE clients
        SET name = $1, phone = $2, address = $3, updated_at = datetime('now')
        WHERE id = $4`,
        [input.name, input.phone, input.address, input.id],
      );
      if (result.rowsAffected === 0) {
        throw new Error("O cliente não foi encontrado.");
      }

      await db.execute("DELETE FROM client_phones WHERE client_id = $1", [
        input.id,
      ]);
      await db.execute("DELETE FROM client_addresses WHERE client_id = $1", [
        input.id,
      ]);
      await insertClientDetails(
        input.id,
        input.additionalPhones ?? [],
        input.additionalAddresses ?? [],
      );
    });
  } catch (error) {
    throw getErrorMessage(error, "atualizar o cliente");
  }
}

export async function updateClientOrderPayment(
  rawInput: UpdateClientOrderPaymentInput,
): Promise<void> {
  try {
    const input = UpdateClientOrderPaymentSchema.parse(rawInput);
    const db = await getDb();
    const result = await db.execute(
      `UPDATE client_orders
      SET payment_status = $1,
          paid_cents = CASE WHEN $1 = 'credit' THEN 0 ELSE total_cents END,
          payment_method = CASE
            WHEN $1 = 'credit' THEN 'Fiado'
            WHEN payment_method = 'Fiado' THEN 'Pix'
            ELSE payment_method
          END
      WHERE client_id = $2 AND order_number = $3`,
      [input.paymentStatus, input.clientId, input.orderNumber],
    );
    if (result.rowsAffected === 0) {
      throw new Error("O pedido não foi encontrado.");
    }
  } catch (error) {
    throw getErrorMessage(error, "atualizar o pagamento do pedido");
  }
}
