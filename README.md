# ZolaRK Lite (jinsb 2.0.1+)

Lightweight pure-logic **Zalo** (`vn.com.vng.zingalo`) tweak plugin and online source for **[jinsb 2.0.1+](https://github.com/34306/jinsb)**.

- **Target App**: Zalo (`vn.com.vng.zingalo`, iOS)
- **Supported Framework**: jinsb `2.0.1` / `2.0.2`+ (App Engine)

## Add Source in jinsb (One-Tap Install & Updates)

Open **jinsb** → **Sources** → **`+` (Add a source)**, and paste:

```text
https://raw.githubusercontent.com/FadedRK/ZolaRK-Lite/main/repo.json
```

*(You can also paste the directory URL `https://raw.githubusercontent.com/FadedRK/ZolaRK-Lite/main` — jinsb automatically resolves `repo.json`.)*

Then tap **GET** on **ZolaRK Lite**, switch to the **Apps** tab, select **Zalo**, and tap **Inject**.

## Features (Hot-Switchable in jinsb Settings)

| Switch | Default | Description |
|---|:-:|---|
| **Anti-Recall (Text & Media)** (`antiRecall`) | On | Prevents Zalo from overwriting recalled messages, wiping quoted reply previews, deleting cached recalled files, or swapping live bubbles in open chats |
| **Block Read Receipts (Seen)** (`blockSeen`) | Off | Drops outgoing single & group read-receipt (Seen ACK) packets |
| **Block Delivery Receipts** (`blockDelivery`) | Off | Drops outgoing delivery-receipt (Delivered ACK) packets |
| **Hide Typing Indicator** (`hideTyping`) | Off | Suppresses typing & voice-recording status indicators |
| **View Stories Anonymously** (`anonymousStory`) | Off | Blocks server-side story view reporting while keeping local playback intact |
| **Block Ads (Inbox, Diary & Stories)** (`noads`) | On | Blocks Inbox, Diary/Timeline, and Story ad slots & filters promoted feed items |
| **Hide zCloud & Promo Banners** (`hideBanners`) | On | Hides zCloud setup/migration/warning banners and the MediaBox red dot in Inbox |

## Architecture Notes

- Uses jinsb 2.0 native `always()` and `filter()` (`NSPredicate`) for all socket, database, and background-thread hooks (zero IPC overhead, safe across all threads).
- Uses main-thread `hook()` only for live UI preservation (`BaseChatTVC`) and timeline ad classification (`ZATimelineBaseDataSource`), wrapped in `try/catch` guards.
- All settings are managed natively by jinsb via `package.json` (`prefs`) with live hot-reloading (`onPrefs`).

## Repository Layout

```text
ZolaRK-Lite/
├── ZolaRKLite/
│   ├── package.json         # jinsb 2.0 tweak manifest & preference switches
│   └── tweak.js             # JavaScript-ObjC tweak implementation
├── source.json              # Source metadata
├── repo.json                # jinsb 2.0 source index (auto-generated)
├── packages/                # Built package JSON payloads referenced by repo.json
└── build_source.py          # Rebuild repo.json & SHA-256 checksums after edits
```

To rebuild the source index after editing `ZolaRKLite/`:

```bash
python3 build_source.py
```

## License

MIT License. See [LICENSE](LICENSE).
