import { useEffect, useState } from "react";
import { Play, Pause, RotateCcw, Check } from "lucide-react";
import { toast } from "sonner";
import { useTrip, useApp } from "../stores/useApp";
import { record } from "../data/seed";
import { sum } from "../lib/calculations";
import { money } from "../lib/utils";
import { PageHead, Button, Stat } from "../components/ui";
import Collection from "../components/Collection";
export default function Work() {
  const { trip, records } = useTrip();
  const upsert = useApp((s) => s.upsert);
  const [tab, setTab] = useState("task"),
    [seconds, setSeconds] = useState(25 * 60),
    [running, setRunning] = useState(false),
    [end, setEnd] = useState(0),
    [rate, setRate] = useState(100),
    [now, setNow] = useState(new Date()),
    [video, setVideo] = useState(2);
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
      if (running) {
        const remaining = Math.max(0, Math.ceil((end - Date.now()) / 1000));
        setSeconds(remaining);
        if (remaining === 0) {
          setRunning(false);
          toast.success("Sesiunea de focus s-a încheiat. Ia o pauză.");
        }
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [running, end]);
  const hours = sum(
    records
      .filter((r) => r.kind === "work" && r.status === "Completed")
      .map((r) => r.hours),
  );
  return (
    <>
      <PageHead
        title="Lucrează bine. Trăiește mai mult."
        description="Un ritm bun pentru clienții de acasă și viața de pe insulă."
      />
      <div className="two-columns">
        <section className="panel timezones">
          <span className="eyebrow">CONNECTED, WHEREVER YOU ARE</span>
          <div className="clocks">
            {[
              ["București", "Europe/Bucharest"],
              ["Thailanda", "Asia/Bangkok"],
            ].map(([label, timeZone]) => (
              <div key={label}>
                <small>{label}</small>
                <strong>
                  {now.toLocaleTimeString("ro-RO", {
                    timeZone,
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </strong>
                <span>
                  {
                    new Intl.DateTimeFormat("en", {
                      timeZone,
                      timeZoneName: "shortOffset",
                    })
                      .formatToParts(now)
                      .find((p) => p.type === "timeZoneName")?.value
                  }
                </span>
              </div>
            ))}
          </div>
          <p>Orele se calculează folosind fusurile IANA și ora de vară.</p>
          <div className="schedule-block">
            <b>Ritmul propus · ora Thailandei</b>
            <p>08:00 mic dejun · 09:00 explorare · 12:30 prânz</p>
            <p>13:00–17:00 muncă · 17:00 apus · 18:00–21:00 muncă</p>
            <p>21:00–23:30 relaxare</p>
          </div>
        </section>
        <section className="panel focus-panel">
          <span className="eyebrow">ONE THING AT A TIME</span>
          <h2>Un pic de focus.</h2>
          <div className="timer">
            {Math.floor(seconds / 60)
              .toString()
              .padStart(2, "0")}
            :{(seconds % 60).toString().padStart(2, "0")}
          </div>
          <div className="actions">
            <Button
              onClick={() => {
                if (!running) setEnd(Date.now() + seconds * 1000);
                setRunning(!running);
              }}
            >
              {running ? <Pause size={17} /> : <Play size={17} />}{" "}
              {running ? "Pauză" : "Începe"}
            </Button>
            <Button
              variant="secondary"
              aria-label="Resetează timerul"
              onClick={() => {
                setRunning(false);
                setSeconds(1500);
              }}
            >
              <RotateCcw size={17} />
            </Button>
            <Button
              variant="secondary"
              disabled={seconds === 1500}
              onClick={() => {
                upsert(
                  record("work", trip.id, {
                    title: "Sesiune focus",
                    date: new Intl.DateTimeFormat("en-CA", {
                      timeZone: "Asia/Bangkok",
                      year: "numeric",
                      month: "2-digit",
                      day: "2-digit",
                    }).format(now),
                    hours: Math.round((1500 - seconds) / 36) / 100,
                    status: "Completed",
                  }),
                );
                setSeconds(1500);
                setRunning(false);
                toast.success("Sesiune înregistrată");
              }}
            >
              <Check size={16} />
              Înregistrează
            </Button>
          </div>
        </section>
      </div>
      <div className="stats-grid">
        <Stat
          label="Ore înregistrate"
          value={`${hours} h`}
          detail="Sesiuni finalizate"
        />
        <Stat
          label="Venit orientativ"
          value={money(hours * rate)}
          detail="Ore × tariful introdus"
        />
        <Stat
          label="Acoperire vacanță"
          value={`${trip.budget ? Math.round(((hours * rate) / trip.budget) * 100) : 0}%`}
          detail="Venit estimat / buget vacanță"
        />
      </div>
      <div className="panel calculator-row">
        <label>
          Tarif orientativ (RON / oră)
          <input
            min="0"
            type="number"
            value={rate}
            onChange={(e) => setRate(Math.max(0, Number(e.target.value)))}
          />
        </label>
        <label>
          Video calls zilnice (ore)
          <input
            min="0"
            max="24"
            type="number"
            value={video}
            onChange={(e) => setVideo(Math.max(0, Number(e.target.value)))}
          />
        </label>
        <p>
          Date mobile orientative:{" "}
          <b>{(video * 1.5 * 30).toFixed(1)} GB / 30 zile</b>
          <small>
            Ipoteză editabilă prin ore: 1,5 GB/oră video. Consumul real variază
            cu aplicația și calitatea.
          </small>
        </p>
      </div>
      <div className="tabs">
        {[
          ["task", "Task-uri"],
          ["work", "Sesiuni de lucru"],
          ["project", "Proiecte"],
          ["client", "Clienți"],
          ["coworking", "Coworking"],
          ["internet", "Internet log"],
        ].map(([key, label]) => (
          <button
            key={key}
            className={tab === key ? "active" : ""}
            onClick={() => setTab(key)}
          >
            {label}
          </button>
        ))}
      </div>
      <Collection
        key={tab}
        kind={
          tab as
            | "task"
            | "work"
            | "project"
            | "client"
            | "coworking"
            | "internet"
        }
      />
    </>
  );
}
