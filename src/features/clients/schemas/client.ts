import { z } from "zod";

import { formatClientAddress } from "../../../lib/utils/address";

const PhoneSchema = z
  .string()
  .trim()
  .min(1, "Informe o telefone")
  .max(30, "O telefone deve ter no máximo 30 caracteres")
  .refine((phone) => {
    const digits = phone.replace(/\D/g, "");
    return digits.length >= 10 && digits.length <= 15;
  }, "Informe um telefone com DDD");

export const NewClientSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Informe o nome completo")
    .max(120, "O nome deve ter no máximo 120 caracteres"),
  phone: PhoneSchema,
  address: z
    .string()
    .trim()
    .min(1, "Informe o endereço principal")
    .max(250, "O endereço deve ter no máximo 250 caracteres"),
  additionalPhones: z.array(z.string().trim().max(30)).optional(),
  additionalAddresses: z.array(z.string().trim().max(250)).optional(),
});

const AddressFieldsSchema = z
  .object({
    street: z
      .string()
      .trim()
      .min(1, "Informe o logradouro")
      .max(250, "O logradouro deve ter no máximo 250 caracteres"),
    number: z
      .string()
      .trim()
      .max(10, "O número deve ter no máximo 10 dígitos")
      .regex(/^\d*$/, "Informe apenas números"),
    neighborhood: z
      .string()
      .trim()
      .max(250, "O bairro deve ter no máximo 250 caracteres"),
    complement: z
      .string()
      .trim()
      .max(250, "O complemento deve ter no máximo 250 caracteres"),
  })
  .superRefine((values, context) => {
    if (formatClientAddress(values).length > 250) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["complement"],
        message: "O endereço completo deve ter no máximo 250 caracteres",
      });
    }
  });

const AdditionalAddressFieldsSchema = AddressFieldsSchema.and(
  z.object({
    originalAddress: z.string().optional(),
  }),
);

export const NewClientFormSchema = AddressFieldsSchema.extend({
  name: NewClientSchema.shape.name,
  phone: NewClientSchema.shape.phone,
  additionalPhones: NewClientSchema.shape.additionalPhones,
  additionalAddresses: z.array(AdditionalAddressFieldsSchema).optional(),
});

export const UpdateClientSchema = NewClientSchema.extend({
  id: z.number().int().positive(),
});

export const UpdateClientOrderPaymentSchema = z.object({
  clientId: z.number().int().positive(),
  orderNumber: z.string().trim().min(1),
  paymentStatus: z.enum(["credit", "paid"]),
});

export const ClientOrderSchema = z.object({
  number: z.string().min(1),
  date: z.string().min(1),
  summary: z.string().min(1),
  items: z.array(z.string()),
  deliveryAddress: z.string().optional(),
  paymentMethod: z.string().min(1),
  totalCents: z.number().int().nonnegative(),
  paidCents: z.number().int().nonnegative(),
  balanceUsedCents: z.number().int().nonnegative().optional(),
  status: z.string().min(1),
  paymentStatus: z.enum(["credit", "paid"]),
});

export const ClientSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  phone: z.string().min(1),
  address: z.string().min(1),
  additionalPhones: z.array(z.string()),
  additionalAddresses: z.array(z.string()),
  locationInfo: z.array(z.string()),
  registeredAt: z.string().datetime(),
  lastOrder: z.string().optional(),
  lifetimeOrders: z.number().int().nonnegative(),
  recentOrders: z.array(ClientOrderSchema),
  balanceCents: z.number().int().nonnegative(),
  debtCents: z.number().int().nonnegative(),
  orders: z.number().int().nonnegative(),
});

export const ClientFilterSchema = z.enum(["all", "balance", "debt"]);

export type Client = z.infer<typeof ClientSchema>;
export type ClientFilter = z.infer<typeof ClientFilterSchema>;
export type ClientOrder = z.infer<typeof ClientOrderSchema>;
export type NewClientFormValues = z.infer<typeof NewClientFormSchema>;
export type NewClientInput = z.output<typeof NewClientSchema>;
export type UpdateClientInput = z.infer<typeof UpdateClientSchema>;
export type UpdateClientOrderPaymentInput = z.infer<
  typeof UpdateClientOrderPaymentSchema
>;
