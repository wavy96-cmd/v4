import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ClipboardCheck,
  Lightbulb,
  Lock,
  Palette,
  Plus,
  Rocket,
  ShieldAlert,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import type {
  ArkState,
  ShowbizBusinessVenture,
  ShowbizFashionProductType,
  ShowbizPhoneState,
  ShowbizVentureProductItem,
} from '../types/ark';
import {
  CUSTOM_FASHION_COLORS,
  CUSTOM_FASHION_MATERIALS,
  CUSTOM_FASHION_SILHOUETTES,
  CUSTOM_FASHION_VIBES,
  QUICK_FASHION_FILTER_GROUPS,
  SHOWBIZ_QUICK_FASHION_PRESETS,
  evaluateCustomFashionDesign,
  getVentureCapacityInfo,
  type CustomFashionDesignDraft,
  type ExpertEvaluationResult,
  type QuickFashionPreset,
} from '../utils/showbizFashionStudio';
import { SHOWBIZ_FASHION_LINE_LABELS, formatUsd } from '../utils/showbizEconomy';
import { compressMusicCoverBundle } from '../utils/showbizMediaEngine';
import {
  REAL_FASHION_HOUSES,
  makeMcOwnHouseId,
} from '../utils/showbizWardrobeShop';

export type VentureStudioTab = 'quick' | 'custom';

interface ShowbizVentureFashionStudioProps {
  state: ArkState;
  phone: ShowbizPhoneState;
  venture: ShowbizBusinessVenture;
  mcName: string;
  companyName: string;
  accountBalanceUsd: number;
  storyDateLabel: string;
  initialTab: VentureStudioTab;
  hasMxhPublisher: boolean;
  onChangeCoverImage: () => void;
  onClose: () => void;
  onCommitItem: (params: {
    item: ShowbizVentureProductItem;
    bridgeToStory: boolean;
    publishToMxh: boolean;
  }) => boolean;
  onShowBanner?: (text: string, type?: 'info' | 'err') => void;
}

const GRADE_STYLE: Record<'S' | 'A' | 'B' | 'C' | 'D', string> = {
  S: 'bg-emerald-500/25 text-emerald-200 ring-emerald-400/50',
  A: 'bg-sky-500/22 text-sky-200 ring-sky-400/45',
  B: 'bg-indigo-500/22 text-indigo-200 ring-indigo-400/40',
  C: 'bg-amber-500/22 text-amber-200 ring-amber-400/45',
  D: 'bg-rose-500/22 text-rose-200 ring-rose-400/45',
};

