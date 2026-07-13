// System logic for each economic model. Every numeric assumption here is a
// named parameter in src/utils/constants.js (DEFAULT_PARAMETERS) so it can be
// inspected/adjusted from the UI rather than hard-coded.

// Pay-as-you-go pension shared by capitalism and democracy: workers pay a
// payroll contribution into a pool, retirees split it — capped at
// `replacement_rate` of the base wage each. An underfunded pool (aging
// population) pays out pro-rata, exactly like a real PAYG system under strain.
function runPensionSystem(agents, params, general) {
  const retirement_age = Math.min(general.retirement_age, 80);
  const retirees = agents.filter((a) => a.age > retirement_age);
  if (retirees.length === 0) return;

  let pool = 0;
  agents.forEach((a) => {
    if (a.employment && a.income > 0) {
      const contribution = a.income * params.pension_contribution_rate;
      a.wealth -= contribution;
      pool += contribution;
    }
  });

  const full_pension = params.base_wage * params.pension_replacement_rate;
  const per_retiree = Math.min(full_pension, pool / retirees.length);
  retirees.forEach((a) => {
    // Adds to income rather than replacing it — retirees may still have
    // investment returns on top of their pension.
    a.income += per_retiree;
    a.wealth += per_retiree;
    a.government_aid_received += per_retiree;
  });
}

export const CapitalismRules = {
  pension_phase: (agents, params, general) => runPensionSystem(agents, params, general),

  production_phase: (agent, params, general, year) => {
    const unemployment_rate =
      params.baseline_unemployment + (year % 20 === 0 ? params.crisis_unemployment_bonus : 0);
    const was_employed = agent.employment;
    const wage = agent.work(params.base_wage, unemployment_rate, general.min_working_age, general.retirement_age);
    if (was_employed && !agent.employment && agent.age <= general.retirement_age) agent.log(year, 'Lost their job.');
    if (!was_employed && agent.employment) agent.log(year, 'Found a new job.');
    // The rich compound faster: investment access improves smoothly with
    // wealth (index funds → asset managers → private equity), reaching the
    // full bonus at the wealth threshold. This is the engine of
    // "rich get richer".
    const access = Math.min(1, Math.max(0, agent.wealth) / params.wealth_threshold);
    const effective_rate = params.interest_rate * (1 + params.wealthy_return_bonus * access);
    const capital_income = agent.earn_capital_returns(effective_rate);
    agent.capital_income = capital_income;
    agent.income = wage + capital_income;
    return { labor_income: wage, capital_income, total_income: agent.income };
  },

  redistribution_phase: (agent, params, poverty_line, year, top10_share = 0) => {
    const evasion_factor = params.tax_evasion_rate;
    // Policy capture: the more wealth the top 10% hold, the more the tax
    // code and welfare rules drift in their favor.
    const capture = params.policy_capture_strength * (top10_share / 100);
    const labor_income = Math.max(0, agent.income - (agent.capital_income || 0));
    let effective_tax = labor_income * params.income_tax_rate * (1 - evasion_factor);
    // Capital gains tax applies to the year's investment gains, not the
    // whole wealth stock — taxing the stock would be a 13%+ annual wealth
    // tax, which no capitalist economy levies.
    let capital_tax = Math.max(0, agent.capital_income || 0) * params.capital_gains_tax * (1 - evasion_factor);
    if (agent.wealth > params.wealth_threshold) {
      effective_tax *= 1 - capture;
      capital_tax *= 1 - capture;
    }
    let taxes_paid = effective_tax + capital_tax;

    if (year % params.regulatory_capture_interval === 0 && agent.wealth > params.wealth_threshold) {
      taxes_paid = effective_tax * (1 - params.regulatory_capture_discount);
    }

    let welfare_received = 0;
    if (agent.income < poverty_line) {
      const eroded_welfare = params.welfare_replacement_rate * (1 - capture);
      welfare_received = (poverty_line - agent.income) * eroded_welfare;
      // Welfare doesn't cover the whole gap — the poor borrow the rest at
      // punishing rates (payday loans, credit cards), feeding the debt trap.
      const shortfall = poverty_line - agent.income - welfare_received;
      if (shortfall > 0 && agent.age >= 18) {
        agent.debt_level += shortfall * params.poverty_borrowing_share;
      }
    }

    agent.wealth -= taxes_paid;
    agent.wealth += welfare_received;
    // Transfers are income — the poverty metric should see them.
    agent.income += welfare_received;
    agent.government_aid_received += welfare_received;

    return { taxes_paid, welfare_received };
  },

  // Nation-state resource competition: every N years capitalist powers clash
  // over markets and resources. The elite capture the spoils (war contracts,
  // seized assets); ordinary people pay the cost, and some of the working-age
  // poor pay with their lives.
  nation_state_competition: (agents, params, general, year) => {
    if (params.resource_competition_interval <= 0) return;
    if (year % params.resource_competition_interval !== 0) return;
    agents.forEach((agent) => {
      if (agent.wealth > params.wealth_threshold) {
        agent.wealth *= 1 + params.war_spoils_rate;
        agent.log(year, 'Profited from a resource conflict between nations.');
      } else {
        agent.wealth *= 1 - params.war_cost_rate;
        agent.trust_in_system -= 5;
        agent.log(year, 'Bore the costs of a resource conflict between nations.');
        const working_age = agent.age >= general.min_working_age && agent.age <= 45;
        if (working_age && agent.income < 0.5 * params.base_wage && Math.random() < params.war_casualty_rate) {
          agent.alive = false;
        }
      }
    });
  },

  inequality_feedback: (agent, gini, average_wealth, params) => {
    if (gini > params.high_gini_threshold && agent.wealth < average_wealth) {
      agent.productivity *= 1 - params.high_gini_productivity_penalty;
    }
  },

  debt_trap: (agent, params, year) => {
    if (agent.debt_level > 0) {
      agent.debt_level *= 1 + params.debt_interest_rate;
      if (agent.debt_level > agent.wealth * params.debt_default_threshold) {
        agent.wealth *= 1 - params.debt_default_loss;
        agent.debt_level = 0;
        agent.trust_in_system -= 20;
        agent.log(year, 'Defaulted on debt.');
      }
    }
  },

  innovation: (agent, params, year) => {
    if (Math.random() < params.innovation_rate && agent.wealth > params.min_venture_capital) {
      const wasFirstTime = !agent.has_enterprise;
      agent.has_enterprise = true;
      agent.enterprise_capital += params.min_venture_capital * 0.08;
      agent.wealth += agent.enterprise_capital * 0.1;
      if (wasFirstTime) agent.log(year, 'Started a business.');
    }
  },
};

