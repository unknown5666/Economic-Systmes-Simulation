// System logic for each economic model. Every numeric assumption here is a
// named parameter in src/utils/constants.js (DEFAULT_PARAMETERS) so it can be
// inspected/adjusted from the UI rather than hard-coded.

export const CapitalismRules = {
  production_phase: (agent, params, year) => {
    const unemployment_rate =
      params.baseline_unemployment + (year % 20 === 0 ? params.crisis_unemployment_bonus : 0);
    const was_employed = agent.employment;
    const wage = agent.work(params.base_wage, unemployment_rate);
    if (was_employed && !agent.employment) agent.log(year, 'Lost their job.');
    if (!was_employed && agent.employment) agent.log(year, 'Found a new job.');
    const capital_income = agent.earn_capital_returns(params.interest_rate);
    agent.income = wage + capital_income;
    return { labor_income: wage, capital_income, total_income: agent.income };
  },

  redistribution_phase: (agent, params, poverty_line, year) => {
    const evasion_factor = params.tax_evasion_rate;
    let effective_tax = agent.income * params.income_tax_rate * (1 - evasion_factor);
    const capital_tax = Math.max(0, agent.wealth) * params.capital_gains_tax * (1 - evasion_factor);
    let taxes_paid = effective_tax + capital_tax;

    if (year % params.regulatory_capture_interval === 0 && agent.wealth > params.wealth_threshold) {
      taxes_paid = effective_tax * (1 - params.regulatory_capture_discount);
    }

    let welfare_received = 0;
    if (agent.income < poverty_line) {
      welfare_received = (poverty_line - agent.income) * params.welfare_replacement_rate;
    }

    agent.wealth -= taxes_paid;
    agent.wealth += welfare_received;
    agent.government_aid_received += welfare_received;

    return { taxes_paid, welfare_received };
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
  production_phase: (agent, params, year) => {
    const wage = agent.work(params.base_wage, 0);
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
        agent.wealth += family_average_surplus * params.family_pooling_support_share;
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
  production_phase: (agents, params) => {
    const total_income = agents.reduce((sum, agent) => {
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
