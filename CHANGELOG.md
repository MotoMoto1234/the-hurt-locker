# Changelog

## 2.3.1 — Midi Next compatibility

- Enabled The Hurt Locker with Midi Next 14.20 while retaining support for Midi-QOL 14.7.2 and later 14.7 patches.
- Turn tracking uses Midi Next’s completion points when available and the original Midi-QOL hooks on 14.7. A single activity still counts once.

## 2.3.0 — Turn tracking and exclusive cards

- Corrected the V14 update URL in the 2.3.0 release files. Setup now checks the V14 branch for updates and downloads the ZIP for the advertised version.

- Added the V13 1.4.0 turn tracker with a one-action counter, measured movement, bonus actions, reactions, hover details and manual corrections.
- Added a combatant picker and in-memory sync for owners and GMs. Tracking starts enabled and excludes DMG Cleave by default.
- Added the V13 1.3.0 chat options for GM damage, player damage and eligible recharge rolls. All three start off. Turning a category back off restores its chat history.
- Kept V14’s native damage controls, source links, theme support and character turn-start recharge. Added the bundled crosshairs icon and updated recharge help.
- Restart the world and reload clients after updating to enable the module socket.

## 2.2.3 — Carolingian UI hotfix

- Damage cards in the locker keep their background and text colors when Carolingian UI styles the chat log. This includes whispered and blind cards.

## 2.2.2 — Dark mode and chat buttons

- Damage cards follow Foundry’s application theme. Dark mode uses charcoal cards with brighter HP icons, healing totals, and damage controls.
- Gold Font Awesome Free crosshairs now sit inside a larger button on damage and recharge entries.

## 2.2.1 — Jump to newer chat cards

- Crosshairs can page forward to a newer card when Chat Log Prune has trimmed the bottom of the sidebar or chat popout. Active chat filters still apply.

## 2.2.0 — Jump to source card

- Added a crosshairs button to damage and recharge entries. It opens the visible source card in the sidebar or chat popout and highlights it in amber. Damage entries fall back to the damage message when its originating activity is unavailable.

## 2.1.0 — Player locker and combat recharge

- Players can open The Hurt Locker from chat or with Alt+H. The window opens when combat starts and closes when the last running encounter ends or resets. Each client retains its own window preferences.
- Players see the native damage cards Midi-QOL shares with them and chat-visible recharge rolls for actors they own. The player recharge feed defaults on. GMs retain their existing recharge display preference.
- Spent d6 Recharge uses refill when an actor joins encounter setup and again at combat start if spent. This covers item and activity charges on combatants, including player-owned NPCs and unlinked token actors.
- Characters gain automatic turn-start recharge using dnd5e’s NPC auto-recharge setting. The active GM rolls through the native item or activity. NPCs continue through dnd5e’s own recovery path.

## 2.0.0 — Foundry V14 prerelease

- Updated the manifest and stylesheet declaration for Foundry 14.371, dnd5e 6.1.2, and Midi-QOL 14.7.2.
- Fixed missing damage cards. The GM window accepts both GM whispers and Midi-QOL’s shared damage messages and renders the native GM controls once per message.
- Fixed missing NPC recharge results. The locker reads dnd5e’s item and activity recharge messages, including the saved item name on messages posted before the module was enabled.
- Updated the vault button to follow Foundry’s chat input between the sidebar and chat popout. Locker cards request the native renderer with chat-management controls disabled.
- Packaged the V14 prerelease with a version-specific install manifest.

## 1.1.0

- Added an optional per-client setting to show compact NPC recharge results with the item name, outcome, and roll total.
- Reduced damage card height by replacing the header with a small timestamp and keeping the target rows expanded.

## 1.0.1

- Added a default-on, per-client setting to open the GM window when combat starts and close it when the last running encounter ends or resets.
- Observe confirmed combat changes on every GM client, including changes initiated by another GM.
- Preserve manual control during combat; ordinary turn and round changes do not reopen the window.
- Serialize window changes so combat ending during an in-progress opening still closes the window.

## 1.0 - First public release (1.0.0)

- GM-only damage-card window with chat toggle and rebindable Alt+H shortcut.
- Configurable 3-10 card limit, saved position and size, and open-state restoration.
- Bounded incremental rendering, grouped updates, and safe asynchronous close/update handling.
- Native Midi-QOL apply, undo, and multiplier controls.
- Stay at the top on arrivals and updates when already there, without forcing readers back from older cards.
- Compact 24-pixel sender avatars and normal title-bar minimization/restoration.
- Dark steel and brass framing without custom animation or blur.

Includes all fixes from local development builds 1.0.1-1.0.3. Public versioning starts at 1.0.0.