export const IslamRules = {
  production_phase: (agent, params, general, year) => {
    const wage = agent.work(params.base_wage, 0, general.min_working_age, general.retirement_age);
    const capital_income = agent.earn_capital_returns(params.profit_share_rate);
    agent.income = wage + capital_income;
    return { labor_income: wage, capital_income, total_income: agent.income };
  },

  zakat_phase: (agent, params) => {
    if (agent.is_muslim === false) return 0;
    if (agent.wealth > params.nisab_threshold) {
      const zakat_due = (agent.wealth - params.nisab_threshold) * params.zakat_rate;
      const zakat_paid = zakat_due * params.zakat_enforcement_rate;
      agent.wealth -= zakat_paid;
      return zakat_paid;
    }
    return 0;
  },

  jizya_phase: (agent, params, poverty_line) => {
    if (agent.is_muslim !== false) return 0;
    if (params.jizya_exemption_below_poverty && agent.income < poverty_line) return 0;
    const jizya_paid = Math.max(0, agent.income) * params.jizya_rate;
    agent.wealth -= jizya_paid;
    agent.jizya_paid += jizya_paid;
    return jizya_paid;
  },

  guaranteed_livelihood: (agent, params, zakat_pool_remaining) => {
    if (agent.income < params.guaranteed_minimum) {
      const supplement = Math.min(params.guaranteed_minimum - agent.income, Math.max(0, zakat_pool_remaining));
      agent.wealth += supplement;
      agent.income += supplement;
      agent.charity_received += supplement;
      agent.trust_in_system += 2;
      return supplement;
    }
    return 0;
  },

  inheritance_redistribution: (estate, heirs, params) => {
    const charity_portion = estate * params.inheritance_charity_share;
    const heir_portion = estate - charity_portion;
    const num_heirs = heirs.length || 1;
    const per_heir = heir_portion / num_heirs;
    heirs.forEach((heir) => {
      heir.wealth += per_heir;
      heir.inheritance_received = per_heir;
    });
    return { waqf_contribution: heirs.length ? charity_portion : estate };
  },

  waqf_system: (agents, params) => {
    let total_waqf = 0;
    agents.forEach((agent) => {
      if (agent.wealth > params.nisab_threshold * 2) {
        const available_surplus = Math.max(0, agent.income - agent.consumption);
        if (Math.random() < params.waqf_participation_rate) {
          const donation = available_surplus * params.waqf_donation_share;
          agent.wealth -= donation;
          agent.waqf_donated += donation;
          total_waqf += donation;
          agent.trust_in_system += 5;
        }
      }
    });
    return {
      waqf_pool: total_waqf,
      to_poor: total_waqf * params.waqf_to_poor_share,
      to_infrastructure: total_waqf * params.waqf_to_infrastructure_share,
    };
  },

  family_wealth_pooling: (agent, params, poverty_line) => {
    if (Math.random() < params.family_pooling_rate) {
      const family_average_surplus = agent.wealth / 3;
      if (agent.income < poverty_line) {
        const support = family_average_surplus * params.family_pooling_support_share;
        agent.wealth += support;
        agent.income += support;
        agent.trust_in_system += 15;
      }
    }
  },

  riba_prohibition: (agent, params) => {
    if (Math.random() < params.riba_evasion_rate) {
      agent.wealth *= 1 + params.riba_evasion_bonus_rate;
    }
  },
};

