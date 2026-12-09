import { Link } from "react-router-dom";
import { ShieldPlus } from "lucide-react";
import { useTrip } from "../stores/useApp";
import { useHealth } from "./store";
import { defaults, localDate } from "./model";
import { checklistProgress, healthAlerts } from "./logic";
export function HealthPreparation() {
  const { trip, settings } = useTrip(),
    db = useHealth((s) => s.db),
    config = db.settings[trip.id] || defaults;
  const progress = checklistProgress(
    db.lists[`${trip.id}:daily:${localDate()}`] || config.dailyItems,
    db.checks[`${trip.id}:daily:${localDate()}`] || [],
  );
  return (
    <Link className="notice" to="/health-safety">
      <ShieldPlus size={20} />
      <span>
        Health & Safety · {progress}%{" "}
        {settings.language === "en"
          ? "daily prevention checklist complete"
          : "din checklist-ul zilnic de prevenție"}
      </span>
    </Link>
  );
}
export function HealthPlannerNotices() {
  const { trip, records, settings } = useTrip(),
    { db, privateEntries } = useHealth(),
    en = settings.language === "en";
  const alerts = healthAlerts(
    [...db.entries, ...privateEntries].filter((e) => e.tripId === trip.id),
    records,
    localDate(),
  );
  return (
    <details className="panel">
      <summary>
        Health & Safety · {alerts.length}{" "}
        {en ? "preparation reminders" : "remindere de pregătire"}
      </summary>
      {alerts.map((a, i) => (
        <p key={i}>{a}</p>
      ))}
      <Link to="/health-safety?section=adventure">
        {en
          ? "Review activity checklists"
          : "Verifică checklist-urile activităților"}{" "}
        →
      </Link>
    </details>
  );
}
