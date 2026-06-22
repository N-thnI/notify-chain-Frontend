import fs from "fs";
import path from "path";
import {
  channels as initialChannels,
  rules as initialRules,
  watchlist as initialWatchlist,
  events as initialEvents,
  templateVersions as initialTemplateVersions,
} from "./mock-data";
import type {
  NotificationChannel,
  NotificationRule,
  WatchedContract,
  ChainEvent,
  NotificationTemplateVersion,
} from "@/src/types/api";

const DB_FILE = path.join(process.cwd(), "db.json");

interface DbSchema {
  channels: NotificationChannel[];
  rules: NotificationRule[];
  watchlist: WatchedContract[];
  events: ChainEvent[];
  templateVersions: NotificationTemplateVersion[];
}

let dbCache: DbSchema | null = null;

function loadDb(): DbSchema {
  if (dbCache) return dbCache;

  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      dbCache = JSON.parse(data) as DbSchema;
      return dbCache;
    }
  } catch (error) {
    console.error("Failed to read from db.json:", error);
  }

  // Fallback and seed
  dbCache = {
    channels: initialChannels as unknown as NotificationChannel[],
    rules: initialRules as unknown as NotificationRule[],
    watchlist: initialWatchlist as unknown as WatchedContract[],
    events: initialEvents as unknown as ChainEvent[],
    templateVersions: initialTemplateVersions as unknown as NotificationTemplateVersion[],
  };
  saveDb(dbCache);
  return dbCache;
}

function saveDb(data: DbSchema) {
  try {
    dbCache = data;
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.error("Failed to write to db.json:", error);
  }
}

export const db = {
  getChannels: () => loadDb().channels,
  addChannel: (channel: NotificationChannel) => {
    const store = loadDb();
    store.channels.push(channel);
    saveDb(store);
    return channel;
  },
  updateChannel: (id: string, updates: Partial<NotificationChannel>) => {
    const store = loadDb();
    const index = store.channels.findIndex((c) => c.id === id);
    if (index !== -1) {
      store.channels[index] = { ...store.channels[index], ...updates };
      saveDb(store);
      return store.channels[index];
    }
    return null;
  },
  deleteChannel: (id: string) => {
    const store = loadDb();
    const index = store.channels.findIndex((c) => c.id === id);
    if (index !== -1) {
      const removed = store.channels.splice(index, 1);
      saveDb(store);
      return removed[0];
    }
    return null;
  },

  getRules: () => loadDb().rules,
  addRule: (rule: NotificationRule) => {
    const store = loadDb();
    store.rules.push(rule);
    saveDb(store);

    // Also auto-generate version 1 template history
    const version: NotificationTemplateVersion = {
      id: `ver_${rule.id}_1`,
      ruleId: rule.id,
      version: 1,
      createdAt: new Date().toISOString(),
      author: "Local User",
      summary: "Rule created.",
      snapshot: {
        name: rule.name,
        description: rule.description,
        contract: rule.contract,
        eventSignature: rule.eventSignature,
        chain: rule.chain,
        condition: rule.condition,
        channels: rule.channels,
        status: rule.status,
      },
    };
    store.templateVersions.push(version);
    saveDb(store);

    return rule;
  },
  updateRule: (id: string, updates: Partial<NotificationRule>) => {
    const store = loadDb();
    const index = store.rules.findIndex((r) => r.id === id);
    if (index !== -1) {
      const previous = store.rules[index];
      const updated = { ...previous, ...updates };
      store.rules[index] = updated;

      // Detect template changes to create a new version history entry
      const hasTemplateChanges =
        updates.name !== undefined ||
        updates.description !== undefined ||
        updates.contract !== undefined ||
        updates.eventSignature !== undefined ||
        updates.chain !== undefined ||
        updates.condition !== undefined ||
        updates.channels !== undefined ||
        updates.status !== undefined;

      if (hasTemplateChanges) {
        const ruleVersions = store.templateVersions.filter((v) => v.ruleId === id);
        const nextVersionNumber = ruleVersions.length > 0 
          ? Math.max(...ruleVersions.map((v) => v.version)) + 1 
          : 1;

        const version: NotificationTemplateVersion = {
          id: `ver_${id}_${nextVersionNumber}`,
          ruleId: id,
          version: nextVersionNumber,
          createdAt: new Date().toISOString(),
          author: "Local User",
          summary: `Updated rule configuration (v${nextVersionNumber}).`,
          snapshot: {
            name: updated.name,
            description: updated.description,
            contract: updated.contract,
            eventSignature: updated.eventSignature,
            chain: updated.chain,
            condition: updated.condition,
            channels: updated.channels,
            status: updated.status,
          },
        };
        store.templateVersions.push(version);
      }

      saveDb(store);
      return updated;
    }
    return null;
  },
  deleteRule: (id: string) => {
    const store = loadDb();
    const index = store.rules.findIndex((r) => r.id === id);
    if (index !== -1) {
      const removed = store.rules.splice(index, 1);
      // Clean up versions too
      store.templateVersions = store.templateVersions.filter((v) => v.ruleId !== id);
      saveDb(store);
      return removed[0];
    }
    return null;
  },

  getTemplateVersions: (ruleId: string) => {
    return loadDb().templateVersions.filter((v) => v.ruleId === ruleId);
  },

  getWatchlist: () => loadDb().watchlist,
  addWatchlistItem: (item: WatchedContract) => {
    const store = loadDb();
    store.watchlist.push(item);
    saveDb(store);
    return item;
  },
  updateWatchlistItem: (id: string, updates: Partial<WatchedContract>) => {
    const store = loadDb();
    const index = store.watchlist.findIndex((w) => w.id === id);
    if (index !== -1) {
      store.watchlist[index] = { ...store.watchlist[index], ...updates };
      saveDb(store);
      return store.watchlist[index];
    }
    return null;
  },
  deleteWatchlistItem: (id: string) => {
    const store = loadDb();
    const index = store.watchlist.findIndex((w) => w.id === id);
    if (index !== -1) {
      const removed = store.watchlist.splice(index, 1);
      saveDb(store);
      return removed[0];
    }
    return null;
  },

  getEvents: () => loadDb().events,
  updateEvent: (id: string, updates: Partial<ChainEvent>) => {
    const store = loadDb();
    const index = store.events.findIndex((e) => e.id === id);
    if (index !== -1) {
      store.events[index] = { ...store.events[index], ...updates };
      saveDb(store);
      return store.events[index];
    }
    return null;
  },
};
