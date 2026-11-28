export type ViewName =
  | 'lobby'
  | 'setup'
  | 'chat'
  | 'config'
  | 'companion'
  | 'preset'
  | 'context'
  | 'data';

export type WorldGenreId =
  | 'slice_of_life'
  | 'showbiz'
  | 'ancient'
  | 'xianxia'
  | 'xuanhuan'
  | 'apocalypse'
  | 'urban'
  | 'fantasy'
  | 'scifi';

export type DramaLevel = 'chill' | 'balanced' | 'intense';

export type WorldLaunchMode = 'ai_opening' | 'direct_chat';

export type ApiProtocol = 'openai' | 'auto' | 'gemini';
export type McSourceMode = 'custom' | 'canon';
export type McRoleType = 'transmigrator' | 'powerhouse' | 'custom';
export type DnSubTab = 'mc' | 'world' | 'npcs' | 'portraits' | 'relations';

export interface SafetySetting {
  category: string;
  threshold: string;
}

export type PresetGroupId =
  | 'style'
  | 'personal'
  | 'perspective'
  | 'intimacy'
  | 'appearance'
  | 'core';

export interface PresetModule {
  id: string;
  name: string;
  enabled: boolean;
  content: string;
  group?: PresetGroupId;
  isCustom?: boolean;
  isPersonalSlot?: boolean;
  isEmbeddedDefault?: boolean;
}

export type StoryImageTargetMode = 'scene' | 'npc' | 'mc' | 'custom';

export type BuiltInStoryImageStyle =
  | 'live_action_cinema'
  | 'neo_guofeng_impasto'
  | 'classic_impasto'
  | 'oil_painting'
  | 'anime_cg'
  | 'refined_realistic_cg'
  | 'rmji_high_cg'
  | 'cinema_still_ukiyoe'
  | 'cinema_still_vfx'
  | 'erliangjiu_manhua'
  | 'xianxia_exquisite'
  | 'xianxia_ink_wash'
  | '3d_ukiyoe'
  | 'xianxia_jade_flat'
  | 'character_sheet_multi'
  // Legacy IDs preserved for backward compatibility with older saves
  | 'cinematic'
  | 'anime'
  | 'watercolor'
  | 'realistic'
  | 'dark_fantasy'
  | 'custom';

export type StoryImageStyle = BuiltInStoryImageStyle | (string & {});

export type ImageCameraAngleId =
  | 'auto'
  | 'close_up'
  | 'medium_shot'
  | 'wide_shot'
  | 'low_angle'
  | 'high_angle'
  | 'over_shoulder'
  | 'dutch_angle';

export type ImageGridMode =
  | 'single'
  | 'grid_2'
  | 'grid_4'
  | 'character_sheet';

export type ImageGenerationMode =
  | 'scene'
  | 'portrait'
  | 'cinema_frame'
  | 'illustration'
  | 'custom';

export interface StoryImageStylePreset {
  id: StoryImageStyle;
  label: string;
  category: string;
  description: string;
  promptGuide: string;
  promptHint: string;
  isCustom?: boolean;
  isEmbeddedDefault?: boolean;
}

export interface ImageCameraAnglePreset {
  id: ImageCameraAngleId;
  label: string;
  description: string;
  promptGuide: string;
}

export type StoryImagePosition = 'opening' | 'middle' | 'ending';

export const STORY_IMAGE_POSITIONS: StoryImagePosition[] = [
  'opening',
  'middle',
  'ending',
];

export const STORY_IMAGE_POSITION_META: Record<
  StoryImagePosition,
  {
    label: string;
    shortLabel: string;
    badgeLabel: string;
    description: string;
    fileSlug: string;
  }
> = {
  opening: {
    label: 'Khung đầu · Mở cảnh',
    shortLabel: 'Khung đầu',
    badgeLabel: 'Mở cảnh',
    description: 'Khung cảnh, không gian, thời điểm và ánh sáng mở đầu lượt truyện.',
    fileSlug: 'khung_dau',
  },
  middle: {
    label: 'Khung giữa · Tương tác',
    shortLabel: 'Khung giữa',
    badgeLabel: 'Tương tác',
    description: 'Hành động, biểu cảm hoặc tương tác giữa các nhân vật theo diễn biến.',
    fileSlug: 'khung_giua',
  },
  ending: {
    label: 'Khung cuối · Kết mở',
    shortLabel: 'Khung cuối',
    badgeLabel: 'Kết mở',
    description: 'Khoảnh khắc kết mở, góc nhìn hoặc chi tiết gợi mở cho lựa chọn kế tiếp.',
    fileSlug: 'khung_cuoi',
  },
};

export type AiTaskSlotId =
  | 'suggestions'
  | 'referenceCheck'
  | 'fanfic'
  | 'utility'
  | 'showbizPhone';

export interface AiTaskModelSlots {
  /** Model riêng cho nút AI gợi ý lượt đi */
  suggestions?: string;
  /** Model riêng (hỗ trợ Vision) cho Đối chiếu ảnh mẫu người thật & Khóa nhận diện */
  referenceCheck?: string;
  /** Model riêng cho AI Đồng nhân (Phân tích tác phẩm, Hành trình Anime, Tra cứu ĐN) */
  fanfic?: string;
  /** Model riêng cho các tác vụ AI phụ khác (Trí nhớ/Tóm tắt, Hồ sơ NPC, Dựng thế giới) */
  utility?: string;
  /** Model riêng cho tính năng Điện thoại Showbiz (DM, Chat nhóm, MXH) */
  showbizPhone?: string;
}

export interface ShowbizPhoneApiConfig {
  /** URL endpoint riêng cho Điện thoại Showbiz; để trống sẽ tự dùng proxyUrl chung */
  proxyUrl?: string;
  /** API key riêng cho Điện thoại Showbiz; để trống sẽ tự dùng proxyKey chung */
  proxyKey?: string;
  /** Model riêng cho Điện thoại Showbiz; để trống sẽ tự dùng taskModels.showbizPhone hoặc model chung */
  model?: string;
  /** Giao thức API riêng ('openai' | 'auto' | 'gemini'); để trống sẽ tự dùng apiProtocol chung */
  apiProtocol?: ApiProtocol | '';
  /** Đi qua /api/proxy của server để tránh lỗi CORS (mặc định dùng theo cấu hình chung) */
  useServerProxy?: boolean;
}

export type ShowbizAccountType =
  | 'artist'
  | 'celebrity'
  | 'gossip'
  | 'media'
  | 'paparazzi'
  | 'fanpage'
  | 'brand'
  | 'user'
  | 'npc';

export type ShowbizCommentGroup =
  | 'fan'
  | 'netizen'
  | 'media'
  | 'paparazzi'
  | 'brand'
  | 'npc'
  | 'mc';

export type ShowbizIncomingSource =
  | 'friend'
  | 'npc'
  | 'friend_group'
  | 'family_group'
  | 'fan'
  | 'stranger'
  | 'page';

export type ShowbizContactChannel = 'known' | 'fan' | 'stranger' | 'page';

export type ShowbizGroupCategory = 'friends' | 'family' | 'work' | 'other';

export interface ShowbizPhoneContact {
  id: string;
  name: string;
  handle: string;
  role?: string;
  bio?: string;
  avatarData?: string;
  relation?: string;
  source: 'save_npc' | 'manual';
  /** Phân luồng nguồn liên hệ (Người quen hay Fan / Người lạ / Page gửi tin đến) */
  contactChannel?: ShowbizContactChannel;
  /** Số tin nhắn DM đến chưa đọc của liên hệ này */
  unreadCount?: number;
  verified?: boolean;
  /** Số lượng người theo dõi hiện tại (ưu tiên số liệu thật ngoài đời cho người nổi tiếng) */
  followers?: number;
  /** Biến động follower gần nhất do sự kiện lớn (+tăng / -giảm) */
  followerDelta?: number;
  /** Lý do / sự kiện lớn gần nhất làm thay đổi số follower */
  followerEventReason?: string;
  /** Thời điểm cập nhật biến động follower gần nhất */
  followerUpdatedAt?: number;
  /** Danh sách mã sự kiện đã tính biến động để tránh cộng/trừ lặp */
  appliedFollowerEventIds?: string[];
  addedAt: number;
  lastActiveAt?: number;
  /** Tóm tắt trí nhớ dài hạn đã lưu từ các cuộc trò chuyện DM / Chat nhóm với NPC này */
  memoryNotes?: string[];
  lastMemorySavedAt?: number;
}

export type ShowbizDmDeliveryMode =
  | 'normal'
  | 'delayed'
  | 'no_reply'
  | 'proxy_reply';

export interface ShowbizPhoneMessage {
  id: string;
  senderId: string; // 'mc' or contact.id
  senderName: string;
  text: string;
  createdAt: number;
  isMc?: boolean;
  liked?: boolean;
  likedAt?: number;
  /** Nguồn tin nhắn chủ động gửi tới (bạn rủ đi chơi, NPC, nhóm gia đình/bạn bè, fan/người lạ/page) */
  incomingSource?: ShowbizIncomingSource;
  /** Thông báo hệ thống/trạng thái gửi tin (VD: chưa xem / không thể trả lời do chấn thương, mất liên lạc) */
  isSystemNotice?: boolean;
  /** Nhịp phản hồi đồng bộ với tình trạng thực tế trong mạch truyện */
  deliveryMode?: ShowbizDmDeliveryMode;
  /** Ghi chú ngắn về tình trạng phản hồi (VD: "Phản hồi trễ giữa giờ quay", "Quản lý cầm máy trả lời thay") */
  deliveryNote?: string;
  /** Tên / vai trò người cầm máy trả lời thay khi nhân vật chính của đoạn chat gặp sự cố */
  proxySenderName?: string;
  /** Thời điểm đối phương đã đọc tin nhắn (dùng cho cơ chế siêu sao "Đã xem" không rep) */
  seenAt?: number;
  /** Đánh dấu tin nhắn chỉ được Đã xem (Seen) mà không có phản hồi ngay */
  seenOnly?: boolean;
  /** Mốc thời gian trong game (tổng số phút từ storyClock) tại lúc gửi tin */
  storyClockMinutes?: number;
  /** Nhãn ngày/giờ trong game tại lúc gửi tin (VD: "15/06/2025 · 20:15") */
  storyDateLabel?: string;
}

export interface ShowbizPhoneGroup {
  id: string;
  name: string;
  topic?: string;
  memberIds: string[];
  messages: ShowbizPhoneMessage[];
  createdAt: number;
  updatedAt: number;
  lastMemorySavedAt?: number;
  /** Phân loại nhóm (nhóm bạn bè, nhóm gia đình, công việc...) */
  groupCategory?: ShowbizGroupCategory;
  /** Số tin nhắn nhóm đến chưa đọc */
  unreadCount?: number;
}

export interface ShowbizPhoneComment {
  id: string;
  authorId: string; // 'mc' or contact.id or synthetic fan/media/brand id
  authorName: string;
  authorHandle?: string;
  authorGroup?: ShowbizCommentGroup;
  authorBadge?: string;
  likes?: number;
  text: string;
  createdAt: number;
  isMc?: boolean;
}

export interface ShowbizPostSharedNews {
  articleId: string;
  headline: string;
  subheadline?: string;
  sourceOutlet: string;
  category: ShowbizNewsCategory;
  publishedLabel: string;
  accentGradient?: string;
  thumbnailData?: string;
}

export type ShowbizPostPhotoFrameStyle =
  | 'mirror_selfie'
  | 'cafe_street'
  | 'backstage_ootd'
  | 'studio_snippet'
  | 'supercar_streetwear'
  | 'tour_schedule';

export interface ShowbizPostPhotoFrame {
  style: ShowbizPostPhotoFrameStyle;
  title: string;
  sceneDescription: string;
  moodTag?: string;
  accentGradient?: string;
}

export interface ShowbizVisualImageMeta {
  /** Loại vật thể / chủ đề ảnh (VD: Giày Sneaker, Áo Hoodie, Outfit thảm đỏ, Ảnh bìa Single...) */
  objectType?: string;
  /** Bảng màu / phối màu chủ đạo (VD: Trắng kem phối đỏ rượu & đế gum) */
  colors?: string;
  /** Chất liệu / kiểu dáng / phong cách (VD: Da lộn, streetwear tối giản, phom chunky) */
  styleOrMaterial?: string;
  /** Chi tiết nổi bật / nhận diện (VD: Logo thêu gót, dây bản to, chữ ký trên lưỡi gà) */
  keyDetails?: string;
  /** Ghi chú ngắn của người dùng hoặc tiêu đề ảnh */
  caption?: string;
  /** Tên file / tham chiếu ảnh */
  imageRef?: string;
}

