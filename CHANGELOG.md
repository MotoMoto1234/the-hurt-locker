# Changelog

## 1.2.3

- Updated the chat jump buttons on damage and recharge cards to use the bundled Font Awesome Free 7 Crosshairs icon.

## 1.2.2

- Clarified which PC and NPC recharge cards appear in the locker and where the GM controls automatic rolls for both.

## 1.2.1

- Fixed the crosshair icons on damage and recharge cards when Carolingian UI applies a custom font to buttons.

## 1.2.0

- Players can open the locker with the vault button or Alt+H. Midi-QOL’s player cards and visible recharge rolls for owned actors appear in their feed.
- Setup and encounter start restore spent Recharge uses on combatants. Character turns follow the system’s chat, silent or manual recharge mode.
- Crosshairs reveal the source damage activity or original recharge roll. Navigation supports older and newer Chat Log Prune pages, preserves the current filter, and highlights the destination.
- Existing client settings carry forward. This release moves future updates to the V13 branch manifest.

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
