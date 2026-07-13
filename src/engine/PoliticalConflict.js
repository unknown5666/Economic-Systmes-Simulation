// Political conflict is a probabilistic event (unlike the fixed-schedule
// crises in CrisisSystem.js). Each year, every system independently rolls
// against `conflict_probability`. When it fires, agents lose wealth/trust
// and face elevated mortality/unemployment risk for that year.

let lastConflictYear = { capitalism: -Infinity, democracy: -Infinity, islam: -Infinity, socialism: -Infinity };

export function resetPoliticalConflictState() {
  lastConflictYear = { capitalism: -Infinity, democracy: -Infinity, islam: -Infinity, socialism: -Infinity };
}

export function rollPoliticalConflict(system_name, year, params) {
  if (year - lastConflictYear[system_name] < params.conflict_min_gap_years) return false;
  if (Math.random() < params.conflict_probability) {
    lastConflictYear[system_name] = year;
    return true;
  }
  return false;
}

export function applyPoliticalConflict(system_name, agents, params, year) {
  agents.forEach((agent) => {
    agent.wealth *= 1 - params.conflict_severity;
    agent.trust_in_system -= params.conflict_trust_loss;
    if (Math.random() < params.conflict_unemployment_bonus) {
      agent.employment = false;
    }
    if (Math.random() < params.conflict_mortality_bonus) {
      agent.alive = false;
    }
    agent.log(year, 'Lived through a political conflict / unrest event.');
  });
}