export const SocialismRules = {
  production_phase: (agents, params, general) => {
    // Only working-age agents produce; the equal distribution below still
    // covers children and retirees, which is the built-in state pension.
    const total_income = agents.reduce((sum, agent) => {
      agent.employment = agent.can_work(general.min_working_age, general.retirement_age);
      if (!agent.employment) return sum;
      const wage = params.base_wage * (agent.productivity / 50);
      return sum + wage;
    }, 0);
    const planning_loss = total_income * params.inefficiency_loss_rate;
    const available_income = total_income - planning_loss;
    return { total_income, planning_loss, available_income };
  },

  equal_distribution: (agents, available_income) => {
    const per_agent = available_income / agents.length;
    agents.forEach((agent) => {
      agent.income = per_agent;
      agent.wealth += per_agent;
    });
  },

  motivation_penalty: (agents, params, year) => {
    if (year % params.motivation_penalty_interval === 0) {
      agents.forEach((agent) => {
        agent.productivity *= 1 - params.motivation_penalty_rate;
      });
    }
  },

  innovation_rate: (agents, params) => {
    const venture_rate = params.innovation_rate_multiplier * 0.02;
    agents.forEach((agent) => {
      if (Math.random() < venture_rate && agent.wealth > params.min_venture_capital) {
        agent.enterprise_capital += params.min_venture_capital * params.venture_return_rate;
      }
    });
  },

  corruption: (agents, params) => {
    agents.forEach((agent) => {
      agent.wealth *= 1 - params.corruption_rate;
    });
  },

  dissent_suppression: (agents, params, year, min_population = 0) => {
    if (year % params.brain_drain_interval !== 0) return agents;
    // A fixed emigration rate compounding unchecked over centuries would
    // eventually empty the country out entirely. In reality brain drain
    // self-limits: as a population thins out, the people who remain are
    // disproportionately those rooted enough to stay, so the outflow tapers
    // off rather than continuing to erase a fixed share forever.
    const room_to_lose = Math.max(0, agents.length - min_population);
    const fleeing_count = Math.min(room_to_lose, Math.floor(agents.length * params.brain_drain_rate));
    if (fleeing_count === 0) return agents;
    const sorted = [...agents].sort((a, b) => b.productivity - a.productivity);
    const fleeing = new Set(sorted.slice(0, fleeing_count).map((a) => a.id));
    return agents.filter((agent) => !fleeing.has(agent.id));
  },

  central_planning_error: (agents, params, year) => {
    if (year % 20 === 5) {
      agents.forEach((agent) => {
        agent.wealth *= 1 - params.central_planning_error_loss;
        agent.trust_in_system -= 15;
      });
    }
  },

  leveling_resentment: (agents, params, year) => {
    const average_wealth = agents.reduce((sum, a) => sum + a.wealth, 0) / agents.length;
    const threshold = average_wealth * params.leveling_threshold_multiplier;
    const excessByAgent = new Map();
    let redistributionPool = 0;

    agents.forEach((agent) => {
      if (agent.wealth > threshold) {
        const excess = agent.wealth - average_wealth;
        excessByAgent.set(agent.id, excess);
        agent.wealth -= excess * params.leveling_confiscation_rate;
        agent.trust_in_system -= 20;
        redistributionPool += excess * params.leveling_confiscation_rate;
        if (year !== undefined) agent.log(year, "Had 'excess' wealth leveled down.");
      }
    });

    if (redistributionPool > 0 && agents.length > 0) {
      const share = redistributionPool / agents.length;
      agents.forEach((agent) => {
        if (!excessByAgent.has(agent.id)) {
          agent.wealth += share;
        }
      });
    }
  },
};

