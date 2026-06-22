"use client";

import { useEffect, useMemo, useState } from "react";
import { fetchJson } from "./api";
import { HEATMAP_RANGES } from "./app-data";
import type { HeatmapDay, DeliveryHeatmapResponse } from "@/src/types/api";
import { notifyError } from "./notify";

export interface UseDeliveryHeatmap {
  range: string;
  setRange: (range: string) => void;
  days: HeatmapDay[];
  /** Largest single-hour count in the current window; drives colour scaling. */
  max: number;
  isLoading: boolean;
}

/**
 * Builds the notification activity heatmap from the backend API.
 */
export function useDeliveryHeatmap(
  initialRange: string = HEATMAP_RANGES[0].value
): UseDeliveryHeatmap {
  const [range, setRange] = useState(initialRange);
  const [days, setDays] = useState<HeatmapDay[]>([]);
  const [max, setMax] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const rangeDays = useMemo(
    () => HEATMAP_RANGES.find((r) => r.value === range)?.days ?? HEATMAP_RANGES[0].days,
    [range]
  );

  useEffect(() => {
    let active = true;
    setIsLoading(true);

    async function loadData() {
      try {
        const response = await fetchJson<DeliveryHeatmapResponse>(
          `/api/dashboard/delivery-heatmap?days=${rangeDays}`
        );
        if (active) {
          setDays(response.days);
          setMax(response.max);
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
  }, [rangeDays]);

  return { range, setRange, days, max, isLoading };
}