export interface ShowbizPhonePost {
  id: string;
  authorId: string; // 'mc' or contact.id or synthetic media/gossip/celeb id
  authorName: string;
  authorHandle: string;
  authorRole?: string;
  authorType?: ShowbizAccountType;
  authorAvatarData?: string;
  verified?: boolean;
  authorFollowers?: number;
  authorFollowerDelta?: number;
  isMc?: boolean;
  content: string;
  imageData?: string;
  /** Ảnh bìa thumbnail nén siêu nhẹ (~6-14KB) để hiển thị tức thì và giữ nguyên sau khi reload trên mobile */
  coverThumbData?: string;
  imageCaption?: string;
  /** Metadata hình ảnh có cấu trúc để NPC / bình luận / cốt truyện nhận diện chính xác vật thể, màu sắc & chi tiết */
  imageMeta?: ShowbizVisualImageMeta;
  imageUpdatedAt?: number;
  locationTag?: string;
  hashtags?: string[];
  /** Bài báo được Main chia sẻ về trang cá nhân / bảng tin MXH */
  sharedNews?: ShowbizPostSharedNews;
  /** Khung ảnh mô phỏng đời sống / studio / selfie của nghệ sĩ trên trang cá nhân */
  photoFrame?: ShowbizPostPhotoFrame;
  likes: number;
  likedByMc?: boolean;
  shares?: number;
  sharedByMc?: boolean;
  comments: ShowbizPhoneComment[];
  createdAt: number;
  lastRefreshedAt?: number;
  bridgedToStoryAt?: number;
  /** Đánh dấu bài đăng thuộc nhóm tin đồn / scandal / drama showbiz để hỗ trợ nút Ẩn/Hiện drama */
  isDrama?: boolean;
  /** Số bình luận mới chưa đọc từ NPC/fan trên bài đăng của Main */
  unreadCommentCount?: number;
  /** Mốc thời gian trong game (tổng số phút từ storyClock) tại lúc đăng */
  storyClockMinutes?: number;
  /** Nhãn ngày/giờ trong game (VD: "15/06/2025 · 20:15") */
  storyDateLabel?: string;
  /** Khóa ngày trong game dạng YYYY-MM-DD để phát hiện sang ngày mới */
  storyDayKey?: string;
}

export type ShowbizWallpaperThemeId =
  | 'dawn_rooftop'
  | 'daylight_studio'
  | 'golden_sunset'
  | 'seoul_neon'
  | 'midnight_velvet'
  | 'concert_spotlight'
  | 'drama_storm'
  | 'luxury_champagne';

export interface ShowbizWallpaperConfig {
  mode: 'auto' | 'preset' | 'custom';
  presetId?: ShowbizWallpaperThemeId;
  /** Data URL hoặc khóa media:<id> do người dùng chọn riêng cho ảnh nền điện thoại */
  customImageData?: string;
  /** Khóa ảnh nền hiện tại để không tự động đổi theo giờ/bối cảnh */
  locked?: boolean;
  lastAutoThemeId?: ShowbizWallpaperThemeId;
  lastAutoReason?: string;
}

export type ShowbizMusicChartBoard =
  | 'billboard'
  | 'billboard_daily'
  | 'melon'
  | 'albums';

export interface ShowbizMusicChartEntry {
  id: string;
  board: ShowbizMusicChartBoard;
  rank: number;
  prevRank: number;
  peakRank: number;
  weeksOnChart: number;
  title: string;
  artist: string;
  isStoryArtist?: boolean;
  contactId?: string;
  streamsLabel: string;
  trendScore: number;
  storyNote?: string;
  /** Lượt stream thực tế của chu kỳ hiện tại (VD: lượt nghe ngày trên Billboard Ngày) */
  dailyStreams?: number;
  /** Lượt stream ở chu kỳ cập nhật trước đó để tính chính xác tăng/giảm */
  prevDailyStreams?: number;
  /** Chênh lệch stream tuyệt đối so với chu kỳ trước (dương = tăng, âm = giảm) */
  streamDelta?: number;
  /** Phần trăm biến động stream so với chu kỳ trước (VD: +12.4 hoặc -3.8) */
  streamDeltaPct?: number;
  /** Số ngày trụ hạng (cho Billboard Ngày) */
  daysOnChart?: number;
  /** Lịch sử stream qua các chu kỳ cập nhật truyện gần nhất (tối đa 8 mốc) */
  streamHistory?: number[];
  /** Nhãn chu kỳ cập nhật truyện gần nhất */
  lastCycleLabel?: string;
  /** URL ảnh bìa đĩa đơn/album từ iTunes Search API (0 KB, lưu trực tiếp) */
  coverUrl?: string;
  /** Ảnh bìa đầy đủ hoặc avatar nén cho bài hát của Main */
  coverAvatarData?: string;
  /** Ảnh bìa thumbnail nén siêu nhẹ cho bài hát tự tạo của Main */
  coverThumbData?: string;
  /** Mô tả ngắn + metadata hình ảnh ảnh bìa để đồng bộ truyện & BXH */
  coverDescription?: string;
  coverMeta?: ShowbizVisualImageMeta;
  /** Nghệ sĩ kết hợp (ft.) nếu có */
  featuringArtist?: string;
  /** Liên kết với bản phát hành / track cụ thể của Main */
  releaseId?: string;
  trackId?: string;
  /** Tên Album / Mixtape / EP gốc khi một track lẻ trong dự án lọt BXH ca khúc */
  parentReleaseTitle?: string;
  /** Số lượng ca khúc (trên BXH Album / Mixtape) */
  trackCount?: number;
  /** Phân loại dự án (mixtape / album / ep / single...) */
  releaseType?: ShowbizMusicReleaseType;
}

export type ShowbizMarketAssetKind = 'stock' | 'crypto';

export interface ShowbizMarketAsset {
  id: string;
  symbol: string;
  name: string;
  kind: ShowbizMarketAssetKind;
  sector: string;
  priceUsd: number;
  prevPriceUsd: number;
  changePct: number;
  history: number[];
  storyDriver?: string;
  isStoryLinked?: boolean;
}

export interface ShowbizPortfolioHolding {
  assetId: string;
  symbol: string;
  quantity: number;
  avgCostUsd: number;
  updatedAt: number;
}

export type ShowbizBankAccountMode = 'personal' | 'company';

export type ShowbizBankTransactionType =
  | 'income'
  | 'expense'
  | 'trade_buy'
  | 'trade_sell'
  | 'business_invest'
  | 'business_profit'
  | 'story_sync';

export interface ShowbizBankTransaction {
  id: string;
  account: ShowbizBankAccountMode;
  type: ShowbizBankTransactionType;
  title: string;
  amountUsd: number;
  note?: string;
  createdAt: number;
}

export type ShowbizBusinessCategory =
  | 'music_project'
  | 'fashion_brand'
  | 'venue_studio'
  | 'live_event'
  | 'media_tech';

export type ShowbizFashionProductType =
  | 'shoes'
  | 'tops'
  | 'bottoms_set'
  | 'accessories'
  | 'custom';

export interface ShowbizFashionExpertMemberNote {
  role: string;
  expertName: string;
  score: number;
  comment: string;
}

export interface ShowbizFashionExpertReview {
  overallScore: number;
  grade: 'S' | 'A' | 'B' | 'C' | 'D';
  verdictLabel: string;
  summary: string;
  panelNotes: ShowbizFashionExpertMemberNote[];
  risks: string[];
  suggestions: string[];
  demandBoostDelta: number;
  reviewedAt: number;
}

export interface ShowbizVentureProductItem {
  id: string;
  name: string;
  productType: ShowbizFashionProductType;
  /** Dòng phụ cụ thể (VD: Sneaker, Boots, Loafer, Hoodie, Tee, Jacket, Set...) */
  subStyle?: string;
  unitPriceUsd: number;
  unitCostUsd: number;
  batchQty: number;
  soldQty: number;
  imageData?: string;
  thumbData?: string;
  imageMeta?: ShowbizVisualImageMeta;
  /** Nguồn tạo mẫu: mẫu có sẵn thêm nhanh hay Wavy tự thiết kế */
  origin?: 'quick_catalog' | 'custom_design' | 'manual';
  /** Chất liệu vải / bề mặt */
  material?: string;
  /** Phong cách / vibe thiết kế */
  styleVibe?: string;
  /** Bảng màu / họa tiết */
  colorPattern?: string;
  /** Mô tả ý tưởng / câu chuyện thiết kế */
  conceptNote?: string;
  /** Kết quả đánh giá từ hội đồng chuyên gia trước khi đưa ra thị trường */
  expertReview?: ShowbizFashionExpertReview;
  /** Ngày trong truyện lúc mở bán mẫu */
  releasedStoryDate?: string;
  /** Nhà mốt / Thương hiệu được gán khi đưa sản phẩm ra thị trường */
  fashionHouseId?: string;
  fashionHouseName?: string;
}

export interface ShowbizBusinessVenture {
  id: string;
  name: string;
  category: ShowbizBusinessCategory;
  account: ShowbizBankAccountMode;
  /** Mã đợt phát hành / mã BST (VD: BST-FW26-01) */
  dropCode?: string;
  /** Dòng sản phẩm chính nếu là Thời trang / BST */
  fashionLine?: ShowbizFashionProductType;
  /** Nhà mốt / thương hiệu liên kết cho dự án thời trang */
  fashionHouseId?: string;
  fashionHouseName?: string;
  /** Danh sách các mẫu sản phẩm cụ thể trong dự án / BST (giày, áo, quần, phụ kiện...) */
  items?: ShowbizVentureProductItem[];
  /** Giới hạn số lượng mẫu tối đa (SKU cap) mỗi dự án */
  maxProductSlots?: number;
  /** Giới hạn tổng số lượng sản xuất tối đa (edition cap) mỗi dự án */
  maxTotalUnitsCap?: number;
  /** Tổng chi phí sản xuất / nhập lô ban đầu */
  productionCostUsd?: number;
  /** Chi phí vận hành định kỳ (kho bãi, nhân sự, quảng bá) mỗi kỳ/ngày chốt */
  operatingCostPerCycleUsd?: number;
  /** Ngân sách marketing ban đầu */
  marketingCostUsd?: number;
  /** Tổng doanh thu gộp thực tế đã ghi nhận */
  totalRevenueUsd?: number;
  /** Tổng chi phí vận hành thực tế đã khấu trừ qua các kỳ */
  totalOperatingCostUsd?: number;
  /** Điểm sức mua / độ hot AI ước tính (0-100) */
  aiDemandScore?: number;
  /** Nhận định ngắn của AI về giá bán & sức tiêu thụ */
  aiProjectionNote?: string;
  /** Các khóa ngày trong game (YYYY-MM-DD) hoặc khóa kỳ đã chốt để chống cộng trùng tiền */
  settledDayKeys?: string[];
  lastSettledStoryDayKey?: string;
  /** Ảnh đại diện BST / dự án và metadata hình ảnh để NPC & Truyện nhận diện chính xác */
  coverImageData?: string;
  coverThumbData?: string;
  imageMeta?: ShowbizVisualImageMeta;
  investedUsd: number;
  valuationUsd: number;
  monthlyYieldPct: number;
  riskLevel: 'low' | 'medium' | 'high';
  status: 'active' | 'paused' | 'exited';
  cyclesSettled: number;
  totalProfitUsd: number;
  lastCycleNetUsd?: number;
  lastStoryImpact?: string;
  createdAt: number;
  updatedAt: number;
}

export type ShowbizRealEstateRegionTag =
  | 'us_la'
  | 'korea'
  | 'japan'
  | 'china'
  | 'europe'
  | 'other';

export interface PersonalRealEstateItem {
  id: string;
  name: string;
  propertyType: 'penthouse' | 'villa' | 'apartment' | 'studio_building' | 'land' | 'commercial' | 'other';
  location: string;
  country?: string;
  city?: string;
  regionTag?: ShowbizRealEstateRegionTag;
  estimatedValueUsd: number;
  purchasePriceUsd?: number;
  monthlyIncomeUsd?: number;
  note?: string;
  lawyerDelegated?: boolean;
  lawyerNote?: string;
  acquiredAt?: number;
  imageData?: string;
}

export interface PersonalGarageVehicle {
  id: string;
  name: string;
  brand: string;
  vehicleType: 'supercar' | 'luxury_sedan' | 'luxury_coupe' | 'suv' | 'sports' | 'motorcycle' | 'van' | 'other';
  estimatedValueUsd: number;
  purchasePriceUsd?: number;
  color?: string;
  plateNumber?: string;
  note?: string;
  acquiredAt?: number;
  imageData?: string;
}

export type PersonalStudioEquipmentSlotType =
  | 'mic'
  | 'mixer'
  | 'acoustic'
  | 'mastering'
  | 'instrument'
  | 'catalog'
  | 'other';

export interface PersonalStudioEquipmentItem {
  id: string;
  name: string;
  category: 'studio' | 'equipment' | 'catalog' | 'instrument' | 'rights' | 'other';
  estimatedValueUsd: number;
  note?: string;
  imageData?: string;
  /** Loại khe lắp đặt trong Phòng thu Studio */
  slotType?: PersonalStudioEquipmentSlotType;
  /** Đang được trang bị/lắp đặt trực tiếp trong Phòng thu Studio */
  equippedInStudio?: boolean;
  /** Điểm cộng chất lượng âm thanh tổng khi trang bị */
  audioQualityBonus?: number;
  /** Điểm cộng kỹ thuật Mix */
  mixBonus?: number;
  /** Điểm cộng kỹ thuật Master */
  masterBonus?: number;
  /** Điểm cộng Phối khí / Sáng tác */
  arrangementBonus?: number;
}

