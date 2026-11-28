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
 * Tạo kho 7 bài Threads khởi đầu đa dạng, sống động ngay từ đầu game (kể cả khi chưa có sự kiện thả tim liên tục):
 * bàn tán showbiz, nhạc mới/BXH, hậu trường studio & lịch trình, soi hint/tin đồn, thời trang thảm đỏ,
 * tranh luận drama hai chiều và clip viral fan quốc tế — mỗi bài đều kèm luồng bình luận @tag ngắn gọn.
 */
export function buildInitialSeedThreads(
  state: ArkState,
  phone: ShowbizPhoneState,
): ShowbizThreadsPost[] {
  const mc = getShowbizMcProfile(state);
  const stamp = getStoryClockStamp(state.memory?.storyClock);
  const now = Date.now();
  const topTrack = phone.musicReleases?.[0]?.title;
  const topTrackGenre = phone.musicReleases?.[0]?.genre || 'Hip-Hop / R&B';
  const topRival =
    phone.contacts?.find((c) => c.verified)?.name || 'Kendrick Lamar';
  const featuredStar =
    phone.celebrityRelationships?.[0]?.artistName || 'Kylie Jenner';

  const makeReplies = (
    prefix: string,
    offset: number,
    items: Array<{ tag: string; tone: ShowbizThreadsReplyTone; text: string; likes: number }>,
  ): ShowbizThreadsReply[] =>
    items.map((it, idx) => ({
      id: `${prefix}_${idx}_${stamp.dayKey}`,
      authorTag: it.tag,
      tone: it.tone,
      text: it.text,
      likes: it.likes,
      createdAt: now - (offset + (items.length - idx)) * 60_000,
      storyDateLabel: stamp.dateLabel,
    }));

  const posts: ShowbizThreadsPost[] = [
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
      replies: makeReplies('th_seed_w', 5, [
        { tag: '@wavy_st', tone: 'defend', text: `Dạo này thấy ${mc.name} lên xu hướng liên tục, nhạc lẫn visual đều nét căng!`, likes: 164 },
        { tag: '@cam_spot', tone: 'spotter', text: 'Ai đi ngang khu studio tối qua có thấy dàn xe đậu trước cửa không, nghe bảo sắp có dự án lớn đó.', likes: 129 },
        { tag: '@tea_box', tone: 'rumor', text: 'Nghe phong phanh mấy hãng lớn đang tranh nhau mời hợp tác kìa, đợi tin chính thức thôi.', likes: 112 },
        { tag: '@stan_vibe', tone: 'ship', text: 'Mong đợt này có thêm màn tương tác bất ngờ với mấy idol quốc tế cho Threads xôm tụ!', likes: 95 },
        { tag: '@lurk_99', tone: 'tease', text: `Khuyên thật ${mc.handle} lướt MXH đêm nhớ cẩn thận ngón tay kẻo fan chụp màn hình lên đây liền nha haha`, likes: 88 },
        { tag: '@hint_hq', tone: 'rumor', text: 'Mấy bữa nay cộng đồng Threads soi hint nhanh hơn cả báo giải trí, bấm tim cái là 5 phút sau có bài.', likes: 74 },
        { tag: '@pop_clip', tone: 'spotter', text: topTrack ? `Đang nghe lại "${topTrack}" mà vẫn cuốn, mong sớm có bản live mới.` : 'Playlist tuần này nghe đi nghe lại vẫn chưa chán luôn á.', likes: 68 },
        { tag: '@real_ck', tone: 'skeptic', text: 'Chờ số liệu thực tế tuần này xem giữ nhiệt được bao lâu, nhưng độ thảo luận hiện tại công nhận cao.', likes: 43 },
        { tag: '@buzz_01', tone: 'tease', text: 'Lót dép hóng biến mới trên Threads tuần này 🍿', likes: 39 },
      ]),
      createdAt: now - 180_000,
      storyClockMinutes: stamp.clockMinutes,
      storyDateLabel: stamp.dateLabel,
      storyDayKey: stamp.dayKey,
    },
    {
      id: `th_seed_charts_${stamp.dayKey}`,
      authorTag: '@chart_hq',
      authorBadge: 'Soi BXH 24/7',
      triggerKind: 'story_buzz',
      content: `Bảng đua stream tuần này căng như dây đàn 🔥 Nhạc ${topTrackGenre}, Rage, Trap với Ballad đang chia nhau chiếm sóng Spotify & Apple Music. Theo mọi người cái tên nào chuẩn bị tạo cú nổ lớn nhất tháng này?`,
      likes: 2_180,
      reposts: 410,
      likedByMc: false,
      replies: makeReplies('th_seed_ch', 18, [
        { tag: '@k_radar', tone: 'spotter', text: 'Mới check số liệu sáng nay, tốc độ tăng stream của các bản Trap/Rage lẫn West Coast đang nhảy vọt cực mạnh.', likes: 214 },
        { tag: '@pop_clip', tone: 'defend', text: `Tôi đặt trọn niềm tin vào ${mc.name} đợt tới nha, chất nhạc có cá tính riêng nghe phát nhận ra ngay!`, likes: 182 },
        { tag: '@no_cap7', tone: 'skeptic', text: 'Đua Top 100 bây giờ không chỉ cần fan cày mà còn cần hook ăn Viral Reels nữa mới trụ lâu được.', likes: 149 },
        { tag: '@tea_box', tone: 'rumor', text: `Nghe đồn bên ekip ${topRival} cũng đang ủ hàng chờ ngày tung bom tấn đó, tháng này chắc chắn rực lửa.`, likes: 131 },
        { tag: '@vibe_vn', tone: 'defend', text: 'Ai nghe thử mấy bản Ballad với Cloudrap đêm khuya dạo này chưa, playlist chill cuốn xỉu luôn.', likes: 108 },
        { tag: '@buzz_01', tone: 'tease', text: 'Tháng nào cũng bảo "tuần này yên ắng", xong đùng cái 3-4 ngôi sao xả nhạc cùng ngày 😂', likes: 92 },
        { tag: '@cap_live', tone: 'spotter', text: 'Để ý lượng người nghe hàng tháng của mấy nghệ sĩ trẻ đang bám sát dàn tiền bối luôn rồi.', likes: 77 },
        { tag: '@real_ck', tone: 'skeptic', text: 'Nhạc hay thì tự khắc trụ bảng thôi, mấy chiêu trò PR chỉ nổi được 48 tiếng là chìm.', likes: 64 },
        { tag: '@stan_vibe', tone: 'ship', text: 'Ước gì có cú bắt tay xuyên lục địa giữa nghệ sĩ US và K-Pop trong quý này, chắc chắn nổ tung BXH!', likes: 59 },
      ]),
      createdAt: now - 600_000,
      storyClockMinutes: Math.max(0, stamp.clockMinutes - 15),
      storyDateLabel: stamp.dateLabel,
      storyDayKey: stamp.dayKey,
    },
    {
      id: `th_seed_studio_${stamp.dayKey}`,
      authorTag: '@cam_spot',
      authorBadge: 'Bắt gặp hậu trường',
      triggerKind: 'story_buzz',
      content: `2 giờ sáng đi ngang khu phòng thu ở Los Angeles mà vẫn thấy đèn sáng rực + mấy chiếc SUV đen kính tối đậu kín cửa 🚘🎙️ Ai biết tối qua có phiên thu âm bí mật của dàn producer nào không?!`,
      photoHint: `[Ảnh chụp mờ từ bên kia đường] Dàn SUV đen đậu trước cổng phòng thu đêm khuya · Mốc ${stamp.dateLabel}`,
      likes: 1_890,
      reposts: 334,
      likedByMc: false,
      replies: makeReplies('th_seed_st', 32, [
        { tag: '@dm_leak', tone: 'rumor', text: 'Bạn mình làm kỹ thuật âm thanh ở khu đó kể đêm qua beat đánh rung cả hành lang, nghe giống style cực cháy luôn!', likes: 196 },
        { tag: '@hint_hq', tone: 'spotter', text: `Khoan nha, giờ đó thấy ${mc.handle} cũng vừa tắt trạng thái hoạt động trên MXH luôn á... trùng hợp quá vậy 👀`, likes: 171 },
        { tag: '@wavy_st', tone: 'defend', text: 'Nếu đúng là đang chốt bản master mới thì fan chuẩn bị đón bão đi là vừa!! 🔥', likes: 143 },
        { tag: '@lurk_99', tone: 'tease', text: 'Mấy ông nghệ sĩ cứ 2-3 giờ sáng mới có cảm hứng viết nhạc, làm fan thức theo muốn thâm quầng mắt 😂', likes: 118 },
        { tag: '@fancam_k', tone: 'spotter', text: 'Nhìn dáng chiếc Maybach ở góc phải quen cực kỳ, hình như hôm bữa mới thấy đậu ở Beverly Hills.', likes: 97 },
        { tag: '@real_ck', tone: 'skeptic', text: 'Khu phòng thu đó đêm nào chả có chục nghệ sĩ ra vào, chưa gì đã suy diễn collab lớn rồi.', likes: 81 },
        { tag: '@tea_box', tone: 'rumor', text: 'Nghe phong phanh tuần này có cả quản lý nhãn đĩa lớn ghé nghe thử bản demo nữa đó.', likes: 73 },
        { tag: '@ship_rm', tone: 'ship', text: 'Chỉ mong có một màn feat bất ngờ không báo trước, thả lúc nửa đêm cho cả mạng xã hội vỡ òa!', likes: 62 },
        { tag: '@buzz_01', tone: 'tease', text: 'Đội cú đêm Threads xứng đáng được cấp thẻ phóng viên điều tra 🤣', likes: 54 },
      ]),
      createdAt: now - 1_200_000,
      storyClockMinutes: Math.max(0, stamp.clockMinutes - 35),
      storyDateLabel: stamp.dateLabel,
      storyDayKey: stamp.dayKey,
    },
    {
      id: `th_seed_hint_${stamp.dayKey}`,
      authorTag: '@hint_hq',
      authorBadge: 'Soi hint 24/7',
      triggerKind: 'story_buzz',
      content: `Chuyện đời tư sao dạo này nhiều cú twist quá trời 👀 Từ hội Hollywood như ${featuredStar} cho tới dàn idol K-Pop, cứ hôm trước phủ nhận hôm sau paparazzi lại tung loạt ảnh chung khung hình. Mọi người đang hóng cặp nào nhất?`,
      likes: 2_640,
      reposts: 520,
      likedByMc: false,
      replies: makeReplies('th_seed_ht', 48, [
        { tag: '@tea_box', tone: 'rumor', text: 'Mục Đời tư & Hẹn hò trên MXH hôm nay vừa cập nhật cả loạt tin mới kìa, đọc mà hoa cả mắt 🍵', likes: 245 },
        { tag: '@ship_rm', tone: 'ship', text: 'Nói thật showbiz mà không có mấy màn soi hint với đẩy thuyền thì mất nửa niềm vui luôn á!', likes: 198 },
        { tag: '@cam_spot', tone: 'spotter', text: 'Bây giờ paparazzi không cần chụp ôm hôn đâu, chỉ cần trùng cái kính râm hay góc bàn ăn là Threads tìm ra trong 3 phút.', likes: 167 },
        { tag: '@lurk_99', tone: 'tease', text: 'Đáng sợ nhất là tốc độ tra lịch bay với màu ốp điện thoại của mấy bà trên Threads 😭', likes: 139 },
        { tag: '@real_ck', tone: 'skeptic', text: 'Nửa số tin đồn là cố tình thả để giữ nhiệt truyền thông thôi, xem giải trí đừng tin 100%.', likes: 112 },
        { tag: '@k_radar', tone: 'rumor', text: 'Nghe bảo cuối tuần này có tiệc kín ở Holmby Hills quy tụ toàn sao hạng A, kiểu gì cũng có ảnh lọt ra.', likes: 96 },
        { tag: '@defend_01', tone: 'defend', text: 'Dù sao cũng tôn trọng không gian riêng tư của nghệ sĩ chút nha mọi người, hóng vui thôi đừng công kích.', likes: 84 },
        { tag: '@pop_clip', tone: 'ship', text: `Tiện thể có ai thấy ${mc.name} dạo này tương tác thân thiết với sao nào trên MXH chưa? 👀`, likes: 79 },
        { tag: '@buzz_01', tone: 'tease', text: 'Trà đá sẵn sàng, chỉ chờ Dispatch với TMZ thả bom tiếp theo!', likes: 61 },
      ]),
      createdAt: now - 2_100_000,
      storyClockMinutes: Math.max(0, stamp.clockMinutes - 55),
      storyDateLabel: stamp.dateLabel,
      storyDayKey: stamp.dayKey,
    },
    {
      id: `th_seed_fashion_${stamp.dayKey}`,
      authorTag: '@fit_check',
      authorBadge: 'Thời trang & Thảm đỏ',
      triggerKind: 'story_buzz',
      content: `Mùa Fashion Week & các chiến dịch xa xỉ đang bước vào cao điểm ✨ Dàn nhà mốt Paris – Milan – LA bắt đầu săn gương mặt đại diện thế hệ mới có sức ảnh hưởng thật trên mạng xã hội. Outfit thảm đỏ nào gần đây làm bạn ấn tượng nhất?`,
      likes: 1_510,
      reposts: 268,
      likedByMc: false,
      replies: makeReplies('th_seed_fs', 65, [
        { tag: '@stan_vibe', tone: 'ship', text: `Mong sớm thấy ${mc.name} ngồi hàng ghế đầu show thời trang lớn, khí chất đó mặc đồ thiết kế chắc chắn bùng nổ ảnh báo chí!`, likes: 173 },
        { tag: '@fancam_k', tone: 'spotter', text: 'Đợt này style streetwear pha luxury lên ngôi rõ rệt, mấy bộ suit cắt rộng phối kính râm nhìn cháy cực.', likes: 141 },
        { tag: '@tea_box', tone: 'rumor', text: 'Nghe bảo mấy thương hiệu xa xỉ đang gửi lời mời đại sứ dồn dập cho các nghệ sĩ có lượng tương tác thật cao.', likes: 118 },
        { tag: '@vibe_vn', tone: 'defend', text: 'Quan trọng là thần thái nữa, nhiều người mặc đồ hiệu đắt tiền mà không ra vibe vẫn bị chìm nghỉm.', likes: 95 },
        { tag: '@lurk_99', tone: 'tease', text: 'Mình chỉ ngồi xem ảnh thảm đỏ xong tra giá bộ đồ rồi lặng lẽ tắt máy đi ngủ 😂', likes: 89 },
        { tag: '@no_cap7', tone: 'skeptic', text: 'Ít nhất năm nay tạo hình đa dạng hơn chứ không còn rập khuôn một kiểu an toàn nữa.', likes: 67 },
        { tag: '@cam_spot', tone: 'spotter', text: 'Đoạn bước xuống xe trước ống kính flash đúng là khoảnh khắc quyết định ai chiếm spotlight đêm đó.', likes: 58 },
        { tag: '@pop_clip', tone: 'defend', text: 'Ai làm clip tổng hợp best-dressed tuần này đi, đẹp mãn nhãn quá trời!', likes: 49 },
        { tag: '@buzz_01', tone: 'tease', text: 'Hóng drama ai đụng hàng ai trên thảm đỏ mới vui nha 🍿', likes: 42 },
      ]),
      createdAt: now - 3_300_000,
      storyClockMinutes: Math.max(0, stamp.clockMinutes - 85),
      storyDateLabel: stamp.dateLabel,
      storyDayKey: stamp.dayKey,
    },
    {
      id: `th_seed_drama_${stamp.dayKey}`,
      authorTag: '@tea_box',
      authorBadge: 'Tranh luận Showbiz',
      triggerKind: 'story_buzz',
      content: `Chủ đề gây tranh cãi nhất Threads hôm nay 🔥: Nghệ sĩ nên giữ hình ảnh an toàn, kín tiếng hay sẵn sàng mở beef / đáp trả thẳng mặt khi bị cà khịa để bùng nổ độ phủ sóng? Comment văn minh nha anh em!`,
      likes: 2_950,
      reposts: 615,
      likedByMc: false,
      replies: makeReplies('th_seed_dr', 82, [
        { tag: '@buzz_01', tone: 'tease', text: 'Nói thật nha, beef bằng âm nhạc & diss track chất lượng thì fame bay lên nóc luôn, khán giả thích xem bản lĩnh thật!', likes: 268 },
        { tag: '@real_ck', tone: 'skeptic', text: 'Con dao hai lưỡi đó mấy ông ơi. Thắng nhạc thì lên đỉnh, chứ lỡ đuối lý hay bị soi đời tư là nhãn hàng quay lưng liền.', likes: 229 },
        { tag: '@wavy_st', tone: 'defend', text: 'Miễn là không bịa chuyện bẩn, còn đáp trả bằng thực lực âm nhạc thì mình ủng hộ cả hai tay 🔥', likes: 184 },
        { tag: '@dm_leak', tone: 'rumor', text: 'Có mấy kèo cà khịa ẩn ý trong giới đang âm ỉ từ tuần trước rồi đó, cảm giác sắp có người châm ngòi nổ lớn!', likes: 156 },
        { tag: '@lurk_99', tone: 'tease', text: 'Với tư cách người xem trung lập: cứ có nhạc hay với drama sạch là mình sẵn sàng thức tới 3h sáng hóng 😂', likes: 132 },
        { tag: '@k_radar', tone: 'spotter', text: 'Mỗi lần có beef lớn là lượt stream cả hai bên đều tăng gấp đôi gấp ba, đúng kiểu truyền thông miễn phí.', likes: 114 },
        { tag: '@no_cap7', tone: 'skeptic', text: 'Quan trọng nhất vẫn là nhạc có đủ sức nặng không, chứ chửi nhau chay trên MXH thì quê lắm.', likes: 98 },
        { tag: '@pop_clip', tone: 'ship', text: 'Nghĩ tới cảnh nửa đêm mở điện thoại thấy thông báo diss track mới là tim đập chân run luôn á!', likes: 82 },
        { tag: '@hint_hq', tone: 'rumor', text: 'Lưu bài này lại, kiểu gì vài bữa nữa showbiz cũng có kèo lớn nổ ngay trên tab Beef cho coi 👀', likes: 71 },
      ]),
      createdAt: now - 4_500_000,
      storyClockMinutes: Math.max(0, stamp.clockMinutes - 115),
      storyDateLabel: stamp.dateLabel,
      storyDayKey: stamp.dayKey,
    },
    {
      id: `th_seed_viral_${stamp.dayKey}`,
      authorTag: '@pop_clip',
      authorBadge: 'Viral Clips',
      triggerKind: 'story_buzz',
      content: `Cứ tối muộn mở Threads lên là lại dính hàng loạt snippet 15 giây gây nghiện 🎧✨ Đoạn nhạc hay sân khấu live nào đang kẹt trong đầu bạn cả ngày hôm nay chưa dứt ra được?`,
      likes: 1_670,
      reposts: 289,
      likedByMc: false,
      replies: makeReplies('th_seed_vr', 98, [
        { tag: '@vibe_vn', tone: 'defend', text: topTrack ? `Chắc chắn là "${topTrack}" của ${mc.name} rồi, nghe đoạn hook xong tự dưng nhẩm theo cả ngày!` : `Đoạn beat mới lướt qua từ kênh của ${mc.name}, cuốn dã man con ngan 🔥`, likes: 192 },
        { tag: '@fancam_k', tone: 'spotter', text: 'Mấy clip fancam hát live không backtrack dạo này đang được share điên đảo luôn á.', likes: 154 },
        { tag: '@stan_vibe', tone: 'ship', text: 'Cần gấp một bản acoustic / live session đêm khuya để vừa chạy deadline vừa nghe 😭', likes: 121 },
        { tag: '@cam_spot', tone: 'spotter', text: 'Công nhận bây giờ chỉ cần 10 giây đắt giá là kéo được cả triệu người tìm nghe bản full trên YouTube & Spotify.', likes: 103 },
        { tag: '@lurk_99', tone: 'tease', text: 'Định lướt Threads 5 phút rồi ngủ mà cuối cùng thành 2 tiếng nghe nhạc với đọc bình luận 😅', likes: 89 },
        { tag: '@k_radar', tone: 'rumor', text: 'Mấy page âm nhạc quốc tế cũng đang cắt clip reaction rần rần, độ lan tỏa cực tốt.', likes: 76 },
        { tag: '@real_ck', tone: 'skeptic', text: 'Mong nghệ sĩ vẫn chăm chút trọn bài 3 phút chứ đừng làm nhạc chỉ để cắt 15 giây viral.', likes: 68 },
        { tag: '@tea_box', tone: 'rumor', text: 'Nghe bảo cuối tuần có vài bản remix cực cháy sắp lên sóng nữa đó!', likes: 55 },
        { tag: '@buzz_01', tone: 'tease', text: 'Thả link playlist xuống dưới cho anh em đỡ đói nhạc đêm nay đi mọi người ơi 🎶', likes: 47 },
      ]),
      createdAt: now - 5_700_000,
      storyClockMinutes: Math.max(0, stamp.clockMinutes - 145),
      storyDateLabel: stamp.dateLabel,
      storyDayKey: stamp.dayKey,
    },
  ];

  return posts;
}

