# The Hurt Locker

[![The Hurt Locker 2.3.1](https://img.shields.io/badge/The%20Hurt%20Locker-2.3.1-435D8C?style=for-the-badge)](https://github.com/MotoMoto1234/the-hurt-locker/releases/tag/v2.3.1)
[![Foundry VTT 14.371](https://img.shields.io/badge/Foundry%20VTT-14.371-287D3C?style=for-the-badge&logo=foundryvirtualtabletop&logoColor=white)](#compatibility-and-behavior)
[![D&D 5e 6.1.2](https://img.shields.io/badge/D%26D%205e-6.1.2-A12635?style=for-the-badge&logo=dungeonsanddragons&logoColor=white)](#compatibility-and-behavior)
[![Midi-QOL 14.7](https://img.shields.io/badge/Midi--QOL-14.7-684785?style=for-the-badge)](#compatibility-and-behavior)
[![Midi Next 14.20](https://img.shields.io/badge/Midi%20Next-14.20-684785?style=for-the-badge)](#compatibility-and-behavior)

**The Hurt Locker 2.3.1 for Foundry V14 supports both Midi-QOL 14.7 and Midi Next 14.20.** The same download works with either one. Keep the Midi build you use and enable only that one.

[![Buy me a coffee on Ko-fi](https://img.shields.io/badge/Buy%20me%20a%20coffee-FF5E5B?style=for-the-badge&logo=kofi&logoColor=white)](https://ko-fi.com/motomoto0295)

> [!IMPORTANT]
> **My release-testing pledge**  
> I test every build in my live Foundry games before releasing it. Hotfixes are the only exception. This pledge applies to all of my Foundry modules.

**Take your time reading a damage tooltip. The rest of the table can keep rolling.**

I built The Hurt Locker for my West Marches games. I’d hover over a token on a Midi-QOL damage card, someone would roll, and the card would slide out from under my mouse. I gave those cards their own window. Then my players asked for one too.

The turn tracker shows movement, actions, bonus actions and reactions above the cards. The locker keeps recent damage, healing and recharge results beside the map. Ordinary chat rolls leave the window alone. Hover over a target to read Midi-QOL’s tooltip, correct one creature’s damage after a six-target fireball, or jump back to the spell in chat.

[Install for V14](#get-started) · [Turn tracker](#turn-tracker) · [Exclusive cards](#exclusive-cards) · [Set up damage cards](#set-up-damage-cards) · [How recharge works](#how-recharge-works) · [Still on V13?](https://github.com/MotoMoto1234/the-hurt-locker/releases/tag/v1.4.0)

## Get started

1. In **Foundry Setup → Add-on Modules → Install Module**, search for **The Hurt Locker**. For a direct install, paste this URL into **Manifest URL**.

   ```text
   https://raw.githubusercontent.com/MotoMoto1234/the-hurt-locker/v14-2.0/module.json
   ```

2. In your D&D 5e world, open **Manage Modules**. Enable **Midi-QOL 14.7** or **Midi Next 14.20** along with its dependencies, then enable **The Hurt Locker**.
3. After updating, restart the world and reload connected clients to enable the module socket. Click the **vault** beside the chat controls or press **Alt+H**. You can change the shortcut in **Configure Controls → The Hurt Locker**.

**Updating from 2.3.0?** Click **Update** in Setup. If the version still reads 2.3.0, click **Update** again. Some early installs need the first check to refresh the manifest URL. If Setup still shows an older release, use the direct install URL above once. Future updates follow the V14 branch.

> [!NOTE]
> **GMs, enabling the module also changes recharge behavior.** Spent Recharge abilities refill during encounter setup and at combat start. This works even with the window closed. [See exactly what refills and when.](#how-recharge-works)

## Turn tracker

The GM can toggle **Track combat turns** in module settings. It starts enabled. During combat, a strip above the cards shows the selected combatant in the encounter you are viewing.

- GMs follow the current combatant. Players follow their own combatants and keep the last selection through other creatures’ turns. Select an owned token or use the name dropdown to switch. The dropdown appears when there are multiple choices. Its dots show movement, action, bonus action and reaction in that order.
- **Attacks or Actions this turn** counts each activity with an activation cost of one action on the combatant’s turn. Two separate weapon uses count twice, including misses. A single use with multiple targets counts once. The counter does not calculate an attack limit. **Items excluded from turn tracking** accepts comma-separated exact item names and defaults to `DMG Cleave`.
- The movement light shows distance traveled on the combatant’s turn in scene units. It uses Foundry’s measured path. Forced movement can count if Foundry measures it. The tracker does not determine remaining speed.
- Hover over Action, Bonus or Reaction for the items that lit that box. Reactions can light up during another creature’s turn. Each combatant resets at the start of its own turn. Item history retains the latest 32 uses per light.
- Use **−** and **+** to correct the count. Click a light to mark or clear it independently. Clearing a light clears its item list or distance. Corrections only change the tracker. They never refund uses, undo rolls or change Midi-QOL enforcement.

Tracking continues with the locker closed. The tracker creates no Active Effects and writes no turn data to Foundry documents. The active GM synchronizes each combatant with GMs and owners only. A reconnecting player can retrieve current data from the GM. A reloading GM can recover entries still held by connected owners or another GM. Without a GM, tracking stays local. Data is lost when all clients holding it reload, when an encounter ends or when tracking is disabled.

## Exclusive cards

In **Configure Settings → The Hurt Locker**, the GM can independently move GM damage results, player damage results and recharge rolls out of chat. All three options start off. V14 uses one shared Midi-QOL damage message. The GM and player settings affect each view independently. Recharge routing applies only when the viewer has enabled **Show PC and NPC recharge cards** and the roll qualifies for their locker.

These settings apply to existing history and new cards, even when the window is closed. Routed cards skip the normal chat notification, including its sound. Open the locker to see the most recent **Keep** cards. For older results, turn off the corresponding setting and browse chat normally. No messages are deleted. When a page of routed cards leaves too little content to scroll, use **Load older messages** to request another batch.

## Set up damage cards

The locker shows the cards Midi-QOL creates. The GM can choose how much control to keep and what to share.

| What you want | What to choose in Midi-QOL |
| --- | --- |
| Review damage before applying it | Set **Auto apply damage to target** to **No + damage card**. |
| Apply damage automatically and keep the option to undo it | Choose **Yes + damage card**. |
| Let players see results | Set **Show a player's damage card** to **Show player results**. On 14.7, choose a variant with buttons or NPC results as needed. On Midi Next, choose which results to share and use **Player damage card has apply buttons** separately. |

**GMs** see expanded target rows, HP changes, healing and temporary HP. Use Midi-QOL’s multiplier, apply and undo controls right in the locker. On a multi-target card, you can change one target without redoing everyone else.

**Players** see the player view shared by Midi-QOL. GM whispers stay private. If players only see some results, check whether Midi-QOL is set to show a player card only when rolled and applied damage differ.

**Need the original roll?** Click the gold crosshairs. The locker highlights the attack or activity in the open chat popout or sidebar for two seconds. If the source is missing or private, it looks for the damage result instead. On a recharge card, the crosshairs take you to the roll itself. Exclusive cards only show crosshairs when a visible source remains in chat.

## How recharge works

A dragon spent its breath weapon in the last encounter. When you add it to the next encounter during setup, the active GM’s client restores the spent use. Once the dragon breathes fire again, the normal turn-start recharge rules take over.

| When | What happens |
| --- | --- |
| A combatant joins during setup | Spent item and activity uses with a **Recharge** recovery profile refill. This includes unlinked tokens and player-owned NPCs. |
| Combat starts | The locker checks the combatants again and refills any spent Recharge uses. Adding a combatant after combat starts skips this refill. |
| A character starts a turn | The locker extends the D&D 5e NPC recharge setting to undefeated player characters. D&D 5e continues to handle NPC turns. |

Under **Configure Combat → NPCs → Recharge Abilities**, choose **Recharge and display chat card** to see rolls, **Recharge without creating chat card** for silent rolls, or **Do not recharge automatically** to roll manually. This setting controls turn-start rolls. **Encounter refills still happen in all three modes.**

Turn on **Show PC and NPC recharge cards** to see the item name, die total and whether it recharged. Players start with this on and see chat-visible rolls for actors they own. GMs start with it off and can opt in to visible rolls for all actors. Hiding cards only changes your display.

## Make it fit your table

- **Keep** sets a combined limit of **3–10** damage and recharge cards. The default is **5**. Scroll down to read an older result without being pulled back to the top when a new one arrives.
- **Automatically open and close with combat** is on by default. The window opens at combat start and closes when the last running encounter ends or resets. Close it mid-fight and it stays closed through turn changes.
- **Move, resize or minimize** the window. Each client remembers its layout and open state. Minimize to keep updating, or close to pause card rendering. Reopening loads the latest matching messages.
- **Light and dark themes** follow Foundry’s application colors. With Carolingian UI, the locker keeps its parchment or charcoal cards while chat keeps its own styling.

## Compatibility and behavior

The Hurt Locker targets **Foundry VTT 14.371** and **D&D 5e 6.1.2–6.1.99**. Both Midi builds use the module ID `midi-qol` and require **libWrapper**, **socketlib** and **DAE**.

| Choose one Midi build | Minimum Midi version | Tested Midi version | Minimum DAE version |
| --- | --- | --- | --- |
| **Midi-QOL 14.7** | 14.7.2 | 14.7.3 | 14.6.11 |
| **Midi Next 14.20** | 14.20.0 | 14.20.0 | 14.6.12 |

Foundry accepts one continuous version range for each module ID. The manifest allows 14.7.2–14.20.99 to cover both builds. Testing used D&D 5e 6.1.2 and DAE 14.6.12 with each Midi version listed above.

For **Foundry V13**, use [The Hurt Locker 1.4.0](https://github.com/MotoMoto1234/the-hurt-locker/releases/tag/v1.4.0). The `main` branch still serves the V13 manifest.

- **Chat Log Prune** is optional. The crosshairs can load older and newer messages within your current filter. Clear the filter if it hides the destination. Trimming chat from view leaves locker cards intact. Deleting a message removes its card.
- **Did that damage apply?** Midi-QOL can change button highlights only on the copy you clicked. If chat and the locker look different, check the actor’s HP before applying damage again.
- **Empty locker?** Check for a recent Midi-QOL damage card in chat and confirm the settings above. Older HTML-only damage cards and silent recharge rolls have no entry. Turn off exclusive display to manage or delete the original messages in regular chat.

<details>
<summary>Hotbar shortcut and performance</summary>

To toggle your own window from a script macro, use `game.modules.get("the-hurt-locker").api.toggle()`.

The locker groups bursts of updates and renders only new or changed cards. It keeps at most ten cards on screen and loads chat history on demand when you click the crosshairs. Other modules’ chat hooks still run when Foundry renders a damage card.

</details>

[Release notes](https://github.com/MotoMoto1234/the-hurt-locker/releases/tag/v2.3.1) · [V14 source](https://github.com/MotoMoto1234/the-hurt-locker/tree/v14-2.0) · [Report an issue](https://github.com/MotoMoto1234/the-hurt-locker/issues) · [Support Moto on Ko-fi](https://ko-fi.com/motomoto0295)
