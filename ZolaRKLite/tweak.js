// ZolaRK Lite - runs in the Zalo app ("app": "vn.com.vng.zingalo" in package.json).
// Adapted from ZolaRK core pure-logic Objective-C hooks for the jinsb 2.0 App Engine.
//
// Threading model in jinsb 2.0 (see jinsb/Hook.m & jinsb/Script.m):
//   - always(cls, sel, 0|1) and filter(cls, sel, argIdx, predicate) execute natively in Zalo
//     on EVERY thread (main, socket, DB, background queues) with zero IPC overhead.
//   - hook(cls, sel, fn) executes only when Zalo invokes the selector on its main thread.

// 1. Thread-safe constant IMP replacements: always(class, selector, 0 or 1).
//    Prefix "+" targets a class method; no prefix targets an instance method.
const groups = {
  // Prevent Zalo from overwriting recalled text/reply content or deleting cached recalled files.
  antiRecall: [
    ["+UndoChatProcessor", "updateUndoMessageContent:", 0],
    ["+UndoChatProcessor", "updateUndoForReplyMessageWithOriginalMessageEntity:", 0],
    ["+ALFileTableItemCell", "deleteFileForChat:", 0],
  ],

  // Drop outgoing read-receipt (Seen ACK) packets on socket & seen-manager queues.
  blockSeen: [
    ["+ChatSocketCmdHelper", "sendSeenChatACK:withSubCommandType:", 0],
    ["+ChatSocketCmdHelper", "sendSeenGroupChatACKByData:withSubCommandType:", 0],
    ["ChatSendSeenDataManager", "_sendSeenMessageWithSeenData:messageType:", 0],
    ["ChatSendSeenDataManager", "sendSeenWithChatEntity:", 0],
    ["ChatSendSeenDataManager", "sendSeenServer", 0],
    ["ChatSendSeenDataManager", "forceSendSeenServer", 0],
    ["ChatSendSeenDataManager", "sendSeenLastMessageWithThreadIds:withMessageType:", 0],
  ],

  // Drop outgoing delivery-receipt (Delivered ACK) packets (includes combined delivered/seen helpers).
  blockDelivery: [
    ["+ChatSocketCmdHelper", "sendSingleChatDeliveredMessages:isSeen:", 0],
    ["+ChatSocketCmdHelper", "sendGroupChatDeliveredMessages:isSeen:", 0],
    ["+ChatSocketCmdHelper", "sendE2eeSingleChatDeliveredMessages:isSeen:", 0],
    ["+ChatSocketCmdHelper", "sendE2eeGroupChatDeliveredMessages:isSeen:", 0],
    ["+ChatSocketCmdHelper", "sendChatDeliveredMessages:isSeen:commandType:", 0],
    ["+ChatSocketCmdHelper", "sendDeliveredMessageACKByData:withSubCommandType:", 0],
    ["+ChatSocketCmdHelper", "sendDeliveredGroupMessageACKByData:withSubCommandType:", 0],
    ["+ChatSocketCmdHelper", "sendE2eeDeliveredMessageACKByData:subCommandType:", 0],
    ["+ChatSocketCmdHelper", "sendE2eeDeliveredGroupMessageACKByData:subCommandType:", 0],
    ["+ChatSocketCmdHelper", "_sendDeliveredMessageACKByData:commandType:subCommandType:", 0],
    ["+ChatSocketCmdHelper", "_sendDeliveredGroupMessageACKByData:commandType:subCommandType:", 0],
    ["+ChatSocketCmdHelper", "sendOthersDeliveredMessages:withCommandType:withSubCommandType:", 0],
  ],

  // Suppress typing status packets (text & voice recording indicators).
  hideTyping: [
    ["+ChatSocketCmdHelper", "sendStatusTyping:withCommand:withSubCommand:withDestType:withGlobalMessageId:", 0],
    ["ChatDataManager", "sendTypingWithType:toUserId:messageType:isE2eeChat:", 0],
    ["BaseChatTVC", "sendTypingWithVoiceBoardType:", 0],
  ],

  // Block server-side story view reporting while keeping local story playback intact.
  anonymousStory: [
    ["+SingleRequestManager", "increaseStoryView:success:failure:", 0],
    ["+SingleRequestManager", "increaseStoryView2:success:failure:", 0],
    ["StoryRequestController", "increaseStoryView:completion:", 0],
    ["RetryRequestManager", "sendRequestIncreaseStoryView:ofUser:fromSrc:", 0],
    ["StorySeenManager", "didRequestSeenStory:", 0],
  ],

  // Block Inbox, Diary/Timeline, and Story ad slots & prefetchers.
  noads: [
    // Inbox ads
    ["InboxDataManager", "checkPullZinstantAdsPromotion", 0],
    ["InboxDataManager", "_pullInboxAdsFromServer", 0],
    ["InboxDataManager", "pullRequestZinstantInboxAdsData", 0],
    ["InboxDataManager", "handleAdsReceive:", 0],
    ["InboxDataManager", "createHistoryWithAdsData:", 0],
    ["InboxTabDataService", "_insertAdsDict:forItems:", 0],
    ["MediaboxListDataService", "fetchOAAdsMediaBox", 0],
    // Diary / Timeline ads
    ["TimelineState", "adsFeeds", 0],
    ["TimelineState", "setAdsFeeds:", 0],
    ["TimelineState", "bannerFeeds", 0],
    ["TimelineState", "setBannerFeeds:", 0],
    ["FeedDataReceive", "suggestionFeeds", 0],
    ["FeedDataReceive", "shouldReplaceSuggestion", 0],
    ["ZASFeedAdPreloadManager", "preloadFeedAdEntities:", 0],
    ["ZASFeedAdPreloadManager", "preloadFeedAdEntity:", 0],
    ["+SocialFeatureSetting", "maxAdsShow", 0],
    ["+SocialFeatureSetting", "enableStoryAds", 0],
    // Story ads
    ["+StoryAdsManager", "getStoryAdsMemory", 0],
    ["StoryAdsManager", "storyAds", 0],
    ["StoryAdsManager", "setStoryAds:", 0],
    ["UXStoryPresentData", "storyAds", 0],
    ["UXStoryPresentData", "setStoryAds:", 0],
    ["UXStoryMediaService", "_loadAds:", 0],
    ["+IMRequestController", "storyAdsWithDict:", 0],
  ],

  // Hide zCloud setup/migration/warning banners & MediaBox red dot in Inbox.
  hideBanners: [
    ["+InboxDataManager", "_canShowReddotMediaBoxWithInboxEntity:", 0],
    ["InboxViewController", "_shouldShowBannerConnectCloud", 0],
    ["InboxViewController", "_shouldShowBannerUndoneSetupCloud", 0],
    ["InboxViewController", "_shouldShowBannerLockCloud", 0],
    ["InboxViewController", "_shouldShowBannerMigrateMsg", 0],
    ["InboxViewController", "_shouldShowBannerMigrateMsgFlowType:", 0],
    ["InboxViewController", "_shouldShowBannerGP", 0],
    ["InboxViewController", "_shouldShowWarningZCloudLock", 0],
    ["InboxViewController", "_showBannerConnectCloud:animated:", 0],
    ["InboxViewController", "_showBannerUndoneSetupCloud:animated:", 0],
    ["InboxViewController", "_showBannerLockCloud:animated:", 0],
    ["InboxViewController", "_showGPBannerView:", 0],
    ["InboxViewController", "_cmUpdateBannerWithModel:", 0],
    ["InboxViewController", "_showBannerRemindPK", 0],
    ["ZCloudInboxUIProvider", "showInboxBannerWithModel:", 0],
    ["ZCloudInboxUIProvider", "_showInboxBannerWithModel:", 0],
  ],
};

