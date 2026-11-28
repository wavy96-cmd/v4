import { useState } from 'react';
import {
  AlertTriangle,
  Clock,
  Download,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  Loader2,
  Play,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { ViewName } from '../types/ark';
import { useResolvedMediaUrl } from '../hooks/useResolvedMediaUrl';
import type { AutoSaveStatus, StorageHealthInfo } from '../utils/storage';

interface LobbyViewProps {
  lobbyBgDataUrl: string;
  turnCount: number;
  slotCount?: number;
  cultivationSummary?: string;
  autoSaveStatus?: AutoSaveStatus;
  storageHealth?: StorageHealthInfo | null;
  turnsSinceLastBackup?: number;
  lastBackupAt?: number | null;
  isQuickBackingUp?: boolean;
  onStartNewStory: () => void;
  onNavigate: (view: ViewName) => void;
  onPickBg: () => void;
  onQuickBackup?: () => void;
}

function formatShortTime(ts: number | null | undefined): string {
  if (!ts) return '';
  try {
    return new Date(ts).toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

/** Delicate inline SVG corner ornament echoing the twilight-indigo storybook frame */
function CornerFiligree({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <path
        d="M5 54V16C5 9.925 9.925 5 16 5H54"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
        strokeOpacity="0.62"
      />
      <path
        d="M11 36C11 22 14 14 25 11.5C30 10.4 36 10.5 42 10.5"
        stroke="currentColor"
        strokeWidth="0.95"
        strokeLinecap="round"
        strokeOpacity="0.45"
      />
      <path
        d="M14 21C17.5 21 21 17.5 21 14C21 11.5 18.8 10 16.8 11.2C14.8 12.4 15.2 15.6 17.5 16"
        stroke="currentColor"
        strokeWidth="0.95"
        strokeLinecap="round"
        strokeOpacity="0.58"
      />
      <circle cx="11.5" cy="11.5" r="1.5" fill="currentColor" fillOpacity="0.52" />
    </svg>
  );
}

export function LobbyView({
  lobbyBgDataUrl,
  turnCount,
  slotCount = 0,
  cultivationSummary,
  autoSaveStatus,
  storageHealth,
  turnsSinceLastBackup = 0,
  isQuickBackingUp = false,
  onStartNewStory,
  onNavigate,
  onPickBg,
  onQuickBackup,
}: LobbyViewProps) {
  const [dismissedStorageWarn, setDismissedStorageWarn] = useState(false);
  const { resolvedUrl: resolvedLobbyBg } = useResolvedMediaUrl(lobbyBgDataUrl, {
    keyHint: 'lobby_bg:active',
    pageIndex: null,
    kind: 'bg',
    enabled: Boolean(lobbyBgDataUrl),
  });
  const hasLobbyBg = Boolean(resolvedLobbyBg);
  const hasBackupableData = turnCount > 0 || slotCount > 0;
  const showStorageWarning =
    Boolean(storageHealth?.hasRestrictionWarning) && !dismissedStorageWarn;
  const savedTimeText = formatShortTime(autoSaveStatus?.lastSavedAt);

  return (
    <section className="mx-auto flex min-h-[100dvh] w-full max-w-[580px] flex-col justify-center px-3.5 py-4 sm:px-6 sm:py-6">
      <div
        className={`ark-lobby-frame relative flex min-h-[min(680px,calc(100dvh-2.25rem))] w-full flex-col items-center justify-center overflow-hidden rounded-[24px] bg-cover bg-center px-5 pb-9 pt-16 sm:px-9 sm:pb-11 sm:pt-18`}
        style={
          hasLobbyBg
            ? { backgroundImage: `url("${resolvedLobbyBg.replace(/"/g, '\\"')}")` }
            : undefined
        }
      >
        {/* Subtle atmospheric veil when custom lobby background is selected */}
        {hasLobbyBg && (
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0d1527]/56 via-[#0f182c]/74 to-[#0b1222]/88"
            aria-hidden="true"
          />
        )}

        {/* Fine inner double-hairline frame + subtle corner filigree */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[7px] rounded-[18px] border border-slate-200/[0.13]"
        />
        <CornerFiligree className="absolute left-2.5 top-2.5 h-11 w-11 text-slate-200/55 sm:h-12 sm:w-12" />
        <CornerFiligree className="absolute right-2.5 top-2.5 h-11 w-11 -scale-x-100 text-slate-200/55 sm:h-12 sm:w-12" />
        <CornerFiligree className="absolute bottom-2.5 left-2.5 h-11 w-11 -scale-y-100 text-slate-200/55 sm:h-12 sm:w-12" />
        <CornerFiligree className="absolute bottom-2.5 right-2.5 h-11 w-11 -scale-x-100 -scale-y-100 text-slate-200/55 sm:h-12 sm:w-12" />

        {/* Subtle top & bottom luminous hairline accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-14 top-0 h-px bg-gradient-to-r from-transparent via-sky-200/55 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-16 bottom-0 h-px bg-gradient-to-r from-transparent via-amber-200/35 to-transparent"
        />

        {/* Top-left: Ảnh nền */}
        <button
          type="button"
          onClick={onPickBg}
          title="Chọn hoặc xóa ảnh nền sảnh"
          className="ark-glass-btn absolute left-4 top-4 z-10 inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-100 transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 whitespace-nowrap"
        >
          <ImageIcon className="h-4 w-4 shrink-0 text-sky-200" />
          <span>Ảnh nền</span>
        </button>

        {/* Top-right: Sao lưu nhanh */}
        {hasBackupableData && onQuickBackup && (
          <button
            type="button"
            disabled={isQuickBackingUp}
            onClick={onQuickBackup}
            title="Sao lưu nhanh toàn bộ phiên hiện tại ra file .json về máy"
            className={`absolute right-4 top-4 z-10 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all active:scale-[0.98] disabled:opacity-60 whitespace-nowrap ${
              turnsSinceLastBackup >= 5
                ? 'border border-amber-300/50 bg-amber-500/20 text-amber-100 shadow-[inset_0_1px_0_rgba(255,244,200,0.22)] hover:bg-amber-500/28'
                : 'ark-glass-btn text-emerald-100'
            }`}
          >
            {isQuickBackingUp ? (
              <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
            )}
            <span>Sao lưu</span>
            {turnsSinceLastBackup >= 5 && (
              <span className="rounded-md bg-amber-400/25 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-amber-100">
                +{turnsSinceLastBackup}
              </span>
            )}
          </button>
        )}

        {/* Subtle Storage / Iframe Restriction Warning Banner */}
        {showStorageWarning && storageHealth && (
          <div className="relative z-10 mb-5 w-full max-w-[400px] rounded-2xl border border-amber-300/35 bg-amber-950/75 px-3.5 py-2.5 text-left shadow-[0_12px_28px_-14px_rgba(2,6,20,0.75)]">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-xs font-semibold text-amber-100">
                  {storageHealth.warningTitle}
                </p>
                <p className="text-[11px] leading-relaxed text-amber-100/85">
                  {storageHealth.warningMessage}
                </p>
                {onQuickBackup && hasBackupableData && (
                  <div className="pt-1">
                    <button
                      type="button"
                      disabled={isQuickBackingUp}
                      onClick={onQuickBackup}
                      className="inline-flex min-h-[32px] items-center gap-1.5 rounded-xl border border-amber-300/40 bg-amber-400/20 px-2.5 py-1 text-[11px] font-semibold text-amber-100 transition-colors hover:bg-amber-400/30 active:scale-[0.98] disabled:opacity-60"
                    >
                      {isQuickBackingUp ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Download className="h-3 w-3" />
                      )}
                      <span>Tải backup .json ngay</span>
                    </button>
                  </div>
                )}
              </div>
              <button
                type="button"
                aria-label="Đóng cảnh báo lưu trữ"
                onClick={() => setDismissedStorageWarn(true)}
                className="shrink-0 rounded-lg p-1 text-amber-200/75 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Brand Lockup: Metallic Antique-Gold Serif + Champagne Subtitle */}
        <div className="relative z-10 mb-7 text-center sm:mb-8">
          <h1
            className="ark-gold-title font-serif text-[2.85rem] font-bold leading-[1.08] tracking-tight sm:text-[3.45rem]"
            style={{ textWrap: 'balance' }}
          >
            Ark Lite
          </h1>
          <p className="mt-2 text-[12px] font-semibold tracking-[0.28em] text-[#f3dfad] uppercase drop-shadow-[0_1px_8px_rgba(2,8,23,0.75)] sm:text-[13px]">
            Mobile Edition
          </p>
          {hasBackupableData && savedTimeText && (
            <div className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-200/90">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
              <span>Auto-Save · {savedTimeText}</span>
            </div>
          )}
        </div>

        {/* Action Stack matching reference composition */}
        <div className="relative z-10 flex w-full max-w-[390px] flex-col gap-3">
          {/* Primary CTA: Khởi tạo (Luminous Cyan → Cobalt) */}
          <button
            type="button"
            onClick={onStartNewStory}
            className="ark-btn-azure flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-2xl px-5 py-3.5 text-[15px] font-semibold tracking-wide text-white transition-all active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 whitespace-nowrap"
          >
            <Play className="h-4 w-4 shrink-0 fill-white text-white" />
            <span>Khởi tạo</span>
          </button>

          {/* Secondary Featured CTA: Đồng nhân (Obsidian + Champagne Gold Hairline Frame) */}
          <button
            type="button"
            onClick={() => onNavigate('companion')}
            className="ark-btn-gold-frame relative flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-2xl px-4 py-3.5 text-[14px] font-semibold tracking-wide text-[#f6eedb] transition-all active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70 whitespace-nowrap"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-[3px] rounded-[13px] border border-amber-200/[0.18]"
            />
            <FileText className="h-4 w-4 shrink-0 text-[#f1d184]" />
            <span>Đồng nhân</span>
          </button>

          {/* 2-Column Frosted Slate-Indigo Feature Tiles */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onNavigate('chat')}
              className="ark-glass-tile flex min-h-[96px] min-w-0 flex-col items-center justify-center gap-1 rounded-2xl px-3 py-3.5 text-center transition-all active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
            >
              <Clock className="h-5 w-5 shrink-0 text-slate-100/90" />
              <span className="mt-0.5 text-[13px] font-semibold tracking-wide text-slate-50 whitespace-nowrap">
                Tiếp tục
              </span>
              <span className="text-[11px] text-slate-300/90 tabular-nums whitespace-nowrap">
                {turnCount} lượt
              </span>
              {cultivationSummary && (
                <span className="max-w-full truncate text-[10px] font-medium text-amber-200/95">
                  {cultivationSummary}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onNavigate('data')}
              className="ark-glass-tile flex min-h-[96px] min-w-0 flex-col items-center justify-center gap-1 rounded-2xl px-3 py-3.5 text-center transition-all active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
            >
              <FolderOpen className="h-5 w-5 shrink-0 text-slate-100/90" />
              <span className="mt-0.5 text-[13px] font-semibold tracking-wide text-slate-50 whitespace-nowrap">
                Dữ liệu
              </span>
              <span className="max-w-full truncate text-[11px] text-slate-300/90 whitespace-nowrap">
                {slotCount > 0 ? `${slotCount} slot · JSON` : 'Save / Nhập JSON'}
              </span>
            </button>
          </div>

          {/* Optional Quick Backup Row (preserved 100% when session has data) */}
          {hasBackupableData && onQuickBackup && (
            <button
              type="button"
              disabled={isQuickBackingUp}
              onClick={onQuickBackup}
              className={`flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold tracking-wide transition-all active:scale-[0.985] disabled:opacity-60 whitespace-nowrap ${
                turnsSinceLastBackup >= 5
                  ? 'border border-amber-300/45 bg-amber-500/18 text-amber-100 shadow-[inset_0_1px_0_rgba(255,244,200,0.18)] hover:bg-amber-500/26'
                  : 'border border-emerald-300/32 bg-emerald-500/14 text-emerald-100 shadow-[inset_0_1px_0_rgba(209,250,229,0.16)] hover:bg-emerald-500/22'
              }`}
            >
              {isQuickBackingUp ? (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
              ) : (
                <Download className="h-4 w-4 shrink-0" />
              )}
              <span>
                {isQuickBackingUp
                  ? 'Đang đóng gói file backup...'
                  : 'Sao lưu nhanh 1 chạm (.json)'}
              </span>
            </button>
          )}

          {/* System Settings Button (Full-width Frosted Glass) */}
          <button
            type="button"
            onClick={() => onNavigate('config')}
            className="ark-glass-btn flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-2xl px-4 py-3.5 text-[14px] font-semibold tracking-wide text-slate-100 transition-all active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 whitespace-nowrap"
          >
            <Settings className="h-4 w-4 shrink-0 text-slate-200/90" />
            <span>Cấu hình hệ thống</span>
          </button>
        </div>
      </div>
    </section>
  );
}
