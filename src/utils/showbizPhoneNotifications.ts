import type {
  ArkState,
  ShowbizPhoneComment,
  ShowbizPhoneContact,
  ShowbizPhoneMessage,
  ShowbizPhoneNotificationItem,
  ShowbizPhoneState,
  Turn,
} from '../types/ark';
import { normalizeCharacterKey } from './characterUtils';
import { SHOWBIZ_NPC_DIRECTORY } from './showbizNpcDirectory';
import { getShowbizMcProfile } from './showbizPhone';
import { getStoryClockStamp } from './storyClock';

const DM_SEND_CUE_RE =
  /(?:nhắn\s*tin|gửi\s*tin\s*nhắn|gửi\s*dm|nhắn\s*dm|nhắn\s*riêng|inbox|bấm\s*gửi|nhắn\s*vào\s*máy|điện\s*thoại\s*(?:của\s*)?(?:wavy|main|tôi|anh|cô)\s*(?:rung|sáng\s*lên|báo|hiện\s*tin)|tin\s*nhắn\s*mới\s*(?:từ|đến)|texted|sent\s+a\s+(?:text|dm|message))/i;

const POST_COMMENT_CUE_RE =
  /(?:bình\s*luận\s*(?:dưới|vào|trên|lại)?\s*bài|comment\s*(?:dưới|vào|trên|bài|lại)|để\s*lại\s*bình\s*luận|trả\s*lời\s*(?:dưới\s*)?bài\s*(?:đăng|viết)|thả\s*comment|commented\s+on|left\s+a\s+comment)/i;

const CUTSCENE_CUE_RE =
  /(?:cắt\s*cảnh|chuyển\s*cảnh|chuyển\s*góc\s*nhìn|góc\s*nhìn\s*của|trong\s*lúc\s*đó|cùng\s*lúc\s*đó|ở\s*một\s*(?:nơi|diễn\s*biến)\s*khác|phía\s*bên\s*kia|\bPOV\b|meanwhile|elsewhere)/i;

export interface ShowbizPhoneUnreadCounts {
  dmUnread: number;
  groupUnread: number;
  commentUnread: number;
  beefUnread: number;
  totalInboxUnread: number;
  totalAllUnread: number;
  latestUnreadNotification: ShowbizPhoneNotificationItem | null;
}

export function countShowbizPhoneUnread(
  phone: ShowbizPhoneState | undefined,
): ShowbizPhoneUnreadCounts {
  if (!phone) {
    return {
      dmUnread: 0,
      groupUnread: 0,
      commentUnread: 0,
      beefUnread: 0,
      totalInboxUnread: 0,
      totalAllUnread: 0,
      latestUnreadNotification: null,
    };
  }
  const dmUnread = (phone.contacts || []).reduce(
    (sum, c) => sum + Math.max(0, c.unreadCount || 0),
    0,
  );
  const groupUnread = (phone.groups || []).reduce(
    (sum, g) => sum + Math.max(0, g.unreadCount || 0),
    0,
  );
  const postCommentUnread = (phone.posts || []).reduce(
    (sum, p) => sum + (p.isMc ? Math.max(0, p.unreadCommentCount || 0) : 0),
    0,
  );
  const unreadNotifs = (phone.phoneNotifications || []).filter((n) => !n.read);
  const notifCommentUnread = unreadNotifs.filter(
    (n) => n.kind === 'post_comment',
  ).length;
  const commentUnread = Math.max(postCommentUnread, notifCommentUnread);
  const beefUnread = unreadNotifs.filter((n) => n.kind === 'beef').length;
  const totalInboxUnread = dmUnread + groupUnread + commentUnread;
  const totalAllUnread = totalInboxUnread + beefUnread;

  const sortedUnread = [...unreadNotifs].sort(
    (a, b) => (b.createdAt || 0) - (a.createdAt || 0),
  );

  return {
    dmUnread,
    groupUnread,
    commentUnread,
    beefUnread,
    totalInboxUnread,
    totalAllUnread,
    latestUnreadNotification: sortedUnread[0] || null,
  };
}

