import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import api from "../api/axios";
import Navbar from "../components/Navbar";

const COLOR_HEX = {
  black: "#1a1a1a", white: "#f5f5f5", grey: "#808080", navy: "#1e2a46",
  blue: "#2857c8", red: "#be1e1e", green: "#287a3c", olive: "#646428",
  yellow: "#dcc828", orange: "#dc781e", brown: "#6e4628", beige: "#d2be96",
  pink: "#e696b4", purple: "#6e3296", unknown: "#555555",
};

function AnalyticsPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get("/closet/analytics").then(({ data }) => setData(data));
  }, []);

  if (!data) {
    return (
      <div className="min-h-screen bg-neutral-950 text-neutral-100">
        <Navbar />
        <p className="px-6 py-8 text-neutral-500 text-sm">Loading analytics...</p>
      </div>
    );
  }

  if (data.totalItems === 0) {
    return (
      <div className="min-h-screen bg-neutral-950 text-neutral-100">
        <Navbar />
        <p className="px-6 py-8 text-neutral-500 text-sm">
          Add items to My Closet to see analytics here.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <Navbar />
      <div className="px-6 py-8 max-w-4xl mx-auto">
        <h1 className="text-2xl font-semibold mb-6">Closet Analytics</h1>

        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
            <p className="text-2xl font-semibold">{data.totalItems}</p>
            <p className="text-xs text-neutral-500">Total items</p>
          </div>
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
            <p className="text-2xl font-semibold">{data.utilizationPercent}%</p>
            <p className="text-xs text-neutral-500">Wardrobe utilization</p>
          </div>
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
            <p className="text-2xl font-semibold">{data.neverWornCount}</p>
            <p className="text-xs text-neutral-500">Never worn</p>
          </div>
        </div>

        <div className="mb-8">
          <h2 className="text-sm font-medium text-neutral-400 mb-3">Color distribution</h2>
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4" style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.colorDistribution}>
                <XAxis dataKey="color" stroke="#737373" fontSize={12} />
                <YAxis stroke="#737373" fontSize={12} allowDecimals={false} />
                <Tooltip contentStyle={{ background: "#171717", border: "1px solid #262626" }} />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {data.colorDistribution.map((entry, i) => (
                    <Cell key={i} fill={COLOR_HEX[entry.color] || "#555"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-8">
          <div>
            <h2 className="text-sm font-medium text-neutral-400 mb-3">Most worn</h2>
            <div className="flex flex-col gap-2">
              {data.mostWorn.map((item) => (
                <div key={item._id} className="flex items-center gap-3 bg-neutral-900 border border-neutral-800 rounded-lg p-2">
                  <img src={item.imageUrl} alt={item.name} className="w-10 h-10 object-cover rounded" />
                  <div className="flex-1">
                    <p className="text-sm truncate">{item.name}</p>
                  </div>
                  <p className="text-xs text-neutral-500">{item.wornCount}×</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-sm font-medium text-neutral-400 mb-3">Never worn ({data.neverWornCount})</h2>
            <div className="flex flex-col gap-2">
              {data.neverWornItems.length === 0 ? (
                <p className="text-xs text-neutral-600">Everything's getting worn — nice.</p>
              ) : (
                data.neverWornItems.map((item) => (
                  <div key={item._id} className="flex items-center gap-3 bg-neutral-900 border border-neutral-800 rounded-lg p-2">
                    <img src={item.imageUrl} alt={item.name} className="w-10 h-10 object-cover rounded" />
                    <p className="text-sm truncate flex-1">{item.name}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-medium text-neutral-400 mb-3">Cost per wear</h2>
          {data.costPerWearList.length === 0 ? (
            <p className="text-xs text-neutral-600">
              No priced items yet — cost-per-wear is tracked for items purchased through the store.
            </p>
          ) : (
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-neutral-500 text-xs">
                    <th className="p-3">Item</th>
                    <th className="p-3">Price</th>
                    <th className="p-3">Worn</th>
                    <th className="p-3">Cost/wear</th>
                  </tr>
                </thead>
                <tbody>
                  {data.costPerWearList.map((item) => (
                    <tr key={item.id} className="border-t border-neutral-800">
                      <td className="p-3 truncate max-w-[200px]">{item.name}</td>
                      <td className="p-3">₹{item.price}</td>
                      <td className="p-3">{item.wornCount}×</td>
                      <td className="p-3 font-medium">₹{item.costPerWear}</td>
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