import React, { useState } from 'react';
import { Trash2, AlertTriangle, Search, Camera, RefreshCw, Filter, ShieldAlert } from 'lucide-react';
import { Bin, BinStatus, WasteType } from '../../types.js';

interface BinManagementProps {
  bins: Bin[];
  onSimulateFill: (binId: string, delta: number) => void;
  onScanImage: (binId: string, imageDescription: string) => void;
}

export const BinManagement: React.FC<BinManagementProps> = ({
  bins,
  onSimulateFill,
  onScanImage
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [wasteTypeFilter, setWasteTypeFilter] = useState<string>('ALL');
  const [selectedBinForScan, setSelectedBinForScan] = useState<Bin | null>(null);
  const [scanDescription, setScanDescription] = useState('');

  const filteredBins = bins.filter(b => {
    const matchesSearch = b.binId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.locationName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.neighborhood.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || b.status === statusFilter;
    const matchesType = wasteTypeFilter === 'ALL' || b.wasteType === wasteTypeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const handleScanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBinForScan || !scanDescription) return;
    onScanImage(selectedBinForScan.binId, scanDescription);
    setSelectedBinForScan(null);
    setScanDescription('');
  };

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 p-4 rounded-xl shadow-xs">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <Trash2 className="w-5 h-5 text-emerald-600" />
            MUNICIPAL BIN DENSITY NETWORK (50 BINS)
          </h2>
          <p className="text-xs text-slate-500">Real-time simulated smart camera & IoT fill rate monitoring</p>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          <div className="relative flex-1 lg:w-64">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search Bin ID or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-xs text-slate-800 rounded-lg px-3 py-1.5 focus:outline-none focus:border-emerald-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="CRITICAL">Critical (&gt;95%)</option>
            <option value="HIGH">High (81-95%)</option>
            <option value="MEDIUM">Medium (61-80%)</option>
            <option value="NORMAL">Normal (31-60%)</option>
            <option value="EMPTY">Empty (0-30%)</option>
          </select>

          <select
            value={wasteTypeFilter}
            onChange={(e) => setWasteTypeFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-xs text-slate-800 rounded-lg px-3 py-1.5 focus:outline-none focus:border-emerald-500"
          >
            <option value="ALL">All Waste Types</option>
            <option value="plastic">Plastic</option>
            <option value="organic">Organic</option>
            <option value="paper">Paper</option>
            <option value="glass">Glass</option>
            <option value="mixed">Mixed</option>
          </select>
        </div>
      </div>

      {/* Bin Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredBins.map((bin) => {
          let statusBadgeClass = 'bg-emerald-50 text-emerald-700 border-emerald-200';
          let fillBarClass = 'bg-emerald-500';

          if (bin.status === 'CRITICAL') {
            statusBadgeClass = 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse';
            fillBarClass = 'bg-rose-500';
          } else if (bin.status === 'HIGH') {
            statusBadgeClass = 'bg-orange-50 text-orange-700 border-orange-200';
            fillBarClass = 'bg-orange-500';
          } else if (bin.status === 'MEDIUM') {
            statusBadgeClass = 'bg-amber-50 text-amber-700 border-amber-200';
            fillBarClass = 'bg-amber-500';
          }

          return (
            <div
              key={bin.id}
              className="bg-white border border-slate-200 hover:border-emerald-300 rounded-xl p-4 flex flex-col justify-between shadow-xs transition-all"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-sm text-slate-900">{bin.binId}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusBadgeClass}`}>
                    {bin.status}
                  </span>
                </div>

                <p className="text-xs text-slate-800 font-semibold mt-1 truncate">{bin.locationName}</p>
                <p className="text-[11px] text-slate-500">{bin.neighborhood}</p>

                {/* Fill Meter Bar */}
                <div className="mt-3 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Fill Level:</span>
                    <span className="font-bold text-slate-900">{bin.fillLevel}%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden border border-slate-200">
                    <div className={`h-full ${fillBarClass}`} style={{ width: `${bin.fillLevel}%` }} />
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500 font-medium">
                  <span>Waste: <strong className="text-teal-700 uppercase">{bin.wasteType}</strong></span>
                  <span>Risk: <strong className="text-amber-700">{bin.estimatedOverflowRisk}</strong></span>
                </div>
              </div>

              {/* Action Controls */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => onSimulateFill(bin.binId, 20)}
                  className="flex-1 py-1.5 px-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-semibold rounded-lg transition-colors cursor-pointer text-center"
                >
                  +20% Fill
                </button>
                <button
                  onClick={() => setSelectedBinForScan(bin)}
                  className="py-1.5 px-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                >
                  <Camera className="w-3.5 h-3.5" />
                  CV Scan
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* CV Scan Simulator Modal */}
      {selectedBinForScan && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl p-6 max-w-md w-full shadow-2xl space-y-4 text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="font-extrabold text-sm text-emerald-700 flex items-center gap-2">
                <Camera className="w-4 h-4" />
                Simulate Camera Vision Scan on {selectedBinForScan.binId}
              </h3>
              <button onClick={() => setSelectedBinForScan(null)} className="text-slate-400 hover:text-slate-700 cursor-pointer font-bold">✕</button>
            </div>

            <form onSubmit={handleScanSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Describe Dumpster Visual Observation (Software Simulation)
                </label>
                <textarea
                  rows={3}
                  value={scanDescription}
                  onChange={(e) => setScanDescription(e.target.value)}
                  placeholder="e.g. Overflowing cardboard boxes and plastic bags stacked 15cm above bin rim in Gandhipuram sector."
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:border-emerald-500 focus:bg-white"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedBinForScan(null)}
                  className="px-3 py-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                >
                  Process Agent Vision Scan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
