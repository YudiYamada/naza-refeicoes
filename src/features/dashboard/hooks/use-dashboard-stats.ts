import { useQuery } from "@tanstack/react-query";

import { getDashboardStats } from "../../../lib/db/repositories/dashboard.repo";
import {
  ordersQueryKey,
  useCurrentOrderDate,
} from "../../orders/hooks/use-orders";

export function useDashboardStats() {
  const dateKey = useCurrentOrderDate();

  return useQuery({
    queryKey: [...ordersQueryKey, dateKey, "dashboard"],
    queryFn: () => getDashboardStats(dateKey),
  });
}