/**
 * Đảm bảo Threads luôn có kho bài đăng khởi đầu phong phú (>= 6 bài) ngay từ đầu game hoặc save cũ mới có 0–1 bài,
 * giữ nguyên toàn bộ bài hiện có của người chơi / rapid-like / beef ở trên cùng.
 */
export function ensureStarterThreadsFeed(
  state: ArkState,
  phone: ShowbizPhoneState,
): { posts: ShowbizThreadsPost[]; changed: boolean } {
  const existing = phone.threadsPosts || [];
  if (existing.length >= 5) {
    return { posts: existing, changed: false };
  }
  const starterPool = buildInitialSeedThreads(state, phone);
  const existingIds = new Set(existing.map((p) => p.id));
  const existingSnippets = new Set(
    existing.map((p) => p.content.trim().slice(0, 48).toLowerCase()),
  );
  const toAppend = starterPool.filter(
    (sp) =>
      !existingIds.has(sp.id) &&
      !existingSnippets.has(sp.content.trim().slice(0, 48).toLowerCase()),
  );
  if (toAppend.length === 0) {
    return { posts: existing, changed: false };
  }
  return {
    posts: [...existing, ...toAppend].slice(0, 45),
    changed: true,
  };
}

/**
 * Làm mới luồng bình luận cho 1 bài đăng trên Threads, tuyệt đối bảo toàn toàn bộ phản hồi của Main (`tone === 'mc'`).
 */
