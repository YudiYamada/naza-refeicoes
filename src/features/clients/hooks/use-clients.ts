import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createClient,
  deleteClient,
  listClients,
  updateClient,
  updateClientOrderPayment,
} from "../../../lib/db/repositories/clients.repo";
import type {
  NewClientInput,
  UpdateClientInput,
  UpdateClientOrderPaymentInput,
} from "../schemas/client";

export const clientsQueryKey = ["clients"] as const;

export function useClients(enabled = true) {
  return useQuery({
    queryKey: clientsQueryKey,
    queryFn: listClients,
    enabled,
  });
}

export function useCreateClient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: NewClientInput) => createClient(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: clientsQueryKey });
    },
  });
}

export function useDeleteClient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (clientId: number) => deleteClient(clientId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: clientsQueryKey }),
        queryClient.invalidateQueries({ queryKey: ["orders"] }),
      ]);
    },
  });
}

export function useUpdateClient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateClientInput) => updateClient(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: clientsQueryKey });
    },
  });
}

export function useUpdateClientOrderPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateClientOrderPaymentInput) =>
      updateClientOrderPayment(input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: clientsQueryKey }),
        queryClient.invalidateQueries({ queryKey: ["orders"] }),
      ]);
    },
  });
}