export interface ShowbizStudioWavFile {
  id: string;
  title: string;
  fileName: string;
  genre: string;
  lyrics: string;
  lyricBarPresetId?: ShowbizLyricBarPresetId;
  lyricBarFocusText?: string;
  durationMinutes: number;
  durationLabel: string;
  recordedAt: number;
  storyTimeLabel?: string;
  audioQualityScore: number;
  mixStatus: 'raw' | 'mixed';
  masterStatus: 'unmastered' | 'mastered';
  arrangementStatus: 'draft' | 'arranged';
  arrangementNote?: string;
  studioNameSnapshot?: string;
  studioValueAtRecordUsd?: number;
  equippedGearNames?: string[];
  /** Ảnh bìa chính và thumbnail nén nhẹ gắn với file .wav từ Phòng thu */
  coverAvatarData?: string;
  coverThumbData?: string;
  coverDescription?: string;
  coverMeta?: ShowbizVisualImageMeta;
  /** Nghệ sĩ góp giọng / kết hợp (ft.) và vai trò/đoạn ft */
  featuringArtist?: string;
  featuringRole?: string;
  linkedContractId?: string;
  releasedToDistro?: boolean;
  releaseId?: string;
  bridgedToStory?: boolean;
}

export interface CharacterPersonalAssets {
  /** Tổng tài sản ròng khai báo / tính toán (USD). Nếu không nhập tay sẽ tự cộng tiền mặt + BĐS + Garage + Thiết bị/Studio/Catalog */
  netWorthUsd?: number;
  /** Tiền mặt cá nhân hiện có (USD) */
  cashUsd: number;
  /** Bất động sản đang sở hữu */
  realEstate: PersonalRealEstateItem[];
  /** Xe trong Garage */
  garage: PersonalGarageVehicle[];
  /** Thiết bị / Studio / Catalog bản quyền nhạc */
  equipmentCatalog: PersonalStudioEquipmentItem[];
  /** Ghi chú thêm về tài sản hoặc nguồn thu nhập */
  assetNotes?: string;
}

export type ShowbizContractPartnerType =
  | 'brand'
  | 'fashion_house'
  | 'artist_collab';

export type ShowbizContractPartnerTier =
  | 'indie'
  | 'mid_tier'
  | 'major'
  | 'luxury_global';

export type ShowbizContractStatus =
  | 'offer'
  | 'negotiating'
  | 'active'
  | 'completed'
  | 'declined'
  | 'cancelled';

export interface ShowbizContractDeliverable {
  id: string;
  label: string;
  done: boolean;
  completedAt?: number;
  /** Thời gian ước tính để hoàn thành mốc công việc này (phút) */
  durationMinutes?: number;
}

export type ShowbizEventCategory =
  | 'gala'
  | 'fashion_week'
  | 'music_festival'
  | 'awards_show'
  | 'film_festival';

export type ShowbizEventInvitationStatus =
  | 'invited'
  | 'accepted'
  | 'completed'
  | 'declined';

export interface ShowbizEventMilestone {
  id: string;
  phase: 'travel_prep' | 'main_event' | 'afterparty_return';
  title: string;
  description: string;
  location: string;
  durationMinutes: number;
  done: boolean;
  completedAt?: number;
  featuredCelebrities?: string[];
}

export interface ShowbizEventInvitation {
  id: string;
  eventKey: string;
  name: string;
  category: ShowbizEventCategory;
  city: string;
  venue: string;
  /** Tháng diễn ra thực tế (1..12) & nhãn ngày dự kiến */
  eventMonth: number;
  eventDateLabel: string;
  /** Lý do được mời (BXH, đại diện thương hiệu, quan hệ nghệ sĩ...) */
  inviteReason: string;
  invitedBy: string;
  managerName: string;
  dressCodeOrRole: string;
  status: ShowbizEventInvitationStatus;
  fameBoostFollowers: number;
  fameBoostListeners: number;
  appearanceFeeUsd?: number;
  milestones: ShowbizEventMilestone[];
  originCity?: string;
  createdAt: number;
  updatedAt: number;
  acceptedAt?: number;
  completedAt?: number;
}

export interface ShowbizManagerProfile {
  name: string;
  roleTitle: string;
  agencyName?: string;
  source: 'story' | 'contact' | 'chart_ecosystem' | 'auto_region' | 'custom';
  pinnedByUser?: boolean;
  contactId?: string;
  updatedAt?: number;
}

export type ShowbizContractNegotiationStatus =
  | 'idle'
  | 'in_progress'
  | 'final_offer'
  | 'agreed'
  | 'declined';

export interface ShowbizContractNegotiationMessage {
  id: string;
  round: number;
  sender: 'manager' | 'partner' | 'mc';
  senderName: string;
  text: string;
  proposedValueUsd?: number;
  proposedUpfrontUsd?: number;
  proposedRoyaltyPct?: number;
  createdAt: number;
}

export interface ShowbizContractOfferTerms {
  totalValueUsd: number;
  upfrontUsd: number;
  royaltyPct?: number;
  termsSummary: string;
  updatedAt: number;
}

export interface ShowbizContractItem {
  id: string;
  partnerType: ShowbizContractPartnerType;
  partnerName: string;
  partnerTier: ShowbizContractPartnerTier;
  partnerRegion?: ShowbizRegionId;
  partnerContactId?: string;
  categoryLabel: string;
  roleTitle: string;
  /** Quản lý tiếp nhận liên hệ từ đối tác rồi báo lại cho Main */
  managerName: string;
  managerRole?: string;
  /** Mô tả cách đối tác chủ động liên hệ với quản lý trước */
  partnerOutreachNote: string;
  /** Tin nhắn quản lý báo lại cho Main kèm đánh giá thực tế */
  managerBrief: string;
  termsSummary: string;
  totalValueUsd: number;
  initialOfferUsd: number;
  upfrontUsd: number;
  paidUsd: number;
  royaltyPct?: number;
  account: ShowbizBankAccountMode;
  status: ShowbizContractStatus;
  progressPct: number;
  durationTurns: number;
  turnsElapsed: number;
  negotiationRounds: number;
  /** Tiến trình đàm phán lưu vĩnh viễn theo từng hợp đồng */
  currentRound?: number;
  negotiationStatus?: ShowbizContractNegotiationStatus;
  latestOfferTerms?: ShowbizContractOfferTerms;
  negotiationMessages?: ShowbizContractNegotiationMessage[];
  deliverables: ShowbizContractDeliverable[];
  fameBoostFollowers: number;
  fameBoostListeners: number;
  stockImpactPct: number;
  region: ShowbizRegionId;
  createdAt: number;
  updatedAt: number;
  signedAt?: number;
  completedAt?: number;
  lastProgressNote?: string;
  /** Dữ liệu chuyên biệt cho hợp tác âm nhạc Featuring (ft.) đồng bộ 2 chiều Truyện <-> Phone */
  featuringArtist?: string;
  featuringRole?: string;
  linkedTrackTitle?: string;
  linkedWavId?: string;
  linkedReleaseId?: string;
  sourceOrigin?: 'phone' | 'story' | 'manual';
}

export interface ShowbizEconomyState {
  billboard: ShowbizMusicChartEntry[];
  /** BXH Billboard Ngày — cập nhật biến động tăng/giảm stream theo từng chu kỳ của truyện */
  billboardDaily?: ShowbizMusicChartEntry[];
  /** Khóa chu kỳ truyện gần nhất đã chốt cho Billboard Ngày (dayKey + turnCount) */
  lastDailyBillboardCycleKey?: string;
  /** Nhãn ngày/chu kỳ cập nhật gần nhất của Billboard Ngày */
  lastDailyBillboardCycleLabel?: string;
  /** Số chu kỳ cập nhật Billboard Ngày đã ghi nhận */
  dailyBillboardCycleCount?: number;
  melon: ShowbizMusicChartEntry[];
  /** BXH Album / Mixtape (Billboard 200 / Album Chart) tách riêng khỏi BXH Ca khúc */
  albums?: ShowbizMusicChartEntry[];
  marketAssets: ShowbizMarketAsset[];
  holdings: ShowbizPortfolioHolding[];
  personalBalanceUsd: number;
  companyBalanceUsd: number;
  companyName: string;
  /** Chỉ mở niêm yết cổ phiếu thương hiệu của Main sau khi đã thành lập công ty trong truyện hoặc đăng ký */
  companyFounded?: boolean;
  companyFoundedAt?: number;
  companyTicker?: string;
  companyInitialSharePriceUsd?: number;
  companyFoundedSource?: 'story' | 'manual';
  bankCardLast4: string;
  transactions: ShowbizBankTransaction[];
  ventures: ShowbizBusinessVenture[];
  /** Hồ sơ quản lý tiếp nhận lời mời nhãn hàng / nhà mốt / nghệ sĩ và báo lại cho Main */
  managerProfile?: ShowbizManagerProfile;
  /** Danh sách lời mời, đàm phán, hợp đồng đang hiệu lực và lịch sử hợp đồng */
  contracts?: ShowbizContractItem[];
  /** Tủ đồ & trang bị thời trang, phụ kiện, đồng hồ, trang sức của Main */
  wardrobe?: ShowbizWardrobeItem[];
  /** Danh sách sản phẩm thời trang Main đã phát hành được gán tự động vào cửa hàng nhà mốt */
  publishedFashionShopProducts?: ShowbizPublishedShopProduct[];
  /** Tổng số tiền giải ngân hợp đồng tích lũy (bảo toàn khi migrate save cũ) */
  totalDisbursedUsd?: number;
  /** Thư mời Sự kiện & Lễ hội lớn theo đúng lịch thực tế (Met Gala, Fashion Week, Coachella, Grammy...) */
  eventInvitations?: ShowbizEventInvitation[];
  lastEventsViewedAt?: number;
  lastContractsSyncAt?: number;
  lastContractsSyncTurnCount?: number;
  /** Thời điểm người chơi mở xem mục Hợp đồng gần nhất (dùng để đếm badge lời mời chưa đọc) */
  lastContractsViewedAt?: number;
  /** Mốc độ phủ sóng & thứ hạng BXH tốt nhất gần nhất đã kích hoạt lời mời hợp đồng tự động */
  lastContractTriggerReach?: number;
  lastContractTriggerBestRank?: number;
  /** Bất động sản cá nhân sở hữu trong save (đồng bộ với hồ sơ nhân vật & Showbiz Phone) */
  realEstate?: PersonalRealEstateItem[];
  /** Garage xe cá nhân trong save (đồng bộ với hồ sơ nhân vật & Showbiz Phone) */
  garage?: PersonalGarageVehicle[];
  /** Thiết bị / Studio / Catalog âm nhạc cá nhân */
  equipmentCatalog?: PersonalStudioEquipmentItem[];
  /** Tên Phòng thu Studio riêng của Main */
  studioName?: string;
  /** Kho file .wav đã thu âm / mix / master / phối khí lưu trong Phòng thu Studio */
  studioWavFiles?: ShowbizStudioWavFile[];
  /** Dấu mốc thời gian đã đồng bộ tài sản khởi đầu từ hồ sơ nhân vật */
  assetsSeededFromCharacterAt?: number;
  lastMarketRefreshAt?: number;
  lastChartRefreshAt?: number;
  lastStorySyncTurnCount?: number;
  lastMarketSummary?: string;
  lastChartSummary?: string;
  lastFullShowbizSyncAt?: number;
  lastFullShowbizSyncSummary?: string;
  /** Nhịp giãn lời mời hợp đồng & nghệ sĩ lớn để Main có thời gian nghỉ ngơi/đời thường */
  lastAutoOfferTurnCount?: number;
  lastAutoOfferClockMinutes?: number;
  lastBigArtistOfferClockMinutes?: number;
  bigArtistOffersWindowClockMinutes?: number[];
  restModeUntilClockMinutes?: number;
  /** Danh sách khóa giao dịch thu nhập/bản quyền từ cốt truyện đã giải ngân (chống cộng trùng) */
  settledStoryIncomeKeys?: string[];
}

export type ShowbizTrendingCategory =
  | 'music'
  | 'drama'
  | 'stage'
  | 'variety'
  | 'vlog'
  | 'interview';

export interface ShowbizTrendingItem {
  id: string;
  rank: number;
  prevRank?: number;
  title: string;
  channelName: string;
  channelHandle: string;
  verified?: boolean;
  channelSubscribers?: number;
  channelInstaFollowers?: number;
  category: ShowbizTrendingCategory;
  viewsCount: number;
  likesCount: number;
  commentsCount: number;
  durationLabel: string;
  publishedLabel: string;
  summary: string;
  storyReason: string;
  isMcRelated?: boolean;
  releaseId?: string;
  thumbnailData?: string;
  accentGradient?: string;
  /** Danh sách bình luận thực tế của khán giả / fan / netizen / Main dưới video Trending */
  comments?: ShowbizMusicComment[];
  updatedAt: number;
  bridgedToStoryAt?: number;
}

export type ShowbizFanCommentTone =
  | 'fan'
  | 'stan'
  | 'netizen'
  | 'hater'
  | 'critic'
  | 'npc';

export type ShowbizWardrobeSlot =
  | 'clothing'
  | 'footwear'
  | 'eyewear'
  | 'necklace'
  | 'watch'
  | 'jewelry'
  | 'accessory';