const switches = {};
for (const key in groups) {
  switches[key] = groups[key].map(([c, sel, val]) => always(c, sel, val));
}

// 2. Thread-safe NSPredicate array filtering for Inbox ad cells (safe against KVC crashes by checking description).
const noInboxAd = 'NOT (SELF.description BEGINSWITH "<UXInboxZinstantCellItem:" OR SELF.description BEGINSWITH "<UXInboxZinstantLayoutCellItem:")';
switches.noads.push(
  filter("InboxSectionData", "initWithItems:sectionType:header:footer:numberToShow:filterType:", 0, noInboxAd),
  filter("InboxSectionData", "updateItems:", 0, noInboxAd)
);

// 3. Main-thread hooks for live UI preservation & dynamic classification.

// Keep live chat cell on screen when a recall event arrives in an open conversation.
hook("BaseChatTVC", "provider:didUndoItem:replaceByNewItem:", (self, orig, provider, oldItem, newItem) => {
  try {
    if (pref("antiRecall")) {
      let msgId = "";
      try {
        let entity = null;
        if (oldItem && oldItem.respondsToSelector_("chatEntity")) entity = oldItem.chatEntity();
        if (!entity && newItem && newItem.respondsToSelector_("chatEntity")) entity = newItem.chatEntity();
        if (entity && entity.respondsToSelector_("messageId")) {
          msgId = String(entity.messageId() || "");
        }
      } catch (e) {}
      log("[AntiRecall] preserved live message in BaseChatTVC" + (msgId ? " msgId=" + msgId : ""));
      return;
    }
  } catch (e) {
    log("[AntiRecall] hook error: " + e);
  }
  orig(provider, oldItem, newItem);
});