function extractQuotedSnippetNearCue(
  text: string,
  cueRe: RegExp,
  fallback: string,
): string {
  const m = cueRe.exec(text);
  if (m) {
    const start = Math.max(0, m.index - 80);
    const end = Math.min(text.length, m.index + 340);
    const windowText = text.slice(start, end);
    const quoted = /["“«']([^"”»'\n]{4,180})["”»']/.exec(windowText);
    if (quoted && quoted[1].trim().length >= 4) {
      return quoted[1].trim();
    }
  }
  return fallback;
}

function findMentionedNpcInTurn(
  state: ArkState,
  phone: ShowbizPhoneState,
  text: string,
  mcName: string,
): {
  name: string;
  handle: string;
  role: string;
  contactId?: string;
  avatarData?: string;
  verified?: boolean;
  followers?: number;
} | null {
  const lower = text.toLowerCase();
  const mcKey = normalizeCharacterKey(mcName);

  // 1. Existing phone contacts first (exact mention in prose)
  for (const c of phone.contacts || []) {
    if (!c.name || c.name.trim().length < 2) continue;
    if (normalizeCharacterKey(c.name) === mcKey) continue;
    if (lower.includes(c.name.trim().toLowerCase())) {
      return {
        name: c.name,
        handle: c.handle,
        role: c.role || 'Nghệ sĩ / Showbiz',
        contactId: c.id,
        avatarData: c.avatarData,
        verified: c.verified,
        followers: c.followers,
      };
    }
  }

  // 2. Story portraits & memory character states in current save
  for (const pt of state.portraitBank?.portraits || []) {
    const n = (pt.name || '').trim();
    if (n.length < 2 || normalizeCharacterKey(n) === mcKey) continue;
    if (lower.includes(n.toLowerCase())) {
      const cleanHandle = `@${n.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 18) || 'npc'}`;
      return {
        name: n,
        handle: cleanHandle,
        role: pt.role || 'Nhân vật trong truyện',
        avatarData: pt.imageData,
        verified: true,
      };
    }
  }
  for (const cs of state.memory?.characterStates || []) {
    const n = (cs.name || '').trim();
    if (n.length < 2 || normalizeCharacterKey(n) === mcKey) continue;
    if (lower.includes(n.toLowerCase())) {
      const cleanHandle = `@${n.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 18) || 'npc'}`;
      return {
        name: n,
        handle: cleanHandle,
        role: cs.status || 'Nhân vật trong truyện',
        verified: true,
      };
    }
  }

  // 3. Large-scale Showbiz NPC directory (Jang Wonyoung, Karina, Winter, Kim Kardashian, etc.)
  for (const npc of SHOWBIZ_NPC_DIRECTORY) {
    if (normalizeCharacterKey(npc.name) === mcKey) continue;
    const shortName = npc.name.split('(')[0].trim();
    if (
      lower.includes(shortName.toLowerCase()) ||
      lower.includes(npc.handle.toLowerCase())
    ) {
      return {
        name: shortName,
        handle: npc.handle,
        role: npc.role,
        verified: npc.verified,
        followers: npc.followers,
      };
    }
  }

  return null;
}

/**
 * Quét lượt truyện / phân đoạn cắt cảnh NPC vừa hoàn thành để tự động cập nhật tin nhắn DM mới
 * hoặc bình luận mới trên bài đăng MXH của Wavy kèm thông báo rõ ràng trên Điện thoại Main.
 */
