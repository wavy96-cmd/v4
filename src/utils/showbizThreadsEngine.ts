import type {
  ArkState,
  ShowbizPhoneState,
  ShowbizRapidLikeEvent,
  ShowbizThreadsPost,
  ShowbizThreadsReply,
  ShowbizThreadsReplyTone,
} from '../types/ark';
import { normalizeCharacterKey } from './characterUtils';
import { getShowbizMcProfile } from './showbizPhone';
import { getStoryClockStamp } from './storyClock';

const SHORT_FAN_TAGS: ReadonlyArray<{ tag: string; tone: ShowbizThreadsReplyTone }> = [
  { tag: '@cam_spot', tone: 'spotter' },
  { tag: '@hint_hq', tone: 'rumor' },
  { tag: '@wavy_st', tone: 'defend' },
  { tag: '@tea_box', tone: 'rumor' },
  { tag: '@stan_vibe', tone: 'ship' },
  { tag: '@cap_live', tone: 'spotter' },
  { tag: '@k_radar', tone: 'rumor' },
  { tag: '@lurk_99', tone: 'tease' },
  { tag: '@pop_clip', tone: 'ship' },
  { tag: '@real_ck', tone: 'skeptic' },
  { tag: '@buzz_01', tone: 'tease' },
  { tag: '@fancam_k', tone: 'spotter' },
  { tag: '@ship_rm', tone: 'ship' },
  { tag: '@no_cap7', tone: 'skeptic' },
  { tag: '@dm_leak', tone: 'rumor' },
  { tag: '@vibe_vn', tone: 'defend' },
];

function quickHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Ghi nhận 1 lượt thả tim lên bài viết hoặc trang cá nhân của idol/siêu sao.
 * Khi người chơi thả tim liên tục (>= 2 lần trong cửa sổ ngắn), sự kiện được lưu bền vững
 * trong `phone.rapidLikeEvents` để tự bùng nổ thành các bài bàn tán trên Threads khi reload
 * hoặc khi thời gian trong truyện trôi qua vài giờ / vài ngày.
 */
export function recordRapidLikeSignal(
  state: ArkState,
  phone: ShowbizPhoneState,
  payload: {
    targetName: string;
    targetHandle?: string;
    targetRole?: string;
    postId?: string;
  },
): {
  nextPhone: ShowbizPhoneState;
  burstCount: number;
  triggeredBurst: boolean;
} {
  const cleanName = payload.targetName.trim();
  if (!cleanName) {
    return { nextPhone: phone, burstCount: 0, triggeredBurst: false };
  }
  const mc = getShowbizMcProfile(state);
  const targetKey = normalizeCharacterKey(cleanName);
  const mcKey = normalizeCharacterKey(mc.name);
  if (!targetKey || targetKey === mcKey) {
    return { nextPhone: phone, burstCount: 0, triggeredBurst: false };
  }

  const now = Date.now();
  const stamp = getStoryClockStamp(state.memory?.storyClock);
  const existing = [...(phone.rapidLikeEvents || [])];

  // Tìm sự kiện chưa xử lý của cùng mục tiêu trong vòng 5 phút thực tế hoặc cùng ngày truyện
  const activeIdx = existing.findIndex(
    (ev) =>
      !ev.processedToThreads &&
      normalizeCharacterKey(ev.targetName) === targetKey &&
      (now - ev.lastAt <= 5 * 60_000 || ev.storyDayKey === stamp.dayKey),
  );

  let burstCount = 1;
  if (activeIdx >= 0) {
    const cur = existing[activeIdx];
    burstCount = cur.count + 1;
    existing[activeIdx] = {
      ...cur,
      count: burstCount,
      lastAt: now,
      ...(payload.postId ? { postId: payload.postId } : {}),
      ...(payload.targetHandle ? { targetHandle: payload.targetHandle } : {}),
      ...(payload.targetRole ? { targetRole: payload.targetRole } : {}),
      storyClockMinutes: stamp.clockMinutes,
      storyDateLabel: stamp.dateLabel,
      storyDayKey: stamp.dayKey,
    };
  } else {
    existing.unshift({
      id: `rlike_${targetKey.replace(/\s+/g, '_')}_${now}`,
      targetName: cleanName,
      ...(payload.targetHandle ? { targetHandle: payload.targetHandle } : {}),
      ...(payload.targetRole ? { targetRole: payload.targetRole } : {}),
      ...(payload.postId ? { postId: payload.postId } : {}),
      count: 1,
      firstAt: now,
      lastAt: now,
      storyClockMinutes: stamp.clockMinutes,
      storyDateLabel: stamp.dateLabel,
      storyDayKey: stamp.dayKey,
      processedToThreads: false,
    });
  }

  return {
    nextPhone: {
      ...phone,
      rapidLikeEvents: existing.slice(0, 30),
    },
    burstCount,
    triggeredBurst: burstCount >= 2,
  };
}