// Democracy here means a democratic mixed economy (social democracy): market
// production like capitalism, but with progressive taxation, a real safety
// net, public education, public pensions — and elections that push policy
// toward what voters want, counteracted by lobbying from the wealthy.
export const DemocracyRules = {
  pension_phase: (agents, params, general) => runPensionSystem(agents, params, general),

  production_phase: (agent, params, general, year) => {
    const was_employed = agent.employment;
    const wage = agent.work(params.base_wage, params.baseline_unemployment, general.min_working_age, general.retirement_age);
    if (was_employed && !agent.employment && agent.age <= general.retirement_age) agent.log(year, 'Lost their job.');
    if (!was_employed && agent.employment) agent.log(year, 'Found a new job.');
    const access = Math.min(1, Math.max(0, agent.wealth) / 500000);
    const effective_rate = params.interest_rate * (1 + params.wealthy_return_bonus * access);
    const capital_income = agent.earn_capital_returns(effective_rate);
    agent.capital_income = capital_income;
    agent.income = wage + capital_income;
    return { labor_income: wage, capital_income, total_income: agent.income };
  },

  // Progressive taxation: the effective rate climbs from base_tax_rate
  // toward top_tax_rate as income rises past the base wage. `tax_shift` is
  // the running policy adjustment produced by elections and lobbying.
  taxation_phase: (agent, params, tax_shift) => {
    if (agent.income <= 0) return 0;
    const income_ratio = agent.income / params.base_wage;
    const progressivity = Math.min(1, Math.max(0, (income_ratio - 1) / 4));
    let rate = params.base_tax_rate + (params.top_tax_rate - params.base_tax_rate) * progressivity;
    // Elections shift the top rate; the shift only bites for higher earners.
    rate += tax_shift * progressivity;
    rate = Math.min(0.85, Math.max(0.05, rate));
    const taxes = agent.income * rate * (1 - params.tax_evasion_rate);
    agent.wealth -= taxes;
    return taxes;
  },

  // A share of tax revenue comes back to every citizen equally as public
  // services (healthcare, education, transit) — counted as in-kind income.
  // This is the difference between a welfare state and taxes vanishing.
  public_services: (agents, params, tax_revenue) => {
    if (agents.length === 0 || tax_revenue <= 0) return;
    const per_agent = (tax_revenue * params.public_services_return) / agents.length;
    agents.forEach((a) => {
      a.wealth += per_agent;
      a.income += per_agent;
    });
  },

  welfare_phase: (agent, params, general) => {
    let received = 0;
    const working_age = agent.age >= general.min_working_age && agent.age <= general.retirement_age;
    if (working_age && !agent.employment) {
      received += params.base_wage * params.unemployment_insurance_rate * 0.5;
    }
    if (agent.income + received < general.poverty_line) {
      received += (general.poverty_line - agent.income - received) * params.welfare_replacement_rate;
    }
    if (received > 0) {
      agent.wealth += received;
      agent.income += received;
      agent.government_aid_received += received;
      agent.trust_in_system += 1;
    }
    return received;
  },

  // Elections every `election_interval` years. Voters respond to inequality
  // and distrust by electing redistribution; the wealthy lobby the winner to
  // claw the shift back. The net drift is the fight between
  // `democratic_responsiveness` and `lobbying_strength`.
  elections: (state, agents, params, gini, year) => {
    if (year % params.election_interval !== 0) return state;
    const avg_trust = agents.reduce((s, a) => s + a.trust_in_system, 0) / Math.max(1, agents.length);

    let shift = 0;
    if (gini > 0.45 || avg_trust < 45) {
      shift += params.democratic_responsiveness * 0.02;
    } else if (gini < 0.30 && avg_trust > 60) {
      shift -= 0.005;
    }
    shift -= params.lobbying_strength * 0.01;

    const tax_shift = Math.min(0.15, Math.max(-0.10, state.tax_shift + shift));

    // Functioning elections are a pressure valve: people who feel heard
    // trust the system more, even when they lose.
    agents.forEach((a) => {
      a.trust_in_system += avg_trust < 70 ? 2 : 0.5;
      a.log(year, 'Voted in a national election.');
    });

    return { ...state, tax_shift, last_election_year: year };
  },

  corruption: (agents, params) => {
    agents.forEach((agent) => {
      agent.wealth *= 1 - params.corruption_rate;
    });
  },

  innovation: (agent, params, year) => {
    if (Math.random() < params.innovation_rate && agent.wealth > params.min_venture_capital) {
      const wasFirstTime = !agent.has_enterprise;
      agent.has_enterprise = true;
      agent.enterprise_capital += params.min_venture_capital * 0.08;
      agent.wealth += agent.enterprise_capital * 0.1;
      if (wasFirstTime) agent.log(year, 'Started a business.');
    }
  },
};