export function detectAndIngestStoryNpcPhoneActivity(
  state: ArkState,
  phone: ShowbizPhoneState,
  latestTurn: Turn | undefined,
): {
  nextPhone: ShowbizPhoneState;
  changed: boolean;
  newNotifications: ShowbizPhoneNotificationItem[];
} {
  if (!latestTurn || !latestTurn.id || !latestTurn.assistant) {
    return { nextPhone: phone, changed: false, newNotifications: [] };
  }

  const processedIds = phone.processedPhoneActivityTurnIds || [];
  if (processedIds.includes(latestTurn.id)) {
    return { nextPhone: phone, changed: false, newNotifications: [] };
  }

  const combined = `${latestTurn.user || ''}\n${latestTurn.assistant || ''}`;
  const hasDmCue = DM_SEND_CUE_RE.test(combined);
  const hasCommentCue = POST_COMMENT_CUE_RE.test(combined);
  const isCutscene = CUTSCENE_CUE_RE.test(combined);

  if (!hasDmCue && !hasCommentCue) {
    return { nextPhone: phone, changed: false, newNotifications: [] };
  }

  const mc = getShowbizMcProfile(state);
  const mcName = mc.name || 'Wavy';
  const mentioned = findMentionedNpcInTurn(state, phone, combined, mcName);
  if (!mentioned) {
    return { nextPhone: phone, changed: false, newNotifications: [] };
  }

  const now = Date.now();
  const stamp = getStoryClockStamp(state.memory?.storyClock);
  let nextContacts = [...(phone.contacts || [])];
  let nextDmThreads = { ...(phone.dmThreads || {}) };
  let nextPosts = [...(phone.posts || [])];
  const newNotifications: ShowbizPhoneNotificationItem[] = [];

  // Ensure contact exists if DM cue matched
  if (hasDmCue) {
    const npcKey = normalizeCharacterKey(mentioned.name);
    let contact: ShowbizPhoneContact | undefined = nextContacts.find(
      (c) =>
        (mentioned.contactId && c.id === mentioned.contactId) ||
        normalizeCharacterKey(c.name) === npcKey,
    );
    if (!contact) {
      contact = {
        id: `sb_story_dm_${npcKey.replace(/\s+/g, '_')}_${now}`,
        name: mentioned.name,
        handle: mentioned.handle,
        role: mentioned.role,
        relation: 'Tương tác trong cốt truyện',
        source: 'save_npc',
        contactChannel: 'known',
        verified: mentioned.verified ?? true,
        ...(mentioned.followers ? { followers: mentioned.followers } : {}),
        ...(mentioned.avatarData ? { avatarData: mentioned.avatarData } : {}),
        unreadCount: 0,
        addedAt: now,
        lastActiveAt: now,
      };
      nextContacts = [contact, ...nextContacts];
    }

    const dmText = extractQuotedSnippetNearCue(
      latestTurn.assistant,
      DM_SEND_CUE_RE,
      isCutscene
        ? `Vừa xem xong lịch trình / nghe nhạc của cậu, nhắn ngay cho cậu biết nè!`
        : `Này ${mcName}, cậu đang rảnh xem tin nhắn không?`,
    );

    const newMsg: ShowbizPhoneMessage = {
      id: `sb_msg_story_${latestTurn.id}_${now}`,
      senderId: contact.id,
      senderName: contact.name,
      text: dmText,
      createdAt: now,
      isMc: false,
      incomingSource: 'npc',
      storyClockMinutes: stamp.clockMinutes,
      storyDateLabel: stamp.dateLabel,
    };

    const existingThread = nextDmThreads[contact.id] || [];
    nextDmThreads = {
      ...nextDmThreads,
      [contact.id]: [...existingThread, newMsg].slice(-120),
    };

    nextContacts = nextContacts.map((c) =>
      c.id === contact!.id
        ? {
            ...c,
            unreadCount: Math.min(99, (c.unreadCount || 0) + 1),
            lastActiveAt: now,
          }
        : c,
    );

    newNotifications.push({
      id: `notif_dm_${latestTurn.id}_${now}`,
      kind: 'dm',
      senderName: contact.name,
      senderHandle: contact.handle,
      preview: dmText.slice(0, 120),
      targetId: contact.id,
      targetTitle: contact.name,
      read: false,
      createdAt: now,
      storyDateLabel: stamp.dateLabel,
    });
  }

  // Ingest NPC comment on Wavy's latest MXH post when comment cue matched
  if (hasCommentCue) {
    const mcPostIdx = nextPosts.findIndex((p) => p.isMc);
    if (mcPostIdx >= 0) {
      const targetPost = nextPosts[mcPostIdx];
      const commentText = extractQuotedSnippetNearCue(
        latestTurn.assistant,
        POST_COMMENT_CUE_RE,
        `Đỉnh quá ${mcName} ơi!! Mình vừa thấy bài này trên bảng tin là phải vào bình luận liền 🔥`,
      );
      const newComment: ShowbizPhoneComment = {
        id: `sb_cm_story_${latestTurn.id}_${now}`,
        authorId: mentioned.contactId || `npc_${normalizeCharacterKey(mentioned.name)}`,
        authorName: mentioned.name,
        authorHandle: mentioned.handle,
        authorGroup: 'npc',
        authorBadge: mentioned.role.slice(0, 24),
        likes: 120 + (now % 240),
        text: commentText,
        createdAt: now,
      };
      nextPosts = nextPosts.map((p, idx) =>
        idx === mcPostIdx
          ? {
              ...p,
              comments: [newComment, ...(p.comments || [])].slice(0, 50),
              unreadCommentCount: Math.min(99, (p.unreadCommentCount || 0) + 1),
              lastRefreshedAt: now,
            }
          : p,
      );

      newNotifications.push({
        id: `notif_cm_${latestTurn.id}_${now}`,
        kind: 'post_comment',
        senderName: mentioned.name,
        senderHandle: mentioned.handle,
        preview: commentText.slice(0, 120),
        targetId: targetPost.id,
        targetTitle: targetPost.content.slice(0, 48),
        read: false,
        createdAt: now,
        storyDateLabel: stamp.dateLabel,
      });
    }
  }

  if (newNotifications.length === 0) {
    return { nextPhone: phone, changed: false, newNotifications: [] };
  }

  return {
    nextPhone: {
      ...phone,
      contacts: nextContacts,
      dmThreads: nextDmThreads,
      posts: nextPosts,
      phoneNotifications: [
        ...newNotifications,
        ...(phone.phoneNotifications || []),
      ].slice(0, 40),
      processedPhoneActivityTurnIds: [
        ...processedIds,
        latestTurn.id,
      ].slice(-60),
      stateRevision: (phone.stateRevision || 0) + 1,
    },
    changed: true,
    newNotifications,
  };
}

