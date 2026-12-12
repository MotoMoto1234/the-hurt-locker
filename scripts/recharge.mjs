let pending = new Map();

function* spentRecharges(actor) {
  for (let item of actor.items) {
    if (item.isHidden || item.dependentOrigin?.active === false) continue;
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
  let key = actor.uuid;
  let next = (pending.get(key) ?? Promise.resolve()).catch(() => {}).then(task);
  pending.set(key, next);
  let clear = () => { if (pending.get(key) === next) pending.delete(key); };
  next.then(clear, clear);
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
    }).catch(error => console.error(`The Hurt Locker | Could not refill ${actor.name}`, error));
  }
}

export function registerTurnRecharge() {
  libWrapper.register("the-hurt-locker", "CONFIG.Combatant.documentClass.prototype.recoverCombatUses", function(wrapped, periods) {
    let actor = this.actor;
    if (!actor || !game.user.isActiveGM) return wrapped(periods);
    return queue(actor, async () => {
      if (actor.type === "character" && !this.isDefeated && this.parent.started && game.combats.has(this.parent.id)
        && periods.includes("turnStart") && !periods.includes("turnEnd")) {
        let mode = game.settings.get("dnd5e", "autoRecharge");
        if (mode !== "no") {
          try {
            for (let { uses } of spentRecharges(actor)) {
              await uses.rollRecharge({ apply: true }, {}, { create: mode !== "silent" });
            }
          } catch (error) { console.error(`The Hurt Locker | Could not roll recharge for ${actor.name}`, error); }
        }
      }
      return wrapped(periods);
    });
  }, "WRAPPER");
}
