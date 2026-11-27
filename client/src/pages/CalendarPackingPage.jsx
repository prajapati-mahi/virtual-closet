import { useState, useEffect } from "react";
import {
  Calendar as CalendarIcon,
  Luggage,
  Sparkles,
  Plus,
  Trash2,
  CheckCircle2,
  CloudSun,
  AlertTriangle,
  MapPin,
  Clock,
  Shirt,
  CheckSquare,
  Square,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "../components/Navbar";
import api from "../api/axios";

function CalendarPackingPage() {
  const [activeTab, setActiveTab] = useState("calendar"); // 'calendar' or 'packing'

  // Calendar State
  const [events, setEvents] = useState([]);
  const [closetItems, setClosetItems] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [eventTitle, setEventTitle] = useState("");
  const [eventOccasion, setEventOccasion] = useState("casual");
  const [selectedOutfitItems, setSelectedOutfitItems] = useState([]);
  const [repeatWarning, setRepeatWarning] = useState(null);
  const [scheduling, setScheduling] = useState(false);

  // Packing Trips State
  const [trips, setTrips] = useState([]);
  const [destination, setDestination] = useState("");
  const [startDate, setStartDate] = useState(new Date().toISOString().split("T")[0]);
  const [endDate, setEndDate] = useState(
    new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );
  const [tripType, setTripType] = useState("vacation");
  const [generatingTrip, setGeneratingTrip] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState(null);

  useEffect(() => {
    fetchEvents();
    fetchCloset();
    fetchTrips();
  }, []);

  const fetchEvents = async () => {
    try {
      const { data } = await api.get("/calendar/events");
      setEvents(data || []);
    } catch (err) {
      console.warn("Could not fetch calendar events:", err);
    }
  };

  const fetchCloset = async () => {
    try {
      const { data } = await api.get("/closet");
      setClosetItems(data || []);
    } catch (err) {
      console.warn("Could not fetch closet:", err);
    }
  };

  const fetchTrips = async () => {
    try {
      const { data } = await api.get("/calendar/packing");
      setTrips(data || []);
      if (data && data.length > 0 && !selectedTrip) {
        setSelectedTrip(data[0]);
      }
    } catch (err) {
      console.warn("Could not fetch packing trips:", err);
    }
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    if (!eventTitle) return;
    setScheduling(true);
    setRepeatWarning(null);

    try {
      const { data } = await api.post("/calendar/events", {
        date: selectedDate,
        title: eventTitle,
        occasion: eventOccasion,
        outfitItems: selectedOutfitItems,
      });

      if (data.repeatWarning) {
        setRepeatWarning(data.repeatWarning);
      }

      setEvents((prev) => [...prev, data.event]);
      setEventTitle("");
      setSelectedOutfitItems([]);
    } catch (err) {
      alert("Failed to schedule outfit: " + (err.response?.data?.message || err.message));
    } finally {
      setScheduling(false);
    }
  };

  const handleDeleteEvent = async (id) => {
    try {
      await api.delete(`/calendar/events/${id}`);
      setEvents((prev) => prev.filter((ev) => ev._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateTrip = async (e) => {
    e.preventDefault();
    if (!destination) return;
    setGeneratingTrip(true);

    try {
      const { data } = await api.post("/calendar/packing", {
        destination,
        startDate,
        endDate,
        tripType,
      });

      setTrips((prev) => [data, ...prev]);
      setSelectedTrip(data);
      setDestination("");
    } catch (err) {
      alert("Failed to create packing trip: " + (err.response?.data?.message || err.message));
    } finally {
      setGeneratingTrip(false);
    }
  };

  const handleTogglePackingItem = async (tripId, itemId) => {
    try {
      const { data } = await api.patch(`/calendar/packing/${tripId}/items/${itemId}`);
      setSelectedTrip(data);
      setTrips((prev) => prev.map((t) => (t._id === tripId ? data : t)));
    } catch (err) {
      console.error(err);
    }
  };

  const toggleGarmentSelect = (id) => {
    setSelectedOutfitItems((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-emerald-400 font-mono">
              <CalendarIcon className="w-3.5 h-3.5" />
              <span>Wardrobe Planning & Logistics</span>
            </div>
            <h1 className="font-luxury text-3xl sm:text-4xl font-bold text-neutral-100 mt-1">
              Closet Calendar & Travel Packing
            </h1>
            <p className="text-xs text-neutral-400 mt-1">
              Organize daily event outfits, avoid outfit repetition, and generate climate-optimized travel packing lists.
            </p>
          </div>

          {/* Tab Switcher */}
          <div className="flex items-center gap-2 p-1 rounded-2xl bg-neutral-900 border border-neutral-800">
            <button
              onClick={() => setActiveTab("calendar")}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === "calendar"
                  ? "bg-amber-400 text-neutral-950 shadow-md"
                  : "text-neutral-400 hover:text-neutral-200"
              }`}
            >
              <CalendarIcon className="w-3.5 h-3.5" />
              Outfit Calendar
            </button>
            <button
              onClick={() => setActiveTab("packing")}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                activeTab === "packing"
                  ? "bg-emerald-500 text-neutral-950 shadow-md"
                  : "text-neutral-400 hover:text-neutral-200"
              }`}
            >
              <Luggage className="w-3.5 h-3.5" />
              Packing Assistant
            </button>
          </div>
        </div>

        {/* Tab 1: Outfit Calendar Scheduler */}
        {activeTab === "calendar" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left: Schedule New Outfit Form */}
            <div className="lg:col-span-5 space-y-4">
              <form onSubmit={handleCreateEvent} className="p-6 rounded-3xl bg-neutral-900/70 border border-neutral-800 space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-neutral-800">
                  <Plus className="w-4 h-4 text-amber-400" />
                  <h3 className="font-luxury text-base font-semibold text-neutral-200">Schedule Outfit</h3>
                </div>

                <div>
                  <label className="text-xs text-neutral-400 block mb-1">Event / Date Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Design Team Review, Gala Dinner"
                    value={eventTitle}
                    onChange={(e) => setEventTitle(e.target.value)}
                    required
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-amber-500/50"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-neutral-400 block mb-1">Date</label>
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      required
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-amber-500/50"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-neutral-400 block mb-1">Occasion</label>
                    <select
                      value={eventOccasion}
                      onChange={(e) => setEventOccasion(e.target.value)}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-amber-500/50 capitalize"
                    >
                      <option value="casual">Casual</option>
                      <option value="work">Work</option>
                      <option value="party">Party</option>
                      <option value="formal">Formal</option>
                      <option value="gym">Gym</option>
                      <option value="travel">Travel</option>
                      <option value="date">Date Night</option>
                    </select>
                  </div>
                </div>

                {/* Garments Picker */}
                <div>
                  <label className="text-xs text-neutral-400 block mb-1.5">
                    Select Garments from Closet ({selectedOutfitItems.length} selected):
                  </label>
                  <div className="grid grid-cols-4 gap-2 max-h-48 overflow-y-auto p-2 bg-neutral-950 rounded-xl border border-neutral-800">
                    {closetItems.map((item) => {
                      const isSelected = selectedOutfitItems.includes(item._id);
                      return (
                        <div
                          key={item._id}
                          onClick={() => toggleGarmentSelect(item._id)}
                          className={`p-1.5 rounded-lg border cursor-pointer flex flex-col items-center justify-between transition-all ${
                            isSelected
                              ? "border-amber-400 bg-amber-500/10 shadow-md"
                              : "border-neutral-800 hover:border-neutral-700 bg-neutral-900"
                          }`}
                        >
                          <img src={item.imageUrl} alt={item.name} className="w-12 h-12 object-contain" />
                          <span className="text-[9px] text-neutral-400 truncate w-full text-center mt-1">
                            {item.name}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {repeatWarning && (
                  <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-500/30 text-amber-200 text-xs flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>{repeatWarning}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={scheduling || !eventTitle}
                  className="w-full btn-gold py-2.5 text-xs font-semibold rounded-xl cursor-pointer disabled:opacity-50"
                >
                  {scheduling ? "Scheduling..." : "Save to Calendar"}
                </button>
              </form>
            </div>

            {/* Right: Scheduled Events Timeline */}
            <div className="lg:col-span-7 space-y-4">
              <div className="p-6 rounded-3xl bg-neutral-900/70 border border-neutral-800 space-y-4">
                <h3 className="font-luxury text-base font-semibold text-neutral-200">
                  Scheduled Wardrobe Timeline ({events.length})
                </h3>

                {events.length === 0 ? (
                  <div className="text-center py-12 text-neutral-500 text-xs">
                    No outfits scheduled yet. Pick a date and add your looks!
                  </div>
                ) : (
                  <div className="space-y-3">
                    {events.map((ev) => (
                      <div
                        key={ev._id}
                        className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 flex items-start justify-between gap-4 group hover:border-neutral-700 transition-colors"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase bg-amber-500/10 border border-amber-500/30 text-amber-300">
                              {new Date(ev.date).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                weekday: "short",
                              })}
                            </span>
                            <span className="text-xs font-semibold text-neutral-200">{ev.title}</span>
                            <span className="text-[10px] text-neutral-500 capitalize">· {ev.occasion}</span>
                          </div>

                          {ev.outfitItems && ev.outfitItems.length > 0 && (
                            <div className="flex gap-2 pt-1">
                              {ev.outfitItems.map((item) => (
                                <img
                                  key={item._id}
                                  src={item.imageUrl}
                                  alt={item.name}
                                  className="w-10 h-10 object-contain rounded-lg p-1 bg-neutral-900 border border-neutral-800"
                                  title={item.name}
                                />
                              ))}
                            </div>
                          )}
                        </div>

                        <button
                          onClick={() => handleDeleteEvent(ev._id)}
                          className="p-2 text-neutral-500 hover:text-red-400 rounded-lg hover:bg-neutral-900 transition-colors"
                          title="Delete event"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Travel Packing Assistant */}
        {activeTab === "packing" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left: Create Travel Trip Form */}
            <div className="lg:col-span-5 space-y-4">
              <form onSubmit={handleCreateTrip} className="p-6 rounded-3xl bg-neutral-900/70 border border-neutral-800 space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-neutral-800">
                  <Luggage className="w-4 h-4 text-emerald-400" />
                  <h3 className="font-luxury text-base font-semibold text-neutral-200">Plan Travel Capsule</h3>
                </div>

                <div>
                  <label className="text-xs text-neutral-400 block mb-1">Destination City</label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="e.g. Tokyo, Paris, Goa, London"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      required
                      className="w-full pl-9 pr-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-neutral-200 focus:outline-none focus:border-emerald-500/50"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-neutral-400 block mb-1">Start Date</label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      required
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-emerald-500/50"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-neutral-400 block mb-1">End Date</label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      required
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-emerald-500/50"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs text-neutral-400 block mb-1">Trip Theme</label>
                  <select
                    value={tripType}
                    onChange={(e) => setTripType(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-200 focus:outline-none focus:border-emerald-500/50 capitalize"
                  >
                    <option value="vacation">Vacation / Resort</option>
                    <option value="business">Business Trip</option>
                    <option value="weekend">Weekend Getaway</option>
                    <option value="adventure">Outdoor Adventure</option>
                    <option value="wedding">Wedding / Event</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={generatingTrip || !destination}
                  className="w-full btn-emerald py-2.5 text-xs font-semibold rounded-xl cursor-pointer disabled:opacity-50"
                >
                  {generatingTrip ? (
                    <span className="flex items-center justify-center gap-2">
                      <Sparkles className="w-4 h-4 animate-spin" />
                      Fetching Climate & Generating Capsule...
                    </span>
                  ) : (
                    "Generate Smart Packing List"
                  )}
                </button>
              </form>

              {/* Saved Trips List */}
              <div className="p-4 rounded-2xl bg-neutral-900/50 border border-neutral-800 space-y-2">
                <span className="text-[11px] text-neutral-400 uppercase tracking-wider font-mono">Your Trips</span>
                <div className="space-y-1.5">
                  {trips.map((t) => (
                    <button
                      key={t._id}
                      onClick={() => setSelectedTrip(t)}
                      className={`w-full text-left p-2.5 rounded-xl text-xs flex items-center justify-between transition-colors ${
                        selectedTrip?._id === t._id
                          ? "bg-emerald-950/60 text-emerald-300 border border-emerald-500/40 font-semibold"
                          : "bg-neutral-950 text-neutral-300 border border-neutral-800 hover:bg-neutral-900"
                      }`}
                    >
                      <span>{t.destination} ({t.durationDays} Days)</span>
                      <span className="text-[10px] text-neutral-500 font-mono">
                        {new Date(t.startDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Active Trip Checklist & Weather Advice */}
            <div className="lg:col-span-7 space-y-4">
              {selectedTrip ? (
                <div className="p-6 rounded-3xl bg-neutral-900/70 border border-neutral-800 space-y-6">
                  {/* Trip Header & Weather Card */}
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-950/40 via-neutral-950 to-neutral-950 border border-emerald-500/20 space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-luxury text-lg font-bold text-neutral-100">{selectedTrip.destination}</h3>
                        <p className="text-xs text-neutral-400">
                          {selectedTrip.durationDays} Days · {selectedTrip.tripType.toUpperCase()}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-2xl font-luxury font-bold text-emerald-400">
                          {selectedTrip.weatherForecast?.avgTemp}°C
                        </span>
                        <p className="text-[10px] text-neutral-400">{selectedTrip.weatherForecast?.condition}</p>
                      </div>
                    </div>
                    <p className="text-xs text-neutral-300 pt-1 border-t border-neutral-800">
                      💡 {selectedTrip.weatherForecast?.recommendation}
                    </p>
                  </div>

                  {/* Curated Capsule Clothes */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-400 font-mono flex items-center gap-1.5">
                      <Shirt className="w-3.5 h-3.5" />
                      <span>Suggested Capsule Garments ({selectedTrip.packedItems?.length || 0})</span>
                    </h4>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {selectedTrip.packedItems?.map((pi) => (
                        <div
                          key={pi._id || pi.item?._id}
                          onClick={() => handleTogglePackingItem(selectedTrip._id, pi._id)}
                          className={`p-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${
                            pi.isPacked
                              ? "bg-emerald-950/30 border-emerald-500/40 text-neutral-300"
                              : "bg-neutral-950 border-neutral-800 hover:border-neutral-700 text-neutral-200"
                          }`}
                        >
                          <img
                            src={pi.item?.imageUrl || "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=200"}
                            alt={pi.item?.name}
                            className="w-10 h-10 object-contain rounded-lg bg-neutral-900 p-1"
                          />
                          <div className="flex-1 min-w-0">
                            <p className={`text-xs font-medium truncate ${pi.isPacked ? "line-through text-neutral-500" : ""}`}>
                              {pi.item?.name || pi.customName || "Garment Piece"}
                            </p>
                            <span className="text-[10px] text-emerald-400 font-mono">{pi.isPacked ? "Packed ✓" : "To Pack"}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Essentials Checklist */}
                  <div className="space-y-3 pt-2">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-400 font-mono flex items-center gap-1.5">
                      <CheckSquare className="w-3.5 h-3.5" />
                      <span>Packing Essentials & Toiletries</span>
                    </h4>

                    <div className="space-y-2">
                      {selectedTrip.checklist?.map((item) => (
                        <div
                          key={item._id}
                          onClick={() => handleTogglePackingItem(selectedTrip._id, item._id)}
                          className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 hover:border-neutral-700 flex items-center gap-3 cursor-pointer transition-colors"
                        >
                          {item.checked ? (
                            <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0" />
                          ) : (
                            <Square className="w-4 h-4 text-neutral-600 shrink-0" />
                          )}
                          <span className={`text-xs ${item.checked ? "line-through text-neutral-500" : "text-neutral-200"}`}>
                            {item.title}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-20 rounded-3xl bg-neutral-900/40 border border-neutral-800 text-neutral-400 text-xs">
                  Create a destination packing plan on the left to see your smart travel checklist.
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default CalendarPackingPage;