export function refreshThreadRepliesPreservingMc(
  state: ArkState,
  post: ShowbizThreadsPost,
  reloadNonce: number,
): {
  nextPost: ShowbizThreadsPost;
  preservedMcCount: number;
  addedCount: number;
} {
  const mc = getShowbizMcProfile(state);
  const stamp = getStoryClockStamp(state.memory?.storyClock);
  const now = Date.now();
  const h = quickHash(`${post.id}|${post.content.slice(0, 48)}|rl:${reloadNonce}`);

  const keptMc = (post.replies || []).filter((r) => r.tone === 'mc');
  const subject = post.targetName || mc.name || 'Wavy';
  const freshPool: Array<{ tone: ShowbizThreadsReplyTone; text: string }> = [
    {
      tone: 'spotter',
      text: `Vừa F5 lại bài này thấy lượt tương tác nhảy chóng mặt luôn, bên group fan cũng đang share rầm rộ rồi 🔥`,
    },
    {
      tone: 'rumor',
      text: `Cập nhật thêm nè mấy ní: nghe bảo câu chuyện liên quan tới ${subject} vẫn còn diễn biến phía sau chưa tung hết đâu 👀`,
    },
    {
      tone: 'defend',
      text: `Đọc kỹ lại mới thấy ${subject} xử lý tinh tế thật sự, cộng đồng mạng cứ bình tĩnh theo dõi tiếp nha!`,
    },
    {
      tone: 'tease',
      text: `Hội cú đêm Threads quay lại điểm danh đợt 2, ai có ảnh cap mới nhất thả xuống dưới liền đi 😂`,
    },
    {
      tone: 'ship',
      text: `Vibe chủ đề này cuốn dã man, càng đọc bình luận mới càng thấy nhiều góc nhìn thú vị ✨`,
    },
    {
      tone: 'skeptic',
      text: `Đợt bình luận mới nghe khách quan hơn hẳn, tóm lại cứ chờ động thái chính thức là chuẩn nhất.`,
    },
    {
      tone: 'rumor',
      text: `Mới lướt qua mấy page quốc tế cũng thấy dịch bài này sang tiếng Anh rồi, độ phủ mạnh thật sự.`,
    },
    {
      tone: 'spotter',
      text: `Check mốc giờ ${stamp.dateLabel} thấy từ khóa này vẫn đang nằm top bàn tán của Threads luôn!`,
    },
    {
      tone: 'defend',
      text: `Nói gì thì nói, sức hút tự nhiên thế này không phải nghệ sĩ nào muốn có cũng được đâu 👏`,
    },
    {
      tone: 'tease',
      text: `Chắc chính chủ lướt ngang đọc bình luận của tụi mình cũng bật cười mất thôi 🤣`,
    },
  ];

  const freshCount = 7 + (h % 3);
  const freshReplies: ShowbizThreadsReply[] = Array.from(
    { length: freshCount },
    (_, idx) => {
      const sc = freshPool[(h + idx + reloadNonce * 2) % freshPool.length];
      const tagObj =
        SHORT_FAN_TAGS[(h + idx * 3 + reloadNonce * 5) % SHORT_FAN_TAGS.length];
      return {
        id: `th_rl_${post.id}_${reloadNonce}_${idx}_${now}`,
        authorTag: tagObj.tag,
        tone: sc.tone,
        text: sc.text,
        likes: Math.max(12, 220 - idx * 18 + ((h + idx * 13 + reloadNonce * 7) % 55)),
        createdAt: now - (freshCount - idx) * 35_000,
        storyDateLabel: stamp.dateLabel,
      };
    },
  );

  // Giữ toàn bộ bình luận của Main lên đầu để không bao giờ bị trôi/mất
  const mergedReplies = [...keptMc, ...freshReplies].slice(0, 24);
  return {
    nextPost: {
      ...post,
      likes: post.likes + 45 + (h % 140),
      reposts: post.reposts + 8 + (h % 28),
      replies: mergedReplies,
    },
    preservedMcCount: keptMc.length,
    addedCount: freshReplies.length,
  };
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
  const ensured = ensureStarterThreadsFeed(state, phone);
  const existingThreads = ensured.posts;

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
    if (ensured.changed) {
      return {
        nextPhone: {
          ...phone,
          threadsPosts: existingThreads,
          stateRevision: (phone.stateRevision || 0) + 1,
        },
        spawnedPosts: [],
        summary: `Đã làm mới và nạp đầy đủ ${existingThreads.length} luồng bàn tán sôi nổi trên Threads.`,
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
