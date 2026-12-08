let pending = new WeakMap();

function* spentRecharges(actor) {
  for (let item of actor.items) {
    if (item.isHidden) continue;
    let uses = item.system.uses;
    if (isSpentRecharge(uses)) yield { item, uses, path: "system.uses.spent" };
    for (let activity of item.system.activities ?? []) {
      if (activity.dependentOrigin?.active === false || !isSpentRecharge(activity.uses)) continue;
      yield { item, uses: activity.uses, path: `system.activities.${activity.id}.uses.spent` };
    }
  }
}

function isSpentRecharge(uses) {
  return uses?.spent > 0 && uses.recovery?.some(profile => profile.period === "recharge");
}

function queue(actor, task) {
  let next = (pending.get(actor) ?? Promise.resolve()).then(task).catch(error => {
    console.error(`The Hurt Locker | Could not recharge ${actor.name}`, error);
  });
  pending.set(actor, next);
  return next;
}

export function refillCombatants(combatants) {
  if (!game.user.isActiveGM) return;
  for (let actor of new Set(Array.from(combatants, c => c.actor))) {
    if (!actor) continue;
    queue(actor, async () => {
      let updates = new Map();
      for (let { item, path } of spentRecharges(actor)) {
        if (!updates.has(item.id)) updates.set(item.id, { _id: item.id });
        updates.get(item.id)[path] = 0;
      }
      if (updates.size) await actor.updateEmbeddedDocuments("Item", [...updates.values()]);
    });
  }
}

export function registerTurnRecharge() {
  libWrapper.register("the-hurt-locker", "CONFIG.Combat.documentClass.prototype._onStartTurn", async function(wrapped, combatant, context) {
    let actor = combatant.actor;
    if (actor && game.user.isActiveGM) {
      let mode = game.settings.get("dnd5e", "autoRecharge");
      if (actor.type === "character" && !combatant.isDefeated && mode !== "no") {
        await queue(actor, async () => {
          for (let { uses } of spentRecharges(actor)) {
            await uses.rollRecharge({ apply: true }, {}, { create: mode !== "silent" });
          }
        });
      } else await pending.get(actor);
    }
    return wrapped(combatant, context);
  }, "WRAPPER");
}
