import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useTrip } from "../stores/useApp";
import { useHealth } from "./store";
import { defaults, localDate } from "./model";
export default function HealthReminders() {
  const { trip } = useTrip();
  const { db } = useHealth();
  const seen = useRef(new Set<string>());
  useEffect(() => {
    const check = () => {
      const now = new Date(),
        date = localDate(now),
        time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`,
        config = db.settings[trip.id] || defaults;
      const reminders = db.entries
        .filter(
          (e) =>
            e.tripId === trip.id &&
            e.kind === "reminder" &&
            e.status !== "Cancelled" &&
            (e.date === date ||
              (e.data.repeat === "daily" && e.date <= date)) &&
            e.time <= time,
        )
        .map((e) => ({ id: e.id, title: e.title }));
      if (config.reminders && time >= config.reminderTime)
        reminders.push({
          id: "hydration",
          title: "Hydration check-in / Verifică hidratarea",
        });
      for (const r of reminders) {
        const key = `${trip.id}:${date}:${r.id}`;
        if (seen.current.has(key)) continue;
        seen.current.add(key);
        toast.info(r.title);
        if ("Notification" in window && Notification.permission === "granted") {
          try {
            new Notification("Health & Safety", { body: r.title });
          } catch {
            /* In-app toast remains the fallback. */
          }
        }
      }
    };
    check();
    const timer = setInterval(check, 30000);
    return () => clearInterval(timer);
  }, [db, trip.id]);
  return null;
}