function buildClusterReplies(
  mcName: string,
  mcHandle: string,
  targetName: string,
  targetHandle: string,
  count: number,
  seedKey: string,
  variantIndex: number,
  storyDateLabel: string,
  now: number,
): ShowbizThreadsReply[] {
  const h = quickHash(`${seedKey}_${variantIndex}`);
  const scripts: Array<{ tone: ShowbizThreadsReplyTone; text: string }> =
    variantIndex === 0
      ? [
          {
            tone: 'spotter',
            text: `Tôi vừa chụp màn hình kịp luôn nè!! ${mcHandle} thả tim ${count} phát liên tiếp cho ${targetName} trong chưa đầy 1 phút 😭`,
          },
          {
            tone: 'rumor',
            text: `Khoan nha, người bình thường trượt tay 1 lần thôi chứ bấm liên tục ${count} lần trên tường ${targetHandle} là có vấn đề rồi đó 👀`,
          },
          {
            tone: 'ship',
            text: `Ủa cái visual đôi này mà thành thật là sập Threads luôn á trời, ${mcName} gu đỉnh quá!!`,
          },
          {
            tone: 'tease',
            text: `Chắc ông ${mcName} lướt đêm tưởng đang dùng acc clone xong quên đổi nick chứ gì haha 😂`,
          },
          {
            tone: 'defend',
            text: `Mấy bà bình tĩnh, biết đâu ${mcName} với ${targetName} sắp collab nhạc hoặc ngồi chung front-row show thời trang thì sao?`,
          },
          {
            tone: 'spotter',
            text: `Check lại timestamp đi mọi người, đúng khung giờ ${mcName} vừa kết thúc lịch trình xong là lên bão tim liền luôn!`,
          },
          {
            tone: 'skeptic',
            text: `Cứ thả tim là lại đồn hẹn hò, dân mạng rảnh ghê, đồng nghiệp ủng hộ bài nhau bình thường mà.`,
          },
          {
            tone: 'rumor',
            text: `Nhưng mà bên ${targetName} tuần trước cũng nghe bảo có nghe nhạc của ${mcName} đó... xâu chuỗi lại thấy khét lẹt nha 🔥`,
          },
          {
            tone: 'tease',
            text: `Quản lý của ${mcName} sáng nay mở máy thấy tab Threads chắc tăng xông luôn quá trời ơi 🤣`,
          },
          {
            tone: 'ship',
            text: `Ai lưu ảnh cap màn hình gửi tôi với, để dành mấy tháng nữa Dispatch khui là tôi có bằng chứng đi trước thời đại!`,
          },
        ]
      : variantIndex === 1
        ? [
            {
              tone: 'rumor',
              text: `Lên hẳn top tìm kiếm bên Threads rồi kìa, từ khóa "${mcName} ${targetName}" đang nhảy view chóng mặt.`,
            },
            {
              tone: 'spotter',
              text: `Zoom kỹ ảnh cap đi mấy ní, rõ ràng là nick tick xanh chính chủ ${mcHandle} luôn không phải ảnh ghép đâu!`,
            },
            {
              tone: 'tease',
              text: `Thả tim kiểu spam tốc độ ánh sáng thế này thì giấu làm sao được mắt cú vọ của hội cú đêm Threads 🦉`,
            },
            {
              tone: 'defend',
              text: `Fan ${targetName} sang đây hóng nè: tụi mình thấy ${mcName} rất tài năng nha, chỉ là hơi bất ngờ vì tương tác công khai quá thôi.`,
            },
            {
              tone: 'ship',
              text: `Một bên âm nhạc cực cháy, một bên visual đỉnh chóp — ai cho phép hai người này thả hint ngang nhiên vậy??`,
            },
            {
              tone: 'skeptic',
              text: `Chắc 100% sắp ra MV hoặc chiến dịch nhãn hàng chung nên cố tình thả mồi trước cho dân tình đoán đó.`,
            },
            {
              tone: 'rumor',
              text: `Bạn tôi làm hậu trường sự kiện bảo hôm trước có thấy ekip hai bên chào hỏi nhau khá thân nha, không đùa đâu!`,
            },
            {
              tone: 'tease',
              text: `Khúc này ${mcName} mà un-like chắc còn bị chụp lại làm meme cả năm, thà để nguyên cho ngầu 😎`,
            },
            {
              tone: 'spotter',
              text: `Bên mấy page tin giải trí bắt đầu tha ảnh cap về đăng lại rồi đó, mai báo chí kiểu gì cũng giật tít.`,
            },
            {
              tone: 'defend',
              text: `Thôi kệ người ta đi mấy bà, nghệ sĩ cũng có quyền bấm tim bài đẹp mà, đừng làm quá kẻo họ ngại nhau.`,
            },
          ]
        : [
            {
              tone: 'tease',
              text: `Hội fan ${mcName} đâu hết rồi, ra nhận người nhà đi kìa, idol các bạn lỡ tay hay cố tình vậy 🤣`,
            },
            {
              tone: 'spotter',
              text: `Đếm sơ sơ có ít nhất 4 bài cap khác nhau chụp đúng giây thông báo tim của ${mcHandle} hiện lên trên bài ${targetHandle}.`,
            },
            {
              tone: 'ship',
              text: `Nói thật nha, tôi thấy vibe hai người này hợp nhau một cách kỳ lạ, đứng chung khung hình chắc phát sáng.`,
            },
            {
              tone: 'rumor',
              text: `Nghe đồn tối nay trên mấy group kín fan quốc tế cũng đang dịch lại vụ thả tim liên hoàn này rồi.`,
            },
            {
              tone: 'skeptic',
              text: `Toàn chuyện bé xé ra to, người ta bấm tim thôi mà tụi này viết nguyên kịch bản phim tình cảm luôn.`,
            },
            {
              tone: 'defend',
              text: `Dù là collab hay thân quen ngoài đời thì cũng ủng hộ ${mcName}, miễn đừng ai công kích ${targetName} là được.`,
            },
            {
              tone: 'tease',
              text: `Đề nghị ${mcName} lên Threads giải thích một câu cho anh em đỡ mất ngủ đêm nay đi ạ!!`,
            },
            {
              tone: 'spotter',
              text: `À mà khoan, bài cũ từ tháng trước của ${targetName} cũng dính tim luôn hay sao á?? Kéo tường sâu dữ vậy trờiii 😱`,
            },
            {
              tone: 'rumor',
              text: `Lướt sâu tường người ta xong bấm tim hàng loạt = dấu hiệu kinh điển của việc đang để ý người ta đó mấy ní.`,
            },
            {
              tone: 'ship',
              text: `Đặt gạch hóng tập tiếp theo, tuần này Threads không lo thiếu trà để uống rồi 🍵`,
            },
          ];

  const replyCount = 9 + (h % 2); // 9 hoặc 10 bình luận chuẩn gọn
  return scripts.slice(0, replyCount).map((sc, idx) => {
    const tagObj = SHORT_FAN_TAGS[(h + idx * 3 + variantIndex * 5) % SHORT_FAN_TAGS.length];
    return {
      id: `th_rep_${now}_${variantIndex}_${idx}`,
      authorTag: tagObj.tag,
      tone: sc.tone,
      text: sc.text,
      likes: Math.max(8, 260 - idx * 21 + ((h + idx * 17) % 45)),
      createdAt: now - (replyCount - idx) * 45_000,
      storyDateLabel,
    };
  });
}

