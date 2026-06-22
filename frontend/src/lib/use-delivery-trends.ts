"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchJson } from "./api";
import type { TrendInterval, TrendPoint, DeliveryTrendsResponse } from "@/src/types/api";
import { notifyError } from "./notify";

export interface UseDeliveryTrends {
  data: TrendPoint[];
  isLoading: boolean;
  interval: TrendInterval;
  setInterval: (interval: TrendInterval) => void;
}

/**
 * Returns delivery trend data from backend API for a given time interval.
 */
export function useDeliveryTrends(
  defaultInterval: TrendInterval = "24h"
): UseDeliveryTrends {
  const [interval, setIntervalState] = useState<TrendInterval>(defaultInterval);
  const [data, setData] = useState<TrendPoint[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setIsLoading(true);

    async function loadData() {
      try {
        const response = await fetchJson<DeliveryTrendsResponse>(
          `/api/dashboard/delivery-trends?interval=${interval}`
        );
        if (active) {
          setData(response.points);
        }
      } catch (error) {
        if (active) {
          notifyError(error);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    loadData();

    return () => {
      active = false;
    };
  }, [interval]);

  const setInterval = useCallback((next: TrendInterval) => {
    setIntervalState(next);
  }, []);

  return { data, isLoading, interval, setInterval };
}
