import React from 'react';

export default function AssumptionsPanel() {
  return (
    <div className="assumptions-panel bg-slate-800 p-6 rounded-lg mb-8 max-h-96 overflow-y-auto">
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
            <li><strong>Source:</strong> OECD Tax Database, IRS evasion studies, Federal Reserve wealth data (illustrative, not calibrated)</li>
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
            <li><strong>Source:</strong> Quranic verses 2:275-279, Hadith collections, Islamic jurisprudence (Fiqh)</li>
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
            <li>• Adjust parameters to test different scenarios (e.g., "What if zakat was 70% enforced?")</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