export interface ShowbizWardrobeItem {
  id: string;
  name: string;
  brandId: string;
  brandName: string;
  slot: ShowbizWardrobeSlot;
  categoryLabel: string;
  styleVibe?: string;
  material?: string;
  colorPattern?: string;
  editionLabel?: string;
  priceUsd: number;
  equipped: boolean;
  imageUrl?: string;
  notes?: string;
  source: 'fashion_shop' | 'mc_venture_release' | 'custom_wardrobe';
  ventureId?: string;
  ventureItemId?: string;
  acquiredAt: number;
}

export interface ShowbizPublishedShopProduct {
  id: string;
  ventureId: string;
  ventureName: string;
  ventureItemId: string;
  brandId: string;
  brandName: string;
  name: string;
  slot: ShowbizWardrobeSlot;
  productType: ShowbizFashionProductType;
  categoryLabel: string;
  subStyle?: string;
  material?: string;
  colorPattern?: string;
  styleVibe?: string;
  conceptNote?: string;
  priceUsd: number;
  unitCostUsd: number;
  batchQty: number;
  soldQty: number;
  imageUrl?: string;
  expertScore?: number;
  expertGrade?: 'S' | 'A' | 'B' | 'C' | 'D';
  publishedAt: number;
}

export interface ShowbizMusicCommentReply {
  id: string;
  authorName: string;
  authorHandle: string;
  tone: ShowbizFanCommentTone;
  badgeLabel?: string;
  text: string;
  likes: number;
  likedByMc?: boolean;
  verified?: boolean;
  isArtistOwner?: boolean;
  isStorySynced?: boolean;
  isMc?: boolean;
  createdAt: number;
  storyTimeLabel?: string;
}

export interface ShowbizMusicComment {
  id: string;
  authorName: string;
  authorHandle: string;
  tone: ShowbizFanCommentTone;
  badgeLabel?: string;
  text: string;
  likes: number;
  likedByMc?: boolean;
  createdAt: number;
  storyTimeLabel?: string;
  isMc?: boolean;
  artistHeartedBy?: string;
  replies?: ShowbizMusicCommentReply[];
}

export type ShowbizMusicReleaseType =
  | 'single'
  | 'mv'
  | 'demo'
  | 'live'
  | 'ep'
  | 'mixtape'
  | 'album';

export type ShowbizRegionId =
  | 'us_west_global'
  | 'us_east_global'
  | 'global_international'
  | 'kpop_korea'
  | 'vpop_vietnam'
  | 'uk_europe'
  | 'jpop_japan';

export type ShowbizFameTierId =
  | 'auto'
  | 'unknown'
  | 'rookie'
  | 'rising'
  | 'established'
  | 'star'
  | 'superstar';

export interface CharacterStartingStats {
  fameTier?: ShowbizFameTierId;
  instaFollowers?: number;
  youtubeSubscribers?: number;
  spotifyMonthlyListeners?: number;
}

export type ShowbizLyricBarPresetId =
  | 'intro_4'
  | 'verse1_4'
  | 'pre_chorus_4'
  | 'hook_4'
  | 'bridge_4'
  | 'outro_4';

export type ShowbizDistributionPlatform =
  | 'youtube'
  | 'spotify'
  | 'billboard'
  | 'insta';

export type ShowbizSpotifyChartId =
  | 'global_100'
  | 'regional_100'
  | 'viral_50'
  | 'genre_100'
  | 'albums_100';

export interface ShowbizSpotifyChartEntry {
  id: string;
  board: ShowbizSpotifyChartId;
  rank: number;
  prevRank: number;
  peakRank: number;
  daysOnChart: number;
  title: string;
  artist: string;
  dailyStreams: number;
  totalStreams: number;
  monthlyListeners?: number;
  genre?: string;
  region?: ShowbizRegionId;
  isStoryArtist?: boolean;
  isMcTrack?: boolean;
  releaseId?: string;
  /** ID track lẻ khi ca khúc trích từ Mixtape / Album / EP lọt BXH ca khúc */
  trackId?: string;
  /** Tên Album / Mixtape / EP gốc chứa track này */
  parentReleaseTitle?: string;
  /** Số lượng ca khúc (dành cho BXH Album / Mixtape) */
  trackCount?: number;
  /** Phân loại dự án âm nhạc (mixtape / album / ep / single) */
  releaseType?: ShowbizMusicReleaseType;
  storyNote?: string;
  /** URL ảnh bìa đĩa đơn/album từ iTunes Search API (0 KB, lưu trực tiếp) */
  coverUrl?: string;
  /** Thumbnail nén nhẹ cho bài hát của Main / Story */
  coverThumbData?: string;
  featuringArtist?: string;
}

export interface ShowbizSpotifyPlaylistTrack {
  id: string;
  title: string;
  artist: string;
  genre?: string;
  source: 'catalog' | 'global_100' | 'viral_50' | 'regional_100';
  sourceRank?: number;
  dailyStreams?: number;
  releaseId?: string;
  coverAvatarData?: string;
  addedAt: number;
}

export interface ShowbizSpotifyPlaylist {
  id: string;
  name: string;
  description?: string;
  tracks: ShowbizSpotifyPlaylistTrack[];
  createdAt: number;
  updatedAt: number;
}

export interface ShowbizDistributionRecord {
  id: string;
  releaseId: string;
  title: string;
  artistName: string;
  distributorName: string;
  platforms: ShowbizDistributionPlatform[];
  publishedAt: number;
  status: 'live' | 'scheduled';
  estimatedRoyaltyUsd: number;
  region: ShowbizRegionId;
  coverAvatarData?: string;
  /** Ảnh bìa thumbnail nén nhẹ đi kèm để giữ ổn định khi reload mobile */
  coverThumbData?: string;
  /** Mô tả thực tế của ảnh bìa để đồng bộ sang truyện và cắt cảnh NPC */
  coverDescription?: string;
  coverMeta?: ShowbizVisualImageMeta;
  /** Thông tin nghệ sĩ ft. (nếu là bài hát kết hợp) */
  featuringArtist?: string;
  featuringRole?: string;
  /** Toàn bộ lời bài hát (Full Lyrics) lưu kèm bản ghi Distro */
  lyrics?: string;
  /** Số lượng ca khúc (đối với EP / Mini Album) */
  trackCount?: number;
  /** File .wav nguồn từ Phòng thu Studio (nếu phát hành từ file Studio) */
  sourceWavId?: string;
  sourceWavFileName?: string;
}

export type ShowbizYoutubeCreatorType =
  | 'artist'
  | 'label'
  | 'streamer'
  | 'vlogger'
  | 'entertainment'
  | 'podcast'
  | 'npc';

export interface ShowbizReleaseTrackItem {
  id: string;
  trackNumber: number;
  title: string;
  /** Nghệ sĩ góp giọng (nếu có) */
  featuredArtist?: string;
  /** Thể loại riêng cho track (kế thừa EP / Mixtape / Album nếu để trống) */
  genre?: string;
  /** Concept / mô tả riêng của ca khúc (kế thừa concept dự án nếu để trống) */
  description?: string;
  /** Toàn bộ lời bài hát (Full Lyrics) riêng của track */
  lyrics?: string;
  /** Preset 4 bar nghe thử riêng của track */
  lyricBarPresetId?: ShowbizLyricBarPresetId;
  /** Đoạn 4 bar trích xuất cụ thể cho track */
  lyricBarFocusText?: string;
  /** Chỉ số stream / lượt xem riêng của từng bài trong Mixtape / Album / EP */
  spotifyStreams?: number;
  spotifyDailyStreams?: number;
  viewsCount?: number;
  /** Thứ hạng BXH riêng của từng track (không bị gom chung với tên Album/Mixtape) */
  spotifyGlobalRank?: number;
  spotifyRegionalRank?: number;
  spotifyPeakRank?: number;
  billboardCurrentRank?: number;
  billboardPeakRank?: number;
  melonCurrentRank?: number;
}

export interface ShowbizMusicRelease {
  id: string;
  title: string;
  releaseType: ShowbizMusicReleaseType;
  genre: string;
  artistName: string;
  artistHandle: string;
  description: string;
  /** Danh sách nhiều ca khúc khi phát hành dạng EP / Mixtape / Album */
  tracks?: ShowbizReleaseTrackItem[];
  /** Toàn bộ lời bài hát (Full Lyrics) để cộng đồng / NPC phân tích sát câu chữ */
  lyrics?: string;
  /** Preset 4 bar đang nghe / làm điểm nhấn bình luận */
  lyricBarPresetId?: ShowbizLyricBarPresetId;
  /** Đoạn 4 bar trích xuất cụ thể đang được spotlight */
  lyricBarFocusText?: string;
  /** Hãng đĩa / Nhà phân phối (VD: Independent, AWAL, DistroKid, Interscope...) */
  distributorName?: string;
  /** Các nền tảng đã phân phối đồng loạt */
  distributedPlatforms?: ShowbizDistributionPlatform[];
  /** Lượt stream Spotify thực tế theo đà lan tỏa */
  spotifyStreams?: number;
  spotifyDailyStreams?: number;
  /** Doanh thu royalty ước tính đã đồng bộ */
  royaltyEarnedUsd?: number;
  /** Tổng tiền bản quyền đã thực sự giải ngân vào Ngân hàng (tránh cộng trùng khi đồng bộ lại) */
  royaltyPaidUsd?: number;
  /** Liên kết trực tiếp với file .wav từ Phòng thu Studio */
  sourceWavId?: string;
  sourceWavFileName?: string;
  audioQualityScore?: number;
  /** Thứ hạng Billboard Hot 100 (dành cho Single hoặc hạng cao nhất của track trong dự án) */
  billboardCurrentRank?: number;
  billboardPeakRank?: number;
  /** Thứ hạng riêng trên BXH Album / Mixtape (Billboard 200 / Spotify Top Albums) */
  albumChartCurrentRank?: number;
  albumChartPeakRank?: number;
  spotifyAlbumRank?: number;
  spotifyAlbumPeakRank?: number;
  /** Các mốc báo chí/MXH đã tạo để không spam bài trùng khi đồng bộ lại */
  syncedNewsMilestones?: string[];
  /** Ảnh bìa dạng avatar thu gọn lưu riêng trong danh sách nhạc của Main — không bị dọn khi dọn ảnh tạm màn Truyện */
  coverAvatarData?: string;
  /** Ảnh bìa thumbnail nén siêu nhẹ (~6-14KB) giúp reload mượt và không mất ảnh bìa trên mobile */
  coverThumbData?: string;
  /** Mô tả thực tế của ảnh bìa để AI kể chuyện và NPC cắt cảnh mô tả chính xác, không bịa */
  coverDescription?: string;
  coverMeta?: ShowbizVisualImageMeta;
  /** Nghệ sĩ góp giọng / kết hợp (ft.) và vai trò (verse/hook/bridge/producer) */
  featuringArtist?: string;
  featuringRole?: string;
  /** Prompt tạo ảnh bìa do AI viết (nếu có) */
  coverPrompt?: string;
  viewsCount: number;
  likesCount: number;
  sharesCount: number;
  likedByMc?: boolean;
  trendingRank?: number;
  fanBuzzSummary?: string;
  comments: ShowbizMusicComment[];
  createdAt: number;
  storyTimeLabel?: string;
  lastRefreshedAt?: number;
  bridgedToStoryAt?: number;
}

export type ShowbizNewsCategory =
  | 'drama'
  | 'interview'
  | 'music'
  | 'fashion'
  | 'industry';

export interface ShowbizNewsArticle {
  id: string;
  headline: string;
  subheadline: string;
  category: ShowbizNewsCategory;
  sourceOutlet: string;
  authorByline?: string;
  publishedLabel: string;
  readMinutes: number;
  bodyParagraphs: string[];
  relatedCharacters: string[];
  quoteHighlight?: string;
  thumbnailData?: string;
  thumbnailPrompt?: string;
  accentGradient?: string;
  viewsCount: number;
  isBreaking?: boolean;
  createdAt: number;
  bridgedToStoryAt?: number;
  /** Mốc thời gian trong game (tổng số phút từ storyClock) tại lúc xuất bản */
  storyClockMinutes?: number;
  /** Nhãn ngày/giờ trong game khi bài báo ra mắt */
  storyDateLabel?: string;
  /** Khóa ngày trong game dạng YYYY-MM-DD */
  storyDayKey?: string;
  /** Bình luận của độc giả / cộng đồng mạng & Main dưới bài báo (lưu bền vững qua reload) */
  comments?: ShowbizMusicComment[];
}

export interface ShowbizCreatorStats {
  instaFollowers: number;
  instaDelta?: number;
  youtubeSubscribers: number;
  youtubeDelta?: number;
  spotifyMonthlyListeners?: number;
  spotifyTotalStreams?: number;
  fameTierLabel?: string;
  /** Thứ hạng thật trong Top 100 YouTube (null nếu chưa đủ mốc sub vào Top 100) */
  mainYoutubeRankInTop100?: number | null;
  /** Mốc Sub tối thiểu của vị trí #100 trong khu vực hiện tại */
  youtubeTop100CutoffSubs?: number;
  activeRegion?: ShowbizRegionId;
  lastSyncedAt?: number;
}

