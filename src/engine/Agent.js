// Each system (capitalism/islam/socialism) gets its own id sequence starting
// at 0, so "Agent #3" always means the 4th agent of whichever system you're
// looking at, instead of a global counter that makes islam's ids start in
// the thousands once capitalism's population has already been assigned.
let nextIdBySystem = {};

export function resetAgentIdCounter() {
  nextIdBySystem = {};
}

// Absolute ceiling on working age: whatever the retirement slider says,
// nobody works past 80.
export const HARD_MAX_WORKING_AGE = 80;

export class Agent {
  constructor(
    age,
    initial_wealth,
    system,
    { generation = 0, productivity = null, education_level = null, is_muslim = true } = {}
  ) {
    if (!(system in nextIdBySystem)) nextIdBySystem[system] = 0;
    this.id = nextIdBySystem[system]++;
    this.age = age;
    this.wealth = initial_wealth;
    this.income = 0;
    this.capital_income = 0;
    this.consumption = 0;
    this.productivity = productivity !== null ? productivity : clampNormal(50, 15, 10, 100);
    this.has_enterprise = false;
    this.enterprise_capital = 0;
    this.education_level = education_level !== null ? education_level : clampNormal(50, 20, 0, 100);
    this.family_size = 1 + Math.floor(Math.random() * 4);
    this.system = system;
    this.tax_evasion_skill = clampNormal(30, 20, 0, 100);
    this.trust_in_system = clampNormal(50, 15, 0, 100);
    this.debt_level = 0;
    this.inheritance_received = 0;
    this.waqf_donated = 0;
    this.charity_received = 0;
    this.government_aid_received = 0;
    this.jizya_paid = 0;
    this.generation = generation;
    this.employment = age >= 18 && age <= HARD_MAX_WORKING_AGE;
    this.employment_history = [];
    this.alive = true;
    this.children = [];
    this.is_muslim = is_muslim;
    this.married = false;
    this.times_divorced = 0;
    this.events = [];
  }

  log(year, text) {
    this.events.push({ year, age: this.age, text });
    if (this.events.length > 60) this.events.shift();
  }

  can_work(min_working_age, retirement_age) {
    return this.age >= min_working_age && this.age <= Math.min(retirement_age, HARD_MAX_WORKING_AGE);
  }

  work(baseline_wage, unemployment_rate, min_working_age = 18, retirement_age = 65) {
    if (!this.can_work(min_working_age, retirement_age)) {
      this.employment = false;
      return 0;
    }
    if (Math.random() < unemployment_rate) {
      this.employment = false;
      return 0;
    }
    this.employment = true;
    return baseline_wage * (this.productivity / 50);
  }

  earn_capital_returns(return_rate) {
    return Math.max(0, this.wealth) * return_rate;
  }

  consume(consumption_rate) {
    this.consumption = Math.max(0, this.income) * consumption_rate;
    this.wealth -= this.consumption;
  }

  pay_taxes(tax_amount) {
    const evasion_reduction = tax_amount * (this.tax_evasion_skill / 100) * 0.5;
    const paid = Math.max(0, tax_amount - evasion_reduction);
    this.wealth -= paid;
    return paid;
  }

  receive_redistribution(amount) {
    this.wealth += amount;
  }

  invest_savings(amount) {
    this.wealth += amount;
  }

  age_one_year() {
    this.age += 1;
    this.employment_history.push(this.employment);
    if (this.age > 50 && this.productivity > 10) {
      this.productivity *= 0.999;
    }
  }

  have_children(fertility_rate, year) {
    const children = [];
    if (this.age >= 20 && this.age <= 40 && Math.random() < fertility_rate) {
      const child = new Agent(0, 0, this.system, {
        generation: this.generation + 1,
        productivity: clampNormal(this.productivity * 0.5 + this.education_level * 0.3, 10, 10, 100),
        education_level: clampNormal(this.education_level, 15, 0, 100),
        is_muslim: this.is_muslim,
      });
      this.children.push(child);
      children.push(child);
      if (year !== undefined) this.log(year, `Had a child (agent #${child.id}).`);
    }
    return children;
  }

  marriage_step(params, year) {
    if (!this.married) {
      if (this.age >= 20 && this.age <= 45 && Math.random() < params.marriage_rate) {
        this.married = true;
        this.family_size += 1;
        this.trust_in_system += 3;
        this.log(year, 'Got married.');
      }
    } else if (Math.random() > params.marriage_success_rate) {
      this.married = false;
      this.times_divorced += 1;
      this.family_size = Math.max(1, this.family_size - 1);
      this.trust_in_system -= params.divorce_trust_penalty;
      this.log(year, 'Went through a divorce.');
    }
  }

  die(base_mortality_rate) {
    return Math.random() < mortalityProbability(this.age, base_mortality_rate);
  }

  get_net_wealth() {
    return this.wealth - this.debt_level;
  }
}

function clampNormal(mean, stdDev, min, max) {
  let u1 = Math.random() || 1e-9;
  let u2 = Math.random();
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return Math.min(max, Math.max(min, mean + z * stdDev));
}

// Gompertz-Makeham law of mortality: a small age-independent "background"
// hazard (accidents, illness) plus a hazard that grows exponentially with
// age. This keeps childhood and working-age mortality low (as in real life
// tables) and concentrates risk in old age, instead of applying an adult-level
// flat rate to toddlers. base_mortality_rate is calibrated as a multiplier
// around the reference value of 0.01, so the UI slider scales the whole curve.
export function mortalityProbability(age, base_mortality_rate) {
  const scale = base_mortality_rate / 0.01;
  const background = 0.003 * scale;
  const age_risk = 0.00004 * scale * Math.exp(age * 0.085);
  return Math.min(1, background + age_risk);
}

export { clampNormal };
