import Notification from "../models/Notification.js";
import ClosetItem from "../models/ClosetItem.js";

// Creates a rain-alert notification at most once per day per user.
export async function checkWeatherNotification(userId, weather) {
  if (!weather.isRaining) return;

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const alreadyNotified = await Notification.findOne({
    owner: userId,
    type: "weather",
    createdAt: { $gte: startOfToday },
  });
  if (alreadyNotified) return;

  await Notification.create({
    owner: userId,
    type: "weather",
    message: `It's raining today (${weather.temperatureC}°C) — grab a jacket or waterproof layer.`,
    link: "/outfit-generator",
  });
}

// Nudges about favorited items that haven't been worn in 14+ days.
// Only creates one new reminder per call, and skips items already
// reminded about in the last 7 days, to avoid spamming.
export async function checkWornReminders(userId) {
  const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const candidates = await ClosetItem.find({
    owner: userId,
    isFavorite: true,
    $or: [{ lastWornAt: null }, { lastWornAt: { $lt: fourteenDaysAgo } }],
  });

  for (const item of candidates) {
    const recentlyReminded = await Notification.findOne({
      owner: userId,
      type: "reminder",
      relatedItem: item._id,
      createdAt: { $gte: sevenDaysAgo },
    });
    if (recentlyReminded) continue;

    await Notification.create({
      owner: userId,
      type: "reminder",
      message: `You haven't worn your ${item.name} in a while — maybe today?`,
      link: "/my-closet",
      relatedItem: item._id,
    });
    return; // one new reminder per call is plenty
  }
}