import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  getAppSettings,
  saveAppSettings,
} from "../../../lib/db/repositories/settings.repo";
import type { AppSettings } from "../schemas/settings";

export const appSettingsQueryKey = ["app-settings"] as const;

export function useAppSettings() {
  return useQuery({
    queryKey: appSettingsQueryKey,
    queryFn: getAppSettings,
  });
}

export function useSaveAppSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (settings: AppSettings) => saveAppSettings(settings),
    onSuccess: async (settings) => {
      queryClient.setQueryData(appSettingsQueryKey, settings);
      await queryClient.invalidateQueries({ queryKey: appSettingsQueryKey });
    },
  });
}
