# The Hurt Locker 2.1.0 — Foundry V14 prerelease

- Players can open The Hurt Locker from chat or with Alt+H. The window opens when combat starts and closes when the last running encounter ends or resets. Each client retains its own window preferences.
- Players see the native damage cards Midi-QOL shares with them and chat-visible recharge rolls for actors they own. The player recharge feed defaults on. GMs retain their existing recharge display preference.
- Spent d6 Recharge uses refill when an actor joins encounter setup and again at combat start if spent. This covers item and activity charges on combatants, including player-owned NPCs and unlinked token actors.
- Characters gain automatic turn-start recharge using dnd5e’s NPC auto-recharge setting. The active GM rolls through the native item or activity. NPCs continue through dnd5e’s own recovery path.

## Settings

Set dnd5e’s NPC auto-recharge to post rolls to chat for automatic PC and NPC recharge cards. Silent mode still rolls and applies recharge. Off leaves turn-start rolls manual. Encounter refills run in all three modes, even with the locker closed.

Enable player damage cards in Midi-QOL to send its player view to the locker. The player window follows Foundry chat visibility and uses Midi-QOL’s native player rows and controls. Players can toggle **Include recharge cards** independently of automatic recovery.

## Verification

Exercised the prerelease with simultaneous GM and player logins in the portable Foundry 14.371 test world, with dnd5e 6.1.2 and Midi-QOL 14.7.2. Checks covered both windows opening and closing, shared and GM-only damage cards, native damage controls, encounter refills, PC item and activity rolls, a player-owned unlinked NPC, and all three automatic recharge modes. The NPC template and a daily-use ability retained their spent charges. Campaign-specific module combinations remain unverified.
