# The Hurt Locker

[![The Hurt Locker 2.2.3](https://img.shields.io/badge/The%20Hurt%20Locker-2.2.3-435D8C?style=for-the-badge)](https://github.com/MotoMoto1234/the-hurt-locker/releases/tag/v2.2.3)
[![Foundry VTT 14.371](https://img.shields.io/badge/Foundry%20VTT-14.371-287D3C?style=for-the-badge&logo=foundryvirtualtabletop&logoColor=white)](#compatibility-and-behavior)
[![D&D 5e 6.1.2](https://img.shields.io/badge/D%26D%205e-6.1.2-A12635?style=for-the-badge&logo=dungeonsanddragons&logoColor=white)](#compatibility-and-behavior)
[![Midi-QOL 14.7.2](https://img.shields.io/badge/Midi--QOL-14.7.2-684785?style=for-the-badge)](#compatibility-and-behavior)

[![Buy me a coffee on Ko-fi](https://img.shields.io/badge/Buy%20me%20a%20coffee-FF5E5B?style=for-the-badge&logo=kofi&logoColor=white)](https://ko-fi.com/motomoto0295)

> [!IMPORTANT]
> **My release-testing pledge**  
> I test every build in my live Foundry games before releasing it. Hotfixes are the only exception. This pledge applies to all of my Foundry modules.

**Take your time reading a damage tooltip. The rest of the table can keep rolling.**

I built The Hurt Locker for my West Marches games. I’d hover over a token on a Midi-QOL damage card, someone would roll, and the card would slide out from under my mouse. I gave those cards their own window. Then my players asked for one too.

The locker keeps recent damage, healing and recharge results beside the map. Ordinary chat rolls leave the window alone. Hover over a target to read Midi-QOL’s tooltip, correct one creature’s damage after a six-target fireball, or jump back to the spell in chat.

[Install for V14](#get-started) · [Set up damage cards](#set-up-damage-cards) · [How recharge works](#how-recharge-works) · [Still on V13?](https://github.com/MotoMoto1234/the-hurt-locker/releases/tag/v1.2.4)

## Get started

1. In **Foundry Setup → Add-on Modules → Install Module**, search for **The Hurt Locker**. For a direct install, paste this URL into **Manifest URL**.

   ```text
   https://github.com/MotoMoto1234/the-hurt-locker/releases/download/v2.2.3/module.json
   ```

2. In your D&D 5e world, enable **The Hurt Locker**, **Midi-QOL** and **libWrapper** under **Manage Modules**.
3. Click the **vault** beside the chat controls or press **Alt+H**. You can change the shortcut in **Configure Controls → The Hurt Locker**.

> [!NOTE]
> **GMs, enabling the module also changes recharge behavior.** Spent Recharge abilities refill during encounter setup and at combat start. This works even with the window closed. [See exactly what refills and when.](#how-recharge-works)

## Set up damage cards

The locker shows the cards Midi-QOL creates. The GM can choose how much control to keep and what to share.

| What you want | What to choose in Midi-QOL |
| --- | --- |
| Review damage before applying it | Set **Auto apply damage to target** to **No + damage card**. |
| Apply damage automatically and keep the option to undo it | Choose **Yes + damage card**. |
| Let players see results | Set **Show a player's damage card** to **Show player results**. Choose a variant with buttons or NPC results if you want to share those too. |

**GMs** see expanded target rows, HP changes, healing and temporary HP. Use Midi-QOL’s multiplier, apply and undo controls right in the locker. On a multi-target card, you can change one target without redoing everyone else.

**Players** see the player view shared by Midi-QOL. GM whispers stay private. If players only see some results, check whether Midi-QOL is set to show a player card only when rolled and applied damage differ.

**Need the original roll?** Click the gold crosshairs. The locker highlights the attack or activity in the open chat popout or sidebar for two seconds. If the source is missing or private, it looks for the damage result instead. On a recharge card, the crosshairs take you to the roll itself.

## How recharge works

A dragon spent its breath weapon in the last encounter. When you add it to the next encounter during setup, the active GM’s client restores the spent use. Once the dragon breathes fire again, the normal turn-start recharge rules take over.

| When | What happens |
| --- | --- |
| A combatant joins during setup | Spent item and activity uses with a **Recharge** recovery profile refill. This includes unlinked tokens and player-owned NPCs. |
| Combat starts | The locker checks the combatants again and refills any spent Recharge uses. Adding a combatant after combat starts skips this refill. |
| A character starts a turn | The locker extends the D&D 5e NPC recharge setting to undefeated player characters. D&D 5e continues to handle NPC turns. |

Under **Configure Combat → NPCs → Recharge Abilities**, choose **Recharge and display chat card** to see rolls, **Recharge without creating chat card** for silent rolls, or **Do not recharge automatically** to roll manually. This setting controls turn-start rolls. **Encounter refills still happen in all three modes.**

Turn on **Include recharge cards** to see the item name, die total and whether it recharged. Players start with this on and see chat-visible rolls for actors they own. GMs start with it off and can opt in to visible rolls for all actors. Hiding cards only changes your display.

## Make it fit your table

- **Keep** sets a combined limit of **3–10** damage and recharge cards. The default is **5**. Scroll down to read an older result without being pulled back to the top when a new one arrives.
- **Automatically open and close with combat** is on by default. The window opens at combat start and closes when the last running encounter ends or resets. Close it mid-fight and it stays closed through turn changes.
- **Move, resize or minimize** the window. Each client remembers its layout and open state. Minimize to keep updating, or close to pause card rendering. Reopening loads the latest matching messages.
- **Light and dark themes** follow Foundry’s application colors. With Carolingian UI, the locker keeps its parchment or charcoal cards while chat keeps its own styling.

## Compatibility and behavior

**The Hurt Locker 2.2.3** targets **Foundry VTT 14.371**, **D&D 5e 6.1.2**, **Midi-QOL 14.7.2** and **libWrapper**. The manifest supports D&D 5e 6.1.2–6.1.99 and Midi-QOL 14.7.2–14.7.99. The `main` branch still serves the V13 manifest. For Foundry V13, use [The Hurt Locker 1.2.4](https://github.com/MotoMoto1234/the-hurt-locker/releases/tag/v1.2.4).

- **Chat Log Prune** is optional. The crosshairs can load older and newer messages within your current filter. Clear the filter if it hides the destination. Trimming chat from view leaves locker cards intact. Deleting a message removes its card.
- **Did that damage apply?** Midi-QOL can change button highlights only on the copy you clicked. If chat and the locker look different, check the actor’s HP before applying damage again.
- **Empty locker?** Check for a recent Midi-QOL damage card in chat and confirm the settings above. Older HTML-only damage cards and silent recharge rolls have no entry. Manage or delete messages in regular chat.

<details>
<summary>Hotbar shortcut and performance</summary>

To toggle your own window from a script macro, use `game.modules.get("the-hurt-locker").api.toggle()`.

The locker groups bursts of updates and renders only new or changed cards. It keeps at most ten cards on screen and loads chat history on demand when you click the crosshairs. Other modules’ chat hooks still run when Foundry renders a damage card.

</details>

[Release notes](https://github.com/MotoMoto1234/the-hurt-locker/releases/tag/v2.2.3) · [V14 source](https://github.com/MotoMoto1234/the-hurt-locker/tree/v14-2.0) · [Report an issue](https://github.com/MotoMoto1234/the-hurt-locker/issues) · [Support Moto on Ko-fi](https://ko-fi.com/motomoto0295)
