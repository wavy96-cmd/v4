import React from 'react';
import { Globe2, Sparkles, TrendingUp } from 'lucide-react';
import type {
  CharacterStartingStats,
  ShowbizFameTierId,
  ShowbizRegionId,
} from '../types/ark';
import {
  SHOWBIZ_REGION_OPTIONS,
  STARTING_FAME_PRESETS,
  getShowbizRegionMeta,
  getStartingFamePreset,
} from '../utils/showbizRegionEngine';
import { formatCompactCountDot } from '../utils/currencyFormat';
import { CurrencyInput } from './CurrencyInput';

interface CharacterRegionAndStatsEditorProps {
  region?: ShowbizRegionId;
  onChangeRegion: (next?: ShowbizRegionId) => void;
  startingStats?: CharacterStartingStats;
  onChangeStartingStats: (next?: CharacterStartingStats) => void;
  compact?: boolean;
}

export const CharacterRegionAndStatsEditor: React.FC<
  CharacterRegionAndStatsEditorProps
> = React.memo(
  ({
    region,
    onChangeRegion,
    startingStats,
    onChangeStartingStats,
    compact = false,
  }) => {
    const activeTier: ShowbizFameTierId = startingStats?.fameTier || 'auto';
    const selectedRegionMeta = region ? getShowbizRegionMeta(region) : null;

    const handleSelectTier = (tier: ShowbizFameTierId) => {
      if (tier === 'auto') {
        onChangeStartingStats(undefined);
        return;
      }
      const preset = getStartingFamePreset(tier);
      onChangeStartingStats({
        fameTier: tier,
        instaFollowers: preset.instaFollowers,
        youtubeSubscribers: preset.youtubeSubscribers,
        spotifyMonthlyListeners: preset.spotifyMonthlyListeners,
      });
    };

    const updateManualField = (
      field: 'instaFollowers' | 'youtubeSubscribers' | 'spotifyMonthlyListeners',
      val: number,
    ) => {
      const next: CharacterStartingStats = {
        ...(startingStats || {}),
        fameTier: activeTier === 'auto' ? 'rookie' : activeTier,
        [field]: val > 0 ? Math.round(val) : undefined,
      };
      onChangeStartingStats(next);
    };

    return (
      <div
        className={`space-y-3 rounded-xl border border-white/[0.09] bg-[#0e1625]/75 ${
          compact ? 'p-2.5' : 'p-3'
        }`}
      >
        {/* Region / Geographic Market Environment */}
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-100">
              <Globe2 className="h-3.5 w-3.5 text-sky-300" />
              <span>Khu vực / Môi trường thị trường</span>
            </label>
            <span className="text-[10.5px] text-slate-400">
              BXH 1–100, kênh &amp; tin tức bám đúng khu vực
            </span>
          </div>
          <select
            value={region || ''}
            onChange={(e) =>
              onChangeRegion(
                e.target.value
                  ? (e.target.value as ShowbizRegionId)
                  : undefined,
              )
            }
            className="min-h-[38px] w-full rounded-lg border border-white/[0.09] bg-[#0b1220] px-2.5 text-xs text-slate-100 focus:border-sky-400/70 focus:outline-none"
          >
            <option value="">
              Tự nhận diện theo bối cảnh thế giới &amp; hồ sơ nhân vật
            </option>
            {SHOWBIZ_REGION_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
          {selectedRegionMeta && (
            <p className="text-[10.5px] leading-relaxed text-sky-200/85">
              {selectedRegionMeta.description} (Mốc vào Top 100 YouTube:{' '}
              <span className="font-semibold tabular-nums">
                {formatCompactCountDot(selectedRegionMeta.youtubeTop100CutoffSubs)}{' '}
                sub
              </span>
              )
            </p>
          )}
        </div>

        {/* Starting Fame / Follow / Sub / Spotify Monthly Listeners */}
        <div className="space-y-2 border-t border-white/[0.07] pt-2.5">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-100">
              <TrendingUp className="h-3.5 w-3.5 text-amber-300" />
              <span>Chỉ số khởi đầu (Fame · Follow · Sub · Spotify)</span>
            </div>
            <span className="inline-flex items-center gap-1 text-[10.5px] text-slate-400">
              <Sparkles className="h-3 w-3 text-amber-300/80" />
              <span>Chọn preset hoặc nhập tay</span>
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {STARTING_FAME_PRESETS.map((preset) => {
              const selected = activeTier === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectTier(preset.id)}
                  className={`flex min-h-[42px] flex-col items-start justify-center rounded-lg px-2 py-1.5 text-left ring-1 ring-inset transition-colors ${
                    selected
                      ? 'bg-amber-500/20 text-amber-50 ring-amber-400/50'
                      : 'bg-white/[0.04] text-slate-300 ring-white/[0.07] hover:bg-white/[0.08]'
                  }`}
                >
                  <span className="line-clamp-1 text-[11px] font-semibold leading-tight">
                    {preset.label}
                  </span>
                  <span className="mt-0.5 line-clamp-1 text-[9.5px] text-slate-400 tabular-nums">
                    {preset.id === 'auto'
                      ? 'Theo bối cảnh'
                      : `IG ${formatCompactCountDot(preset.instaFollowers)} · YT ${formatCompactCountDot(preset.youtubeSubscribers)}`}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[10.5px] font-medium text-slate-300">
                Follow Instagram khởi đầu
              </label>
              <CurrencyInput
                value={startingStats?.instaFollowers ?? 0}
                onChangeValue={(v) => updateManualField('instaFollowers', v)}
                allowDecimal={false}
                placeholder="VD: 24.500 (để trống = tự động)"
                className="min-h-[34px] w-full rounded-lg border border-white/[0.09] bg-[#0b1220] px-2.5 text-xs text-slate-100 tabular-nums placeholder:text-slate-500 focus:border-amber-400/70 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[10.5px] font-medium text-slate-300">
                Sub YouTube khởi đầu
              </label>
              <CurrencyInput
                value={startingStats?.youtubeSubscribers ?? 0}
                onChangeValue={(v) => updateManualField('youtubeSubscribers', v)}
                allowDecimal={false}
                placeholder="VD: 18.400 (để trống = tự động)"
                className="min-h-[34px] w-full rounded-lg border border-white/[0.09] bg-[#0b1220] px-2.5 text-xs text-slate-100 tabular-nums placeholder:text-slate-500 focus:border-amber-400/70 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[10.5px] font-medium text-slate-300">
                Spotify Monthly Listeners
              </label>
              <CurrencyInput
                value={startingStats?.spotifyMonthlyListeners ?? 0}
                onChangeValue={(v) =>
                  updateManualField('spotifyMonthlyListeners', v)
                }
                allowDecimal={false}
                placeholder="VD: 42.600 (để trống = tự động)"
                className="min-h-[34px] w-full rounded-lg border border-white/[0.09] bg-[#0b1220] px-2.5 text-xs text-slate-100 tabular-nums placeholder:text-slate-500 focus:border-emerald-400/70 focus:outline-none"
              />
            </div>
          </div>
          <p className="text-[10px] text-slate-400">
            Không ưu tiên slot BXH: nhân vật chỉ xuất hiện trong BXH Top 100 khi lượng Sub / Monthly Listeners / Stream thực tế vượt qua mốc #100 của thị trường.
          </p>
        </div>
      </div>
    );
  },
);

CharacterRegionAndStatsEditor.displayName = 'CharacterRegionAndStatsEditor';
