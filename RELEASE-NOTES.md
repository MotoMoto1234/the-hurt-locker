# The Hurt Locker 1.4.0 for Foundry V13

The new combat strip tracks **Attacks or Actions this turn** above your cards. Each use that costs one action adds one to the count. Movement, Action, Bonus and Reaction light up independently. Hover for details, click a light to correct it or use **−** and **+** to adjust the count.

Control more than one combatant? Pick an owned token or use the portrait dropdown. Each combatant keeps its own history until its next turn, including reactions used on someone else’s turn. GMs can inspect the whole encounter.

Tracking stays in memory and works with the locker closed. No tracker effects or document writes are needed. If all clients holding a combatant’s data reload, its tracker starts fresh.

**Track combat turns** starts on. GMs can turn it off or customize **Items excluded from turn tracking** in module settings. The default exclusion is `DMG Cleave`. Reload Foundry after updating so the new module socket is available.
