export type Chain = "Ethereum" | "Base" | "Arbitrum" | "Optimism" | "Polygon";

export type ChannelType = "webhook" | "email" | "telegram" | "discord";

export type EventStatus = "delivered" | "pending" | "failed";

export type RuleStatus = "active" | "paused";

export type DeliveryChannel = "email" | "sms" | "push" | "in-app";

export type WatchedContractType =
  | "ERC-20"
  | "ERC-721"
  | "DeFi"
  | "Governance"
  | "Custom";

export type TrendInterval = "1h" | "24h" | "7d" | "30d";

export type DeliveryStageStatus =
  | "completed"
  | "processing"
  | "failed"
  | "pending";

export interface ChainEvent {
  id: string;
  contract: string;
  contractAddress: string;
  eventName: string;
  chain: Chain;
  blockNumber: number;
  txHash: string;
  status: EventStatus;
  matchedRule: string | null;
  timestamp: string;
  args: Record<string, string>;
  failureReason?: string;
}

export interface NotificationChannel {
  id: string;
  name: string;
  type: ChannelType;
  destination: string;
  connected: boolean;
  deliveries24h: number;
  successRate: number;
  lastDelivery: string | null;
}

export interface NotificationRule {
  id: string;
  name: string;
  description: string;
  contract: string;
  eventSignature: string;
  chain: Chain;
  condition: string;
  channels: ChannelType[];
  status: RuleStatus;
  triggered24h: number;
  lastTriggered: string | null;
}

export type NotificationTemplateSnapshot = Pick<
  NotificationRule,
  | "name"
  | "description"
  | "contract"
  | "eventSignature"
  | "chain"
  | "condition"
  | "channels"
  | "status"
>;

export interface NotificationTemplateVersion {
  id: string;
  ruleId: string;
  version: number;
  createdAt: string;
  author: string;
  summary: string;
  snapshot: NotificationTemplateSnapshot;
}

export interface WatchedContract {
  id: string;
  name: string;
  address: string;
  chain: Chain;
  type: WatchedContractType;
  events: string[];
  eventsToday: number;
  addedAt: string;
  active: boolean;
}

export interface DashboardStats {
  eventsToday: number;
  eventsTodayDelta: number;
  notificationsSent: number;
  notificationsDelta: number;
  activeRules: number;
  watchedContracts: number;
  deliverySuccess: number;
  avgLatencyMs: number;
}

export interface EventVolumePoint {
  hour: string;
  events: number;
  matched: number;
}

export interface ChannelMetric {
  channel: DeliveryChannel;
  successful: number;
  failed: number;
}

export interface HeatmapRange {
  value: string;
  label: string;
  days: number;
}

export interface HeatmapCell {
  date: string;
  hour: number;
  count: number;
}

export interface HeatmapDay {
  date: string;
  label: string;
  weekday: string;
  total: number;
  cells: HeatmapCell[];
}

export interface TrendPoint {
  label: string;
  delivered: number;
  failed: number;
}

export interface DeliveryStage {
  id: string;
  label: "Created" | "Queued" | "Processing" | "Delivered" | "Failed";
  status: DeliveryStageStatus;
  timestamp: string | null;
  detail?: string;
}

export interface NotificationDelivery {
  id: string;
  eventId: string;
  eventName: string;
  contract: string;
  channel: ChannelType;
  stages: DeliveryStage[];
}

export interface DashboardOverviewResponse {
  stats: DashboardStats;
  events: ChainEvent[];
  eventVolume: EventVolumePoint[];
}

export interface ChannelMetricsResponse {
  metrics: ChannelMetric[];
}

export interface DeliveryHeatmapResponse {
  days: HeatmapDay[];
  max: number;
}

export interface DeliveryTrendsResponse {
  points: TrendPoint[];
}

export interface ChannelsResponse {
  channels: NotificationChannel[];
}

export interface RulesResponse {
  rules: NotificationRule[];
}

export interface WatchlistResponse {
  watchlist: WatchedContract[];
}

export interface RuleTemplateHistoryResponse {
  versions: NotificationTemplateVersion[];
}

export interface ContractDetailsResponse {
  contract: WatchedContract;
  events: ChainEvent[];
}

export interface RetryNotificationResponse {
  event: ChainEvent;
}

export interface BaseChannelRequest {
  name: string;
  type: ChannelType;
}

export interface WebhookChannelRequest extends BaseChannelRequest {
  type: "webhook";
  endpointUrl: string;
  signingSecret: string;
}

export interface EmailChannelRequest extends BaseChannelRequest {
  type: "email";
  emailAddress: string;
  deliveryMode: "instant" | "digest";
}

export interface TelegramChannelRequest extends BaseChannelRequest {
  type: "telegram";
  botToken: string;
  chatId: string;
}

export interface DiscordChannelRequest extends BaseChannelRequest {
  type: "discord";
  webhookUrl: string;
}

export type CreateChannelRequest =
  | WebhookChannelRequest
  | EmailChannelRequest
  | TelegramChannelRequest
  | DiscordChannelRequest;

export interface CreateChannelResponse {
  channel: NotificationChannel;
}

export interface UpdateChannelRequest {
  name?: string;
  destination?: string;
  connected?: boolean;
}

export interface CreateRuleRequest {
  name: string;
  description: string;
  contract: string;
  eventSignature: string;
  chain: Chain;
  condition: string;
  channels: ChannelType[];
  status: RuleStatus;
}

export interface UpdateRuleRequest {
  name?: string;
  description?: string;
  contract?: string;
  eventSignature?: string;
  chain?: Chain;
  condition?: string;
  channels?: ChannelType[];
  status?: RuleStatus;
}

export interface CreateWatchlistItemRequest {
  name: string;
  address: string;
  chain: Chain;
  type: WatchedContractType;
  events: string[];
}

export interface UpdateWatchlistItemRequest {
  name?: string;
  address?: string;
  chain?: Chain;
  type?: WatchedContractType;
  events?: string[];
  active?: boolean;
}