function spawnThreadsWaveForRapidLike(
  state: ArkState,
  ev: ShowbizRapidLikeEvent,
  clockStamp: ReturnType<typeof getStoryClockStamp>,
): ShowbizThreadsPost[] {
  const mc = getShowbizMcProfile(state);
  const now = Date.now();
  const targetHandle =
    ev.targetHandle ||
    `@${normalizeCharacterKey(ev.targetName).replace(/\s+/g, '') || 'idol'}`;
  const dateLabel = clockStamp.dateLabel || ev.storyDateLabel || 'Hôm nay';
  const count = Math.max(2, ev.count);
  const h = quickHash(`${ev.id}_${dateLabel}`);

  const threadTemplates = [
    {
      authorTag: '@cam_spot',
      authorBadge: 'Chụp màn hình',
      content: `KHOAN ĐÃ MỌI NGƯỜI ƠI!! Vừa chụp kịp màn hình ${mc.name} (${mc.handle}) thả tim liên tiếp ${count} lần trên trang của ${ev.targetName} (${targetHandle}) 😱 Quả này trượt tay hay cố tình thả hint công khai vậy?!`,
      photoHint: `[Ảnh chụp màn hình MXH] Thông báo ${mc.handle} đã thả tim liên tục ${count} lượt vào bài đăng của ${ev.targetName} (${targetHandle}) · Mốc ${dateLabel}`,
      likes: 1_840 + (h % 950),
      reposts: 420 + (h % 240),
    },
    {
      authorTag: '@hint_hq',
      authorBadge: 'Soi hint 24/7',
      content: `Xâu chuỗi vụ ${mc.name} bão tim cho ${ev.targetName} hôm nay: vừa đúng lúc lịch trình đôi bên cùng rộ tin hoạt động mới. Không biết là collab âm nhạc/thời trang hay có chuyện gì đằng sau hậu trường đây 👀🍵`,
      photoHint: `[Ảnh ghép soi chi tiết] So sánh mốc giờ hoạt động của ${mc.handle} & ${targetHandle} trên MXH`,
      likes: 1_320 + (h % 680),
      reposts: 290 + (h % 190),
    },
    {
      authorTag: '@tea_box',
      authorBadge: 'Hóng biến',
      content: `Bên Threads đang nổ tung vì ảnh cap ${mc.name} bấm tim liên hoàn cho ${ev.targetName} luôn rồi 😂 Nửa thì đẩy thuyền nhiệt tình, nửa thì bảo sắp có dự án chung. Có ai thấy bên ${ev.targetName} phản hồi gì chưa?`,
      photoHint: undefined,
      likes: 980 + (h % 540),
      reposts: 185 + (h % 130),
    },
  ];

  return threadTemplates.map((tpl, idx) => ({
    id: `th_post_${ev.id}_${idx}`,
    authorTag: tpl.authorTag,
    authorBadge: tpl.authorBadge,
    targetName: ev.targetName,
    targetHandle,
    triggerKind: 'rapid_like',
    content: tpl.content,
    ...(tpl.photoHint ? { photoHint: tpl.photoHint } : {}),
    likes: tpl.likes,
    reposts: tpl.reposts,
    likedByMc: false,
    replies: buildClusterReplies(
      mc.name,
      mc.handle,
      ev.targetName,
      targetHandle,
      count,
      ev.id,
      idx,
      dateLabel,
      now - idx * 120_000,
    ),
    createdAt: now - idx * 90_000,
    storyClockMinutes: clockStamp.clockMinutes,
    storyDateLabel: dateLabel,
    storyDayKey: clockStamp.dayKey,
    sourceEventId: ev.id,
  }));
}

