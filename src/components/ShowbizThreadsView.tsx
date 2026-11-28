import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  AtSign,
  Camera,
  ChevronDown,
  Flame,
  Heart,
  Loader2,
  MessageCircle,
  RefreshCw,
  Repeat2,
  Send,
  Sparkles,
} from 'lucide-react';
import type {
  ArkState,
  ShowbizPhoneState,
  ShowbizThreadsPost,
  ShowbizThreadsReply,
  ShowbizThreadsReplyTone,
} from '../types/ark';
import { formatCompactMediaCount } from '../utils/showbizMediaEngine';
import { getShowbizMcProfile } from '../utils/showbizPhone';
import {
  buildThreadsStoryBridgePrompt,
  ensureStarterThreadsFeed,
  processPendingRapidLikesIntoThreads,
  refreshThreadRepliesPreservingMc,
} from '../utils/showbizThreadsEngine';
import { getStoryClockStamp } from '../utils/storyClock';

interface ShowbizThreadsViewProps {
  state: ArkState;
  phone: ShowbizPhoneState;
  onUpdatePhone: (updater: (prev: ShowbizPhoneState) => ShowbizPhoneState) => void;
  onBridgeToStory: (
    prompt: string,
    options?: { autoSend?: boolean },
  ) => void;
  onShowBanner?: (message: string, tone?: 'info' | 'err') => void;
}

const TONE_LABELS: Record<
  ShowbizThreadsReplyTone,
  { label: string; cls: string }
> = {
  spotter: {
    label: 'Soi ảnh',
    cls: 'bg-sky-500/18 text-sky-200',
  },
  rumor: {
    label: 'Hóng tin',
    cls: 'bg-amber-500/18 text-amber-200',
  },
  ship: {
    label: 'Đẩy thuyền',
    cls: 'bg-rose-500/18 text-rose-200',
  },
  tease: {
    label: 'Cà khịa',
    cls: 'bg-violet-500/18 text-violet-200',
  },
  defend: {
    label: 'Bênh vực',
    cls: 'bg-emerald-500/18 text-emerald-200',
  },
  skeptic: {
    label: 'Tỉnh táo',
    cls: 'bg-slate-500/20 text-slate-300',
  },
  mc: {
    label: 'Chính chủ',
    cls: 'bg-sky-500/22 text-sky-100',
  },
};

