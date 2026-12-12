# The Hurt Locker

[![The Hurt Locker 2.2.3](https://img.shields.io/badge/The%20Hurt%20Locker-2.2.3-435D8C?style=for-the-badge)](https://github.com/MotoMoto1234/the-hurt-locker/releases/tag/v2.2.3)
[![Foundry VTT 14.371](https://img.shields.io/badge/Foundry%20VTT-14.371-287D3C?style=for-the-badge&logo=foundryvirtualtabletop&logoColor=white)](#compatibility-and-behavior)
[![D&D 5e 6.1.2](https://img.shields.io/badge/D%26D%205e-6.1.2-A12635?style=for-the-badge&logo=dungeonsanddragons&logoColor=white)](#compatibility-and-behavior)
[![Midi-QOL 14.7.2](https://img.shields.io/badge/Midi--QOL-14.7.2-684785?style=for-the-badge)](#compatibility-and-behavior)

[![Buy me a coffee on Ko-fi](https://img.shields.io/badge/Buy%20me%20a%20coffee-FF5E5B?style=for-the-badge&logo=kofi&logoColor=white)](https://ko-fi.com/motomoto0295)

> [!IMPORTANT]
> **My release-testing pledge**  
> I test every build in my live Foundry games before releasing it. Hotfixes are the only exception. This pledge applies to all of my Foundry modules.

A floating damage and recharge window for GMs and players. V14 prerelease **2.2.3**. The module ID is **the-hurt-locker**.

## Install and use

Use this version-specific manifest in Foundry Setup.

```
https://github.com/MotoMoto1234/the-hurt-locker/releases/download/v2.2.3/module.json
```

Or install manually:

1. Extract the release ZIP into your Foundry user-data `Data/modules` directory. The result should be `Data/modules/the-hurt-locker/module.json`.
2. Enable **The Hurt Locker** in Manage Modules alongside Midi-QOL, then reload.
3. Click the vault button beside the chat controls, or press **Alt+H**. Rebind it in Configure Controls → The Hurt Locker if that shortcut is already used.
4. Set **Keep** to 3–10 cards (default: 5). This is also available in module settings.

**Automatically open and close with combat** is enabled by default in module settings, separately for each client. Each user's window opens when an encounter starts and closes when the last running encounter ends or resets to round zero. Ordinary turns do not reopen a manually closed window. Disable the setting to use only manual controls.

**Include recharge cards** shows the item name, outcome, and roll total. It defaults on for players and off for GMs. Players see only chat-visible recharge rolls from actors they own, including controlled NPCs. GMs can see recharge rolls for any actor where the message content is visible. Recharge and damage cards share the **Keep** limit.

**Encounter recharge** runs on the active GM. Adding an actor during encounter setup or starting the encounter restores spent item and activity uses with a d6 Recharge recovery profile. This includes unlinked token actors and player-owned NPCs. Normal turns and additions to a running encounter do not trigger this refill.

**Turn-start recharge** extends dnd5e’s NPC auto-recharge setting to characters. Choose the system’s post-to-chat mode for visible rolls, silent mode for automatic rolls without cards, or off for manual rolls. The encounter refill is independent of that setting.

Move and resize the window normally. Position, dimensions, card limit, and whether it was open are remembered on this client. An open window returns after reloading. Closing it stops all card rendering and releases its card DOM; reopening loads the latest matching messages. The normal Foundry minimize control is also available, but minimizing does not stop updates; use the toggle or close button to do that.

Cards are ordered newest first. Use the crosshairs on a locker entry to show its source in chat. Damage entries jump to the originating attack or activity when visible, with the damage card as a fallback. Recharge entries jump to their original roll. The destination glows amber for two seconds. Configure Midi-QOL to create damage cards and enable its player damage view to share results with players. The player window uses Midi-QOL’s player template and Foundry’s message visibility rules. Existing stored cards of the current Midi-QOL damage-message type can populate the window immediately. Legacy HTML-only cards from older Midi-QOL versions are deliberately excluded.

When already at the top (within 2 pixels), new or updated cards keep the view at the top. Browser scroll anchoring is disabled there so delayed content growth does not move the view away. When reading farther down, the module does not force a scroll; normal browser anchoring applies, subject to cards being replaced or removed by the limit.

The API `game.modules.get("the-hurt-locker").api.toggle()` toggles the current user's window.

## Performance design

- A separate ApplicationV2, not a second ChatLog and not a replacement for `CONFIG.ui.chat`.
- At most 3–10 connected card elements; no hidden backlog of rendered messages.
- One backwards pass over message data on opening, refilling after a retained card disappears, or changing the limit. Ordinary chat traffic does not rescan history.
- Creation and updates filter message metadata first. Relevant bursts coalesce over 75 ms. Only new or changed cards render; unaffected nodes remain in place.
- Rendering is serialized and stale asynchronous results are discarded on changes or closing. Detached replacement elements are assembled before the DOM update.
- Feed updates use no polling or MutationObserver. Only a user-requested jump searches the active chat log and loads chat history in the direction of the target when needed. Each card batch reads the scroll position once before DOM changes and resets it only if already at the top; it does not measure individual card heights. The fixed-size window has a separately scrolling area with layout containment.
- New recharge messages store the item name as chat metadata when dnd5e creates the message. The feed reads existing chat documents. An explicit jump to an older card uses Foundry’s native chat history loader. Damage actions are Midi-QOL's native controls.

Rendering a damage card still invokes Foundry/system/module render hooks. A busy module stack or a card with many targets can therefore have a cost even with a small cap. These bounds control this module's workload; they do not eliminate all browser reflow or third-party hook work.

## Compatibility and behavior

The V14 prerelease targets Foundry **14.371**, dnd5e **6.1.2**, and Midi-QOL **14.7.2**. Midi-QOL can whisper a damage card to GMs or share a single card with a player view. GMs see the full native controls in either case.

The module renders damage cards using Foundry's message renderer, allowing dnd5e's damage-message model to attach Midi-QOL's apply, undo, and multiplier handlers. It does not manually attach a second set of damage handlers or forward clicks into the main chat. The original chat remains intact, and DOM pruning in the main chat does not remove cards here. Actual message deletion does remove/refill cards here.

Damage cards follow Foundry’s application color scheme. Dark mode uses charcoal cards with brighter HP, healing, and control colors. Light mode uses parchment cards. With Carolingian UI enabled, these colors apply inside the locker while the chat log keeps its own theme. A small timestamp appears above the expanded target rows.

**Native feedback limitation:** Midi-QOL updates apply/undo highlighting and some damage display directly in the clicked card's DOM. Those visual changes are not saved to the ChatMessage, so two rendered copies do not automatically share that feedback, and reopening can restore the original presentation. ChatMessage document updates do refresh the corresponding card. This module does not introduce global DOM observers or replace Midi-QOL's damage implementation to synchronize local feedback.

The window omits the original message delete/dismiss controls. Use the regular chat for chat management. It does not add chat history pagination or promise a full set of ChatLog context-menu actions.

## Validation and packaging

See `RELEASE-NOTES.md` for the 2.2.3 changes and test results. To reproduce the packages from the module directory, run:

```
python tools/build_release.py --output ../Releases/the-hurt-locker
```

The builder writes the installable module, source archive, prerelease manifest, release notes and SHA-256 checksums to the version subfolder. See `RELEASE-SETUP.md` for publishing instructions.
