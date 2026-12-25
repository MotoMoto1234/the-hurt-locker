# The Hurt Locker

[![The Hurt Locker 1.4.0](https://img.shields.io/badge/The%20Hurt%20Locker-1.4.0-435D8C?style=for-the-badge)](https://github.com/MotoMoto1234/the-hurt-locker/releases/tag/v1.4.0)
[![Foundry VTT 13.351](https://img.shields.io/badge/Foundry%20VTT-13.351-287D3C?style=for-the-badge&logo=foundryvirtualtabletop&logoColor=white)](#compatibility-and-behavior)
[![D&D 5e 5.2.5](https://img.shields.io/badge/D%26D%205e-5.2.5-A12635?style=for-the-badge&logo=dungeonsanddragons&logoColor=white)](#compatibility-and-behavior)
[![Midi-QOL 13.0.74](https://img.shields.io/badge/Midi--QOL-13.0.74-684785?style=for-the-badge)](#compatibility-and-behavior)

[![Buy me a coffee on Ko-fi](https://img.shields.io/badge/Buy%20me%20a%20coffee-FF5E5B?style=for-the-badge&logo=kofi&logoColor=white)](https://ko-fi.com/motomoto0295)

> [!IMPORTANT]
> **My release-testing pledge**  
> I test every build in my live Foundry games before releasing it. Hotfixes are the only exception. This pledge applies to all of my Foundry modules.

A floating window for tracking combat turns, Midi-QOL damage cards and recharge rolls. Each viewer sees the cards shared with them. Version **1.4.0**. The module ID is **the-hurt-locker**.

## Install and use

Install through Foundry Setup using this Manifest URL:

```
https://raw.githubusercontent.com/MotoMoto1234/the-hurt-locker/main/module.json
```

Or install manually:

1. Extract the release ZIP into your Foundry user-data `Data/modules` directory. The result should be `Data/modules/the-hurt-locker/module.json`.
2. Enable **The Hurt Locker** in Manage Modules alongside Midi-QOL, then reload.
3. Click the vault button beside the chat controls, or press **Alt+H**. Rebind it in Configure Controls → The Hurt Locker if that shortcut is already used.
4. Set **Keep** to 3–10 cards (default: 5). This is also available in module settings.

**Automatically open and close with combat** is enabled by default in module settings, separately for each client. Your window opens when an encounter starts and closes when the last running encounter ends or resets to round zero. Ordinary turns do not reopen a manually closed window. Disable the setting to use only manual controls.

**Show PC and NPC recharge cards** starts enabled for players and disabled for GMs. Existing client preferences take precedence. Players see chat-visible recharge rolls for actors they own, including unlinked NPCs. The item name, outcome, and roll total share the same **Keep** limit as damage cards.

The active GM refills spent Recharge uses when combatants join encounter setup and again at encounter start. The Hurt Locker extends dnd5e’s **Configure Combat → NPCs → Recharge Abilities** setting to PC items and activities at the start of each PC’s turn. Chat mode posts rolls, silent mode applies them quietly, and off leaves recharge manual. These mechanics work with the window closed.

### Turn tracker

The GM can toggle **Track combat turns** in module settings. It starts enabled. During combat, a strip above the cards shows the selected combatant in the encounter you are viewing.

- GMs follow the current combatant. Players follow their own combatants and keep the last selection through other creatures’ turns. Select an owned token or use the name dropdown to switch. The dropdown appears when there are multiple choices. Its dots show movement, action, bonus action and reaction in that order.
- **Attacks or Actions this turn** counts each activity with an activation cost of one action on the combatant’s turn. Two separate weapon uses count twice, including misses. A single use with multiple targets counts once. The counter does not calculate an attack limit. **Items excluded from turn tracking** accepts comma-separated exact item names and defaults to `DMG Cleave`.
- The movement light shows distance traveled on the combatant’s turn in scene units. It uses Foundry’s measured path. Forced movement can count if Foundry measures it. The tracker does not determine remaining speed.
- Hover over Action, Bonus or Reaction for the items that lit that box. Reactions can light up during another creature’s turn. Each combatant resets at the start of its own turn. Item history retains the latest 32 uses per light.
- Use **−** and **+** to correct the count. Click a light to mark or clear it independently. Clearing a light clears its item list or distance. Corrections only change the tracker. They never refund uses, undo rolls or change Midi-QOL enforcement.

Tracking continues with the locker closed. The tracker creates no Active Effects and writes no turn data to Foundry documents. The active GM synchronizes each combatant with GMs and owners only. A reconnecting player can retrieve current data from the GM. A reloading GM can recover entries still held by connected owners or another GM. Without a GM, tracking stays local. Data is lost when all clients holding it reload, when an encounter ends or when tracking is disabled.

### Exclusive cards

In **Configure Settings → The Hurt Locker**, the GM can independently move GM damage results, player damage results and recharge rolls out of chat. All three options start off. The GM setting covers the GM result. Midi-QOL still decides whether GMs also see the separate player copy. Recharge routing applies only when the viewer has enabled **Show PC and NPC recharge cards** and the roll qualifies for their locker.

These settings apply to existing history and new cards, even when the window is closed. Routed cards skip the normal chat notification, including its sound. Open the locker to see the most recent **Keep** cards. For older results, turn off the corresponding setting and browse chat normally. No messages are deleted. When a page of routed cards leaves too little content to scroll, use **Load older messages** to request another batch.

Click a card’s crosshairs to reveal its source in the open chat popout or sidebar. A two-second amber highlight marks the destination. When the result remains in chat, damage cards without a visible recorded source lead to the damage result itself and recharge cards lead to their original roll. Exclusive cards only show crosshairs for an available source. Chat Log Prune users can jump in either direction within the current filter.

Move and resize the window normally. Position, dimensions, card limit, and whether it was open are remembered on this client. An open window returns after reloading. Closing it stops all card rendering and releases its card DOM; reopening loads the latest matching messages. The normal Foundry minimize control is also available, but minimizing does not stop updates; use the toggle or close button to do that.

Cards are ordered newest first. Midi-QOL controls which damage cards exist. GMs see the GM result. Players see the separate result created by Midi-QOL’s player damage card setting. Existing stored cards of the current Midi-QOL damage-message type can populate the window immediately. Legacy HTML-only cards from older Midi-QOL versions are deliberately excluded.

When already at the top (within 2 pixels), new or updated cards keep the view at the top. Browser scroll anchoring is disabled there so delayed content growth does not move the view away. When reading farther down, the module does not force a scroll; normal browser anchoring applies, subject to cards being replaced or removed by the limit.

The API `game.modules.get("the-hurt-locker").api.toggle()` is available to GMs and players.

## Performance design

- The window uses ApplicationV2. Chat Log Prune retains control of paging, pruning and filters.
- For exclusive cards, libWrapper returns an empty, zero-height message element with the original ID to the chat log. This skips chat card rendering and avoids Prune’s inline hidden-card fill pass. Opening and closing the locker leave chat alone.
- At most 3–10 connected card elements; no hidden backlog of rendered messages.
- One backwards pass over message data on opening, refilling after a retained card disappears, or changing the limit. Ordinary chat traffic does not rescan history.
- Creation and updates filter message metadata first. Relevant bursts coalesce over 75 ms. Only new or changed cards render; unaffected nodes remain in place.
- Rendering is serialized and stale asynchronous results are discarded on changes or closing. Detached replacement elements are assembled before the DOM update.
- Each card batch reads the scroll position once before changing the list. Crosshair navigation pages chat history on demand.
- Damage actions use Midi-QOL’s native controls. New recharge messages retain the item name. New workflow damage cards retain the originating chat message ID when Midi-QOL supplies it.

Rendering a damage card still invokes Foundry/system/module render hooks. A busy module stack or a card with many targets can therefore have a cost even with a small cap. These bounds control this module's workload; they do not eliminate all browser reflow or third-party hook work.

## Compatibility and behavior

The V13 build targets Foundry **13.351**, dnd5e **5.2.5**, and Midi-QOL **13.0.74**. It uses **libWrapper** to serialize character and native combat recovery per actor. Chat Log Prune **1.1.10** is optional.

The module renders damage cards using Foundry's message renderer, allowing dnd5e's damage-message model to attach Midi-QOL's apply, undo, and multiplier handlers. It does not manually attach a second set of damage handlers or forward clicks into the main chat. The original chat remains intact, and DOM pruning in the main chat does not remove cards here. Actual message deletion does remove/refill cards here.

Damage cards in The Hurt Locker show a small timestamp above the expanded target rows. The sender and whisper header and the HP status heading are omitted from this view.

**Native feedback limitation:** Midi-QOL updates apply/undo highlighting and some damage display directly in the clicked card's DOM. Those visual changes are not saved to the ChatMessage, so two rendered copies do not automatically share that feedback, and reopening can restore the original presentation. ChatMessage document updates do refresh the corresponding card. This module does not introduce global DOM observers or replace Midi-QOL's damage implementation to synchronize local feedback.

The window omits the original message delete and dismiss controls. Turn off exclusive display to manage the original messages in chat. Modules relying on chat render hooks for side effects may behave differently for routed cards, especially recharge rolls, which use a compact custom view.

The chat jump button uses [Crosshairs](https://github.com/FortAwesome/Font-Awesome/blob/7.0.1/svgs/solid/crosshairs.svg) from Font Awesome Free 7.0.1 by Fonticons, Inc., under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The SVG viewBox is fitted to the icon.

## Validation

The workspace includes feed and combat regression tests and a two-client browser suite for the disposable V13 world. The live suite checks native damage controls, permissions, recharge and chat history navigation.

