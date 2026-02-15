import React from 'react';
import Plot from 'react-plotly.js';

interface SpectrumChartProps {
  data?: {
    x: number[];
    y: number[];
  };
  // Tady definujeme, že graf nově umí přijímat názvy os
  xAxisLabel: string;
  yAxisLabel: string;
}

const SpectrumChart: React.FC<SpectrumChartProps> = ({ data, xAxisLabel, yAxisLabel }) => {
  // Pokud nejsou data, zobrazíme demo křivku
  const xValues = data?.x || Array.from({ length: 100 }, (_, i) => 400 + i * 10);
  const yValues = data?.y || xValues.map(x => Math.sin(x / 50) * 1000 + Math.random() * 200 + 5000);

  return (
    <div className="w-full h-full min-h-[400px]">
      <Plot
        className="w-full h-full"
        data={[
          {
            x: xValues,
            y: yValues,
            type: 'scatter',
            mode: 'lines',
            marker: { color: '#3b82f6' },
            name: 'Spectrum',
            line: { width: 2 }
          },
        ]}
        layout={{
          autosize: true,
          paper_bgcolor: 'rgba(0,0,0,0)',
          plot_bgcolor: 'rgba(0,0,0,0)',
          
          xaxis: {
            title: xAxisLabel, // ZDE: Použijeme tvůj název osy X
            color: '#a3a3a3',
            gridcolor: '#262626',
            zerolinecolor: '#262626',
            showgrid: true,
            // Přidáme trochu místa dole, aby se text nevešel do čísel
            titlefont: { size: 14 }
          },
          yaxis: {
            title: yAxisLabel, // ZDE: Použijeme tvůj název osy Y
            color: '#a3a3a3',
            gridcolor: '#262626',
            zerolinecolor: '#262626',
            showgrid: true,
            titlefont: { size: 14 }
          },
          
          showlegend: false,
          margin: { l: 70, r: 20, t: 30, b: 60 }, // Zvětšené okraje pro popisky
          font: { family: 'Inter, sans-serif' }
        }}
        useResizeHandler={true}
        config={{
            displayModeBar: true,
            displaylogo: false,
            responsive: true
        }}
      />
    </div>
  );
};

export default SpectrumChart;