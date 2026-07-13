import { CRISES } from '../utils/constants.js';

export { CRISES };

export function getCrisisForYear(year) {
  return CRISES.find((c) => c.year === year) || null;
}

export function handleCrisis(system_name, agents, crisis, params, year) {
  if (system_name === 'capitalism') {
    agents.forEach((agent) => {
      agent.wealth *= 1 - crisis.severity;
      if (Math.random() < 0.15) agent.employment = false;
      agent.trust_in_system -= 20;
    });
  }

  if (system_name === 'democracy') {
    // The safety net blunts the blow: smaller wealth loss and job losses
    // than raw capitalism, and a milder hit to trust because institutions
    // visibly respond.
    agents.forEach((agent) => {
      agent.wealth *= 1 - crisis.severity * 0.7;
      if (Math.random() < 0.10) agent.employment = false;
      agent.trust_in_system -= 10;
    });
  }

  if (system_name === 'islam') {
    agents.forEach((agent) => {
      agent.wealth *= 1 - crisis.severity * 0.5;
      agent.wealth = Math.max(agent.wealth, params.guaranteed_minimum);
      agent.trust_in_system += 10;
    });
  }

  if (system_name === 'socialism') {
    agents.forEach((agent) => {
      agent.wealth *= 1 - crisis.severity;
      agent.trust_in_system -= 25;
    });
  }

  agents.forEach((agent) => agent.log(year, `Lived through a ${crisis.type.replace('_', ' ')}.`));

  applyMortalityCrisis(system_name, agents, crisis);
}

function applyMortalityCrisis(system_name, agents, crisis) {
  if (crisis.type !== 'pandemic') return;
  const base_mortality = 0.05;
  agents.forEach((agent) => {
    let mortality_chance = base_mortality;
    if (system_name === 'capitalism' && agent.wealth < 20000) {
      mortality_chance *= 1.5;
    }
    if (system_name === 'democracy' && agent.wealth < 20000) {
      mortality_chance *= 1.2;
    }
    if (Math.random() < mortality_chance) {
      agent.alive = false;
    }
  });
}
