import express from "express";
import {
  getCalendarEvents,
  createCalendarEvent,
  deleteCalendarEvent,
  createPackingTrip,
  getPackingTrips,
  togglePackingItem,
} from "../controllers/calendarController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/events", protect, getCalendarEvents);
router.post("/events", protect, createCalendarEvent);
router.delete("/events/:id", protect, deleteCalendarEvent);

router.get("/packing", protect, getPackingTrips);
router.post("/packing", protect, createPackingTrip);
router.patch("/packing/:tripId/items/:itemId", protect, togglePackingItem);

export default router;