export function markPostCommentsAsRead(
  phone: ShowbizPhoneState,
  postId?: string,
): ShowbizPhoneState {
  const nextPosts = (phone.posts || []).map((p) => {
    if (!p.unreadCommentCount) return p;
    if (postId && p.id !== postId) return p;
    return { ...p, unreadCommentCount: undefined };
  });
  const nextNotifs = (phone.phoneNotifications || []).map((n) => {
    if (n.kind !== 'post_comment' || n.read) return n;
    if (postId && n.targetId !== postId) return n;
    return { ...n, read: true };
  });
  return {
    ...phone,
    posts: nextPosts,
    phoneNotifications: nextNotifs,
  };
}

export function markAllPhoneNotificationsAsRead(
  phone: ShowbizPhoneState,
): ShowbizPhoneState {
  return {
    ...phone,
    contacts: (phone.contacts || []).map((c) =>
      c.unreadCount ? { ...c, unreadCount: undefined } : c,
    ),
    groups: (phone.groups || []).map((g) =>
      g.unreadCount ? { ...g, unreadCount: undefined } : g,
    ),
    posts: (phone.posts || []).map((p) =>
      p.unreadCommentCount ? { ...p, unreadCommentCount: undefined } : p,
    ),
    phoneNotifications: (phone.phoneNotifications || []).map((n) =>
      n.read ? n : { ...n, read: true },
    ),
  };
}
