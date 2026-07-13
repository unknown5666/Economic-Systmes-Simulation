import { Agent, resetAgentIdCounter, clampNormal } from './Agent.js';
import { CapitalismRules, IslamRules, SocialismRules } from './SystemRules.js';
import { getCrisisForYear, handleCrisis } from './CrisisSystem.js';
import { MetricsCalculator } from './MetricsCalculator.js';
import { rollPoliticalConflict, applyPoliticalConflict, resetPoliticalConflictState } from './PoliticalConflict.js';

function paretoWealth() {
  const xm = 5000;
  const alpha = 1.3;
  const u = Math.max(Math.random(), 1e-9);
  return Math.min(xm / Math.pow(u, 1 / alpha), 50_000_000);
}

function createPopulation(n, system, non_muslim_share = 0) {
  const agents = [];
  for (let i = 0; i < n; i++) {
    // A bell curve centered on working-age adults, not a flat 18-69 spread,
    // so the starting population looks like a real age pyramid rather than
    // having as many 68-year-olds as 20-year-olds.
    const age = Math.round(clampNormal(38, 14, 18, 90));
    const is_muslim = Math.random() >= non_muslim_share;
    agents.push(new Agent(age, paretoWealth(), system, { is_muslim }));
  }
  return agents;
}

// avg_children_per_family is an intuitive input (expected children per adult
// over their fertile years, roughly ages 20-40). have_children() rolls once
// per fertile year per agent, so the annual probability is the average
// divided by the ~20-year fertile window.
function fertilityRateFromAvgChildren(avg_children_per_family) {
  return Math.max(0, avg_children_per_family) / 20;
}

function demographicPhase(agents, generalParams, inheritanceHandler, year) {
  agents.forEach((a) => a.marriage_step(generalParams, year));

  const fertility_rate = fertilityRateFromAvgChildren(generalParams.avg_children_per_family);
  const newChildren = [];
  agents.forEach((a) => {
    newChildren.push(...a.have_children(fertility_rate, year));
  });

  const survivors = [];
  agents.forEach((a) => {
    if (a.die(generalParams.base_mortality_rate)) {
      const heirs = a.children.filter((c) => c.alive);
      inheritanceHandler(a, heirs);
    } else {
      survivors.push(a);
    }
  });

  return survivors.concat(newChildren);
}

function simpleInheritance(agent, heirs) {
  if (heirs.length === 0) return;
  const per_heir = agent.wealth / heirs.length;
  heirs.forEach((heir) => {
    heir.wealth += per_heir;
    heir.inheritance_received = per_heir;
  });
}

const TRACKED_AGENTS_PER_SYSTEM = 25;

export class SimulationEngine {
  constructor(parameters, num_agents = 1000) {
    this.parameters = parameters;
    this.num_agents = num_agents;
    this.current_year = 0;
    this.metric_callback = null;
    this.waqf_fund_total = 0;
    this.metrics_history = { capitalism: {}, islam: {}, socialism: {} };
    resetPoliticalConflictState();
    this.initialize_agents();
  }

  initialize_agents() {
    resetAgentIdCounter();
    this.agents_capitalism = createPopulation(this.num_agents, 'capitalism');
    this.agents_islam = createPopulation(this.num_agents, 'islam', this.parameters.islam.non_muslim_population_share);
    this.agents_socialism = createPopulation(this.num_agents, 'socialism');

    this.tracked_ids = {
      capitalism: new Set(this.agents_capitalism.slice(0, TRACKED_AGENTS_PER_SYSTEM).map((a) => a.id)),
      islam: new Set(this.agents_islam.slice(0, TRACKED_AGENTS_PER_SYSTEM).map((a) => a.id)),
      socialism: new Set(this.agents_socialism.slice(0, TRACKED_AGENTS_PER_SYSTEM).map((a) => a.id)),
    };
  }

  register_metric_callback(fn) {
    this.metric_callback = fn;
  }

  get_tracked_agents(system_name) {
    const agents = this[`agents_${system_name}`] || [];
    const ids = this.tracked_ids[system_name];
    return agents
      .filter((a) => ids.has(a.id))
      .map((a) => ({
        id: a.id,
        age: a.age,
        wealth: Math.round(a.wealth),
        income: Math.round(a.income),
        productivity: Math.round(a.productivity),
        education_level: Math.round(a.education_level),
        generation: a.generation,
        is_muslim: a.is_muslim,
        married: a.married,
        times_divorced: a.times_divorced,
        children_count: a.children.length,
        employment: a.employment,
        has_enterprise: a.has_enterprise,
        trust_in_system: Math.round(a.trust_in_system),
        alive: a.alive,
        events: a.events.slice(-8),
      }));
  }

