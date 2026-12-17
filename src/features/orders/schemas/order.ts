import { z } from "zod";

export const OrderStatusSchema = z.enum(["preparing", "delivery", "completed"]);

export const OrderPaymentMethodSchema = z.enum([
  "Pix",
  "Cartão",
  "Dinheiro",
  "Fiado",
]);

export const OrderPaymentConditionSchema = z.enum(["full", "fiado", "other"]);

const CentsSchema = z
  .number()
  .int()
  .nonnegative()
  .max(Number.MAX_SAFE_INTEGER, "O valor informado é muito alto");

export const CreateOrderFormSchema = z
  .object({
    clientId: z.string().min(1, "Selecione um cliente"),
    deliveryAddress: z
      .string()
      .trim()
      .min(1, "Selecione o endereço de entrega")
      .max(250, "O endereço deve ter no máximo 250 caracteres"),
    itemsText: z
      .string()
      .trim()
      .min(1, "Informe ao menos um prato")
      .max(2000, "Os itens devem ter no máximo 2.000 caracteres"),
    notes: z
      .string()
      .trim()
      .max(500, "A observação deve ter no máximo 500 caracteres"),
    deliveryTime: z
      .string()
      .regex(/^(?:([01]\d|2[0-3]):[0-5]\d)?$/, "Informe um horário válido"),
    orderDate: z
      .string()
      .regex(/^(?:\d{4}-\d{2}-\d{2})?$/, "Informe uma data válida")
      .optional(),
    totalCents: CentsSchema,
    balanceUsedCents: CentsSchema.optional(),
    paymentMethod: OrderPaymentMethodSchema,
    paymentCondition: OrderPaymentConditionSchema,
    paidCents: CentsSchema,
  })
  .superRefine((values, context) => {
    if (values.totalCents <= 0 && (values.balanceUsedCents ?? 0) <= 0) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["totalCents"],
        message: "Informe um valor maior que zero",
      });
    }

    if (values.paymentCondition === "fiado") {
      return;
    }

    if (
      values.paymentCondition === "other" &&
      (values.paidCents <= 0 || values.paidCents === values.totalCents)
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["paidCents"],
        message:
          "Informe um valor recebido diferente do total do pedido e maior que zero",
      });
    }
  });

export const CreateOrderInputSchema = z
  .object({
    clientId: z.number().int().positive(),
    deliveryAddress: z
      .string()
      .trim()
      .min(1, "Selecione o endereço de entrega")
      .max(250),
    items: z.array(z.string().trim().min(1)).min(1),
    notes: z.string().trim().max(500),
    deliveryTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    orderDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .optional(),
    totalCents: CentsSchema,
    balanceUsedCents: CentsSchema.default(0),
    paymentMethod: OrderPaymentMethodSchema,
    paidCents: CentsSchema,
  })
  .superRefine((values, context) => {
    if (values.totalCents <= 0 && values.balanceUsedCents <= 0) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["totalCents"],
        message: "Informe um valor maior que zero",
      });
    }

    if (values.paymentMethod === "Fiado" && values.paidCents !== 0) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["paidCents"],
        message: "Um pedido fiado não pode ter valor pago",
      });
    }

    if (
      values.paymentMethod !== "Fiado" &&
      values.totalCents > 0 &&
      values.paidCents === 0
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["paidCents"],
        message: "Informe o valor recebido ou marque o pedido como fiado",
      });
    }
  });

export const UpdateOrderInputSchema = CreateOrderInputSchema.extend({
  id: z.number().int().positive(),
  dateKey: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const DeleteOrderInputSchema = z.object({
  id: z.number().int().positive(),
  dateKey: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const AdvanceOrderStatusInputSchema = z
  .object({
    id: z.number().int().positive(),
    dateKey: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    currentStatus: OrderStatusSchema,
    nextStatus: OrderStatusSchema,
  })
  .refine(
    ({ currentStatus, nextStatus }) =>
      (currentStatus === "preparing" && nextStatus === "delivery") ||
      (currentStatus === "delivery" &&
        (nextStatus === "preparing" || nextStatus === "completed")) ||
      (currentStatus === "completed" && nextStatus === "delivery"),
    "A etapa do pedido não pode ser alterada para esse status",
  );

export const OrderSchema = z.object({
  id: z.number().int().positive(),
  clientId: z.number().int().positive(),
  number: z.string().min(1),
  customer: z.string().min(1),
  address: z.string().min(1),
  time: z.string().min(1),
  items: z.array(z.string()),
  notes: z.string(),
  payment: z.string().min(1),
  paymentMethod: OrderPaymentMethodSchema,
  totalCents: z.number().int().nonnegative(),
  paidCents: z.number().int().nonnegative(),
  balanceUsedCents: z.number().int().nonnegative().optional(),
  deliveryTime: z.string(),
  status: OrderStatusSchema,
  deliveredAt: z.string().optional(),
});

export type Order = z.infer<typeof OrderSchema>;
export type OrderStatus = z.infer<typeof OrderStatusSchema>;
export type CreateOrderFormValues = z.infer<typeof CreateOrderFormSchema>;
export type CreateOrderInput = z.infer<typeof CreateOrderInputSchema>;
export type UpdateOrderInput = z.infer<typeof UpdateOrderInputSchema>;
export type DeleteOrderInput = z.infer<typeof DeleteOrderInputSchema>;
export type AdvanceOrderStatusInput = z.infer<
  typeof AdvanceOrderStatusInputSchema
>;
