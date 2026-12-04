import { z } from "zod";

export const FontSizeSchema = z.enum(["small", "medium", "large"]);

const WhatsappNumberSchema = z
  .string()
  .trim()
  .refine((value) => {
    const digits = value.replace(/\D/g, "");
    return digits.length === 0 || (digits.length >= 10 && digits.length <= 15);
  }, "Informe um número com DDD e entre 10 e 15 dígitos.");

export const AppSettingsSchema = z.object({
  kitchenWhatsappNumber: WhatsappNumberSchema,
  fontSize: FontSizeSchema,
});

export type AppSettings = z.infer<typeof AppSettingsSchema>;
