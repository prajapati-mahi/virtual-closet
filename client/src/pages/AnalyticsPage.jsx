import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
  Legend,
} from "recharts";
import {
  BarChart3,
  TrendingUp,
  Sparkles,
  PieChart as PieIcon,
  DollarSign,
  Shirt,
  Calendar,
  Layers,
  ArrowUpRight,
} from "lucide-react";
import api from "../api/axios";
import Navbar from "../components/Navbar";

const COLOR_PALETTE = ["#D4AF37", "#10B981", "#8B5CF6", "#3B82F6", "#F59E0B", "#EC4899", "#6B7280"];

function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/closet/analytics")
      .then(({ data }) => setData(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 rounded-full border-2 border-amber-400 border-t-transparent animate-spin" />
        </div>
      </div>
    );
  }

  if (!data || data.totalItems === 0) {
    return (
      <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center max-w-md p-8 rounded-3xl bg-neutral-900 border border-neutral-800 space-y-4">
            <BarChart3 className="w-12 h-12 text-amber-400 mx-auto" />
            <h2 className="font-luxury text-xl font-semibold text-neutral-100">No Wardrobe Analytics Yet</h2>
            <p className="text-xs text-neutral-400">
              Upload garments into your virtual closet to generate utilization, color palette, and cost-per-wear charts.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-emerald-400 font-mono">
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Wardrobe Intelligence & Insights</span>
            </div>
            <h1 className="font-luxury text-3xl sm:text-4xl font-bold text-neutral-100 mt-1">
              Closet Analytics Dashboard
            </h1>
            <p className="text-xs text-neutral-400 mt-1">
              Comprehensive breakdown of wear frequency, color distribution, seasonal utilization, and cost-per-wear.
            </p>
          </div>
        </div>

        {/* Top 4 KPI Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-6 rounded-3xl bg-neutral-900/70 border border-neutral-800 space-y-1">
            <span className="text-[11px] text-neutral-400 font-mono uppercase tracking-wider">Total Collection</span>
            <p className="text-3xl font-luxury font-bold text-neutral-100">{data.totalItems} Items</p>
            <p className="text-[10px] text-neutral-500 font-mono">{data.activeCount || data.totalItems} active in rotation</p>
          </div>

          <div className="p-6 rounded-3xl bg-neutral-900/70 border border-neutral-800 space-y-1">
            <span className="text-[11px] text-neutral-400 font-mono uppercase tracking-wider">Utilization Rate</span>
            <p className="text-3xl font-luxury font-bold text-emerald-400">{data.utilizationPercent}%</p>
            <p className="text-[10px] text-emerald-500 font-mono">Active wardrobe engagement</p>
          </div>

          <div className="p-6 rounded-3xl bg-neutral-900/70 border border-neutral-800 space-y-1">
            <span className="text-[11px] text-neutral-400 font-mono uppercase tracking-wider">Unworn / Idle Pieces</span>
            <p className="text-3xl font-luxury font-bold text-amber-400">{data.neverWornCount}</p>
            <p className="text-[10px] text-amber-500 font-mono">Recommended for rotation</p>
          </div>

          <div className="p-6 rounded-3xl bg-neutral-900/70 border border-neutral-800 space-y-1">
            <span className="text-[11px] text-neutral-400 font-mono uppercase tracking-wider">Wardrobe Valuation</span>
            <p className="text-3xl font-luxury font-bold text-neutral-100">
              ₹{(data.totalEstimatedValue || 0).toLocaleString()}
            </p>
            <p className="text-[10px] text-neutral-500 font-mono">Estimated total asset value</p>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Color Palette Distribution */}
          <div className="lg:col-span-6 p-6 rounded-3xl bg-neutral-900/70 border border-neutral-800 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
              <h3 className="font-luxury text-base font-semibold text-neutral-200 flex items-center gap-2">
                <PieIcon className="w-4 h-4 text-amber-400" />
                Color Harmony Breakdown
              </h3>
            </div>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.colorDistribution}>
                  <XAxis dataKey="name" stroke="#71717A" fontSize={11} />
                  <YAxis stroke="#71717A" fontSize={11} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      background: "#18181B",
                      border: "1px solid #3F3F46",
                      borderRadius: "0.75rem",
                      fontSize: "12px",
                      color: "#FAFAFA",
                    }}
                  />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {data.colorDistribution?.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLOR_PALETTE[index % COLOR_PALETTE.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Seasonal Distribution */}
          <div className="lg:col-span-6 p-6 rounded-3xl bg-neutral-900/70 border border-neutral-800 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
              <h3 className="font-luxury text-base font-semibold text-neutral-200 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-400" />
                Seasonal Suitability
              </h3>
            </div>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.seasonalDistribution || []}>
                  <XAxis dataKey="season" stroke="#71717A" fontSize={11} />
                  <YAxis stroke="#71717A" fontSize={11} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      background: "#18181B",
                      border: "1px solid #3F3F46",
                      borderRadius: "0.75rem",
                      fontSize: "12px",
                      color: "#FAFAFA",
                    }}
                  />
                  <Bar dataKey="count" fill="#10B981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Most Worn vs Never Worn Lists */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Most Worn */}
          <div className="p-6 rounded-3xl bg-neutral-900/70 border border-neutral-800 space-y-4">
            <h3 className="font-luxury text-base font-semibold text-neutral-200 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-amber-400" />
              Most Worn Staples
            </h3>

            <div className="space-y-2.5">
              {data.mostWorn.map((item) => (
                <div
                  key={item._id}
                  className="p-3 rounded-2xl bg-neutral-950 border border-neutral-800 flex items-center justify-between gap-3"
                >
                  <img src={item.imageUrl} alt={item.name} className="w-12 h-12 object-contain rounded-xl bg-neutral-900 p-1" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-neutral-200 truncate">{item.name}</p>
                    <p className="text-[10px] text-neutral-500 uppercase">{item.category} · {item.color}</p>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-amber-500/10 border border-amber-500/30 text-amber-300">
                    {item.wornCount}× Worn
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Underutilized Pieces */}
          <div className="p-6 rounded-3xl bg-neutral-900/70 border border-neutral-800 space-y-4">
            <h3 className="font-luxury text-base font-semibold text-neutral-200 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              Rotation Suggestions ({data.neverWornCount} Unworn)
            </h3>

            <div className="space-y-2.5">
              {data.neverWornItems.length === 0 ? (
                <p className="text-xs text-neutral-500 text-center py-8">
                  100% Wardrobe engagement! All garments have been worn at least once.
                </p>
              ) : (
                data.neverWornItems.slice(0, 5).map((item) => (
                  <div
                    key={item._id}
                    className="p-3 rounded-2xl bg-neutral-950 border border-neutral-800 flex items-center justify-between gap-3"
                  >
                    <img src={item.imageUrl} alt={item.name} className="w-12 h-12 object-contain rounded-xl bg-neutral-900 p-1" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-neutral-200 truncate">{item.name}</p>
                      <p className="text-[10px] text-neutral-500 uppercase">{item.category} · {item.color}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-mono bg-neutral-900 border border-neutral-700 text-neutral-400">
                      0× Worn
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Cost Per Wear Table */}
        <div className="p-6 rounded-3xl bg-neutral-900/70 border border-neutral-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-luxury text-base font-semibold text-neutral-200 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-400" />
              Cost-Per-Wear Efficiency & Value Tracker
            </h3>
            <span className="text-[10px] text-neutral-500 font-mono">Calculated from purchase price & wear logs</span>
          </div>

          {data.costPerWearList.length === 0 ? (
            <p className="text-xs text-neutral-500 py-6 text-center">
              Add purchase prices when uploading or buying garments to track cost-per-wear value!
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-neutral-800 text-neutral-400 font-mono uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-4">Garment Title</th>
                    <th className="py-3 px-4">Purchase Price</th>
                    <th className="py-3 px-4">Times Worn</th>
                    <th className="py-3 px-4">Cost / Wear</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800/60">
                  {data.costPerWearList.map((item) => (
                    <tr key={item.id} className="hover:bg-neutral-900/40 transition-colors">
                      <td className="py-3.5 px-4 font-medium text-neutral-200 truncate max-w-xs">{item.name}</td>
                      <td className="py-3.5 px-4 font-mono text-neutral-300">₹{item.price?.toLocaleString()}</td>
                      <td className="py-3.5 px-4 font-mono text-neutral-300">{item.wornCount}×</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-emerald-400">₹{item.costPerWear}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default AnalyticsPage;