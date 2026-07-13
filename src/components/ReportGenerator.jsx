import React from 'react';
import { jsPDF } from 'jspdf';
import Papa from 'papaparse';

export default function ReportGenerator({ metricsHistory, parameters }) {
  const finalYear = Math.max(
    ...Object.keys(metricsHistory.capitalism).map(Number),
    ...Object.keys(metricsHistory.islam).map(Number),
    ...Object.keys(metricsHistory.socialism).map(Number),
    0
  );

  const exportToCSV = () => {
    const data = [];
    for (let year = 0; year <= finalYear; year++) {
      const row = { year };
      ['gini', 'poverty_rate', 'life_expectancy', 'gdp_per_capita', 'top_10_share', 'bottom_50_share', 'social_stability'].forEach(
        (metric) => {
          if (metricsHistory.capitalism[year]) row[`capitalism_${metric}`] = metricsHistory.capitalism[year][metric];
          if (metricsHistory.islam[year]) row[`islam_${metric}`] = metricsHistory.islam[year][metric];
          if (metricsHistory.socialism[year]) row[`socialism_${metric}`] = metricsHistory.socialism[year][metric];
        }
      );
      data.push(row);
    }

    const csv = Papa.unparse(data);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'systems-simulation-results.csv';
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('Systems Simulation Lab - Final Report', 20, 20);

    doc.setFontSize(12);
    doc.text(`${finalYear}-Year Simulation Results`, 20, 40);

    doc.setFontSize(10);
    let y = 60;

    ['capitalism', 'islam', 'socialism'].forEach((system) => {
      const metrics = metricsHistory[system][finalYear] || {};

      doc.setTextColor(system === 'capitalism' ? 200 : 0, system === 'islam' ? 130 : 0, system === 'socialism' ? 200 : 0);
      doc.text(system.toUpperCase(), 20, y);
      y += 10;

      doc.setTextColor(0, 0, 0);
      doc.text(`Gini Coefficient: ${(metrics.gini || 0).toFixed(2)}`, 25, y);
      y += 7;
      doc.text(`Poverty Rate: ${((metrics.poverty_rate || 0) * 100).toFixed(1)}%`, 25, y);
      y += 7;
      doc.text(`Average Age: ${(metrics.life_expectancy || 0).toFixed(1)} years`, 25, y);
      y += 7;
      doc.text(
        `GDP per Capita: $${(metrics.gdp_per_capita || 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
        25,
        y
      );
      y += 15;
    });

    doc.save('systems-simulation-report.pdf');
  };

  const finalGini = {
    capitalism: metricsHistory.capitalism[finalYear]?.gini || 0,
    islam: metricsHistory.islam[finalYear]?.gini || 0,
    socialism: metricsHistory.socialism[finalYear]?.gini || 0,
  };

  const finalPoverty = {
    capitalism: (metricsHistory.capitalism[finalYear]?.poverty_rate || 0) * 100,
    islam: (metricsHistory.islam[finalYear]?.poverty_rate || 0) * 100,
    socialism: (metricsHistory.socialism[finalYear]?.poverty_rate || 0) * 100,
  };

  return (
    <div className="bg-slate-800 p-6 rounded-lg mt-8">
      <h3 className="text-2xl font-bold mb-4">Final Results (Year {finalYear})</h3>

      <div className="grid grid-cols-3 gap-6">
        <div className="bg-red-900 p-4 rounded">
          <h4 className="text-red-300 font-bold mb-3">Capitalism</h4>
          <p>Gini: {finalGini.capitalism.toFixed(2)}</p>
          <p>Poverty: {finalPoverty.capitalism.toFixed(1)}%</p>
        </div>

        <div className="bg-green-900 p-4 rounded">
          <h4 className="text-green-300 font-bold mb-3">Islam</h4>
          <p>Gini: {finalGini.islam.toFixed(2)}</p>
          <p>Poverty: {finalPoverty.islam.toFixed(1)}%</p>
        </div>

        <div className="bg-blue-900 p-4 rounded">
          <h4 className="text-blue-300 font-bold mb-3">Socialism</h4>
          <p>Gini: {finalGini.socialism.toFixed(2)}</p>
          <p>Poverty: {finalPoverty.socialism.toFixed(1)}%</p>
        </div>
      </div>

      <div className="mt-6 space-x-4">
        <button onClick={exportToCSV} className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded">
          Export to CSV
        </button>
        <button onClick={exportToPDF} className="px-6 py-2 bg-purple-600 hover:bg-purple-700 rounded">
          Export PDF Report
        </button>
      </div>
    </div>
  );
}