export interface ShowbizYoutubeChannelEntry {
  id: string;
  rank: number;
  prevRank?: number;
  name: string;
  handle: string;
  category: string;
  creatorType?: ShowbizYoutubeCreatorType;
  region?: ShowbizRegionId;
  subscribers: number;
  subDelta?: number;
  instaFollowers?: number;
  isMain?: boolean;
  isStoryNpc?: boolean;
  verified?: boolean;
  tierLabel?: string;
  avatarData?: string;
}

export interface ShowbizFixChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  badges?: string[];
  createdAt: number;
}

export interface ShowbizPhoneState {
  contacts: ShowbizPhoneContact[];
  dmThreads: Record<string, ShowbizPhoneMessage[]>;
  groups: ShowbizPhoneGroup[];
  posts: ShowbizPhonePost[];
  lastSyncedAt?: number;
  /** Thời điểm kiểm tra/nhận tin nhắn chủ động đến gần nhất */
  lastIncomingCheckedAt?: number;
  /** Tự động trích xuất và lưu trí nhớ NPC sau các lượt DM / Chat nhóm đáng chú ý (mặc định bật) */
  autoSaveNpcMemory?: boolean;
  /** Ẩn các bài đăng drama/scandal/tin đồn trên bảng tin MXH để chỉ hiện tin cốt truyện & đời sống (mặc định tắt) */
  hideDrama?: boolean;
  /** Tên hiển thị MXH / nghệ danh tùy chỉnh riêng trong Điện thoại Showbiz (không ghi đè tên thẻ Main của save) */
  customDisplayName?: string;
  /** Tag / handle MXH tùy chỉnh dạng "@..." riêng trong Điện thoại Showbiz */
  customHandle?: string;
  /** Khu vực / thị trường địa lý chủ đạo của Showbiz Phone (đồng bộ theo nhân vật/thế giới hoặc chỉnh tay) */
  activeRegion?: ShowbizRegionId;
  /** Cấu hình ảnh nền iPhone tự đổi theo giờ/bối cảnh truyện hoặc ảnh tùy chọn */
  wallpaper?: ShowbizWallpaperConfig;
  /** Dữ liệu BXH Âm nhạc, Thị trường Chứng khoán/Coin và Ngân hàng & Kinh doanh riêng của từng save */
  economy?: ShowbizEconomyState;
  /** Bảng Top Trending Video & Âm nhạc cập nhật theo thời gian thực trong game */
  trendingVideos?: ShowbizTrendingItem[];
  lastTrendingUpdatedAt?: number;
  /** Danh sách nhạc / MV / Demo do Main đăng tải (mỗi bài lưu riêng ảnh bìa avatar & bình luận fan) */
  musicReleases?: ShowbizMusicRelease[];
  /** Báo & Tin tức Showbiz tự tổng hợp từ diễn biến truyện chính và MXH */
  newsArticles?: ShowbizNewsArticle[];
  lastNewsUpdatedAt?: number;
  /** Chỉ số Follow Insta & Sub YouTube & Spotify Monthly Listeners của Main, lưu bền vững theo từng save */
  creatorStats?: ShowbizCreatorStats;
  /** BXH Sub YouTube 1–100 bám đúng khu vực/môi trường (nghệ sĩ, nhãn đĩa, vlogger, streamer...), không ưu tiên slot cho Main */
  youtubeSubLeaderboard?: ShowbizYoutubeChannelEntry[];
  lastYoutubeBoardUpdatedAt?: number;
  /** BXH Top 100 Instagram Followers ổn định (bao gồm nghệ sĩ, người nổi tiếng & giới truyền thông/báo chí/host) */
  instagramTop100?: ShowbizInstagramRankEntry[];
  lastInstagramBoardUpdatedAt?: number;
  /** Dữ liệu ứng dụng Spotify với các BXH 1–100 thực tế (Global, Regional, Viral, Genre) */
  spotifyCharts?: Record<ShowbizSpotifyChartId, ShowbizSpotifyChartEntry[]>;
  lastSpotifyUpdatedAt?: number;
  /** Danh sách Playlist cá nhân trên Spotify (tạo tay, thêm nhạc Catalog Main & kéo thả từ Global/Viral) */
  spotifyPlaylists?: ShowbizSpotifyPlaylist[];
  /** Lịch sử phân phối nhạc đa nền tảng từ ứng dụng Phân phối nhạc */
  distributionHistory?: ShowbizDistributionRecord[];
  /** Ghi đè chỉ số thủ công (từ Trợ lý sửa lỗi) nếu người chơi muốn tự cân chỉnh */
  manualStatsOverride?: CharacterStartingStats;
  /** Dấu thời gian & tóm tắt lần sửa lỗi / làm sạch dữ liệu Showbiz gần nhất */
  lastMaintenanceRepairAt?: number;
  lastMaintenanceSummary?: string;
  /** Dấu mốc trạng thái đã bấm "Đồng bộ 1 lượt" cho save hiện tại */
  oneTapSyncCompletedAt?: number;
  oneTapSyncSaveFingerprint?: string;
  oneTapSyncSummary?: string;
  /** Danh sách tên/handle đã bị người chơi xóa hoặc chặn khỏi danh bạ Showbiz Phone để không bao giờ tự đồng bộ lại */
  blockedShowbizNames?: string[];
  /** Lịch sử hội thoại bền vững của Trợ lý sửa lỗi Showbiz (lưu trong localStorage & file save) */
  assistantChatHistory?: ShowbizFixChatMessage[];
  /** Snapshot tự động trước lần can thiệp trực tiếp gần nhất của Trợ lý sửa lỗi (dùng cho nút Hoàn tác) */
  assistantUndoSnapshot?: ShowbizAssistantUndoSnapshot;
  /** Kho bài đăng trang cá nhân riêng cho từng nghệ sĩ/NPC (key: tên chuẩn hóa) để profile không bao giờ trống */
  artistProfilePosts?: Record<string, ShowbizPhonePost[]>;
  /** Ảnh đại diện tùy chỉnh siêu nhẹ (nén 128x128 WebP/JPEG hoặc URL) riêng cho Main trên Điện thoại Showbiz */
  customMcAvatarData?: string;
  /** Kho ảnh đại diện nghệ sĩ/NPC dạng URL siêu nhẹ (Wikipedia/iTunes 0KB) hoặc ảnh upload nén 128x128 (key: tên chuẩn hóa) */
  artistAvatarUrls?: Record<string, string>;
  /** Dấu mốc đồng bộ 2 chiều với cốt truyện chính (ngày/giờ, địa điểm hiện tại, sự kiện từ Phone -> Truyện) */
  lastSyncedStoryDayKey?: string;
  lastSyncedStoryClockMinutes?: number;
  lastSyncedStoryLocation?: string;
  recentPhoneToStoryEvents?: ShowbizPhoneToStoryEvent[];
  /** Hệ thống theo dõi tình trạng hẹn hò, tin đồn & kết hôn của nghệ sĩ top / người nổi tiếng trên MXH */
  celebrityRelationships?: ShowbizCelebrityRelationshipRecord[];
  lastCelebrityRelationshipDayKey?: string;
  seenCelebrityGossipKeys?: string[];
  /** Thành tích BXH / Trending / Hot Trending / Viral trích xuất từ cốt truyện hoặc đồng bộ trực tiếp */
  storyChartAchievements?: ShowbizStoryChartMilestone[];
  /** Danh sách NPC/nghệ sĩ đang theo dõi từ mục Tìm NPC (lưu bằng normalized key) */
  followedNpcKeys?: string[];
  /** Ghi nhận sự kiện thả tim liên tục lên bài/trang cá nhân idol để kích hoạt bàn tán Threads sau reload hoặc trôi thời gian */
  rapidLikeEvents?: ShowbizRapidLikeEvent[];
  /** Các bài bàn tán fan & tin đồn nhẹ trên mục Threads (tách khỏi MXH chính để mượt trên mobile) */
  threadsPosts?: ShowbizThreadsPost[];
  /** Hệ thống Beef Showbiz giúp tăng tốc Fame / Streams / Drama hai chiều và lưu bền vững */
  beefs?: ShowbizBeefItem[];
  /** Trung tâm thông báo điện thoại của Main (DM mới, nhóm mới, NPC comment bài Main, biến động Beef) */
  phoneNotifications?: ShowbizPhoneNotificationItem[];
  /** Các turnId đã quét hoạt động nhắn tin/comment NPC để không ghi trùng sau reload */
  processedPhoneActivityTurnIds?: string[];
  /** Kho lưu trữ bền vững bình luận của Main (Wavy) trên các video YouTube Trending theo videoId/key để không bao giờ mất khi load lại Trend */
  youtubeMcCommentsByVideoKey?: Record<string, ShowbizMusicComment[]>;
  /** Lịch sử có cấu trúc các bình luận YouTube của Main (kèm ID/tiêu đề video, kênh/nghệ sĩ, thứ hạng BXH & mốc thời gian) để đồng bộ thẳng vào truyện & cắt cảnh NPC */
  youtubeMcCommentHistory?: ShowbizYoutubeMcCommentActivity[];
  /** Số phiên bản state tăng dần để chống ghi đè ngược khi reload trên mobile */
  stateRevision?: number;
}

export interface ShowbizYoutubeMcCommentActivity {
  id: string;
  commentId: string;
  source: 'trending' | 'music_release';
  videoId: string;
  videoTitle: string;
  channelName: string;
  channelHandle?: string;
  videoRank?: number;
  mcTrendingRank?: number;
  mcTrendingTitle?: string;
  commentText: string;
  mcName: string;
  mcHandle: string;
  storyDateLabel?: string;
  storyClockMinutes?: number;
  createdAt: number;
}

export interface ShowbizRapidLikeEvent {
  id: string;
  targetName: string;
  targetHandle?: string;
  targetRole?: string;
  postId?: string;
  count: number;
  firstAt: number;
  lastAt: number;
  storyClockMinutes?: number;
  storyDateLabel?: string;
  storyDayKey?: string;
  processedToThreads?: boolean;
}

export type ShowbizThreadsReplyTone =
  | 'spotter'
  | 'rumor'
  | 'tease'
  | 'defend'
  | 'ship'
  | 'skeptic'
  | 'mc';

export interface ShowbizThreadsReply {
  id: string;
  authorTag: string;
  authorName?: string;
  tone: ShowbizThreadsReplyTone;
  text: string;
  likes: number;
  createdAt: number;
  storyDateLabel?: string;
}

export interface ShowbizThreadsPost {
  id: string;
  authorTag: string;
  authorBadge?: string;
  targetName?: string;
  targetHandle?: string;
  triggerKind: 'rapid_like' | 'gossip' | 'mc_post' | 'story_buzz' | 'beef';
  content: string;
  photoHint?: string;
  likes: number;
  reposts: number;
  likedByMc?: boolean;
  replies: ShowbizThreadsReply[];
  createdAt: number;
  storyClockMinutes?: number;
  storyDateLabel?: string;
  storyDayKey?: string;
  sourceEventId?: string;
}

export type ShowbizBeefStatus =
  | 'brewing'
  | 'escalating'
  | 'viral_peak'
  | 'truce'
  | 'ended';

export type ShowbizBeefRoundKind =
  | 'subtweet'
  | 'call_out'
  | 'diss_track'
  | 'rival_reply'
  | 'media_storm'
  | 'truce';

export interface ShowbizBeefRound {
  id: string;
  actor: 'mc' | 'rival' | 'media';
  actorName: string;
  kind: ShowbizBeefRoundKind;
  title?: string;
  genre?: string;
  content: string;
  reactionSummary: string;
  fameGain: number;
  streamBoost: number;
  heatDelta: number;
  createdAt: number;
  storyDateLabel?: string;
}

export interface ShowbizBeefItem {
  id: string;
  targetName: string;
  targetHandle: string;
  targetRole: string;
  targetFollowers?: number;
  reason: string;
  status: ShowbizBeefStatus;
  /** Độ nóng dư luận 0–100 */
  heatLevel: number;
  /** Hệ số nhân tốc độ tăng Fame & Streams (VD: 1.35x -> 2.85x) */
  fameVelocityMultiplier: number;
  /** Áp lực hình ảnh / PR (0–100, càng cao càng dễ tạo drama hai chiều hoặc nhãn hàng để ý) */
  imagePressure: number;
  publicSentiment: 'mc_favored' | 'split' | 'backlash_risk';
  totalFameGained: number;
  totalStreamBoost: number;
  dissTrackTitle?: string;
  dissGenre?: string;
  rounds: ShowbizBeefRound[];
  startedAt: number;
  lastUpdatedAt: number;
  storyDateLabel?: string;
  storyDayKey?: string;
  lastTickClockMinutes?: number;
}

export type ShowbizPhoneNotificationKind =
  | 'dm'
  | 'group'
  | 'post_comment'
  | 'beef'
  | 'threads';

export interface ShowbizPhoneNotificationItem {
  id: string;
  kind: ShowbizPhoneNotificationKind;
  senderName: string;
  senderHandle?: string;
  preview: string;
  targetId: string;
  targetTitle?: string;
  read?: boolean;
  createdAt: number;
  storyDateLabel?: string;
}