  step_year_capitalism(year) {
    const params = this.parameters.capitalism;
    const general = this.parameters.general;
    const conflict = this.parameters.political_conflict;
    let agents = this.agents_capitalism;

    agents.forEach((a) => a.age_one_year());
    agents.forEach((a) => CapitalismRules.production_phase(a, params, year));
    agents.forEach((a) => a.invest_savings(a.income));
    agents.forEach((a) => a.consume(general.consumption_rate));
    agents.forEach((a) => CapitalismRules.redistribution_phase(a, params, general.poverty_line, year));
    agents.forEach((a) => CapitalismRules.debt_trap(a, params, year));
    agents.forEach((a) => CapitalismRules.innovation(a, params, year));

    const gini = MetricsCalculator.gini_coefficient(agents);
    const average_wealth = agents.reduce((s, a) => s + a.wealth, 0) / agents.length;
    agents.forEach((a) => CapitalismRules.inequality_feedback(a, gini, average_wealth, params));

    agents = demographicPhase(agents, general, simpleInheritance, year);

    const crisis = getCrisisForYear(year);
    if (crisis) handleCrisis('capitalism', agents, crisis, params, year);
    if (rollPoliticalConflict('capitalism', year, conflict)) applyPoliticalConflict('capitalism', agents, conflict, year);

    this.agents_capitalism = agents.filter((a) => a.alive);
  }

  step_year_islam(year) {
    const params = this.parameters.islam;
    const general = this.parameters.general;
    const conflict = this.parameters.political_conflict;
    let agents = this.agents_islam;

    agents.forEach((a) => a.age_one_year());
    agents.forEach((a) => IslamRules.production_phase(a, params, year));
    agents.forEach((a) => a.invest_savings(a.income));
    agents.forEach((a) => a.consume(general.consumption_rate));

    let zakat_pool = 0;
    agents.forEach((a) => {
      zakat_pool += IslamRules.zakat_phase(a, params);
      zakat_pool += IslamRules.jizya_phase(a, params, general.poverty_line);
    });
    agents.forEach((a) => {
      const supplement = IslamRules.guaranteed_livelihood(a, params, zakat_pool);
      zakat_pool -= supplement;
    });

    const waqf_result = IslamRules.waqf_system(agents, params);
    this.waqf_fund_total += waqf_result.waqf_pool;

    agents.forEach((a) => IslamRules.family_wealth_pooling(a, params, general.poverty_line));
    agents.forEach((a) => IslamRules.riba_prohibition(a, params));

    const islamInheritance = (agent, heirs) => {
      const result = IslamRules.inheritance_redistribution(agent.wealth, heirs, params);
      this.waqf_fund_total += result.waqf_contribution;
    };
    agents = demographicPhase(agents, general, islamInheritance, year);

    const crisis = getCrisisForYear(year);
    if (crisis) handleCrisis('islam', agents, crisis, params, year);
    if (rollPoliticalConflict('islam', year, conflict)) applyPoliticalConflict('islam', agents, conflict, year);

    this.agents_islam = agents.filter((a) => a.alive);
  }

  step_year_socialism(year) {
    const params = this.parameters.socialism;
    const general = this.parameters.general;
    const conflict = this.parameters.political_conflict;
    let agents = this.agents_socialism;

    agents.forEach((a) => a.age_one_year());
    const { available_income } = SocialismRules.production_phase(agents, params);
    SocialismRules.equal_distribution(agents, available_income);
    agents.forEach((a) => a.consume(general.consumption_rate));

    SocialismRules.motivation_penalty(agents, params, year);
    SocialismRules.innovation_rate(agents, params);
    SocialismRules.corruption(agents, params);
    SocialismRules.central_planning_error(agents, params, year);
    SocialismRules.leveling_resentment(agents, params, year);

    agents = SocialismRules.dissent_suppression(agents, params, year);

    agents = demographicPhase(agents, general, simpleInheritance, year);

    const crisis = getCrisisForYear(year);
    if (crisis) handleCrisis('socialism', agents, crisis, params, year);
    if (rollPoliticalConflict('socialism', year, conflict)) applyPoliticalConflict('socialism', agents, conflict, year);

    this.agents_socialism = agents.filter((a) => a.alive);
  }

  calculate_metrics(year) {
    const general = this.parameters.general;
    const snapshot = {
      capitalism: MetricsCalculator.calculate_all(this.agents_capitalism, general, year),
      islam: MetricsCalculator.calculate_all(this.agents_islam, general, year),
      socialism: MetricsCalculator.calculate_all(this.agents_socialism, general, year),
    };
    this.metrics_history.capitalism[year] = snapshot.capitalism;
    this.metrics_history.islam[year] = snapshot.islam;
    this.metrics_history.socialism[year] = snapshot.socialism;
    return snapshot;
  }

  run_simulation(num_years = 1000) {
    this.calculate_metrics(0);
    if (this.metric_callback) this.metric_callback(0, this.metrics_history);

    for (let year = 1; year <= num_years; year++) {
      this.step_year_capitalism(year);
      this.step_year_islam(year);
      this.step_year_socialism(year);
      this.calculate_metrics(year);
      this.current_year = year;
      if (this.metric_callback) this.metric_callback(year, this.metrics_history);
    }
  }

  get_system_snapshot(system_name) {
    const agents = this[`agents_${system_name}`] || [];
    return agents.map((a) => ({
      id: a.id,
      age: a.age,
      wealth: a.wealth,
      income: a.income,
      productivity: a.productivity,
      generation: a.generation,
      trust_in_system: a.trust_in_system,
    }));
  }

  get_metrics_history(system_name) {
    return this.metrics_history[system_name];
  }
}