export const ShowbizThreadsView: React.FC<ShowbizThreadsViewProps> = React.memo(
  ({ state, phone, onUpdatePhone, onBridgeToStory, onShowBanner }) => {
    const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
    const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
    const [composeDraft, setComposeDraft] = useState('');
    const [reloadingThreadId, setReloadingThreadId] = useState<string | null>(null);
    const [threadReloadNonce, setThreadReloadNonce] = useState<Record<string, number>>({});

    const mc = useMemo(() => getShowbizMcProfile(state), [state]);

    const pendingRapidLikes = useMemo(
      () =>
        (phone.rapidLikeEvents || []).filter(
          (ev) => !ev.processedToThreads && ev.count >= 2,
        ),
      [phone.rapidLikeEvents],
    );

    const seededThreadsInfo = useMemo(
      () => ensureStarterThreadsFeed(state, phone),
      [phone, state],
    );
    const threadsPosts = seededThreadsInfo.posts;

    // Persist starter multi-post Threads feed into phone state when opening Threads on a fresh/legacy save
    useEffect(() => {
      if ((phone.threadsPosts || []).length >= 5) return;
      onUpdatePhone((prev) => {
        if ((prev.threadsPosts || []).length >= 5) return prev;
        const seeded = ensureStarterThreadsFeed(state, prev);
        if (!seeded.changed) return prev;
        return {
          ...prev,
          threadsPosts: seeded.posts,
          stateRevision: (prev.stateRevision || 0) + 1,
        };
      });
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [(phone.threadsPosts || []).length]);

    const handleScanThreads = () => {
      let msg = '';
      onUpdatePhone((prev) => {
        const res = processPendingRapidLikesIntoThreads(state, prev, 'manual');
        msg = res.summary;
        return res.nextPhone;
      });
      if (msg) {
        onShowBanner?.(msg, 'info');
      }
    };

    const handleReloadThreadReplies = (post: ShowbizThreadsPost) => {
      if (reloadingThreadId) return;
      const nextNonce = (threadReloadNonce[post.id] || 0) + 1;
      setReloadingThreadId(post.id);
      setThreadReloadNonce((prev) => ({ ...prev, [post.id]: nextNonce }));

      let keptMcCount = 0;
      let addedCount = 0;
      onUpdatePhone((prev) => {
        const base = ensureStarterThreadsFeed(state, prev).posts;
        return {
          ...prev,
          threadsPosts: base.map((p) => {
            if (p.id !== post.id) return p;
            const res = refreshThreadRepliesPreservingMc(state, p, nextNonce);
            keptMcCount = res.preservedMcCount;
            addedCount = res.addedCount;
            return res.nextPost;
          }),
          stateRevision: (prev.stateRevision || 0) + 1,
        };
      });
      setExpandedIds((prev) => ({ ...prev, [post.id]: true }));
      window.setTimeout(() => {
        setReloadingThreadId((cur) => (cur === post.id ? null : cur));
      }, 260);
      onShowBanner?.(
        keptMcCount > 0
          ? `Đã làm mới +${addedCount} bình luận Threads (giữ nguyên ${keptMcCount} phản hồi của bạn).`
          : `Đã làm mới +${addedCount} bình luận mới nhất trên Threads.`,
        'info',
      );
    };

    const handleToggleExpand = (postId: string) => {
      setExpandedIds((prev) => ({ ...prev, [postId]: !prev[postId] }));
    };

    const handleToggleLikeThread = (postId: string) => {
      onUpdatePhone((prev) => {
        const base = ensureStarterThreadsFeed(state, prev).posts;
        return {
          ...prev,
          threadsPosts: base.map((p) => {
            if (p.id !== postId) return p;
            const nextLiked = !p.likedByMc;
            return {
              ...p,
              likedByMc: nextLiked,
              likes: Math.max(0, p.likes + (nextLiked ? 1 : -1)),
            };
          }),
          stateRevision: (prev.stateRevision || 0) + 1,
        };
      });
    };

    const handleSubmitReply = (post: ShowbizThreadsPost) => {
      const text = (replyDrafts[post.id] || '').trim();
      if (!text) return;
      const stamp = getStoryClockStamp(state.memory?.storyClock);
      const now = Date.now();
      const shortHandle =
        mc.handle && mc.handle.startsWith('@')
          ? mc.handle
          : `@${(mc.name || 'wavy').toLowerCase().replace(/[^a-z0-9_]+/g, '')}`;

      const mcReply: ShowbizThreadsReply = {
        id: `th_mc_rep_${now}`,
        authorTag: shortHandle,
        tone: 'mc',
        text,
        likes: 85 + (now % 90),
        createdAt: now,
        storyDateLabel: stamp.dateLabel,
      };

      const shockedFanReply: ShowbizThreadsReply = {
        id: `th_fan_react_${now + 1}`,
        authorTag: '@cam_spot',
        tone: 'spotter',
        text: `TRỜI ƠI CHÍNH CHỦ ${shortHandle} VÀO THẲNG THREADS TRẢ LỜI LUÔN KÌA MỌI NGƯỜI ƠI!! CHỤP MÀN HÌNH LẸ!! 😱`,
        likes: 140 + (now % 70),
        createdAt: now + 1000,
        storyDateLabel: stamp.dateLabel,
      };

      onUpdatePhone((prev) => {
        const base = ensureStarterThreadsFeed(state, prev).posts;
        return {
          ...prev,
          threadsPosts: base.map((p) => {
            if (p.id !== post.id) return p;
            const mcExisting = p.replies.filter((r) => r.tone === 'mc');
            const fanExisting = p.replies.filter((r) => r.tone !== 'mc');
            const keptMc = [mcReply, ...mcExisting].slice(0, 12);
            const keptFan = [shockedFanReply, ...fanExisting].slice(0, 16);
            return {
              ...p,
              replies: [...keptMc, ...keptFan],
            };
          }),
          stateRevision: (prev.stateRevision || 0) + 1,
        };
      });

      setReplyDrafts((prev) => ({ ...prev, [post.id]: '' }));
      setExpandedIds((prev) => ({ ...prev, [post.id]: true }));
      onShowBanner?.('Đã đăng phản hồi trên Threads — fan đang chụp màn hình!', 'info');
    };

    const handlePublishMcThread = () => {
      const content = composeDraft.trim();
      if (!content) return;
      const stamp = getStoryClockStamp(state.memory?.storyClock);
      const now = Date.now();
      const shortHandle =
        mc.handle && mc.handle.startsWith('@')
          ? mc.handle
          : `@${(mc.name || 'wavy').toLowerCase().replace(/[^a-z0-9_]+/g, '')}`;

      const instantReplies: ShowbizThreadsReply[] = [
        {
          id: `th_mc_c1_${now}`,
          authorTag: '@wavy_st',
          tone: 'defend',
          text: `Vừa thấy ${shortHandle} đăng bài là nhảy vào liền!! Hôm nay lịch trình ổn không anh ơi?`,
          likes: 142,
          createdAt: now + 1000,
          storyDateLabel: stamp.dateLabel,
        },
        {
          id: `th_mc_c2_${now}`,
          authorTag: '@hint_hq',
          tone: 'rumor',
          text: 'Khoan nha, đăng dòng trạng thái kiểu này có đang ẩn ý gì không đó 👀',
          likes: 118,
          createdAt: now + 2000,
          storyDateLabel: stamp.dateLabel,
        },
        {
          id: `th_mc_c3_${now}`,
          authorTag: '@lurk_99',
          tone: 'tease',
          text: 'Hội cú đêm Threads điểm danh, vừa bấm đăng 30 giây đã nghìn view rồi!',
          likes: 94,
          createdAt: now + 3000,
          storyDateLabel: stamp.dateLabel,
        },
        {
          id: `th_mc_c4_${now}`,
          authorTag: '@cam_spot',
          tone: 'spotter',
          text: `Chụp màn hình lưu lại trước kẻo lát nữa ${shortHandle} lại xóa hoặc sửa caption nha mọi người!`,
          likes: 87,
          createdAt: now + 4000,
          storyDateLabel: stamp.dateLabel,
        },
        {
          id: `th_mc_c5_${now}`,
          authorTag: '@stan_vibe',
          tone: 'ship',
          text: 'Vibe bài này kiểu đang cực kỳ vui luôn á, hay sắp có tin lớn hoặc collab bí mật?',
          likes: 76,
          createdAt: now + 5000,
          storyDateLabel: stamp.dateLabel,
        },
        {
          id: `th_mc_c6_${now}`,
          authorTag: '@tea_box',
          tone: 'rumor',
          text: 'Bên mấy group quốc tế cũng vừa share lại bài này rồi, tốc độ lan truyền đỉnh thật sự.',
          likes: 69,
          createdAt: now + 6000,
          storyDateLabel: stamp.dateLabel,
        },
        {
          id: `th_mc_c7_${now}`,
          authorTag: '@pop_clip',
          tone: 'defend',
          text: 'Nghệ sĩ dùng Threads đúng kiểu đời thường gần gũi thế này mới thích chứ không bị công nghiệp!',
          likes: 58,
          createdAt: now + 7000,
          storyDateLabel: stamp.dateLabel,
        },
        {
          id: `th_mc_c8_${now}`,
          authorTag: '@real_ck',
          tone: 'skeptic',
          text: 'Bớt suy diễn đi mấy bạn ơi, người ta tiện tay cập nhật một câu thôi mà đã phân tích 7749 lớp nghĩa.',
          likes: 51,
          createdAt: now + 8000,
          storyDateLabel: stamp.dateLabel,
        },
        {
          id: `th_mc_c9_${now}`,
          authorTag: '@buzz_01',
          tone: 'tease',
          text: `Giờ hóng xem có idol hay siêu sao nào vô thả tim bài của ${shortHandle} không đây 🔥`,
          likes: 63,
          createdAt: now + 9000,
          storyDateLabel: stamp.dateLabel,
        },
      ];

      const newPost: ShowbizThreadsPost = {
        id: `th_mc_post_${now}`,
        authorTag: shortHandle,
        authorBadge: 'Chính chủ',
        triggerKind: 'mc_post',
        content,
        likes: 640 + (now % 350),
        reposts: 95 + (now % 65),
        likedByMc: true,
        replies: instantReplies,
        createdAt: now,
        storyClockMinutes: stamp.clockMinutes,
        storyDateLabel: stamp.dateLabel,
        storyDayKey: stamp.dayKey,
      };

      onUpdatePhone((prev) => {
        const base = ensureStarterThreadsFeed(state, prev).posts;
        return {
          ...prev,
          threadsPosts: [newPost, ...base].slice(0, 45),
          stateRevision: (prev.stateRevision || 0) + 1,
        };
      });
      setComposeDraft('');
      onShowBanner?.('Đã đăng bài mới lên Threads.', 'info');
    };

    return (
      <div className="space-y-3">
        {/* Header & Rapid-Like Queue Status */}
        <div className="space-y-2.5 rounded-2xl bg-[#131d2f]/95 p-3 ring-1 ring-white/[0.08]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <AtSign className="h-4 w-4 text-rose-400" />
              <div>
                <h3 className="text-xs font-bold text-slate-100">
                  Threads · Góc Soi Hint &amp; Bàn Tán Fan ({threadsPosts.length})
                </h3>
                <p className="text-[10.5px] text-slate-400">
                  Tách riêng khỏi bảng tin chính · Tự bùng nổ tin đồn khi bạn thả tim liên tục cho idol/sao rồi tải lại trang hoặc tua giờ truyện.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleScanThreads}
              className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-xl bg-rose-500/20 px-3 text-[11px] font-semibold text-rose-100 ring-1 ring-inset ring-rose-400/35 hover:bg-rose-500/30"
            >
              <RefreshCw className="h-3.5 w-3.5 shrink-0" />
              <span>Quét Threads mới</span>
            </button>
          </div>

          {pendingRapidLikes.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-amber-500/14 px-3 py-2 text-[11px] text-amber-100 ring-1 ring-inset ring-amber-400/30">
              <div className="flex items-center gap-1.5">
                <Flame className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                <span>
                  Phát hiện{' '}
                  <strong>{pendingRapidLikes.length} đợt thả tim liên tục</strong> (
                  {pendingRapidLikes.map((e) => `${e.targetName} ×${e.count}`).join(', ')}) — hội fan Threads sắp đăng ảnh chụp màn hình!
                </span>
              </div>
              <button
                type="button"
                onClick={handleScanThreads}
                className="rounded-lg bg-amber-500/25 px-2.5 py-1 text-[10.5px] font-bold text-amber-50 hover:bg-amber-500/35"
              >
                Bùng nổ ngay
              </button>
            </div>
          )}

          {/* Lightweight MC Threads Composer */}
          <div className="flex items-center gap-2 pt-0.5">
            <input
              type="text"
              value={composeDraft}
              onChange={(e) => setComposeDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handlePublishMcThread();
                }
              }}
              placeholder={`Đăng suy nghĩ nhanh lên Threads với tư cách ${mc.handle}...`}
              className="min-h-[38px] min-w-0 flex-1 rounded-xl bg-[#0c1322] px-3 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.08] focus:outline-none focus:ring-rose-400/45"
            />
            <button
              type="button"
              onClick={handlePublishMcThread}
              disabled={!composeDraft.trim()}
              className="inline-flex h-[38px] shrink-0 items-center gap-1 rounded-xl bg-sky-500/24 px-3 text-xs font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/35 hover:bg-sky-500/32 disabled:opacity-45"
            >
              <Send className="h-3.5 w-3.5 shrink-0" />
              <span>Đăng</span>
            </button>
          </div>
        </div>

        {/* Threads Stream */}
        <div className="space-y-2.5">
          {threadsPosts.map((post) => {
            const isExpanded = Boolean(expandedIds[post.id]);
            const visibleReplies = isExpanded
              ? post.replies
              : post.replies.slice(0, 2);
            const hiddenCount = Math.max(0, post.replies.length - visibleReplies.length);

            return (
              <article
                key={post.id}
                className="space-y-2.5 rounded-2xl bg-[#131d2f]/95 p-3.5 ring-1 ring-white/[0.08]"
              >
                {/* Thread Author Header */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-rose-500/30 to-sky-500/30 text-[11px] font-bold text-white ring-1 ring-white/15">
                      @
                    </span>
                    <span className="text-xs font-bold text-slate-100">
                      {post.authorTag}
                    </span>
                    {post.authorBadge && (
                      <span className="rounded bg-white/[0.07] px-1.5 py-0.5 text-[9.5px] font-semibold text-slate-300">
                        {post.authorBadge}
                      </span>
                    )}
                    {post.targetName && (
                      <span className="inline-flex items-center gap-0.5 rounded bg-rose-500/18 px-1.5 py-0.5 text-[9.5px] font-bold text-rose-200">
                        <Sparkles className="h-2.5 w-2.5 shrink-0" />
                        <span>{post.targetName}</span>
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-500">
                    {post.storyDateLabel || 'Mốc hiện tại'}
                  </span>
                </div>

                {/* Thread Body */}
                <p className="text-[12.5px] leading-relaxed text-slate-100">
                  {post.content}
                </p>

                {post.photoHint && (
                  <div className="flex items-start gap-2 rounded-xl bg-[#0b1220] px-3 py-2 text-[11px] text-sky-200/90 ring-1 ring-inset ring-sky-400/20">
                    <Camera className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-400" />
                    <span className="leading-snug">{post.photoHint}</span>
                  </div>
                )}

                {/* Thread Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-y border-white/[0.06] py-1.5">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleToggleLikeThread(post.id)}
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold transition-colors ${
                        post.likedByMc
                          ? 'text-rose-400'
                          : 'text-slate-400 hover:text-rose-300'
                      }`}
                    >
                      <Heart
                        className={`h-3.5 w-3.5 ${post.likedByMc ? 'fill-rose-400' : ''}`}
                      />
                      <span className="tabular-nums">
                        {formatCompactMediaCount(post.likes)}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleExpand(post.id)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-sky-300"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span className="tabular-nums">{post.replies.length}</span>
                    </button>

                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 tabular-nums">
                      <Repeat2 className="h-3.5 w-3.5" />
                      <span>{formatCompactMediaCount(post.reposts)}</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleReloadThreadReplies(post)}
                      disabled={reloadingThreadId === post.id}
                      title="Làm mới bình luận (giữ nguyên bình luận của bạn)"
                      className="inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-white/[0.06] px-2.5 py-1 text-[10.5px] font-semibold text-slate-200 ring-1 ring-inset ring-white/[0.1] hover:bg-white/[0.12] disabled:opacity-50"
                    >
                      {reloadingThreadId === post.id ? (
                        <Loader2 className="h-3 w-3 shrink-0 animate-spin text-sky-300" />
                      ) : (
                        <RefreshCw className="h-3 w-3 shrink-0 text-sky-300" />
                      )}
                      <span>Reload BL</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onBridgeToStory(
                          buildThreadsStoryBridgePrompt(post, mc.name || 'Wavy'),
                          { autoSend: true },
                        )
                      }
                      className="inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-sky-500/16 px-2.5 py-1 text-[10.5px] font-semibold text-sky-200 ring-1 ring-inset ring-sky-400/30 hover:bg-sky-500/26"
                    >
                      <ArrowUpRight className="h-3 w-3 shrink-0" />
                      <span>Vào truyện</span>
                    </button>
                  </div>
                </div>

                {/* Compact / Expandable 9-10 Fan Replies */}
                <div className="space-y-1.5">
                  {visibleReplies.map((rep) => {
                    const toneMeta = TONE_LABELS[rep.tone] || TONE_LABELS.rumor;
                    return (
                      <div
                        key={rep.id}
                        className="rounded-xl bg-[#0c1322] px-2.5 py-2 ring-1 ring-inset ring-white/[0.05]"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] font-bold text-sky-200">
                              {rep.authorTag}
                            </span>
                            <span
                              className={`rounded px-1.5 py-0.5 text-[9px] font-semibold leading-none ${toneMeta.cls}`}
                            >
                              {toneMeta.label}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-500 tabular-nums">
                            ♥ {rep.likes}
                          </span>
                        </div>
                        <p className="mt-1 text-[11.5px] leading-snug text-slate-200">
                          {rep.text}
                        </p>
                      </div>
                    );
                  })}

                  {post.replies.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleToggleExpand(post.id)}
                      className="inline-flex w-full items-center justify-center gap-1 rounded-xl bg-white/[0.04] py-1.5 text-[11px] font-semibold text-sky-200 hover:bg-white/[0.08]"
                    >
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                      />
                      <span>
                        {isExpanded
                          ? 'Thu gọn bình luận'
                          : `Xem đủ ${post.replies.length} bình luận (+${hiddenCount} phản hồi)`}
                      </span>
                    </button>
                  )}

                  {/* Inline MC Reply Input */}
                  <div className="flex items-center gap-1.5 pt-1">
                    <input
                      type="text"
                      value={replyDrafts[post.id] || ''}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({
                          ...prev,
                          [post.id]: e.target.value,
                        }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleSubmitReply(post);
                        }
                      }}
                      placeholder={`Trả lời trong chủ đề này (${mc.handle})...`}
                      className="min-h-[34px] min-w-0 flex-1 rounded-lg bg-[#0c1322] px-2.5 text-[11.5px] text-slate-100 placeholder:text-slate-500 ring-1 ring-inset ring-white/[0.07] focus:outline-none focus:ring-sky-400/45"
                    />
                    <button
                      type="button"
                      onClick={() => handleSubmitReply(post)}
                      disabled={!(replyDrafts[post.id] || '').trim()}
                      className="inline-flex h-[34px] shrink-0 items-center justify-center rounded-lg bg-sky-500/20 px-2.5 text-[11px] font-semibold text-sky-100 ring-1 ring-inset ring-sky-400/30 hover:bg-sky-500/30 disabled:opacity-40"
                    >
                      <Send className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    );
  },
);
ShowbizThreadsView.displayName = 'ShowbizThreadsView';