export type ShowbizStoryChartScope =
  | 'trending'
  | 'hot_trending'
  | 'viral'
  | 'billboard'
  | 'regional'
  | 'spotify';

export interface ShowbizStoryChartMilestone {
  id: string;
  title: string;
  artistName: string;
  chartName: string;
  rank: number;
  scope: ShowbizStoryChartScope;
  storyDayKey?: string;
  storyDateLabel?: string;
  sourceNote?: string;
  detectedAt: number;
}

export type ShowbizInstagramAccountCategory =
  | 'artist'
  | 'media_outlet'
  | 'journalist_host'
  | 'actor'
  | 'athlete'
  | 'creator_fashion';

export interface ShowbizInstagramRankEntry {
  id: string;
  rank: number;
  name: string;
  handle: string;
  category: ShowbizInstagramAccountCategory;
  categoryLabel: string;
  roleNote?: string;
  followers: number;
  verified?: boolean;
  isMain?: boolean;
  isStoryNpc?: boolean;
  avatarData?: string;
  countryOrMarket?: string;
}

export type ShowbizCelebrityRelationshipStatus =
  | 'public_dating'
  | 'rumored_dating'
  | 'married_engaged'
  | 'single_private';

export interface ShowbizCelebrityRelationshipRecord {
  id: string;
  artistName: string;
  artistHandle?: string;
  artistRole?: string;
  partnerName?: string;
  partnerRole?: string;
  status: ShowbizCelebrityRelationshipStatus;
  statusLabel: string;
  headline: string;
  detail: string;
  sourceOrigin: 'story' | 'showbiz_roster' | 'chart_ecosystem' | 'manual';
  storyDayKey?: string;
  storyDateLabel?: string;
  storyClockMinutes?: number;
  updatedAt: number;
  linkedPostId?: string;
  isBreakingToday?: boolean;
  /** Bình luận MXH & bình luận của Main dưới bản tin đời tư / hẹn hò sao */
  comments?: ShowbizMusicComment[];
}

export interface ShowbizPhoneToStoryEvent {
  id: string;
  kind: 'contract' | 'music' | 'billboard' | 'social' | 'news' | 'dm' | 'studio';
  summary: string;
  storyDateLabel?: string;
  storyClockMinutes?: number;
  createdAt: number;
}

export interface ShowbizAssistantUndoSnapshot {
  id: string;
  createdAt: number;
  label: string;
  diffs: string[];
  snapshotJson: string;
  /** Snapshot phần state gốc của truyện (player/world/memory/NPC) trước lần can thiệp trực tiếp */
  rootStateSnapshotJson?: string;
}

export interface ReferenceComparisonResult {
  status: 'verified' | 'error';
  overallScore?: number;
  faceMatchScore?: number;
  ageAccuracyScore?: number;
  skinRealismScore?: number;
  hairBeardScore?: number;
  verdict?: 'match' | 'partial' | 'mismatch';
  summary?: string;
  matchedTraits?: string[];
  mismatches?: string[];
  suggestedPromptFix?: string;
  /** Structured concise English per-aspect correction directives extracted from the comparison. */
  correctionTags?: string[];
  /** Whether to inject this comparison's targeted fixes into the next image generation prompt (defaults to true). */
  applyToPrompt?: boolean;
  targetCharacterName?: string;
  modelUsed: string;
  usedCustomSlot?: boolean;
  elapsedMs: number;
  comparedAt: number;
  sourceSig?: string;
  errorMessage?: string;
}

export interface StoryImageItem {
  id: string;
  position: StoryImagePosition;
  imageData?: string;
  prompt: string;
  subject?: string;
  status?: 'pending' | 'generating' | 'done' | 'error';
  error?: string;
  referenceComparison?: ReferenceComparisonResult;
  /** Exact targeted comparison adjustment fragment that was injected into this beat's generation prompt. */
  appliedComparisonPatch?: string;
}

export interface StoryImageBeatPrompts {
  opening?: string;
  middle?: string;
  ending?: string;
}

export interface StoryImageGenerationProgress {
  turnId: string;
  currentPosition: StoryImagePosition;
  currentIndex: number;
  total: number;
  positions: StoryImagePosition[];
}

export interface PortraitGenProgress {
  portraitId: string;
  phase: 'preparing' | 'prompting' | 'generating' | 'retrying' | 'downloading';
  label: string;
  provider: ImageProvider;
  attempt: number;
  maxAttempts: number;
  startedAt: number;
  timeoutSec: number;
}

export function getStoryImagePositionsForCount(
  maxImagesPerTurn?: number,
): StoryImagePosition[] {
  const n = Number(maxImagesPerTurn);
  if (n === 1) return ['opening'];
  if (n === 2) return ['opening', 'ending'];
  return ['opening', 'middle', 'ending'];
}

export function resolveEnabledStoryImagePositions(
  config?: Pick<
    StoryImageConfig,
    'enabledPositions' | 'maxImagesPerTurn'
  > | null,
): StoryImagePosition[] {
  if (Array.isArray(config?.enabledPositions) && config.enabledPositions.length > 0) {
    const allowed = new Set<StoryImagePosition>(config.enabledPositions);
    const ordered = STORY_IMAGE_POSITIONS.filter((pos) => allowed.has(pos));
    if (ordered.length > 0) return ordered;
  }
  return getStoryImagePositionsForCount(config?.maxImagesPerTurn);
}

export interface StoryImageConfig {
  enabled: boolean;
  autoGenerate: boolean;
  targetMode: StoryImageTargetMode;
  selectedNpcId: string;
  customSubject: string;
  stylePreset: StoryImageStyle;
  size: string;
  cameraAngle?: ImageCameraAngleId;
  customStyles?: StoryImageStylePreset[];
  /**
   * Maps `style:<styleId>` or `angle:<angleId>` to either:
   * - `portrait:<portraitId>` (zero-overhead reference into PortraitBank)
   * - compressed data URL thumbnail (<= 420px WebP/JPEG)
   */
  sampleImages?: Record<string, string>;
  promptTemplate?: string;
  imageCount?: number;
  /** Maximum beat-positioned images generated per story turn (1 = opening, 2 = opening+ending, 3 = opening+middle+ending). */
  maxImagesPerTurn?: 1 | 2 | 3;
  /** Explicit beat slots enabled for generation so users only generate frames they need. */
  enabledPositions?: StoryImagePosition[];
  /** Prefer solo clear-face portrait/medium framing over 2+ person or back-view/distant shots that warp faces. */
  preferClearFaceSolo?: boolean;
  /** Automatically pull & lock character identity (youthful age, face, hairstyle, build) from avatar/portrait profile. */
  lockAvatarIdentity?: boolean;
  /** Automatically apply verified reference-comparison fixes into portrait & story image prompts (defaults to true). */
  applyComparisonToPrompt?: boolean;
  imageGridMode?: ImageGridMode;
  imageGenerationMode?: ImageGenerationMode;
  deletedEmbeddedStyleIds?: string[];
}

export interface Turn {
  id: string;
  user: string;
  assistant: string;
  rawAssistant?: string;
  imageData?: string;
  imageList?: string[];
  imageCaption?: string;
  /** Number of temporary attached user images cleared after AI reply (keeps text + caption intact to save mobile RAM). */
  attachedImageClearedCount?: number;
  storyImageData?: string;
  storyImagePrompt?: string;
  storyImageSubject?: string;
  storyImages?: StoryImageItem[];
  storyImagePrompts?: StoryImageBeatPrompts;
  createdAt?: number;
  durationMs?: number;
  storyClockSnapshot?: string;
}

export function getTurnStoryImages(
  turn?: Pick<
    Turn,
    | 'id'
    | 'storyImages'
    | 'storyImageData'
    | 'storyImagePrompt'
    | 'storyImageSubject'
  > | null,
): StoryImageItem[] {
  if (!turn) return [];
  const validPos = new Set<StoryImagePosition>(STORY_IMAGE_POSITIONS);
  if (Array.isArray(turn.storyImages) && turn.storyImages.length > 0) {
    const byPos = new Map<StoryImagePosition, StoryImageItem>();
    for (const rawItem of turn.storyImages) {
      if (!rawItem || !validPos.has(rawItem.position)) continue;
      const imageData =
        typeof rawItem.imageData === 'string' && rawItem.imageData.trim()
          ? rawItem.imageData.trim()
          : undefined;
      const status =
        rawItem.status || (imageData ? 'done' : undefined);
      if (!imageData && !status) continue;
      byPos.set(rawItem.position, {
        id: rawItem.id || `${turn.id || 'turn'}_${rawItem.position}`,
        position: rawItem.position,
        ...(imageData ? { imageData } : {}),
        prompt: typeof rawItem.prompt === 'string' ? rawItem.prompt : '',
        ...(rawItem.subject ? { subject: rawItem.subject } : {}),
        ...(status ? { status } : {}),
        ...(rawItem.error ? { error: rawItem.error } : {}),
        ...(rawItem.referenceComparison
          ? { referenceComparison: rawItem.referenceComparison }
          : {}),
        ...(typeof rawItem.appliedComparisonPatch === 'string' &&
        rawItem.appliedComparisonPatch.trim()
          ? { appliedComparisonPatch: rawItem.appliedComparisonPatch.trim() }
          : {}),
      });
    }
    return STORY_IMAGE_POSITIONS.map((pos) => byPos.get(pos)).filter(
      (x): x is StoryImageItem => Boolean(x),
    );
  }
  const legacySrc =
    typeof turn.storyImageData === 'string' ? turn.storyImageData.trim() : '';
  if (!legacySrc) return [];
  return [
    {
      id: `${turn.id || 'turn'}_opening`,
      position: 'opening',
      imageData: legacySrc,
      prompt: turn.storyImagePrompt || '',
      subject: turn.storyImageSubject || STORY_IMAGE_POSITION_META.opening.label,
      status: 'done',
    },
  ];
}

export const MAX_PENDING_CHAT_IMAGES = 5;

export function getTurnAttachedImages(
  turn?: Pick<Turn, 'imageData' | 'imageList'> | null,
): string[] {
  if (!turn) return [];
  const rawList = Array.isArray(turn.imageList)
    ? turn.imageList
        .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
        .map((s) => s.trim())
    : [];
  if (rawList.length > 0) {
    return rawList;
  }
  const single = typeof turn.imageData === 'string' ? turn.imageData.trim() : '';
  return single ? [single] : [];
}

export interface PlayerInfo {
  name: string;
  pronoun: string;
  handle?: string;
  role?: string;
  description?: string;
  personalRules?: string;
  avatarData?: string;
  assets?: CharacterPersonalAssets;
  region?: ShowbizRegionId;
  startingStats?: CharacterStartingStats;
  absentAtStart?: boolean;
}

export interface CharacterPresetFileV1 {
  format: 'ark-character-preset';
  version: 1;
  exportedAt: number;
  character: {
    name: string;
    pronoun: string;
    handle?: string;
    role?: string;
    description?: string;
    personalRules?: string;
    absentAtStart?: boolean;
    avatarData?: string;
    region?: ShowbizRegionId;
    startingStats?: CharacterStartingStats;
    assets: CharacterPersonalAssets;
  };
  startingNpcs?: WorldSetupNpcDraft[];
  meta?: {
    worldName?: string;
    genre?: WorldGenreId;
    genreLabel?: string;
    region?: ShowbizRegionId;
  };
}

export interface WorldInfo {
  name: string;
  genre?: WorldGenreId;
  genreLabel?: string;
  region?: ShowbizRegionId;
  setting?: string;
  rules?: string;
  atmosphere?: string;
  dramaLevel?: DramaLevel;
  eraLabel?: string;
  openingScenario?: string;
}

export interface WorldSetupNpcDraft {
  id: string;
  name: string;
  role: string;
  personality: string;
  appearance: string;
  initialLocation?: string;
  initialMood?: string;
  privateSecret?: string;
}

export interface WorldSetupPayload {
  worldName: string;
  genre: WorldGenreId;
  genreLabel: string;
  region?: ShowbizRegionId;
  setting: string;
  rules: string;
  atmosphere: string;
  dramaLevel: DramaLevel;
  startClock: {
    year: number;
    month: number;
    day: number;
    hour: number;
    minute: number;
    eraLabel: string;
    autoAdvance: boolean;
  };
  mc: {
    name: string;
    pronoun: string;
    handle?: string;
    role: string;
    description: string;
    personalRules?: string;
    avatarData?: string;
    region?: ShowbizRegionId;
    startingStats?: CharacterStartingStats;
    assets?: CharacterPersonalAssets;
    absentAtStart: boolean;
  };
  npcs: WorldSetupNpcDraft[];
  syncPortraitsAndStates: boolean;
  openingScenario: string;
  launchMode: WorldLaunchMode;
  enableMartialSystem?: boolean;
}

export type MemoryEntryCategory =
  | 'event'
  | 'relationship'
  | 'promise'
  | 'timeline'
  | 'detail';

export type MemoryImportance = 1 | 2 | 3;

export type MemoryEntrySource = 'ai' | 'local' | 'manual' | 'compacted';