/**
 * Tạo bài Threads nền ban đầu khi người chơi lần đầu mở mục Threads (nhẹ, không đè MXH chính).
 */
export function buildInitialSeedThreads(
  state: ArkState,
  phone: ShowbizPhoneState,
): ShowbizThreadsPost[] {
  const mc = getShowbizMcProfile(state);
  const stamp = getStoryClockStamp(state.memory?.storyClock);
  const now = Date.now();
  const topTrack = phone.musicReleases?.[0]?.title;
  const seedReplies: ShowbizThreadsReply[] = [
    { id: `th_seed_r1_${now}`, authorTag: '@wavy_st', tone: 'defend', text: `Dạo này thấy ${mc.name} lên xu hướng liên tục, nhạc lẫn visual đều nét căng!`, likes: 164, createdAt: now - 300_000, storyDateLabel: stamp.dateLabel },
    { id: `th_seed_r2_${now}`, authorTag: '@cam_spot', tone: 'spotter', text: 'Ai đi ngang khu studio tối qua có thấy dàn xe đậu trước cửa không, nghe bảo sắp có dự án lớn đó.', likes: 129, createdAt: now - 260_000, storyDateLabel: stamp.dateLabel },
    { id: `th_seed_r3_${now}`, authorTag: '@tea_box', tone: 'rumor', text: 'Nghe phong phanh mấy hãng lớn đang tranh nhau mời hợp tác kìa, đợi tin chính thức thôi.', likes: 112, createdAt: now - 220_000, storyDateLabel: stamp.dateLabel },
    { id: `th_seed_r4_${now}`, authorTag: '@stan_vibe', tone: 'ship', text: 'Mong đợt này có thêm màn tương tác bất ngờ với mấy idol quốc tế cho Threads xôm tụ!', likes: 95, createdAt: now - 190_000, storyDateLabel: stamp.dateLabel },
    { id: `th_seed_r5_${now}`, authorTag: '@lurk_99', tone: 'tease', text: `Khuyên thật ${mc.handle} lướt MXH đêm nhớ cẩn thận ngón tay kẻo fan chụp màn hình lên đây liền nha haha`, likes: 88, createdAt: now - 150_000, storyDateLabel: stamp.dateLabel },
    { id: `th_seed_r6_${now}`, authorTag: '@hint_hq', tone: 'rumor', text: 'Mấy bữa nay cộng đồng Threads soi hint nhanh hơn cả báo giải trí, bấm tim cái là 5 phút sau có bài.', likes: 74, createdAt: now - 120_000, storyDateLabel: stamp.dateLabel },
    { id: `th_seed_r7_${now}`, authorTag: '@pop_clip', tone: 'spotter', text: topTrack ? `Đang nghe lại "${topTrack}" mà vẫn cuốn, mong sớm có bản live mới.` : 'Playlist tuần này nghe đi nghe lại vẫn chưa chán luôn á.', likes: 68, createdAt: now - 90_000, storyDateLabel: stamp.dateLabel },
    { id: `th_seed_r8_${now}`, authorTag: '@real_ck', tone: 'skeptic', text: 'Chờ số liệu thực tế tuần này xem giữ nhiệt được bao lâu, nhưng độ thảo luận hiện tại công nhận cao.', likes: 43, createdAt: now - 60_000, storyDateLabel: stamp.dateLabel },
    { id: `th_seed_r9_${now}`, authorTag: '@buzz_01', tone: 'tease', text: 'Lót dép hóng biến mới trên Threads tuần này 🍿', likes: 39, createdAt: now - 30_000, storyDateLabel: stamp.dateLabel },
  ];

  return [
    {
      id: `th_seed_welcome_${stamp.dayKey}`,
      authorTag: '@stan_vibe',
      authorBadge: 'Cộng đồng Threads',
      triggerKind: 'story_buzz',
      content: topTrack
        ? `Góc hóng chuyện showbiz (${stamp.dateLabel}): Sau hiệu ứng của "${topTrack}", mọi động thái MXH của ${mc.name} (${mc.handle}) đang bị hội cú đêm Threads soi từng giây 👀 Ai có ảnh cap hay hint mới thả xuống đây nha!`
        : `Góc hóng chuyện showbiz (${stamp.dateLabel}): Độ thảo luận của ${mc.name} (${mc.handle}) trên Threads đang tăng nhanh. Chỉ cần một cú thả tim bất ngờ là cả cộng đồng chụp màn hình soi hint liền!`,
      likes: 1_240,
      reposts: 215,
      likedByMc: false,
      replies: seedReplies,
      createdAt: now - 360_000,
      storyClockMinutes: stamp.clockMinutes,
      storyDateLabel: stamp.dateLabel,
      storyDayKey: stamp.dayKey,
    },
  ];
}

