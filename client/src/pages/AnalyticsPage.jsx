import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import api from "../api/axios";
import Navbar from "../components/Navbar";

const COLOR_HEX = {
  black: "#1a1a1a", white: "#f5f5f5", grey: "#808080", navy: "#1e2a46",
  blue: "#2857c8", red: "#be1e1e", green: "#287a3c", olive: "#646428",
  yellow: "#dcc828", orange: "#dc781e", brown: "#6e4628", beige: "#d2be96",
  pink: "#e696b4", purple: "#6e3296", unknown: "#B8AE9C",
};

function AnalyticsPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get("/closet/analytics").then(({ data }) => setData(data));
  }, []);

  if (!data) {
    return (
      <div style={{ backgroundColor: "var(--color-muslin)", minHeight: "100vh" }}>
        <Navbar />
        <p className="px-6 py-8 font-mono text-sm opacity-60">Loading analytics...</p>
      </div>
    );
  }

  if (data.totalItems === 0) {
    return (
      <div style={{ backgroundColor: "var(--color-muslin)", minHeight: "100vh" }}>
        <Navbar />
        <p className="px-6 py-8 font-mono text-sm opacity-60">Add items to My Closet to see analytics here.</p>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: "var(--color-muslin)", minHeight: "100vh", color: "var(--color-ink)" }}>
      <Navbar />
      <div className="px-6 py-8 max-w-4xl mx-auto">
        <h1 className="font-display text-3xl mb-6">Closet Analytics</h1>

        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="tag-card p-4">
            <p className="font-mono text-2xl">{data.totalItems}</p>
            <p className="text-xs opacity-50 font-display uppercase">Total items</p>
          </div>
          <div className="tag-card p-4">
            <p className="font-mono text-2xl">{data.utilizationPercent}%</p>
            <p className="text-xs opacity-50 font-display uppercase">Wardrobe utilization</p>
          </div>
          <div className="tag-card p-4">
            <p className="font-mono text-2xl">{data.neverWornCount}</p>
            <p className="text-xs opacity-50 font-display uppercase">Never worn</p>
          </div>
        </div>

        <div className="mb-8">
          <h2 className="text-xs uppercase opacity-50 font-display mb-3">Color distribution</h2>
          <div className="tag-card p-4" style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.colorDistribution}>
                <XAxis dataKey="color" stroke="#8A8072" fontSize={12} />
                <YAxis stroke="#8A8072" fontSize={12} allowDecimals={false} />
                <Tooltip contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-stitch)" }} />
                <Bar dataKey="count" radius={[2, 2, 0, 0]}>
                  {data.colorDistribution.map((entry, i) => (
                    <Cell key={i} fill={COLOR_HEX[entry.color] || "#B8AE9C"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-8">
          <div>
            <h2 className="text-xs uppercase opacity-50 font-display mb-3">Most worn</h2>
            <div className="flex flex-col gap-2">
              {data.mostWorn.map((item) => (
                <div key={item._id} className="tag-card p-2 flex items-center gap-3">
                  <img src={item.imageUrl} alt={item.name} className="w-10 h-10 object-cover rounded" />
                  <p className="text-sm truncate flex-1">{item.name}</p>
                  <p className="text-xs opacity-50 font-mono">{item.wornCount}×</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-xs uppercase opacity-50 font-display mb-3">Never worn ({data.neverWornCount})</h2>
            <div className="flex flex-col gap-2">
              {data.neverWornItems.length === 0 ? (
                <p className="text-xs opacity-40 font-mono">Everything's getting worn — nice.</p>
              ) : (
                data.neverWornItems.map((item) => (
                  <div key={item._id} className="tag-card p-2 flex items-center gap-3">
                    <img src={item.imageUrl} alt={item.name} className="w-10 h-10 object-cover rounded" />
                    <p className="text-sm truncate flex-1">{item.name}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-xs uppercase opacity-50 font-display mb-3">Cost per wear</h2>
          {data.costPerWearList.length === 0 ? (
            <p className="text-xs opacity-40 font-mono">
              No priced items yet — cost-per-wear is tracked for items purchased through the store.
            </p>
          ) : (
            <div className="tag-card overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase opacity-50 font-display">
                    <th className="p-3">Item</th>
                    <th className="p-3">Price</th>
                    <th className="p-3">Worn</th>
                    <th className="p-3">Cost/wear</th>
                  </tr>
                </thead>
                <tbody>
                  {data.costPerWearList.map((item) => (
                    <tr key={item.id} className="dashed-divider">
                      <td className="p-3 truncate max-w-[200px]">{item.name}</td>
                      <td className="p-3 font-mono">₹{item.price}</td>
                      <td className="p-3 font-mono">{item.wornCount}×</td>
                      <td className="p-3 font-mono font-medium">₹{item.costPerWear}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AnalyticsPage;