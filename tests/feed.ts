// Format checks for the weekly feed. Each function returns one message per violation.

import { FEED_STATUSES, type FeedEntry } from "../src/content/feed";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function isIsoDate(value: string): boolean {
  if (!ISO_DATE.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export function isHttpsUrl(value: string): boolean {
  return /^https:\/\/[^/\s]+\.[^/\s]+/i.test(value);
}

export function feedEntryFaults(entry: FeedEntry): string[] {
  const faults: string[] = [];
  const label = entry.title.trim() || "(untitled)";
  if (!isIsoDate(entry.date)) faults.push(`invalid date: ${label}`);
  if (!entry.title.trim()) faults.push("empty title");
  if (!entry.summary.trim()) faults.push(`empty summary: ${label}`);
  if (entry.sources.length === 0) faults.push(`missing source: ${label}`);
  for (const item of entry.sources) {
    if (!item.name.trim()) faults.push(`source without name: ${label}`);
    if (!isHttpsUrl(item.href)) faults.push(`source without https URL: ${label}`);
  }
  if (!isIsoDate(entry.read)) faults.push(`invalid read date: ${label}`);
  if (!FEED_STATUSES.includes(entry.status)) faults.push(`invalid status: ${label}`);
  if (!entry.action.trim()) faults.push(`empty action: ${label}`);
  for (const link of entry.actionLinks ?? []) {
    if (!isHttpsUrl(link.href)) faults.push(`action link without https URL: ${label}`);
    if (!isIsoDate(link.read)) faults.push(`action link without valid read date: ${label}`);
  }
  return faults;
}
