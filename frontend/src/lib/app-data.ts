import type {
  Chain,
  ChannelType,
  DeliveryChannel,
  HeatmapRange,
  TrendInterval,
  WatchedContractType,
} from "@/src/types/api";

export const CHAINS: Chain[] = [
  "Ethereum",
  "Base",
  "Arbitrum",
  "Optimism",
  "Polygon",
];

export const WATCHLIST_CONTRACT_TYPES: WatchedContractType[] = [
  "ERC-20",
  "ERC-721",
  "DeFi",
  "Governance",
  "Custom",
];

export const chainColors: Record<Chain, string> = {
  Ethereum: "#6f7cff",
  Base: "#3b82f6",
  Arbitrum: "#5fb3f3",
  Optimism: "#f0506e",
  Polygon: "#9b7cff",
};

export const channelLabels: Record<ChannelType, string> = {
  webhook: "Webhook",
  email: "Email",
  telegram: "Telegram",
  discord: "Discord",
};

export const channelTypeBlurb: Record<ChannelType, string> = {
  webhook: "Signed JSON POST with retries",
  email: "Per-event or digest delivery",
  telegram: "Bot messages to chats & groups",
  discord: "Channel and thread routing",
};

export const deliveryChannelLabels: Record<DeliveryChannel, string> = {
  email: "Email",
  sms: "SMS",
  push: "Push",
  "in-app": "In-App",
};

export const DELIVERY_CHANNELS: DeliveryChannel[] = [
  "email",
  "sms",
  "push",
  "in-app",
];

export const HEATMAP_RANGES: HeatmapRange[] = [
  { value: "7", label: "Last 7 days", days: 7 },
  { value: "14", label: "Last 14 days", days: 14 },
  { value: "30", label: "Last 30 days", days: 30 },
];

export const TREND_INTERVALS: TrendInterval[] = ["1h", "24h", "7d", "30d"];

export const trendIntervalLabels: Record<TrendInterval, string> = {
  "1h": "Last hour",
  "24h": "Last 24 h",
  "7d": "Last 7 days",
  "30d": "Last 30 days",
};

export function timeAgo(iso: string | null): string {
  if (!iso) {
    return "never";
  }

  const diff = Date.now() - new Date(iso).getTime();
  const seconds = Math.floor(diff / 1000);

  if (seconds < 60) {
    return `${seconds}s ago`;
  }

  const minutes = Math.floor(seconds / 60);

  if (minutes < 60) {
    return `${minutes}m ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours}h ago`;
  }

  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