export interface MemoryEntry {
  id: string;
  title: string;
  content: string;
  category: MemoryEntryCategory;
  turnIndex?: number;
  pinned: boolean;
  entities?: string[];
  importance?: MemoryImportance;
  keywords?: string[];
  source?: MemoryEntrySource;
  updatedAt: number;
}

export interface CharacterStateSnapshot {
  id: string;
  name: string;
  isMc: boolean;
  location: string;
  mood: string;
  status: string;
  lastTurnIndex?: number;
  updatedAt: number;
}

export interface RollingSummaryData {
  content: string;
  summarizedUpToTurn: number;
  updatedAt: number;
}

export interface StoryClockState {
  enabled: boolean;
  autoAdvance: boolean;
  initialized: boolean;
  year: number;
  month: number; // 1-12
  day: number; // 1-31
  hour: number; // 0-23
  minute: number; // 0-59
  eraLabel?: string;
  lastDeltaMinutes?: number;
  lastAdvanceReason?: string;
  lastTurnIndex?: number;
  updatedAt?: number;
}

export type CultivationSystemKind = 'xianxia' | 'xuanhuan' | 'wuxia';

export type CultivationSubStage =
  | 'Sơ kỳ'
  | 'Trung kỳ'
  | 'Hậu kỳ'
  | 'Đỉnh phong';

export type TechniqueCategory = 'mental' | 'martial' | 'movement' | 'secret';

export type TechniqueTier =
  | 'pham'
  | 'linh'
  | 'huyen'
  | 'dia'
  | 'thien'
  | 'chiton';

export type MasteryLockConditionKind =
  | 'combat'
  | 'realm'
  | 'insight'
  | 'resource'
  | 'meridian';

export interface TechniqueMove {
  id: string;
  name: string;
  description?: string;
  level: number;
  maxLevel: number;
  mastery: number; // 0..100 (%)
  /** Milestone caps already broken at the current move level (e.g. [50], [50, 80]). */
  unlockedMilestones?: number[];
  /** Optional custom lock condition category for gameplay unlock cues. */
  lockConditionKind?: MasteryLockConditionKind;
  /** Optional custom reason shown when this move hits a bottleneck. */
  customLockReason?: string;
  /** Optional custom unlock requirement shown when this move is locked. */
  customUnlockCondition?: string;
  /** Optional minimum realmIndex required to break the 99% bottleneck of this move. */
  requiredRealmIndex?: number;
}

export interface CultivationTechnique {
  id: string;
  name: string;
  category: TechniqueCategory;
  tier: TechniqueTier;
  level: number;
  maxLevel: number;
  mastery: number; // 0..100 (%)
  isActiveTraining: boolean;
  description?: string;
  moves?: TechniqueMove[];
  /** Milestone caps already broken at the current technique layer (e.g. [50], [50, 80]). */
  unlockedMilestones?: number[];
  /** Optional custom lock condition category for gameplay unlock cues. */
  lockConditionKind?: MasteryLockConditionKind;
  /** Optional custom reason shown when this technique hits a bottleneck. */
  customLockReason?: string;
  /** Optional custom unlock requirement shown when this technique is locked. */
  customUnlockCondition?: string;
  /** Optional minimum realmIndex required to break the 99% layer bottleneck. */
  requiredRealmIndex?: number;
}

export type InventoryItemQuality =
  | 'common'
  | 'uncommon'
  | 'rare'
  | 'epic'
  | 'legendary'
  | 'immortal';

export type InventoryItemCategory =
  | 'consumable'
  | 'weapon'
  | 'outfit'
  | 'herb'
  | 'talisman'
  | 'material'
  | 'misc';

export type EquipmentSlotId =
  | 'weapon'
  | 'armor'
  | 'accessory'
  | 'relic'
  | 'soul_vessel'
  | 'array_treasure';

export type EquipmentMap = Partial<Record<EquipmentSlotId, string>>;

export interface CharacterVitalsState {
  hp?: number;
  qi?: number;
  spirit?: number;
  /** Accumulated pill toxicity / medicinal residue (0..100). */
  pillToxicity?: number;
  /** Breakthrough bottleneck assistance / pressure reduction (0..100). */
  breakthroughEase?: number;
  /** Permanent bonuses gained from body-refining / spirit-nourishing pills & treasures. */
  bonusAtk?: number;
  bonusDef?: number;
  bonusAgi?: number;
  bonusInsight?: number;
  /** Character fame / reputation score. */
  fame?: number;
  /** Active temporary buffs from pills, talismans, or treasures. */
  activeBuffs?: string[];
}

export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  quality: InventoryItemQuality;
  category: InventoryItemCategory;
  description?: string;
  /** Optional explicit equipment slot override; inferred automatically when omitted. */
  equipSlot?: EquipmentSlotId;
}

export type CultivationRankingBoard =
  | 'thien'
  | 'dia'
  | 'nhan'
  | 'thien_kieu';

export type ProdigyTier = 'nghich_thien' | 'tre_the_gia';

export interface CultivationRankingEntry {
  id: string;
  board: CultivationRankingBoard;
  rank: number;
  name: string;
  realm: string;
  combatPower: string;
  faction: string;
  stance: string;
  prodigyTier?: ProdigyTier;
  scopeLabel?: string;
  isVeteran?: boolean;
  intelUnlocked?: boolean;
  rumorSummary?: string;
  origin?: string;
  techniquesOrBloodline?: string;
  deeds?: string;
  latestActivity?: string;
  powerScore?: number;
  fameScore?: number;
  previousRank?: number;
  isMc?: boolean;
  lastUpdatedClock?: string;
  updatedAt?: number;
}

export interface SpiritRootProfile {
  /** Loại linh căn (VD: Ngũ Hành Tạp Linh Căn, Song Linh Căn, Thiên Linh Căn...). */
  name: string;
  /** Thuộc tính nguyên tố / mạch khí (VD: Kim · Mộc · Thủy · Hỏa · Thổ, Băng · Lôi...). */
  elements?: string;
  /** Phẩm chất linh căn (đồng bộ thang phẩm cấp common..immortal). */
  grade: InventoryItemQuality;
  /** Độ thuần khiết linh căn (0–100%). */
  purity: number;
  /** Độ tương thích & tốc độ dẫn khí. */
  affinityNote: string;
}

export interface PhysiqueProfile {
  /** Tên thể chất (VD: Phàm Thể, Tẩy Tủy Linh Thể, Tiên Thiên Đạo Thể...). */
  name: string;
  /** Phẩm chất thể chất (common..immortal). */
  grade: InventoryItemQuality;
  /** Mức độ tôi luyện / khai phá thể chất (0–100%). */
  refinement: number;
  /** Trạng thái hiện tại (VD: Chưa tẩy tủy, Kinh cốt thanh thông, Đang thức tỉnh...). */
  stateLabel: string;
  /** Đặc tính nổi bật của thể chất. */
  traits: string;
}

export interface FoundationProfile {
  /** Danh xưng mức độ căn cơ (VD: Căn cơ sơ thành, Đạo cơ vững chắc, Tiên cơ vô cấu...). */
  label: string;
  /** Phẩm chất nền tảng căn cơ (common..immortal). */
  grade: InventoryItemQuality;
  /** Độ vững chắc của kinh mạch / đan điền / đạo cơ (0–100%). */
  solidity: number;
  /** Tạp chất / uế khí còn tồn dư trong kinh mạch & đan điền (0–100%, càng thấp càng sạch). */
  impurity: number;
  /** Đánh giá nền tảng chịu tải khi xung kích bình cảnh / thiên kiếp. */
  resilienceNote: string;
}

export interface CultivationConstitutionState {
  spiritRoot: SpiritRootProfile;
  physique: PhysiqueProfile;
  foundation: FoundationProfile;
  /** Ghi chú biến đổi gần nhất từ đan dược / linh dịch / cơ duyên trong truyện. */
  lastEvolutionNote?: string;
  updatedAt?: number;
}

export interface BreakthroughOutcomeRecord {
  outcome: 'success' | 'failed';
  severity?: 'minor_setback' | 'meridian_backlash' | 'severe_backlash';
  chancePercent: number;
  roll?: number;
  fromRealm: string;
  targetRealm: string;
  assistItemName?: string;
  summary: string;
  consequences: string[];
  storyPrompt: string;
  timestamp: number;
}

export type WuxiaElementPath = 'duong_cuong' | 'am_nhu' | 'thai_cuc';

export type WuxiaSanctuaryKind =
  | 'none'
  | 'thuy'
  | 'son'
  | 'lam'
  | 'tuyet'
  | 'dong';

export type WuxiaInnerArtOrigin = 'mon_phai' | 'giang_ho' | 'co_pho';

export type WuxiaSectGrade =
  | 'nhap_mon'
  | 'trung_cap'
  | 'tran_phai'
  | 'giang_ho_ky_cong';

export interface WuxiaMartialState {
  /** Tầng nội công hiện tại (1..86), đồng bộ với bảng 21 tôn hiệu Cửu Âm. */
  innerLayer: number;
  /** Mốc tầng tối đa / trần tinh thâm riêng của bộ nội công đang tu (VD: 18–22 Nhập môn, 31–36 Trung cấp, 47–53 Trấn phái, 49/64/75/86 Giang hồ & Cổ phổ). */
  innerMaxLayer: number;
  /** Tên bộ nội công giang hồ / môn phái / cổ phổ đang vận chuyển chính. */
  activeInnerArtName: string;
  /** Nguồn gốc bộ nội công: môn phái / giang hồ / cổ phổ. */
  innerArtOrigin?: WuxiaInnerArtOrigin;
  /** Cấp bậc trần nội công (nhập môn / trung cấp / trấn phái / giang hồ kỳ công). */
  innerArtGrade?: WuxiaSectGrade;
  /** Tên môn phái (nếu là nội công môn phái). */
  sectName?: string;
  /** Lộ tuyến thuộc tính nội công: Dương Cương / Âm Nhu / Thái Cực. */
  elementPath: WuxiaElementPath;
  /** Số kinh mạch chính đã đả thông (0..8 — Bát Mạch Kỳ Kinh). */
  meridiansOpened: number;
  /** Phúc địa / Thánh địa ngũ hành đang bế quan (tùy chọn). */
  activeSanctuary?: WuxiaSanctuaryKind;
}

export interface CultivationProfile {
  schemaVersion?: number;
  enabled: boolean;
  systemKind: CultivationSystemKind;
  realmIndex: number;
  realmName: string;
  majorRealm?: string;
  subStage?: CultivationSubStage;
  minorTier?: number;
  energyLabel: string;
  exp: number;
  maxExp: number;
  overflowExp?: number;
  readyToBreakthrough: boolean;
  autoProgressByClock: boolean;
  quickTrainLocked?: boolean;
  bagName: string;
  combatPowerNote?: string;
  techniques: CultivationTechnique[];
  inventory: InventoryItem[];
  equipment?: EquipmentMap;
  vitals?: CharacterVitalsState;
  constitution?: CultivationConstitutionState;
  /** Trạng thái nội công giang hồ & tôn hiệu Cửu Âm (chỉ dùng cho Kiếm hiệp). */
  wuxiaState?: WuxiaMartialState;
  /** Giảm hiệu ứng lấp lánh / ánh sáng động cho cảnh giới trên máy cấu hình thấp hoặc thích giao diện dịu mắt. */
  reduceRealmEffects?: boolean;
  rankings?: CultivationRankingEntry[];
  lastGainSummary?: string;
  lastSeclusionSummary?: string;
  lastItemFeedback?: string;
  lastBreakthroughNote?: string;
  lastBreakthroughOutcome?: BreakthroughOutcomeRecord;
  lastUpdatedAt?: number;
}

export interface MemoryManagerConfig {
  enabled: boolean;
  autoMemory: boolean;
  autoStateTracker: boolean;
  autoRollingSummary: boolean;
  entries: MemoryEntry[];
  characterStates: CharacterStateSnapshot[];
  rollingSummary: RollingSummaryData;
  storyClock?: StoryClockState;
  cultivation?: CultivationProfile;
}

export interface CharacterIdentityLock {
  /** Locked gender label (e.g. "Nam", "Nữ", "male", "female"). */
  gender?: string;
  /** Fixed facial bone structure, eyes, eyebrows, nose, lips, jawline, skin tone. */
  facialFeatures?: string;
  /** Fixed hairstyle, parting, length, and hair color. */
  hairstyle?: string;
  /** Signature personal aesthetic, vibe, or recurring outfit/accessory motif. */
  signatureStyle?: string;
  /** Fixed image-generation identity tags (English comma-separated anchor tags). */
  fixedTags?: string;
}

