import React from 'react';
import { jsPDF } from 'jspdf';
import Papa from 'papaparse';
import { SYSTEMS } from '../utils/constants';

const PANEL_CLASSES = {
  capitalism: { bg: 'bg-red-900', text: 'text-red-300' },
  democracy: { bg: 'bg-amber-900', text: 'text-amber-300' },
  islam: { bg: 'bg-green-900', text: 'text-green-300' },
  socialism: { bg: 'bg-blue-900', text: 'text-blue-300' },
};

const PDF_COLORS = {
  capitalism: [200, 0, 0],
  democracy: [200, 130, 0],
  islam: [0, 130, 0],
  socialism: [0, 0, 200],
};

export default function ReportGenerator({ metricsHistory, parameters }) {
  const finalYear = Math.max(
    ...SYSTEMS.flatMap((s) => Object.keys(metricsHistory[s.key] || {}).map(Number)),
    0
  );

  const exportToCSV = () => {
    const data = [];
    for (let year = 0; year <= finalYear; year++) {
      const row = { year };
      ['population', 'gini', 'poverty_rate', 'life_expectancy', 'gdp_per_capita', 'top_10_share', 'bottom_50_share', 'mobility', 'social_stability'].forEach(
        (metric) => {
          SYSTEMS.forEach((s) => {
            if (metricsHistory[s.key][year]) row[`${s.key}_${metric}`] = metricsHistory[s.key][year][metric];
          });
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
    let y = 55;

    SYSTEMS.forEach((s) => {
      const metrics = metricsHistory[s.key][finalYear] || {};
      const [r, g, b] = PDF_COLORS[s.key];
      doc.setTextColor(r, g, b);
      doc.text(s.label.toUpperCase(), 20, y);
      y += 8;

      doc.setTextColor(0, 0, 0);
      doc.text(`Population: ${metrics.population ?? 0}`, 25, y);
      y += 6;
      doc.text(`Gini Coefficient: ${(metrics.gini || 0).toFixed(2)}`, 25, y);
      y += 6;
      doc.text(`Poverty Rate: ${((metrics.poverty_rate || 0) * 100).toFixed(1)}%`, 25, y);
      y += 6;
      doc.text(`Average Age: ${(metrics.life_expectancy || 0).toFixed(1)} years`, 25, y);
      y += 6;
      doc.text(
        `GDP per Capita: $${(metrics.gdp_per_capita || 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
        25,
        y
      );
      y += 12;
    });

    doc.save('systems-simulation-report.pdf');
  };

  return (
    <div className="bg-slate-800 p-6 rounded-lg mt-8">
      <h3 className="text-2xl font-bold mb-4">Final Results (Year {finalYear})</h3>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-6">
        {SYSTEMS.map((s) => {
          const m = metricsHistory[s.key][finalYear] || {};
          const classes = PANEL_CLASSES[s.key];
          return (
            <div key={s.key} className={`${classes.bg} p-4 rounded`}>
              <h4 className={`${classes.text} font-bold mb-3`}>{s.label}</h4>
              <p>Gini: {(m.gini || 0).toFixed(2)}</p>
              <p>Poverty: {((m.poverty_rate || 0) * 100).toFixed(1)}%</p>
              <p>Population: {m.population ?? 0}</p>
            </div>
          );
        })}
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