/**
 * Xử lý các sự kiện thả tim liên tục chưa sinh bài Threads.
 * Kích hoạt tự động khi:
 * - Reload trang / mở lại ứng dụng (`triggerReason === 'reload'`)
 * - Thời gian trong truyện trôi qua >= 2 giờ (120 phút) hoặc sang ngày mới (`triggerReason === 'clock_advance'`)
 * - Người dùng bấm làm mới thủ công (`triggerReason === 'manual'`)
 */
export function processPendingRapidLikesIntoThreads(
  state: ArkState,
  phone: ShowbizPhoneState,
  triggerReason: 'reload' | 'clock_advance' | 'manual',
): {
  nextPhone: ShowbizPhoneState;
  spawnedPosts: ShowbizThreadsPost[];
  summary: string;
} {
  const stamp = getStoryClockStamp(state.memory?.storyClock);
  const events = phone.rapidLikeEvents || [];
  const existingThreads = phone.threadsPosts || [];

  const pending = events.filter((ev) => {
    if (ev.processedToThreads) return false;
    if (ev.count < 2) return false;
    if (triggerReason === 'reload' || triggerReason === 'manual') return true;
    // clock_advance: cần đã trôi ít nhất 120 phút in-game hoặc sang ngày khác
    const dayMoved = Boolean(ev.storyDayKey && ev.storyDayKey !== stamp.dayKey);
    const minsElapsed =
      typeof ev.storyClockMinutes === 'number'
        ? stamp.clockMinutes - ev.storyClockMinutes >= 120
        : false;
    return dayMoved || minsElapsed;
  });

  if (pending.length === 0) {
    if (existingThreads.length === 0) {
      const seeded = buildInitialSeedThreads(state, phone);
      return {
        nextPhone: {
          ...phone,
          threadsPosts: seeded,
        },
        spawnedPosts: [],
        summary: 'Đã khởi tạo bảng bàn tán Threads.',
      };
    }
    return {
      nextPhone: phone,
      spawnedPosts: [],
      summary: 'Chưa có đợt thả tim liên tục mới nào cần sinh tin đồn Threads.',
    };
  }

  const newlySpawned: ShowbizThreadsPost[] = [];
  const processedIds = new Set<string>();
  const existingSourceIds = new Set(
    existingThreads.map((t) => t.sourceEventId).filter(Boolean),
  );

  for (const ev of pending.slice(0, 3)) {
    processedIds.add(ev.id);
    if (existingSourceIds.has(ev.id)) continue;
    const wave = spawnThreadsWaveForRapidLike(state, ev, stamp);
    newlySpawned.push(...wave);
  }

  const nextEvents = events.map((ev) =>
    processedIds.has(ev.id) ? { ...ev, processedToThreads: true } : ev,
  );
  const nextThreads = [...newlySpawned, ...existingThreads].slice(0, 45);

  const targetsLabel = Array.from(
    new Set(pending.map((p) => p.targetName)),
  ).join(', ');

  return {
    nextPhone: {
      ...phone,
      rapidLikeEvents: nextEvents,
      threadsPosts: nextThreads,
      stateRevision: (phone.stateRevision || 0) + 1,
    },
    spawnedPosts: newlySpawned,
    summary: `Threads vừa nổ ${newlySpawned.length} bài bàn tán & soi hint về việc thả tim liên tục cho ${targetsLabel}!`,
  };
}

export function buildThreadsStoryBridgePrompt(
  post: ShowbizThreadsPost,
  mcName: string,
): string {
  const sampleReplies = post.replies
    .slice(0, 4)
    .map((r) => `  - ${r.authorTag}: "${r.text}"`)
    .join('\n');
  return `[Bàn tán & Tin đồn từ Threads${post.storyDateLabel ? ` · ${post.storyDateLabel}` : ''}]\nBài đăng của ${post.authorTag}${post.targetName ? ` (liên quan đến ${post.targetName})` : ''}:\n"${post.content}"${post.photoHint ? `\nẢnh kèm theo: ${post.photoHint}` : ''}\nMột số bình luận nổi bật từ netizen/fan (${post.replies.length} bình luận):\n${sampleReplies}\nHãy đưa làn sóng bàn tán và tin đồn trên Threads này vào mạch truyện hiện tại của ${mcName} (phản ứng của ekip, đồng nghiệp, NPC liên quan hoặc chính ${mcName}).`;
}