export interface CharacterPortrait {
  id: string;
  name: string;
  role: string;
  age?: string;
  birthday?: string;
  fashionStyle?: string;
  appearance: string;
  /** Real-person or face reference photo uploaded by user; prioritized for AI Vision cross-check before drawing. */
  referenceImageData?: string;
  /** Structured per-character identity lock (gender, facial features, hairstyle, signature style, fixed tags). */
  identityLock?: CharacterIdentityLock;
  /** Concise locked English identity traits (age, face, hair, build) extracted from avatar/reference photo or manually locked. */
  avatarVisualLock?: string;
  /** Fingerprint of referenceImageData/imageData used to generate avatarVisualLock so each photo is analyzed at most once. */
  avatarLockSourceSig?: string;
  /** Last real Vision API verification result comparing referenceImageData vs generated imageData. */
  lastReferenceComparison?: ReferenceComparisonResult;
  /** Exact targeted comparison adjustment fragment injected into this portrait's most recent prompt. */
  lastAppliedComparisonPatch?: string;
  personality?: string;
  relationships?: string;
  signature?: string;
  /** Vị trí hiện tại của nhân vật/NPC để cách ly nhận thức theo phân cảnh */
  currentLocation?: string;
  /** Bí mật riêng chỉ nhân vật/NPC này biết hoặc đang che giấu */
  privateSecret?: string;
  appearanceManual?: boolean;
  profileManual?: boolean;
  pinned?: boolean;
  aiAutoEnrichLocked?: boolean;
  isMc: boolean;
  npcId?: string;
  imageData?: string;
  prompt?: string;
  /** User-edited English portrait prompt override preserved verbatim during generation */
  customPrompt?: string;
  /** Opt-in flag to pull current story-turn pose/context into portrait prompt (default false to keep portrait profile clean) */
  useSceneContextInPortrait?: boolean;
  contextSnippet?: string;
  lastSeenTurnIndex?: number;
  autoGenerated?: boolean;
  updatedAt: number;
}

export type RelationshipGroupKind = 'family' | 'close_circle' | 'faction';

export type RelationshipLayerKind =
  | 'family'
  | 'close_circle'
  | 'faction'
  | 'personal';

export type RelationshipTone =
  | 'family'
  | 'intimate'
  | 'ally'
  | 'rival'
  | 'mystery'
  | 'neutral';

export interface RelationshipGroup {
  id: string;
  name: string;
  kind: RelationshipGroupKind;
  color: string;
  memberIds: string[];
  note?: string;
  updatedAt: number;
}

export interface RelationshipEdgeOverride {
  id: string;
  sourceId: string;
  targetId: string;
  status: 'manual' | 'deleted';
  tone?: RelationshipTone;
  layer?: RelationshipLayerKind;
  label?: string;
  note?: string;
  updatedAt: number;
}

export interface PortraitBankConfig {
  autoGenerateOnAppear: boolean;
  maxAutoPerTurn: number;
  includeMcAuto: boolean;
  portraits: CharacterPortrait[];
  relationshipGroups?: RelationshipGroup[];
  relationshipOverrides?: RelationshipEdgeOverride[];
}

export interface SaveSlot {
  id: string;
  name: string;
  savedAt: string;
  turns: Turn[];
  player: PlayerInfo;
  world: WorldInfo;
  memory?: MemoryManagerConfig;
  portraitBank?: PortraitBankConfig;
  context?: ContextConfig;
  tawaPreset?: TawaPreset;
  /** ID Đồng hành đang gắn trực tiếp với save này (null nếu là thế giới/save độc lập) */
  activeStoryCompanionId?: string | null;
  /** Bản chụp hồ sơ Đồng hành tại thời điểm lưu để cô lập NPC theo từng save */
  companionSnapshot?: CompanionProfile | null;
  /** Dữ liệu Điện thoại Showbiz riêng của save này */
  showbizPhone?: ShowbizPhoneState;
}

export interface Checkpoint {
  savedAt: string;
  turns: Turn[];
  player: PlayerInfo;
  world: WorldInfo;
  memory?: MemoryManagerConfig;
  portraitBank?: PortraitBankConfig;
  context?: ContextConfig;
  activeCompanionId?: string;
  activeStoryCompanionId?: string | null;
  companionSnapshot?: CompanionProfile | null;
  showbizPhone?: ShowbizPhoneState;
  tawaPreset?: TawaPreset;
}

export type CompanionCreativePresetId =
  | 'domino_divergence'
  | 'storm_edge_observer'
  | 'tradeoff_anti_op'
  | 'canon_mc_friction';

export interface CompanionNpc {
  id: string;
  name: string;
  role: string;
  age?: string;
  birthday?: string;
  fashionStyle?: string;
  desc: string;
  personality?: string;
  appearance?: string;
  relationships?: string;
  signature?: string;
  /** Động cơ riêng & lập trường độc lập của NPC */
  agenda?: string;
  /** Điểm xung đột / ma sát tiềm năng với NVC hoặc các phe khác */
  friction?: string;
  /** Vị trí hiện tại của NPC (vị_trí_hiện_tại) */
  currentLocation?: string;
  /** Bí mật riêng của NPC (bí_mật_riêng) */
  privateSecret?: string;
  profileManual?: boolean;
}

export interface CanonCandidate {
  name: string;
  pronoun: string;
  gender: string;
  age: string;
  personality: string;
  appearance: string;
  role: string;
}

export interface CompanionMC {
  sourceMode?: McSourceMode;
  name: string;
  pronoun: string;
  roleType?: McRoleType;
  canonMcName?: string;
  originRole?: string;
  canonMcRelation?: string;
  gender: string;
  age: string;
  personality: string;
  appearance: string;
}

export interface AnimeJourneyPack {
  id: string;
  animeTitle: string;
  createdAt: string;
  updatedAt: string;
  toneAndAtmosphere: string;
  worldSetting: string;
  worldRules: string;
  journeyMilestones: string[];
  divergencePoints: string[];
  creativeDirection: string;
  npcs: CompanionNpc[];
  canonMcName?: string;
}

export interface CompanionProfile {
  id: string;
  name: string;
  role: string;
  sourceQuery: string;
  sourceContent: string;
  mc: CompanionMC;
  worldSetting: string;
  worldRules: string;
  /** Văn phong & không khí đặc trưng của bộ anime / nguyên tác */
  animeTone?: string;
  /** 3–4 mốc chặng hành trình theo mạch thế giới để chơi đi lại có tiến triển rõ ràng */
  journeyMilestones?: string[];
  /** Các preset sáng tạo đồng nhân đang được áp dụng */
  creativePresetIds?: CompanionCreativePresetId[];
  /** Định hướng sáng tạo Đồng nhân đưa vào ngữ cảnh & quy tắc kể truyện */
  creativeDirection?: string;
  /** 1–2+ Điểm rẽ nhánh / Biến số có thể bẻ lái dựa trên nguyên tác */
  divergencePoints?: string[];
  npcs: CompanionNpc[];
  canonCandidates?: CanonCandidate[];
  note: string;
}

export type ImageProvider = 'seedream' | 'comfyui' | 'custom' | 'latent';

export type CustomImageFormatMode = 'openai' | 'custom_json';

export function getImageProviderLabel(provider?: ImageProvider | null): string {
  if (provider === 'comfyui') return 'ComfyUI API';
  if (provider === 'custom') return 'Custom Image API';
  if (provider === 'latent') return 'Latent.moe (Họa Đồ AI)';
  return 'Seedream 5 Pro';
}

export interface ComfyUiNodeMapping {
  positiveNodeId?: string;
  negativeNodeId?: string;
  seedNodeId?: string;
  sizeNodeId?: string;
  outputNodeId?: string;
}

export interface ComfyUiWorkflowPreset {
  id: string;
  name: string;
  workflowJson: string;
  negativePrompt?: string;
  nodeMapping?: ComfyUiNodeMapping;
  notes?: string;
  updatedAt: number;
}

export interface AppConfig {
  proxyUrl: string;
  proxyKey: string;
  model: string;
  /** Optional dedicated model overrides per auxiliary AI task; falls back to main `model` when empty. */
  taskModels?: AiTaskModelSlots;
  /** Cấu hình endpoint/key/model riêng cho tính năng Điện thoại Showbiz (rơi về cấu hình chung nếu để trống). */
  showbizPhoneConfig?: ShowbizPhoneApiConfig;
  apiProtocol: ApiProtocol;
  /** Route external Proxy API requests through /api/proxy on the backend to avoid browser CORS errors (defaults to true). */
  useServerProxy?: boolean;
  imageProvider?: ImageProvider;
  seedreamUrl: string;
  seedreamApiKey?: string;
  seedreamModel: string;
  seedreamSize?: string;
  seedreamPrompt?: string;
  comfyuiUrl?: string;
  comfyuiWorkflowJson?: string;
  comfyuiNegativePrompt?: string;
  comfyuiNodeMapping?: ComfyUiNodeMapping;
  comfyuiWorkflows?: ComfyUiWorkflowPreset[];
  activeComfyuiWorkflowId?: string;
  customImageUrl?: string;
  customImageApiKey?: string;
  customImageAuthHeader?: string;
  customImageModel?: string;
  customImageFormatMode?: CustomImageFormatMode;
  customImageJsonTemplate?: string;
  customImageNegativePrompt?: string;
  customImageUseServerProxy?: boolean;
  latentUrl?: string;
  latentApiKey?: string;
  latentModel?: string;
  latentSize?: string;
  latentPositivePrefix?: string;
  latentNegativePrompt?: string;
  latentSteps?: number;
  latentScale?: number;
  latentSampler?: string;
  latentNoiseSchedule?: string;
  latentUcPreset?: number;
  latentQualityToggle?: boolean;
  latentUseServerProxy?: boolean;
  /** Kích hoạt rung phản hồi nhẹ (10ms) khi chạm các nút thao tác trên thiết bị hỗ trợ */
  hapticFeedbackEnabled?: boolean;
  /** Tự động chèn nhịp biến cố nhẹ (Story Beats) khi người chơi trò chuyện 2–3 lượt liên tiếp chưa có sự kiện mới */
  autoStoryBeatsEnabled?: boolean;
  /** Giới hạn dung lượng tệp ảnh đầu vào (MB) cho mục Gửi ảnh ở màn Truyện (mặc định 30 MB) */
  chatImageMaxInputMb?: number;
  /** Cạnh dài tối đa (px) khi tự động resize ảnh gửi trong màn Truyện (mặc định 1600, 0 = giữ nguyên) */
  chatImageMaxDimension?: number;
  /** Chất lượng nén JPEG (0.5–0.96) cho ảnh gửi trong màn Truyện (mặc định 0.84) */
  chatImageQuality?: number;
  /** Tự động xóa dữ liệu ảnh đính kèm sau khi lượt truyện nhận phản hồi xong để nhẹ máy (mặc định bật) */
  chatImageAutoClearAfterReply?: boolean;
  safetySettings: SafetySetting[];
}

export function hasImageGeneratorConfigured(
  config?: Partial<AppConfig> | null,
): boolean {
  if (!config) return false;
  if (config.imageProvider === 'comfyui') {
    const activeWf =
      config.activeComfyuiWorkflowId && Array.isArray(config.comfyuiWorkflows)
        ? config.comfyuiWorkflows.find(
            (wf) => wf.id === config.activeComfyuiWorkflowId,
          )
        : undefined;
    const workflowJson = (
      config.comfyuiWorkflowJson ||
      activeWf?.workflowJson ||
      ''
    ).trim();
    return Boolean((config.comfyuiUrl || '').trim() && workflowJson);
  }
  if (config.imageProvider === 'custom') {
    return Boolean((config.customImageUrl || '').trim());
  }
  if (config.imageProvider === 'latent') {
    return Boolean(
      (config.latentApiKey || '').trim() &&
        (
          config.latentUrl ||
          'https://latent.moe/api/novelai/ai/generate-image'
        ).trim(),
    );
  }
  return Boolean((config.seedreamUrl || config.proxyUrl || '').trim());
}

export interface TawaPreset {
  modules: PresetModule[];
  prefillEnabled: boolean;
  prefill: string;
  exclusiveStyleMode?: boolean;
  deletedEmbeddedIds?: string[];
}

export interface ContextConfig {
  historyTurns: number;
  targetLength: string;
  entitiesNote: string;
}

export interface ArkState {
  activeView: ViewName;
  currentPage: number;
  streamEnabled: boolean;
  showRawTags: boolean;
  showPostMeta: boolean;
  hideBottomNav: boolean;
  lobbyBgDataUrl: string;
  storyImage: StoryImageConfig;
  memory: MemoryManagerConfig;
  portraitBank: PortraitBankConfig;
  showbizPhone?: ShowbizPhoneState;
  player: PlayerInfo;
  world: WorldInfo;
  config: AppConfig;
  tawaPreset: TawaPreset;
  context: ContextConfig;
  turns: Turn[];
  slots: SaveSlot[];
  companions: CompanionProfile[];
  companionStories: Record<string, Turn[]>;
  companionMemories: Record<string, MemoryManagerConfig>;
  companionPortraits: Record<string, PortraitBankConfig>;
  companionContexts: Record<string, ContextConfig>;
  companionPhones?: Record<string, ShowbizPhoneState>;
  activeCompanionId: string;
  activeStoryCompanionId?: string | null;
  activeSlotId?: string | null;
  /** Lịch sử các gói Hành trình Anime đã dựng để chọn lại / chơi lại 1 chạm */
  animeJourneyHistory?: AnimeJourneyPack[];
  checkpoint: Checkpoint | null;
}

export interface PendingImage {
  id?: string;
  dataUrl: string;
  name: string;
  originalBytes?: number;
  compressedBytes?: number;
  width?: number;
  height?: number;
}

export interface BannerMessage {
  text: string;
  type: 'info' | 'err';
}
