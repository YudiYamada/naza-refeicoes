import { z } from "zod";

export const NewClientSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome completo"),
  phone: z.string().trim().min(1, "Informe o telefone"),
  address: z.string().trim().min(1, "Informe o endereço principal"),
  additionalPhones: z.array(z.string()).optional(),
  additionalAddresses: z.array(z.string()).optional(),
});

export type NewClientFormValues = z.infer<typeof NewClientSchema>;
