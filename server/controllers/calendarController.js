import CalendarEvent from "../models/CalendarEvent.js";
import PackingTrip from "../models/PackingTrip.js";
import ClosetItem from "../models/ClosetItem.js";
import { getLiveWeather } from "../utils/weatherClient.js";

/**
 * Get Calendar Events for a Date Range
 */
export async function getCalendarEvents(req, res) {
  try {
    const { start, end } = req.query;
    const query = { user: req.user._id };

    if (start && end) {
      query.date = { $gte: new Date(start), $lte: new Date(end) };
    }

    const events = await CalendarEvent.find(query)
      .populate("outfitItems")
      .sort({ date: 1 });

    res.json(events);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch calendar events", error: err.message });
  }
}

/**
 * Schedule an Outfit Event with Repeat Avoidance Check
 */
export async function createCalendarEvent(req, res) {
  try {
    const { date, title, occasion, outfitItems, notes, weatherSnapshot } = req.body;

    if (!date || !title) {
      return res.status(400).json({ message: "Date and title are required" });
    }

    // Check Repeat Avoidance: Was any of these items scheduled/worn in the last 3 days?
    const eventDate = new Date(date);
    const threeDaysPrior = new Date(eventDate);
    threeDaysPrior.setDate(threeDaysPrior.getDate() - 3);

    const recentEvents = await CalendarEvent.find({
      user: req.user._id,
      date: { $gte: threeDaysPrior, $lt: eventDate },
      outfitItems: { $in: outfitItems || [] },
    }).populate("outfitItems");

    let repeatWarning = null;
    if (recentEvents.length > 0) {
      const repeatedItemNames = [];
      recentEvents.forEach((ev) => {
        ev.outfitItems.forEach((it) => {
          if (outfitItems.includes(it._id.toString())) {
            repeatedItemNames.push(it.name);
          }
        });
      });
      if (repeatedItemNames.length > 0) {
        repeatWarning = `You wore or scheduled "${repeatedItemNames.join(", ")}" within the last 3 days.`;
      }
    }

    const newEvent = await CalendarEvent.create({
      user: req.user._id,
      date: eventDate,
      title,
      occasion: occasion || "casual",
      outfitItems: outfitItems || [],
      notes: notes || "",
      weatherSnapshot: weatherSnapshot || {},
    });

    const populated = await CalendarEvent.findById(newEvent._id).populate("outfitItems");

    res.status(201).json({
      event: populated,
      repeatWarning,
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to schedule outfit", error: err.message });
  }
}

/**
 * Delete a Calendar Event
 */
export async function deleteCalendarEvent(req, res) {
  try {
    const event = await CalendarEvent.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json({ message: "Scheduled event removed" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete event", error: err.message });
  }
}

/**
 * Generate Smart Travel Packing Plan
 */
export async function createPackingTrip(req, res) {
  try {
    const { destination, startDate, endDate, tripType = "vacation" } = req.body;

    if (!destination || !startDate || !endDate) {
      return res.status(400).json({ message: "Destination and dates are required" });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    const durationDays = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

    // Fetch Destination Weather
    let destinationWeather = {
      avgTemp: 24,
      condition: "Partly Cloudy",
      rainChance: 15,
      recommendation: "Comfortable breathable clothing with a light evening layer.",
    };

    try {
      const weatherData = await getLiveWeather(destination);
      if (weatherData && weatherData.temp != null) {
        destinationWeather = {
          avgTemp: Math.round(weatherData.temp),
          condition: weatherData.condition || "Clear",
          rainChance: weatherData.pop || 10,
          recommendation:
            weatherData.temp > 25
              ? "Pack lightweight linens, shorts, sunglasses, and swimwear."
              : weatherData.temp < 15
              ? "Pack thermal layers, warm jacket, scarf, and closed-toe footwear."
              : "Mild weather: Pack versatile layers, light jacket, and comfortable walking shoes.",
        };
      }
    } catch (wErr) {
      console.warn("Packing weather fetch skipped:", wErr.message);
    }

    // Auto-select smart capsule items from user's closet
    const closetItems = await ClosetItem.find({ owner: req.user._id, isArchived: false });
    const tops = closetItems.filter((i) => i.category === "top" || i.category === "dress");
    const bottoms = closetItems.filter((i) => i.category === "bottom");
    const footwears = closetItems.filter((i) => i.category === "footwear");
    const outers = closetItems.filter((i) => i.category === "outerwear");

    const packedItems = [];

    // Rule of thumb for trip length
    const neededTops = Math.min(tops.length, durationDays + 1);
    const neededBottoms = Math.min(bottoms.length, Math.ceil(durationDays / 2) + 1);
    const neededShoes = Math.min(footwears.length, 2);

    tops.slice(0, neededTops).forEach((t) => packedItems.push({ item: t._id, category: "top", isPacked: false }));
    bottoms.slice(0, neededBottoms).forEach((b) => packedItems.push({ item: b._id, category: "bottom", isPacked: false }));
    footwears.slice(0, neededShoes).forEach((f) => packedItems.push({ item: f._id, category: "footwear", isPacked: false }));
    if (outers.length > 0) packedItems.push({ item: outers[0]._id, category: "outerwear", isPacked: false });

    // Build essential checklist
    const checklist = [
      { title: "Passport / Government ID & Travel Tickets", category: "essentials", checked: false },
      { title: "Phone Charger & Power Bank", category: "electronics", checked: false },
      { title: "Undergarments & Socks (Daily Sets)", category: "clothing", checked: false },
      { title: "Toiletry & Skincare Kit", category: "toiletries", checked: false },
      { title: "Sunglasses & Accessories", category: "accessories", checked: false },
    ];
    if (destinationWeather.rainChance > 40) {
      checklist.push({ title: "Compact Umbrella / Rain Poncho", category: "weather", checked: false });
    }
    if (destinationWeather.avgTemp < 15) {
      checklist.push({ title: "Thermal Gloves & Beanie", category: "weather", checked: false });
    }

    const trip = await PackingTrip.create({
      user: req.user._id,
      destination,
      startDate: start,
      endDate: end,
      durationDays,
      tripType,
      weatherForecast: destinationWeather,
      packedItems,
      checklist,
    });

    const populated = await PackingTrip.findById(trip._id).populate("packedItems.item");
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: "Failed to generate packing trip", error: err.message });
  }
}

/**
 * Get User's Packing Trips
 */
export async function getPackingTrips(req, res) {
  try {
    const trips = await PackingTrip.find({ user: req.user._id })
      .populate("packedItems.item")
      .sort({ startDate: 1 });
    res.json(trips);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch packing trips", error: err.message });
  }
}

/**
 * Toggle Item in Packing Checklist
 */
export async function togglePackingItem(req, res) {
  try {
    const { tripId, itemId } = req.params;
    const trip = await PackingTrip.findOne({ _id: tripId, user: req.user._id });
    if (!trip) return res.status(404).json({ message: "Trip not found" });

    const packedItem = trip.packedItems.find((p) => p._id.toString() === itemId || p.item?.toString() === itemId);
    if (packedItem) {
      packedItem.isPacked = !packedItem.isPacked;
    }

    const checkItem = trip.checklist.find((c) => c._id.toString() === itemId);
    if (checkItem) {
      checkItem.checked = !checkItem.checked;
    }

    await trip.save();
    const populated = await PackingTrip.findById(trip._id).populate("packedItems.item");
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: "Failed to toggle packing item", error: err.message });
  }
}
