import type { Locale } from "../../i18n/types";

export function formatWalletTokensCount(
  count: number,
  labels: { singular: string; plural: string },
): string {
  const safe = Math.max(0, Math.floor(count));
  return `${safe} ${safe === 1 ? labels.singular : labels.plural}`;
}

export function formatLedgerDeltaDesktop(
  delta: number,
  labels: { singular: string; plural: string },
): string {
  const sign = delta >= 0 ? "+" : "-";
  const abs = Math.abs(Math.trunc(delta));
  const unit = abs === 1 ? labels.singular : labels.plural;
  return `${sign}${abs} ${unit}`;
}

export function formatLedgerDeltaMobile(delta: number): string {
  const sign = delta >= 0 ? "+" : "-";
  const abs = Math.abs(Math.trunc(delta));
  return `${sign}${abs}`;
}

export function formatWalletSavedTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function formatLedgerTimestamp(
  isoString: string,
  locale: Locale,
  labels: { today: string; yesterday: string },
  nowMs: number = Date.now(),
): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  const now = new Date(nowMs);
  const sameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  const yesterdayDate = new Date(nowMs - 24 * 60 * 60 * 1000);
  const isYesterday =
    date.getFullYear() === yesterdayDate.getFullYear() &&
    date.getMonth() === yesterdayDate.getMonth() &&
    date.getDate() === yesterdayDate.getDate();

  const time = new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);

  if (sameDay) {
    return `${labels.today}, ${time}`;
  }
  if (isYesterday) {
    return `${labels.yesterday}, ${time}`;
  }
  const day = new Intl.DateTimeFormat(locale, {
    day: "2-digit",
    month: "short",
  }).format(date);
  return `${day}, ${time}`;
}
