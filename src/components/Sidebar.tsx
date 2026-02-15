import React, { useRef } from 'react';
import { FileText, Activity, Settings, Plus, Upload, BarChart3 } from 'lucide-react';

interface SidebarProps {
  onFileUpload: (file: File) => void;
  fileName?: string | null;
  // Nové funkce pro změnu textu, které nám pošle App.tsx
  xAxisLabel: string;
  yAxisLabel: string;
  setXAxisLabel: (val: string) => void;
  setYAxisLabel: (val: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  onFileUpload, 
  fileName, 
  xAxisLabel, 
  yAxisLabel, 
  setXAxisLabel, 
  setYAxisLabel 
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onFileUpload(file);
    }
  };

  return (
    <div className="w-80 h-full bg-neutral-900 border-r border-neutral-800 flex flex-col text-sm">
      <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept=".txt,.csv,.dat" />

      {/* HLAVIČKA */}
      <div className="p-4 border-b border-neutral-800 flex items-center gap-2">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">S</div>
        <div>
          <h2 className="font-bold text-neutral-100">Spectral Studio</h2>
          <p className="text-xs text-neutral-500">v0.1.0 Alpha</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* DATA SEKCE */}
        <div className="p-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Data</h3>
            <button onClick={handleUploadClick} className="p-1 hover:bg-neutral-800 rounded text-neutral-400 transition-colors" title="Load File">
              <Upload size={14} />
            </button>
          </div>
          <div className="space-y-1">
            {fileName ? (
              <div className="flex items-center gap-3 p-2 bg-blue-500/10 text-blue-400 rounded-md border border-blue-500/20">
                <FileText size={16} /><span className="truncate">{fileName}</span>
              </div>
            ) : (
              <p className="text-neutral-600 text-xs italic px-2">No file loaded</p>
            )}
          </div>
        </div>

        {/* NOVÁ SEKCE: VISUALIZATION (Změna os) */}
        <div className="p-4 border-t border-neutral-800">
           <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-3 flex items-center gap-2">
             <BarChart3 size={14}/> Graph Settings
           </h3>
           <div className="space-y-3">
             <div>
               <label className="text-xs text-neutral-500 block mb-1">X Axis Label</label>
               <input 
                 type="text" 
                 value={xAxisLabel}
                 onChange={(e) => setXAxisLabel(e.target.value)}
                 className="w-full bg-neutral-950 border border-neutral-800 rounded px-2 py-1 text-neutral-300 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-900"
               />
             </div>
             <div>
               <label className="text-xs text-neutral-500 block mb-1">Y Axis Label</label>
               <input 
                 type="text" 
                 value={yAxisLabel}
                 onChange={(e) => setYAxisLabel(e.target.value)}
                 className="w-full bg-neutral-950 border border-neutral-800 rounded px-2 py-1 text-neutral-300 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-900"
               />
             </div>
           </div>
        </div>
      </div>

      {/* PROCESSING SEKCE */}
      <div className="p-4 border-t border-neutral-800 bg-neutral-900">
        <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-3">Processing</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between text-neutral-300 hover:text-white cursor-pointer group">
            <div className="flex items-center gap-2"><Activity size={16} className="text-green-500" /><span>Baseline</span></div>
            <Settings size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </div>
        <button className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-md flex items-center justify-center gap-2 transition-colors">
          <Plus size={16} /><span>Add Process</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;