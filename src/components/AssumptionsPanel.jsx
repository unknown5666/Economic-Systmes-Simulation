import React from 'react';

export default function AssumptionsPanel() {
  return (
    <div className="assumptions-panel bg-slate-800 p-6 rounded-lg mb-8 max-h-[42rem] overflow-y-auto">
      <h2 className="text-2xl font-bold mb-4">Assumptions & Transparency</h2>

      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-bold text-red-400 mb-2">Capitalism</h3>
          <ul className="text-sm space-y-2">
            <li>• Interest Rate: 5% annually on all capital (wealth compounds)</li>
            <li>• Income Tax: 30% nominal, ~20% effective (due to evasion)</li>
            <li>• Capital Gains Tax: 20% nominal, reduced by same evasion factor</li>
            <li>• Base Wage: $40,000/year</li>
            <li>• Poverty Line: $20,000/year income</li>
            <li>• Unemployment: 5% baseline, spikes to 15% during crises</li>
            <li>• Tax Evasion: agents evade a share of taxes proportional to their tax-evasion skill</li>
            <li>• Regulatory Capture: every N years, wealthy agents' effective tax rate drops further</li>
            <li>• Wealth Limit: none — wealth can accumulate indefinitely</li>
            <li>• Inheritance: no limits — 100% can pass to heirs</li>
            <li>• <strong>Wealthy Return Bonus (new):</strong> investment returns scale with wealth — the richest earn up to double the base interest rate (better investment access). This drives "rich get richer".</li>
            <li>• <strong>Education–Wealth Link (new):</strong> children's education and skills track family wealth; born-poor children start with a lasting disadvantage (low mobility).</li>
            <li>• <strong>Policy Capture (new):</strong> the larger the top 10%'s wealth share, the more welfare erodes and the lower the effective taxes on the rich drift.</li>
            <li>• <strong>Poverty Debt Trap (new):</strong> the poor borrow at high interest to cover income shortfalls, feeding defaults that wipe out their remaining wealth.</li>
            <li>• <strong>Nation-State Resource Competition (new):</strong> every N years capitalist powers clash over resources — elites capture the spoils, ordinary people pay the costs, and some of the working-age poor die.</li>
            <li>• <strong>Pension (new):</strong> payroll-funded pay-as-you-go pension with a modest replacement rate; pays out pro-rata when underfunded by an aging population. Nobody works past 80.</li>
            <li><strong>Source:</strong> OECD Tax Database, IRS evasion studies, Federal Reserve wealth data, Chetty et al. mobility studies (illustrative, not calibrated)</li>
          </ul>
        </div>

        <div>
          <h3 className="text-lg font-bold text-amber-400 mb-2">Democracy (Social Democracy)</h3>
          <ul className="text-sm space-y-2">
            <li>• Market production like capitalism, but with progressive taxation: rates climb from the base rate toward the top rate as income rises</li>
            <li>• Welfare: replaces a large share of the poverty-line gap; unemployment insurance pays a share of the base wage</li>
            <li>• Public pension: payroll-funded, higher replacement than capitalism</li>
            <li>• Public education: sharply weakens the education–wealth link (opportunity is less inherited)</li>
            <li>• Elections every N years: high inequality or low trust pushes policy toward redistribution (democratic responsiveness); wealthy lobbying pulls it back each cycle</li>
            <li>• Corruption: small annual wealth leak — lower than socialism's planning corruption</li>
            <li>• Crises hit softer: the safety net absorbs part of every crash, and trust falls less because institutions visibly respond</li>
            <li><strong>Source:</strong> Nordic model literature, OECD social expenditure data, median-voter and lobbying models (illustrative, not calibrated)</li>
          </ul>
        </div>

        <div>
          <h3 className="text-lg font-bold text-green-400 mb-2">Islam</h3>
          <ul className="text-sm space-y-2">
            <li>• Zakat: 2.5% annual wealth tax on wealth above nisab</li>
            <li>• Nisab Threshold: $50,000 (only wealthy pay zakat)</li>
            <li>• Guaranteed Minimum Income: $10,000/year, funded from the zakat pool</li>
            <li>• Zakat Distribution: 60% direct transfer, 40% infrastructure (healthcare, education)</li>
            <li>• Zakat Enforcement: default 95% compliance — adjustable</li>
            <li>• Waqf (charitable endowments): voluntary donations from wealthy agents</li>
            <li>• Family Wealth Pooling: a share of agents pool resources across generations</li>
            <li>• Riba Prohibition: no interest-bearing loans; profit-sharing returns ~3% instead of 5%</li>
            <li>• Inheritance Law: estate divided among heirs; up to 1/3 to charity (waqf)</li>
            <li>• Jizya: a tax on the non-Muslim share of the population (default 10%), paid instead of zakat, historically levied in exchange for exemption from military conscription and protection of religious practice</li>
            <li><strong>Source:</strong> Quranic verses 2:275-279, 9:29, Hadith collections, Islamic jurisprudence (Fiqh)</li>
          </ul>
        </div>

        <div>
          <h3 className="text-lg font-bold text-blue-400 mb-2">Socialism</h3>
          <ul className="text-sm space-y-2">
            <li>• Income Pooling: all wages pooled centrally</li>
            <li>• Equal Distribution: each agent receives total_income / num_agents</li>
            <li>• Planning Inefficiency: a share of income lost to bureaucracy & miscalculation</li>
            <li>• Motivation Penalty: productivity declines periodically (no profit motive)</li>
            <li>• Innovation Rate: reduced relative to capitalism (no profit incentive for startups)</li>
            <li>• Corruption: a share of resources diverted by the planning authority annually</li>
            <li>• Brain Drain: highest-productivity agents periodically leave the population</li>
            <li>• Central Planning Error: periodic miscalculation causes an income/wealth loss</li>
            <li>• Leveling Resentment: agents well above average wealth are leveled down; creates trust loss</li>
            <li><strong>Source:</strong> Soviet-era economic data, central planning theory, Austrian Economics critiques (illustrative, not calibrated)</li>
          </ul>
        </div>

        <div>
          <h3 className="text-lg font-bold text-yellow-400 mb-2">Crises & Random Events</h3>
          <ul className="text-sm space-y-2">
            <li>• Economic Crash (Year 40, 80, 160): 20-25% wealth loss</li>
            <li>• Pandemic (Year 60, 140): elevated mortality, felt unevenly by wealth in capitalism</li>
            <li>• Climate Disaster (Year 100): 30% severity resource shock</li>
            <li>• War / Social Conflict (Year 120): 15% wealth destruction</li>
            <li>• Technological Displacement (Year 150): 40% severity labor-market shock</li>
            <li>• <strong>Political Conflict (new, fully adjustable in Controls):</strong> unlike the fixed-schedule crises above, this fires probabilistically every year (default 3% chance per system, at least 5 years apart). Each occurrence destroys wealth, drops trust in the system, and raises unemployment and mortality risk for that year — model it as civil unrest, coups, or violent political transitions.</li>
          </ul>
        </div>

        <div>
          <h3 className="text-lg font-bold text-purple-400 mb-2">Key Metrics Explained</h3>
          <ul className="text-sm space-y-2">
            <li>• <strong>Gini Coefficient:</strong> 0 = perfect equality, 1 = perfect inequality</li>
            <li>• <strong>Poverty Rate:</strong> % of population with income below the poverty line</li>
            <li>• <strong>Average Age:</strong> mean age of the living population (a demographic proxy, not a true life-expectancy calculation)</li>
            <li>• <strong>Social Stability:</strong> composite of trust, a poverty-based proxy for unrest, and family stability</li>
            <li>• <strong>Intergenerational Mobility:</strong> correlation between inherited and current wealth (higher = less mobility)</li>
            <li>• <strong>GDP per Capita:</strong> total wealth / population</li>
            <li>• <strong>Crime Rate (new):</strong> not simulated as individual crimes — it's a formula: a base rate, plus poverty's contribution, plus inequality's contribution, minus a relief term from average social trust. All four weights are adjustable in Controls → Population & Society.</li>
            <li>• <strong>Marriage / Divorce Rate (new):</strong> each eligible unmarried adult (age 20-45) has a yearly chance to marry (Marriage Rate). Each married agent has a yearly chance to stay married (Average Marriage Success Rate) — failing that check ends the marriage and costs trust.</li>
            <li>• <strong>Average Children per Family (new):</strong> an intuitive stand-in for the old "fertility rate" — it's the expected number of children an adult has across their fertile years (~20-40), converted internally into an annual per-year probability.</li>
          </ul>
        </div>

        <div className="bg-yellow-900 p-4 rounded text-sm">
          <h4 className="font-bold text-yellow-300 mb-2">Important Caveats</h4>
          <ul className="space-y-1">
            <li>• This is a simplified model. Real economies are vastly more complex.</li>
            <li>• Each system's rules assume a fairly idealized implementation of its stated principles.</li>
            <li>• Historical Islamic states did not enforce zakat at 95%; compliance was typically 60-70%.</li>
            <li>• Socialism's rules stack five independent penalty mechanisms with no offsetting positive one — set any of them to 0 in the Control Panel to isolate the effect of pure equal distribution.</li>
            <li>• The "social stability" crime proxy treats poverty as a direct stand-in for crime; this is a modeling simplification, not an empirical claim, and its coefficients are adjustable.</li>
            <li>• Wealth initialization uses a Pareto distribution as an approximation of real-world inequality, not a precisely calibrated one.</li>
            <li>• The Crime Rate metric is a simplified linear formula (base + poverty + inequality − trust relief), not a criminological model — treat it as directional, not predictive.</li>
            <li>• Jizya, as modeled, is a flat income tax on the non-Muslim share of the population; it does not model the historical exemptions, regional variation, or abolition of jizya in later Islamic states.</li>
            <li>• Political Conflict is independent of, and can stack with, the fixed-schedule crises — a system can experience both in the same year.</li>
            <li>• Adjust parameters to test different scenarios (e.g., "What if zakat was 70% enforced?" or "What if political conflict was twice as likely?")</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