export const ShowbizVentureFashionStudio: React.FC<ShowbizVentureFashionStudioProps> = React.memo(
  ({
    state,
    phone,
    venture,
    mcName,
    companyName,
    accountBalanceUsd,
    storyDateLabel,
    initialTab,
    hasMxhPublisher,
    onChangeCoverImage,
    onClose,
    onCommitItem,
    onShowBanner,
  }) => {
    const capacity = useMemo(() => getVentureCapacityInfo(venture), [venture]);
    const [activeTab, setActiveTab] = useState<VentureStudioTab>(initialTab);
    const ownHouseId = useMemo(
      () => makeMcOwnHouseId(companyName || `${mcName} Atelier`),
      [companyName, mcName],
    );
    const ownHouseName = useMemo(
      () => (companyName || `${mcName} Atelier`).trim(),
      [companyName, mcName],
    );
    const [selectedHouseId, setSelectedHouseId] = useState<string>(
      venture.fashionHouseId || ownHouseId,
    );
    const selectedHouseName = useMemo(() => {
      if (selectedHouseId === ownHouseId) return ownHouseName;
      if (venture.fashionHouseId && selectedHouseId === venture.fashionHouseId && venture.fashionHouseName) {
        return venture.fashionHouseName;
      }
      const found = REAL_FASHION_HOUSES.find((h) => h.id === selectedHouseId);
      return found ? found.name : ownHouseName;
    }, [ownHouseId, ownHouseName, selectedHouseId, venture.fashionHouseId, venture.fashionHouseName]);

    // Tab 1: Quick fashion catalog states
    const [quickGroup, setQuickGroup] = useState<'all' | QuickFashionPreset['categoryGroup']>('all');
    const [quickQtyById, setQuickQtyById] = useState<Record<string, number>>({});
    const [quickBridgeToStory, setQuickBridgeToStory] = useState(false);

    // Tab 2: Custom design form + expert evaluation states
    const defaultSil = CUSTOM_FASHION_SILHOUETTES[0];
    const [customStep, setCustomStep] = useState<'edit' | 'review'>('edit');
    const [draft, setDraft] = useState<CustomFashionDesignDraft>(() => ({
      name: '',
      silhouetteId: defaultSil.id,
      productType: defaultSil.productType,
      subStyle: defaultSil.subStyle,
      material: 'Da cừu Ý hạt mịn',
      colorPattern: 'Đen Obsidian tối giản',
      styleVibe: 'Street-Luxury / West Coast',
      keyDetails: '',
      unitCostUsd: 82,
      unitPriceUsd: 320,
      batchQty: Math.min(defaultSil.suggestedQty, Math.max(20, capacity.remainingUnits || 120)),
      conceptNote: '',
      imageData: '',
      thumbData: '',
    }));
    const [customBridgeToStory, setCustomBridgeToStory] = useState(true);
    const [customPublishToMxh, setCustomPublishToMxh] = useState(false);
    const [evaluation, setEvaluation] = useState<ExpertEvaluationResult | null>(null);
    const customImgInputRef = useRef<HTMLInputElement | null>(null);

    const filteredPresets = useMemo(() => {
      if (quickGroup === 'all') return SHOWBIZ_QUICK_FASHION_PRESETS;
      return SHOWBIZ_QUICK_FASHION_PRESETS.filter((p) => p.categoryGroup === quickGroup);
    }, [quickGroup]);

    const getPresetQty = (preset: QuickFashionPreset): number => {
      const override = quickQtyById[preset.id];
      if (typeof override === 'number' && Number.isFinite(override) && override >= 1) {
        return Math.round(override);
      }
      if (capacity.remainingUnits <= 0) return preset.defaultBatchQty;
      return Math.min(preset.defaultBatchQty, capacity.remainingUnits);
    };

    const handleQuickAdd = (preset: QuickFashionPreset) => {
      if (capacity.isHardCapped) {
        onShowBanner?.(
          `Dự án "${venture.name}" đã chạm giới hạn (${capacity.usedSlots}/${capacity.maxSlots} mẫu · ${capacity.usedUnits.toLocaleString('en-US')}/${capacity.maxUnits.toLocaleString('en-US')} sp).`,
          'err',
        );
        return;
      }
      const qty = getPresetQty(preset);
      if (qty > capacity.remainingUnits) {
        onShowBanner?.(
          `Số lượng ${qty.toLocaleString('en-US')} sp vượt giới hạn còn trống (${capacity.remainingUnits.toLocaleString('en-US')} sp) của dự án.`,
          'err',
        );
        return;
      }
      const prodCost = Number((preset.unitCostUsd * qty).toFixed(2));
      if (prodCost > accountBalanceUsd + 0.01) {
        onShowBanner?.(
          `Tài khoản ${venture.account === 'company' ? 'Công ty' : 'Cá nhân'} không đủ vốn SX (${formatUsd(prodCost)}).`,
          'err',
        );
        return;
      }

      const brandTag = mcName.trim() || 'Wavy';
      const existingNames = new Set((venture.items || []).map((x) => x.name.toLowerCase()));
      const baseName = `${brandTag} ${preset.name}`;
      const finalName = existingNames.has(baseName.toLowerCase())
        ? `${baseName} #${(venture.items?.length || 0) + 1}`
        : baseName;

      const newItem: ShowbizVentureProductItem = {
        id: `vitem_q_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: finalName.slice(0, 90),
        productType: preset.productType,
        subStyle: preset.subStyle,
        unitPriceUsd: preset.unitPriceUsd,
        unitCostUsd: preset.unitCostUsd,
        batchQty: qty,
        soldQty: 0,
        origin: 'quick_catalog',
        material: preset.material,
        colorPattern: preset.colorPattern,
        styleVibe: preset.styleVibe,
        conceptNote: preset.conceptNote,
        releasedStoryDate: storyDateLabel,
        fashionHouseId: selectedHouseId,
        fashionHouseName: selectedHouseName,
        imageMeta: {
          objectType: `${SHOWBIZ_FASHION_LINE_LABELS[preset.productType]} (${preset.silhouetteLabel})`,
          colors: preset.colorPattern,
          styleOrMaterial: `${preset.material} · ${preset.styleVibe}`,
          keyDetails: preset.keyDetails,
          caption: preset.conceptNote,
        },
      };

      onCommitItem({
        item: newItem,
        bridgeToStory: quickBridgeToStory,
        publishToMxh: false,
      });
    };

    const handleSelectSilhouette = (silId: string) => {
      const sil = CUSTOM_FASHION_SILHOUETTES.find((s) => s.id === silId);
      if (!sil) return;
      const midCost = Math.round((sil.benchmarkCost[0] + sil.benchmarkCost[1]) / 2);
      const midPrice = Math.round((sil.benchmarkPrice[0] + sil.benchmarkPrice[1]) / 2);
      const safeQty =
        capacity.remainingUnits > 0
          ? Math.min(sil.suggestedQty, capacity.remainingUnits)
          : sil.suggestedQty;
      setDraft((prev) => ({
        ...prev,
        silhouetteId: sil.id,
        productType: sil.productType,
        subStyle: sil.subStyle,
        unitCostUsd: midCost,
        unitPriceUsd: midPrice,
        batchQty: safeQty,
      }));
      setEvaluation(null);
    };

    const updateDraft = (patch: Partial<CustomFashionDesignDraft>) => {
      setDraft((prev) => ({ ...prev, ...patch }));
      if (evaluation) setEvaluation(null);
    };

    const handlePickCustomImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;
      try {
        const bundle = await compressMusicCoverBundle(file);
        updateDraft({
          imageData: bundle.coverAvatarData || '',
          thumbData: bundle.coverThumbData || '',
        });
        onShowBanner?.('Đã gắn ảnh bản vẽ / mẫu tự thiết kế.', 'info');
      } catch (err) {
        onShowBanner?.(err instanceof Error ? err.message : 'Không tải được ảnh mẫu.', 'err');
      }
    };

    const customTotalCost = Number(
      (Math.max(0, draft.unitCostUsd) * Math.max(0, Math.round(draft.batchQty || 0))).toFixed(2),
    );
    const customMarginPct =
      draft.unitPriceUsd > 0
        ? Math.round(((draft.unitPriceUsd - draft.unitCostUsd) / draft.unitPriceUsd) * 100)
        : 0;
    const customExceedsCap =
      capacity.isSlotsFull ||
      capacity.isUnitsFull ||
      Math.round(draft.batchQty || 0) > capacity.remainingUnits;
    const customExceedsBalance = customTotalCost > accountBalanceUsd + 0.01;

    const handleRequestExpertReview = () => {
      if (!draft.name.trim()) {
        onShowBanner?.('Hãy đặt tên cho mẫu tự thiết kế trước khi gửi Hội đồng Chuyên gia.', 'err');
        return;
      }
      const res = evaluateCustomFashionDesign({
        state,
        phone,
        venture,
        accountBalanceUsd,
        mcName,
        draft,
      });
      setEvaluation(res);
      setCustomStep('review');
    };

    const handleReleaseCustomDesign = () => {
      if (!evaluation) {
        handleRequestExpertReview();
        return;
      }
      // Re-run fresh check against latest capacity/balance before releasing
      const freshEval = evaluateCustomFashionDesign({
        state,
        phone,
        venture,
        accountBalanceUsd,
        mcName,
        draft,
      });
      setEvaluation(freshEval);
      if (!freshEval.canRelease) {
        onShowBanner?.(
          freshEval.hardBlockers[0] || 'Cần xử lý lỗi chặn trước khi đưa mẫu ra thị trường.',
          'err',
        );
        return;
      }

      const sil =
        CUSTOM_FASHION_SILHOUETTES.find((s) => s.id === draft.silhouetteId) ||
        CUSTOM_FASHION_SILHOUETTES[0];
      const newItem: ShowbizVentureProductItem = {
        id: `vitem_custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: draft.name.trim().slice(0, 90),
        productType: draft.productType as ShowbizFashionProductType,
        subStyle: draft.subStyle.trim() || sil.subStyle,
        unitPriceUsd: Math.max(1, Number(draft.unitPriceUsd) || 100),
        unitCostUsd: Math.max(0, Number(draft.unitCostUsd) || 35),
        batchQty: Math.max(1, Math.round(Number(draft.batchQty) || 100)),
        soldQty: 0,
        origin: 'custom_design',
        material: draft.material.trim() || undefined,
        colorPattern: draft.colorPattern.trim() || undefined,
        styleVibe: draft.styleVibe.trim() || undefined,
        conceptNote: draft.conceptNote.trim() || undefined,
        expertReview: freshEval.review,
        releasedStoryDate: storyDateLabel,
        fashionHouseId: selectedHouseId,
        fashionHouseName: selectedHouseName,
        ...(draft.imageData ? { imageData: draft.imageData } : {}),
        ...(draft.thumbData ? { thumbData: draft.thumbData } : {}),
        imageMeta: {
          objectType: `${SHOWBIZ_FASHION_LINE_LABELS[draft.productType]} (${draft.subStyle.trim() || sil.label})`,
          ...(draft.colorPattern.trim() ? { colors: draft.colorPattern.trim() } : {}),
          styleOrMaterial: [draft.material.trim(), draft.styleVibe.trim()]
            .filter(Boolean)
            .join(' · '),
          ...(draft.keyDetails.trim() ? { keyDetails: draft.keyDetails.trim() } : {}),
          ...(draft.conceptNote.trim() ? { caption: draft.conceptNote.trim() } : {}),
        },
      };

      const ok = onCommitItem({
        item: newItem,
        bridgeToStory: customBridgeToStory,
        publishToMxh: customPublishToMxh,
      });
      if (ok) {
        setDraft((prev) => ({
          ...prev,
          name: '',
          keyDetails: '',
          conceptNote: '',
          imageData: '',
          thumbData: '',
        }));
        setEvaluation(null);
        setCustomStep('edit');
      }
    };

    return (
      <div className="space-y-2.5 rounded-xl border border-sky-400/30 bg-[#09101f] p-2.5">
        <input
          ref={customImgInputRef}
          type="file"
          accept="image/*"
          onChange={handlePickCustomImage}
          className="hidden"
        />

        {/* Studio Top Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11.5px] font-bold text-sky-100">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-300" />
              <span className="truncate">Studio Sản phẩm · {venture.name}</span>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-slate-400 tabular-nums">
              <span>
                Số mẫu:{' '}
                <strong
                  className={
                    capacity.isSlotsFull
                      ? 'text-rose-300'
                      : capacity.remainingSlots <= 1
                        ? 'text-amber-300'
                        : 'text-slate-200'
                  }
                >
                  {capacity.usedSlots}/{capacity.maxSlots}
                </strong>
              </span>
              <span>·</span>
              <span>
                Giới hạn dự án:{' '}
                <strong
                  className={
                    capacity.isUnitsFull
                      ? 'text-rose-300'
                      : capacity.isNearCap
                        ? 'text-amber-300'
                        : 'text-emerald-300'
                  }
                >
                  {capacity.usedUnits.toLocaleString('en-US')}/
                  {capacity.maxUnits.toLocaleString('en-US')} sp
                </strong>{' '}
                (còn {capacity.remainingUnits.toLocaleString('en-US')} sp)
              </span>
              <span>·</span>
              <span>
                TK {venture.account === 'company' ? 'Công ty' : 'Cá nhân'}:{' '}
                <strong className="text-sky-200">{formatUsd(accountBalanceUsd)}</strong>
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={onChangeCoverImage}
              className="rounded-lg bg-white/[0.06] px-2 py-1 text-[10px] font-semibold text-sky-200 ring-1 ring-white/10 hover:bg-white/[0.12]"
            >
              Ảnh bìa
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng studio sản phẩm"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white/[0.06] text-slate-300 hover:bg-white/[0.14]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Hard Cap Lock Warning */}
        {capacity.isHardCapped && (
          <div className="flex items-start gap-2 rounded-lg border border-rose-400/35 bg-rose-500/12 px-2.5 py-2 text-[10.5px] text-rose-100">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-300" />
            <div>
              <span className="font-bold text-rose-200">Dự án đã chạm giới hạn sản xuất: </span>
              {capacity.isSlotsFull
                ? `Đã đạt tối đa ${capacity.usedSlots}/${capacity.maxSlots} mẫu trong dự án này.`
                : `Đã đạt trần sản lượng ${capacity.usedUnits.toLocaleString('en-US')}/${capacity.maxUnits.toLocaleString('en-US')} sản phẩm.`}{' '}
              Hãy mở BST mới hoặc chốt kỳ bán lô hiện tại.
            </div>
          </div>
        )}

        {/* Linked Fashion House Storefront Selector */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#0d1628] px-2.5 py-1.5 ring-1 ring-white/[0.07]">
          <div className="min-w-0">
            <div className="text-[10px] font-bold text-slate-200">
              Nhà mốt / Shop phát hành tự động
            </div>
            <div className="text-[9.5px] text-slate-400">
              Sản phẩm thêm/mở bán sẽ tự động niêm yết trong cửa hàng này
            </div>
          </div>
          <select
            value={selectedHouseId}
            onChange={(e) => setSelectedHouseId(e.target.value)}
            className="min-h-[30px] max-w-[205px] rounded-lg bg-[#131d31] px-2 text-[10.5px] font-semibold text-emerald-200 ring-1 ring-inset ring-emerald-400/35 focus:outline-none"
          >
            <option value={ownHouseId}>{ownHouseName} (Nhà mốt của Main)</option>
            {venture.fashionHouseId &&
              venture.fashionHouseId !== ownHouseId &&
              !REAL_FASHION_HOUSES.some((h) => h.id === venture.fashionHouseId) && (
                <option value={venture.fashionHouseId}>
                  {venture.fashionHouseName || venture.name}
                </option>
              )}
            <optgroup label="Collab với 36 Nhà mốt thực tế">
              {REAL_FASHION_HOUSES.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name} ({h.originCountry})
                </option>
              ))}
            </optgroup>
          </select>
        </div>

        {/* 2-Tab Switcher: Quick Catalog vs Custom Design */}
        <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#0d1629] p-1 ring-1 ring-white/[0.07]">
          <button
            type="button"
            onClick={() => setActiveTab('quick')}
            className={`inline-flex min-h-[32px] items-center justify-center gap-1.5 rounded-lg px-2 text-[11px] font-bold transition ${
              activeTab === 'quick'
                ? 'bg-sky-500/25 text-sky-100 ring-1 ring-sky-400/45'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Plus className="h-3.5 w-3.5 shrink-0" />
            <span>Mẫu thời trang nhanh</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('custom')}
            className={`inline-flex min-h-[32px] items-center justify-center gap-1.5 rounded-lg px-2 text-[11px] font-bold transition ${
              activeTab === 'custom'
                ? 'bg-amber-500/24 text-amber-100 ring-1 ring-amber-400/45'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Wand2 className="h-3.5 w-3.5 shrink-0" />
            <span>Tự thiết kế</span>
          </button>
        </div>

        {/* ================= TAB 1: QUICK FASHION CATALOG ================= */}
        {activeTab === 'quick' && (
          <div className="space-y-2">
            {/* Group filter strip */}
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <div className="flex flex-wrap gap-1">
                {QUICK_FASHION_FILTER_GROUPS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setQuickGroup(g.id)}
                    className={`rounded-lg px-2 py-1 text-[10px] font-semibold transition ${
                      quickGroup === g.id
                        ? 'bg-sky-500/25 text-sky-100 ring-1 ring-sky-400/40'
                        : 'bg-[#121d33] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-[10px] text-slate-300">
                <input
                  type="checkbox"
                  checked={quickBridgeToStory}
                  onChange={(e) => setQuickBridgeToStory(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-slate-600 bg-slate-900 accent-emerald-400"
                />
                <span>Đưa vào truyện khi thêm</span>
              </label>
            </div>

            {/* Curated Quick Presets Grid */}
            <div className="grid max-h-[330px] grid-cols-1 gap-2 overflow-y-auto pr-0.5 sm:grid-cols-2">
              {filteredPresets.map((preset) => {
                const qty = getPresetQty(preset);
                const prodCost = Number((preset.unitCostUsd * qty).toFixed(2));
                const marginPct = Math.round(
                  ((preset.unitPriceUsd - preset.unitCostUsd) / preset.unitPriceUsd) * 100,
                );
                const overUnitCap = qty > capacity.remainingUnits;
                const overBalance = prodCost > accountBalanceUsd + 0.01;
                const blocked = capacity.isHardCapped || overUnitCap || overBalance;

                return (
                  <div
                    key={preset.id}
                    className="flex flex-col justify-between gap-2 rounded-xl bg-[#101a2e] p-2.5 ring-1 ring-white/[0.08]"
                  >
                    <div className="space-y-1">
                      <div className="flex items-start justify-between gap-1.5">
                        <div className="min-w-0">
                          <div className="truncate text-[11.5px] font-bold text-slate-100">
                            {preset.name}
                          </div>
                          <div className="text-[10px] text-sky-300">
                            {preset.silhouetteLabel} · {preset.editionTag}
                          </div>
                        </div>
                        <span className="shrink-0 rounded-md bg-emerald-500/18 px-1.5 py-0.5 text-[10.5px] font-bold text-emerald-200 tabular-nums">
                          {formatUsd(preset.unitPriceUsd)}
                        </span>
                      </div>
                      <div className="text-[10px] leading-snug text-slate-300/90">
                        <span className="text-slate-400">Chất liệu:</span> {preset.material}
                      </div>
                      <div className="text-[10px] leading-snug text-slate-400">
                        <span>{preset.styleVibe}</span> · <span>{preset.colorPattern}</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 text-[10px] tabular-nums text-slate-400">
                        <span>Vốn: {formatUsd(preset.unitCostUsd)}/sp</span>
                        <span>·</span>
                        <span className="text-emerald-300">Biên lãi {marginPct}%</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-1.5 border-t border-white/[0.06] pt-2">
                      <label className="flex items-center gap-1 rounded-lg bg-[#0a1120] px-2 py-1 ring-1 ring-white/[0.08]">
                        <span className="text-[9.5px] text-slate-400">SL</span>
                        <input
                          type="number"
                          min={1}
                          max={Math.max(1, capacity.remainingUnits || preset.defaultBatchQty)}
                          value={qty}
                          disabled={capacity.isHardCapped}
                          onChange={(e) => {
                            const val = Math.max(1, Math.round(Number(e.target.value) || 1));
                            setQuickQtyById((prev) => ({ ...prev, [preset.id]: val }));
                          }}
                          className="w-12 bg-transparent text-right text-[11px] font-bold text-sky-200 tabular-nums focus:outline-none disabled:opacity-50"
                        />
                      </label>

                      <button
                        type="button"
                        disabled={blocked}
                        onClick={() => handleQuickAdd(preset)}
                        className={`inline-flex min-h-[30px] flex-1 items-center justify-center gap-1 rounded-lg px-2 text-[10.5px] font-bold transition tabular-nums ${
                          blocked
                            ? 'cursor-not-allowed bg-slate-800/80 text-slate-400 ring-1 ring-white/[0.06]'
                            : 'bg-sky-500/24 text-sky-100 ring-1 ring-sky-400/40 hover:bg-sky-500/35'
                        }`}
                      >
                        {capacity.isHardCapped ? (
                          <>
                            <Lock className="h-3 w-3 shrink-0" />
                            <span>Chạm giới hạn</span>
                          </>
                        ) : overUnitCap ? (
                          <span>Vượt trần ({capacity.remainingUnits})</span>
                        ) : overBalance ? (
                          <span>Thiếu vốn ({formatUsd(prodCost, { compact: true })})</span>
                        ) : (
                          <>
                            <Plus className="h-3 w-3 shrink-0" />
                            <span>Thêm ({formatUsd(prodCost, { compact: true })})</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= TAB 2: CUSTOM DESIGN + EXPERT PANEL ================= */}
        {activeTab === 'custom' && (
          <div className="space-y-2.5">
            {/* Step indicator */}
            <div className="flex items-center gap-1.5 text-[10.5px] font-semibold">
              <button
                type="button"
                onClick={() => setCustomStep('edit')}
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 ${
                  customStep === 'edit'
                    ? 'bg-amber-500/20 text-amber-100 ring-1 ring-amber-400/40'
                    : 'bg-white/[0.05] text-slate-400 hover:text-slate-200'
                }`}
              >
                <Palette className="h-3 w-3" />
                <span>1. Thông số tự thiết kế</span>
              </button>
              <span className="text-slate-600">→</span>
              <span
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 ${
                  customStep === 'review'
                    ? 'bg-emerald-500/20 text-emerald-100 ring-1 ring-emerald-400/40'
                    : 'bg-white/[0.04] text-slate-500'
                }`}
              >
                <ClipboardCheck className="h-3 w-3" />
                <span>2. Chuyên gia đánh giá & Phát hành</span>
              </span>
            </div>

            {customStep === 'edit' ? (
              <div className="space-y-2.5">
                {/* Row 1: Image + Name */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => customImgInputRef.current?.click()}
                    title="Gắn ảnh bản phác thảo / mẫu tự thiết kế"
                    className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#131d31] ring-1 ring-white/15 hover:ring-amber-400/50"
                  >
                    {draft.imageData ? (
                      <img
                        src={draft.imageData}
                        alt="Mẫu tự thiết kế"
                        className="h-full w-full object-cover object-[50%_20%]"
                      />
                    ) : (
                      <Camera className="h-4 w-4 text-slate-400" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <label className="mb-0.5 block text-[9.5px] font-semibold text-slate-400">
                      Tên mẫu tự thiết kế *
                    </label>
                    <input
                      type="text"
                      value={draft.name}
                      onChange={(e) => updateDraft({ name: e.target.value })}
                      placeholder={`VD: ${mcName} Midnight Cashmere Trench 01`}
                      className="min-h-[34px] w-full rounded-lg bg-[#131d31] px-2.5 text-[11.5px] font-semibold text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.09] focus:outline-none focus:ring-amber-400/50"
                    />
                  </div>
                </div>

                {/* Row 2: Category / Silhouette + Specific Substyle */}
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-0.5 block text-[9.5px] font-semibold text-slate-400">
                      Danh mục / Phom dáng
                    </span>
                    <select
                      value={draft.silhouetteId}
                      onChange={(e) => handleSelectSilhouette(e.target.value)}
                      className="min-h-[34px] w-full rounded-lg bg-[#131d31] px-2 text-[11px] font-semibold text-slate-100 ring-1 ring-inset ring-white/[0.09] focus:outline-none"
                    >
                      {CUSTOM_FASHION_SILHOUETTES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="mb-0.5 block text-[9.5px] font-semibold text-slate-400">
                      Kiểu dáng / Phom cụ thể
                    </span>
                    <input
                      type="text"
                      value={draft.subStyle}
                      onChange={(e) => updateDraft({ subStyle: e.target.value })}
                      placeholder="VD: Cropped Boxy Blazer, Oversized Trench..."
                      className="min-h-[34px] w-full rounded-lg bg-[#131d31] px-2.5 text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.09] focus:outline-none"
                    />
                  </label>
                </div>

                {/* Row 3: Material with quick-select presets */}
                <div className="space-y-1">
                  <label className="block">
                    <span className="mb-0.5 block text-[9.5px] font-semibold text-slate-400">
                      Chất liệu vải / Bề mặt
                    </span>
                    <input
                      type="text"
                      value={draft.material}
                      onChange={(e) => updateDraft({ material: e.target.value })}
                      placeholder="VD: Da cừu Ý hạt mịn, Lụa Satin 22 Momme, Len Cashmere..."
                      className="min-h-[32px] w-full rounded-lg bg-[#131d31] px-2.5 text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none"
                    />
                  </label>
                  <div className="flex flex-wrap gap-1">
                    {CUSTOM_FASHION_MATERIALS.slice(0, 6).map((mat) => (
                      <button
                        key={mat}
                        type="button"
                        onClick={() => updateDraft({ material: mat })}
                        className={`rounded-md px-1.5 py-0.5 text-[9.5px] transition ${
                          draft.material === mat
                            ? 'bg-sky-500/25 text-sky-100 ring-1 ring-sky-400/40'
                            : 'bg-white/[0.04] text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {mat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Row 4: Colorway / Pattern + Style Vibe */}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label className="block">
                      <span className="mb-0.5 block text-[9.5px] font-semibold text-slate-400">
                        Bảng màu / Họa tiết
                      </span>
                      <input
                        type="text"
                        value={draft.colorPattern}
                        onChange={(e) => updateDraft({ colorPattern: e.target.value })}
                        placeholder="VD: Đen Obsidian phối chỉ bạc..."
                        className="min-h-[32px] w-full rounded-lg bg-[#131d31] px-2.5 text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none"
                      />
                    </label>
                    <div className="flex flex-wrap gap-1">
                      {CUSTOM_FASHION_COLORS.slice(0, 4).map((col) => (
                        <button
                          key={col}
                          type="button"
                          onClick={() => updateDraft({ colorPattern: col })}
                          className={`rounded-md px-1.5 py-0.5 text-[9.5px] transition ${
                            draft.colorPattern === col
                              ? 'bg-sky-500/25 text-sky-100 ring-1 ring-sky-400/40'
                              : 'bg-white/[0.04] text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {col}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block">
                      <span className="mb-0.5 block text-[9.5px] font-semibold text-slate-400">
                        Phong cách / Vibe
                      </span>
                      <input
                        type="text"
                        value={draft.styleVibe}
                        onChange={(e) => updateDraft({ styleVibe: e.target.value })}
                        placeholder="VD: Street-Luxury, Quiet Luxury, Couture..."
                        className="min-h-[32px] w-full rounded-lg bg-[#131d31] px-2.5 text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none"
                      />
                    </label>
                    <div className="flex flex-wrap gap-1">
                      {CUSTOM_FASHION_VIBES.slice(0, 4).map((vibe) => (
                        <button
                          key={vibe}
                          type="button"
                          onClick={() => updateDraft({ styleVibe: vibe })}
                          className={`rounded-md px-1.5 py-0.5 text-[9.5px] transition ${
                            draft.styleVibe === vibe
                              ? 'bg-amber-500/25 text-amber-100 ring-1 ring-amber-400/40'
                              : 'bg-white/[0.04] text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {vibe}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Row 5: Pricing & Edition Cap */}
                <div className="grid grid-cols-3 gap-1.5">
                  <label className="flex flex-col rounded-lg bg-[#131d31] px-2 py-1.5 ring-1 ring-white/[0.09]">
                    <span className="text-[9px] text-slate-400">Giá vốn SX ($)</span>
                    <input
                      type="number"
                      min={1}
                      value={draft.unitCostUsd}
                      onChange={(e) =>
                        updateDraft({ unitCostUsd: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className="mt-0.5 w-full bg-transparent text-[11.5px] font-bold text-amber-200 tabular-nums focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col rounded-lg bg-[#131d31] px-2 py-1.5 ring-1 ring-white/[0.09]">
                    <span className="text-[9px] text-slate-400">Giá bán lẻ ($)</span>
                    <input
                      type="number"
                      min={1}
                      value={draft.unitPriceUsd}
                      onChange={(e) =>
                        updateDraft({ unitPriceUsd: Math.max(1, Number(e.target.value) || 0) })
                      }
                      className="mt-0.5 w-full bg-transparent text-[11.5px] font-bold text-emerald-300 tabular-nums focus:outline-none"
                    />
                  </label>
                  <label
                    className={`flex flex-col rounded-lg bg-[#131d31] px-2 py-1.5 ring-1 ${
                      customExceedsCap ? 'ring-rose-400/60' : 'ring-white/[0.09]'
                    }`}
                  >
                    <span className="text-[9px] text-slate-400">
                      SL giới hạn (≤{capacity.remainingUnits})
                    </span>
                    <input
                      type="number"
                      min={1}
                      value={draft.batchQty}
                      onChange={(e) =>
                        updateDraft({
                          batchQty: Math.max(1, Math.round(Number(e.target.value) || 0)),
                        })
                      }
                      className={`mt-0.5 w-full bg-transparent text-[11.5px] font-bold tabular-nums focus:outline-none ${
                        customExceedsCap ? 'text-rose-300' : 'text-sky-200'
                      }`}
                    />
                  </label>
                </div>

                {/* Live Margin / Cap / Budget feedback strip */}
                <div className="flex flex-wrap items-center justify-between gap-1.5 rounded-lg bg-[#0d1628] px-2.5 py-1.5 text-[10px] tabular-nums ring-1 ring-white/[0.06]">
                  <span className={customMarginPct < 40 ? 'text-amber-300' : 'text-emerald-300'}>
                    Biên lãi dự kiến: <strong>{customMarginPct}%</strong>
                  </span>
                  <span className={customExceedsBalance ? 'text-rose-300 font-semibold' : 'text-slate-300'}>
                    Tổng vốn SX: <strong>{formatUsd(customTotalCost)}</strong>
                  </span>
                  <span className={customExceedsCap ? 'text-rose-300 font-semibold' : 'text-sky-200'}>
                    Sau thêm: {(capacity.usedUnits + Math.round(draft.batchQty || 0)).toLocaleString('en-US')}/
                    {capacity.maxUnits.toLocaleString('en-US')} sp
                  </span>
                </div>

                {/* Row 6: Key details + Concept Note */}
                <div className="grid grid-cols-1 gap-1.5">
                  <input
                    type="text"
                    value={draft.keyDetails}
                    onChange={(e) => updateDraft({ keyDetails: e.target.value })}
                    placeholder="Chi tiết nổi bật (VD: Khóa bạc rãnh đôi, thêu nổi chữ ký ở gấu áo, đánh số series...)"
                    className="min-h-[32px] w-full rounded-lg bg-[#131d31] px-2.5 text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none"
                  />
                  <textarea
                    rows={2}
                    value={draft.conceptNote}
                    onChange={(e) => updateDraft({ conceptNote: e.target.value })}
                    placeholder="Mô tả ý tưởng / câu chuyện thiết kế (cảm hứng từ album, phong cách sân khấu, tệp khách hàng mục tiêu...)"
                    className="w-full resize-none rounded-lg bg-[#131d31] px-2.5 py-1.5 text-[11px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none"
                  />
                </div>

                {/* Story / MXH release toggles */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[10.5px] text-slate-300">
                  <label className="inline-flex cursor-pointer items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={customBridgeToStory}
                      onChange={(e) => setCustomBridgeToStory(e.target.checked)}
                      className="h-3.5 w-3.5 rounded accent-emerald-400"
                    />
                    <span>Đưa vào mạch truyện khi mở bán</span>
                  </label>
                  {hasMxhPublisher && (
                    <label className="inline-flex cursor-pointer items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={customPublishToMxh}
                        onChange={(e) => setCustomPublishToMxh(e.target.checked)}
                        className="h-3.5 w-3.5 rounded accent-sky-400"
                      />
                      <span>Đăng giới thiệu lên MXH</span>
                    </label>
                  )}
                </div>

                {/* Primary CTA: Send to Expert Panel */}
                <div className="flex items-center justify-end gap-2 border-t border-white/[0.07] pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="min-h-[34px] rounded-lg px-2.5 text-[11px] text-slate-400 hover:text-slate-200"
                  >
                    Đóng
                  </button>
                  <button
                    type="button"
                    onClick={handleRequestExpertReview}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-amber-500/26 px-3.5 text-[11.5px] font-bold text-amber-100 ring-1 ring-amber-400/50 hover:bg-amber-500/36"
                  >
                    <ClipboardCheck className="h-3.5 w-3.5 shrink-0" />
                    <span>Gửi Chuyên gia đánh giá</span>
                  </button>
                </div>
              </div>
            ) : (
              /* ================= STEP 2: EXPERT PANEL REPORT ================= */
              evaluation && (
                <div className="space-y-2.5">
                  {/* Overall Verdict Banner */}
                  <div className="rounded-xl bg-[#0f192d] p-2.5 ring-1 ring-white/[0.1]">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10.5px] font-extrabold ring-1 ring-inset ${
                              GRADE_STYLE[evaluation.review.grade]
                            }`}
                          >
                            <Award className="h-3 w-3 shrink-0" />
                            <span>Hạng {evaluation.review.grade}</span>
                          </span>
                          <span className="text-[12px] font-bold text-slate-50">
                            {evaluation.review.overallScore}/100 điểm
                          </span>
                          <span className="text-[10px] font-semibold text-sky-300">
                            ({evaluation.review.demandBoostDelta >= 0 ? '+' : ''}
                            {evaluation.review.demandBoostDelta} sức mua)
                          </span>
                        </div>
                        <div className="mt-1 text-[11px] font-bold text-emerald-200">
                          {evaluation.review.verdictLabel}
                        </div>
                        <p className="mt-0.5 text-[10.5px] leading-snug text-slate-300">
                          {evaluation.review.summary}
                        </p>
                      </div>
                    </div>

                    {/* Quick Recap of Submitted Spec */}
                    <div className="mt-2 flex flex-wrap gap-x-2.5 gap-y-0.5 border-t border-white/[0.06] pt-1.5 text-[10px] text-slate-400 tabular-nums">
                      <span className="font-semibold text-slate-200">{draft.name}</span>
                      <span>·</span>
                      <span>{draft.subStyle}</span>
                      <span>·</span>
                      <span>{draft.material || 'Chưa rõ chất liệu'}</span>
                      <span>·</span>
                      <span className="text-emerald-300">Bán {formatUsd(draft.unitPriceUsd)}</span>
                      <span>·</span>
                      <span className="text-amber-200">Vốn {formatUsd(draft.unitCostUsd)}</span>
                      <span>·</span>
                      <span className="text-sky-200">
                        SL {Math.round(draft.batchQty).toLocaleString('en-US')} sp
                      </span>
                    </div>
                  </div>

                  {/* Individual Expert Panel Notes */}
                  <div className="space-y-1.5">
                    <div className="text-[10.5px] font-bold text-slate-200">
                      Nhận xét Hội đồng Chuyên gia
                    </div>
                    <div className="grid grid-cols-1 gap-1.5">
                      {evaluation.review.panelNotes.map((note) => (
                        <div
                          key={note.expertName}
                          className="rounded-lg bg-[#111c32] p-2 ring-1 ring-white/[0.07]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0 truncate text-[10.5px] font-bold text-slate-100">
                              {note.expertName}{' '}
                              <span className="font-normal text-slate-400">· {note.role}</span>
                            </div>
                            <span
                              className={`shrink-0 text-[10.5px] font-bold tabular-nums ${
                                note.score >= 82
                                  ? 'text-emerald-300'
                                  : note.score >= 66
                                    ? 'text-sky-300'
                                    : 'text-amber-300'
                              }`}
                            >
                              {note.score}/100
                            </span>
                          </div>
                          <p className="mt-0.5 text-[10px] leading-snug text-slate-300/95">
                            {note.comment}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Hard Blockers (if any) */}
                  {evaluation.hardBlockers.length > 0 && (
                    <div className="space-y-1 rounded-lg border border-rose-400/40 bg-rose-500/12 p-2 text-[10.5px] text-rose-100">
                      <div className="flex items-center gap-1 font-bold text-rose-200">
                        <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                        <span>Điểm chặn bắt buộc trước khi mở bán</span>
                      </div>
                      <ul className="list-disc space-y-0.5 pl-4 text-[10px]">
                        {evaluation.hardBlockers.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Risk Warnings */}
                  {evaluation.review.risks.length > 0 && (
                    <div className="space-y-1 rounded-lg border border-amber-400/35 bg-amber-500/10 p-2 text-[10.5px] text-amber-100">
                      <div className="flex items-center gap-1 font-bold text-amber-200">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                        <span>Cảnh báo rủi ro thị trường & sản xuất</span>
                      </div>
                      <ul className="list-disc space-y-0.5 pl-4 text-[10px]">
                        {evaluation.review.risks.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Suggestions */}
                  {evaluation.review.suggestions.length > 0 && (
                    <div className="space-y-1 rounded-lg border border-sky-400/25 bg-sky-500/10 p-2 text-[10.5px] text-sky-100">
                      <div className="flex items-center gap-1 font-bold text-sky-200">
                        <Lightbulb className="h-3.5 w-3.5 shrink-0" />
                        <span>Gợi ý tinh chỉnh từ Hội đồng</span>
                      </div>
                      <ul className="list-disc space-y-0.5 pl-4 text-[10px]">
                        {evaluation.review.suggestions.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Step 2 Action Buttons */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-2">
                    <button
                      type="button"
                      onClick={() => setCustomStep('edit')}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-white/[0.06] px-3 text-[11px] font-semibold text-slate-200 ring-1 ring-white/10 hover:bg-white/[0.12]"
                    >
                      <ChevronLeft className="h-3.5 w-3.5 shrink-0" />
                      <span>Quay lại chỉnh sửa</span>
                    </button>

                    <button
                      type="button"
                      disabled={!evaluation.canRelease}
                      onClick={handleReleaseCustomDesign}
                      className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-xl px-3.5 text-[11.5px] font-bold transition ${
                        evaluation.canRelease
                          ? 'bg-emerald-500/28 text-emerald-50 ring-1 ring-emerald-400/50 hover:bg-emerald-500/38'
                          : 'cursor-not-allowed bg-slate-800/80 text-slate-400 ring-1 ring-white/[0.07]'
                      }`}
                    >
                      {evaluation.canRelease ? (
                        <>
                          <Rocket className="h-3.5 w-3.5 shrink-0" />
                          <span>
                            Đưa ra thị trường ({formatUsd(customTotalCost, { compact: true })})
                          </span>
                        </>
                      ) : (
                        <>
                          <Lock className="h-3.5 w-3.5 shrink-0" />
                          <span>Chưa đủ điều kiện mở bán</span>
                        </>
                      )}
                    </button>
                  </div>
                  {evaluation.canRelease && evaluation.review.risks.length === 0 && (
                    <div className="flex items-center gap-1 text-[10px] text-emerald-300/90">
                      <CheckCircle2 className="h-3 w-3 shrink-0" />
                      <span>
                        Hồ sơ đã đạt chuẩn thẩm định — bấm “Đưa ra thị trường” để niêm yết ngay vào bảng sản phẩm.
                      </span>
                    </div>
                  )}
                </div>
              )
            )}
          </div>
        )}
      </div>
    );
  },
);
ShowbizVentureFashionStudio.displayName = 'ShowbizVentureFashionStudio';
