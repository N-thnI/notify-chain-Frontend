"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchJson } from "./api";
import type { ChannelMetric, ChannelMetricsResponse } from "@/src/types/api";
import { notifyError } from "./notify";

export interface UseChannelMetrics {
  metrics: ChannelMetric[];
  isLoading: boolean;
  refresh: () => void;
}

/**
 * Loads notification delivery metrics per channel from API. Exposes a loading flag so
 * cards can show placeholders, and a `refresh` callback that re-fetches.
 */
export function useChannelMetrics(): UseChannelMetrics {
  const [metrics, setMetrics] = useState<ChannelMetric[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setIsLoading(true);

    async function loadData() {
      try {
        const response = await fetchJson<ChannelMetricsResponse>("/api/dashboard/channel-metrics");
        if (active) {
          setMetrics(response.metrics);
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
  }, [reloadKey]);

  const refresh = useCallback(() => {
    setReloadKey((k) => k + 1);
  }, []);

  return { metrics, isLoading, refresh };
}