// Filter remaining ad / sponsored / suggested posts in the Diary (Timeline) data source.
const feedCapsCache = {};
const adFeedClasses = {
  SuggestedFeedItem: true,
  HGroupSuggestedFeedItem: true,
  OAAdsEntity: true,
  PhotoAdsEntity: true,
};

function capsForFeedObject(obj) {
  const name = String(obj.class());
  let caps = feedCapsCache[name];
  if (!caps) {
    caps = feedCapsCache[name] = {
      isAdClass: !!adFeedClasses[name],
      hasFeedEntity: !!obj.respondsToSelector_("feedEntity"),
      isSuggestionFeed: !!obj.respondsToSelector_("isSuggestionFeed"),
      isBannerFeed: !!obj.respondsToSelector_("isBannerFeed"),
      zinsAdsType: !!obj.respondsToSelector_("_zinsAdsMediaType"),
    };
  }
  return caps;
}

function isAdFeedObject(feedObj) {
  if (!feedObj) return false;
  try {
    let entity = feedObj;
    let caps = capsForFeedObject(entity);
    if (caps.isAdClass) return true;

    if (caps.hasFeedEntity) {
      const inner = entity.feedEntity();
      if (inner) {
        entity = inner;
        caps = capsForFeedObject(entity);
        if (caps.isAdClass) return true;
      }
    }

    if (caps.isSuggestionFeed && entity.isSuggestionFeed()) return true;
    if (caps.isBannerFeed && entity.isBannerFeed()) return true;
    if (caps.zinsAdsType && Number(entity._zinsAdsMediaType()) > 0) return true;
  } catch (e) {
    return false;
  }
  return false;
}

hook("ZATimelineBaseDataSource", "_isHiddenFeed:", (self, orig, feed) => {
  try {
    if (orig(feed)) return true;
    if (pref("noads") && isAdFeedObject(feed)) {
      log("[AdBlock] hid sponsored/suggested timeline feed");
      return true;
    }
    return false;
  } catch (e) {
    log("[AdBlock] _isHiddenFeed error: " + e);
    return orig(feed);
  }
});

// 4. Hot-reload switch application & live Inbox refresh.
let lastNoads = null;
let lastBanners = null;

function refreshInboxIfPossible(removeOldAds) {
  try {
    const Mgr = cls("InboxDataManager");
    if (!Mgr || !Mgr.respondsToSelector_("sharedInboxDataManager")) return;
    const mgr = Mgr.sharedInboxDataManager();
    if (!mgr) return;
    if (removeOldAds && mgr.respondsToSelector_("processRemoveAllOldAds")) {
      mgr.processRemoveAllOldAds();
    }
    if (mgr.respondsToSelector_("forceReloadInbox")) {
      mgr.forceReloadInbox();
    }
  } catch (e) {
    log("[Refresh] Inbox reload skipped: " + e);
  }
}

function apply() {
  const active = [];
  for (const key in switches) {
    const on = !!pref(key);
    for (const turn of switches[key]) {
      try { turn(on); } catch (e) { log("[Apply] toggle failed for " + key + ": " + e); }
    }
    if (on) active.push(key);
  }

  const curNoads = !!pref("noads");
  const curBanners = !!pref("hideBanners");
  if ((lastNoads !== null && curNoads !== lastNoads) || (lastBanners !== null && curBanners !== lastBanners)) {
    refreshInboxIfPossible(curNoads);
  }
  lastNoads = curNoads;
  lastBanners = curBanners;

  log("active: " + (active.length ? active.join(", ") : "none"));
}

apply();
onPrefs(apply);
onSwitch(on => log("master switch -> " + (on ? "ON" : "OFF")));
