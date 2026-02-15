import { useState } from 'react';
import { Command } from '@tauri-apps/plugin-shell';
import Sidebar from "./components/Sidebar";
import SpectrumChart from "./components/SpectrumChart";

function App() {
  const [chartData, setChartData] = useState<{ x: number[], y: number[] } | undefined>(undefined);
  const [processedData, setProcessedData] = useState<{ x: number[], y: number[] } | undefined>(undefined);
  const [fileName, setFileName] = useState<string | null>(null);
  const [xAxisLabel, setXAxisLabel] = useState<string>("Raman Shift (cm⁻¹)");
  const [yAxisLabel, setYAxisLabel] = useState<string>("Intensity (a.u.)");
  const [isProcessing, setIsProcessing] = useState(false);

  // --- 1. FUNKCE PRO KOMUNIKACI S PYTHONEM ---
  const runBaselineCorrection = async () => {
    if (!chartData) return;
    setIsProcessing(true);

    try {
      console.log("Spouštím Python...");
      // 1. Vytvoříme příkaz (ZDE MUSÍ BÝT 'python')
      const command = Command.create('python', [
        'python-backend/api.py'
      ]);

      // 2. Nastavíme čtení výstupu UŽ TADY (na objektu command, ne child!)
      let outputBuffer = "";
      command.stdout.on('data', line => {
        outputBuffer += line;
        try {
            const response = JSON.parse(outputBuffer);
            if (response.status === "success") {
                setProcessedData({
                    x: chartData.x,
                    y: response.y_processed
                });
            }
            // child.kill() už volat nemusíme, skript doběhne sám
            setIsProcessing(false);
        } catch (e) {
            // Čekáme na zbytek dat
        }
      });
      
      command.stderr.on('data', line => console.error(`Python Error: ${line}`));

      // 3. Teprve teď spustíme proces
      const child = await command.spawn();
      
      // 4. Pošleme data
      const payload = JSON.stringify({
        command: "baseline",
        y: chartData.y,
        params: { lam: 1000, p: 0.01 }
      });
      
      await child.write(payload + "\n");

    } catch (err) {
      console.error("Chyba:", err);
      setIsProcessing(false);
    }
  };

  // --- 2. FUNKCE PRO NAČTENÍ SOUBORU ---
  const parseSpectrumFile = async (file: File) => {
    const text = await file.text();
    const lines = text.split('\n');
    const x: number[] = [];
    const y: number[] = [];

    lines.forEach(line => {
      let cleanLine = line.trim();
      
      // Odstranění a podobných
      if (cleanLine.includes('[')) {
         cleanLine = cleanLine.replace(/\[.*?\]/g, "");
      }
      
      cleanLine = cleanLine.trim();
      if (!cleanLine) return; // Zde byla ta chyba, teď je to opraveno
      
      const parts = cleanLine.split(/\s+/);
      
      if (parts.length >= 2) {
        const valX = parseFloat(parts[0].replace(',', '.'));
        const valY = parseFloat(parts[1].replace(',', '.'));
        
        if (!isNaN(valX) && !isNaN(valY)) {
          x.push(valX);
          y.push(valY);
        }
      }
    });

    setChartData({ x, y });
    setProcessedData(undefined);
    setFileName(file.name);
  };

  return (
    <div className="flex h-screen w-screen bg-black text-white overflow-hidden">
      <Sidebar 
        onFileUpload={parseSpectrumFile} 
        fileName={fileName}
        xAxisLabel={xAxisLabel}
        yAxisLabel={yAxisLabel}
        setXAxisLabel={setXAxisLabel}
        setYAxisLabel={setYAxisLabel}
      />

      <main className="flex-1 flex flex-col min-w-0 bg-neutral-950">
        <header className="h-14 border-b border-neutral-800 flex items-center justify-between px-6 bg-neutral-950/50 backdrop-blur">
          <h1 className="font-medium text-neutral-200">Interactive Preview</h1>
          
          <div className="flex items-center gap-4">
             {isProcessing && <span className="text-yellow-500 text-xs animate-pulse">Processing...</span>}
             
             <button 
                onClick={runBaselineCorrection}
                disabled={!chartData || isProcessing}
                className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white px-3 py-1 rounded text-sm font-medium transition-colors"
             >
                Auto Baseline
             </button>

             <div className="flex gap-2">
                <span className="text-xs text-neutral-500 bg-neutral-900 px-2 py-1 rounded border border-neutral-800">
                    X: {xAxisLabel}
                </span>
                <span className="text-xs text-neutral-500 bg-neutral-900 px-2 py-1 rounded border border-neutral-800">
                    Y: {yAxisLabel}
                </span>
             </div>
          </div>
        </header>

        <div className="flex-1 relative min-h-0 bg-neutral-900/50 m-4 rounded-xl border border-neutral-800 overflow-hidden">
           <SpectrumChart 
             data={processedData || chartData} 
             xAxisLabel={xAxisLabel}
             yAxisLabel={yAxisLabel}
           />
        </div>
      </main>
    </div>
  );
}

export default App;