import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { differenceInCalendarDays, parseISO, format } from "date-fns";
import {
  CalendarDays,
  MapPin,
  Wallet,
  CheckCircle2,
  Plus,
  Sun,
  Palmtree,
  Sparkles,
  Plane,
  Check,
  Backpack,
  Luggage,
  Compass,
  ArrowUpRight,
} from "lucide-react";
import { motion } from "framer-motion";
import { useApp, useTrip } from "../stores/useApp";
import {
  ledger,
  sum,
  percent,
  preparation,
  convert,
} from "../lib/calculations";
import { money } from "../lib/utils";
import { Button, Photo, Progress, Stat, Badge } from "../components/ui";
import RecordEditor from "../components/RecordEditor";
import { record } from "../data/seed";
import type { RecordItem } from "../types";
import { HealthPreparation } from "../health/Integration";
export default function Dashboard() {
  const { trip, records, destinations, settings } = useTrip();
  const [editing, setEditing] = useState<RecordItem | null>(null);
  const [now, setNow] = useState(new Date());
  const upsert = useApp((s) => s.upsert);
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(id);
  }, []);
  const en = settings.language === "en";
  const nights = sum(destinations.map((d) => d.nights)),
    islandNights = sum(
      destinations.filter((d) => !d.transit).map((d) => d.nights),
    );
  const entries = ledger(records, settings),
    spent = sum(entries.map((e) => e.spent)),
    budget = convert(
      trip.budget + trip.gearBudget,
      "RON",
      settings.currency,
      settings.rates,
    );
  const gear = records.filter((r) => r.kind === "gear" && r.selected),
    packed = percent(gear.filter((r) => r.packed).length, gear.length),
    bought = percent(
      gear.filter((r) => r.status === "Completed").length,
      gear.length,
    );
  const countdown = Math.max(
    0,
    differenceInCalendarDays(parseISO(trip.startDate), now),
  );
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <HealthPreparation />
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">A LITTLE CLOSER TO PARADISE</span>
          <h1>
            {en
              ? "Your next chapter awaits."
              : "Următoarea ta aventură începe aici."}
            <span className="heading-sun">☀</span>
          </h1>
          <p>
            {en
              ? "A month of island life. A world of possibilities."
              : "O lună pe insule. Un ocean de posibilități. Totul, în ritmul tău."}
          </p>
        </div>
        <Button
          variant="secondary"
          onClick={() =>
            setEditing(record("task", trip.id, { date: trip.startDate }))
          }
        >
          <Plus size={17} />
          {en ? "Quick add" : "Adaugă rapid"}
        </Button>
      </div>
      <section className="hero">
        <Photo
          src="/images/panorama.webp"
          alt="Koh Nang Yuan, lângă Koh Tao, Thailanda"
        />
        <div className="hero-shade" />
        <div className="hero-content">
          <span className="hero-label">
            <span />
            YOUR 2027 ISLAND ESCAPE
          </span>
          <h2>
            Less routine.
            <br />
            <em>More Thailand.</em>
          </h2>
          <p>Trei insule. Dimineți tropicale. Aventuri de neuitat.</p>
          <div className="hero-tags">
            <span>
              <CalendarDays size={15} />
              {format(parseISO(trip.startDate), "d MMM")} –{" "}
              {destinations.length
                ? format(parseISO(destinations.at(-1)!.endDate), "d MMM yyyy")
                : "…"}
            </span>
            <span>
              <MapPin size={15} />
              Golful Thailandei
            </span>
            <span>
              <Palmtree size={15} />
              {islandNights} nopți pe insule
            </span>
          </div>
          <Link className="btn hero-button" to="/planner">
            Explorează planul <Compass size={17} />
          </Link>
        </div>
        <div className="countdown">
          <span>LET THE COUNTDOWN BEGIN</span>
          <strong>
            {countdown}
            <small>zile</small>
          </strong>
          <p>până la primul „sawasdee”</p>
          <div className="countdown-footer">
            <Plane size={16} />
            {trip.departure.split(",")[0]} · Bangkok
          </div>
        </div>
        <span className="hero-location">
          <MapPin size={13} />
          Koh Nang Yuan, Thailand
        </span>
      </section>
      <div className="stats-grid">
        <Stat
          label="Călătoria ta"
          value={
            <>
              {nights + 1}
              <small> zile / {nights} nopți</small>
            </>
          }
          detail={`${islandNights} nopți pe insule + tranzit`}
          icon={<CalendarDays size={19} />}
        />
        <Stat
          label="Destinații de explorat"
          value={destinations.length.toString().padStart(2, "0")}
          detail="Fiecare loc, o nouă poveste"
          icon={<MapPin size={19} />}
        />
        <Stat
          label="Buget disponibil"
          value={money(budget - spent, settings.currency)}
          detail={`${money(spent, settings.currency)} cheltuiți din ${money(budget, settings.currency)}`}
          icon={<Wallet size={19} />}
        />
        <Stat
          label="Pregătit de aventură"
          value={`${preparation(records)}%`}
          detail="Pas cu pas, mai aproape de plecare"
          icon={<CheckCircle2 size={19} />}
        />
      </div>
      <div className="dashboard-columns">
        <div className="dashboard-main">
          <section className="panel route-panel">
            <div className="section-title">
              <div>
                <span className="eyebrow">THE ISLAND HOP</span>
                <h2>Un itinerariu, o mie de amintiri</h2>
              </div>
              <Link to="/planner">
                Editează planul <ArrowUpRight size={16} />
              </Link>
            </div>
            <div className="destination-grid">
              {destinations
                .filter((d) => !d.transit)
                .map((d, i) => (
                  <Link
                    className="destination-card"
                    to={`/destinations?island=${encodeURIComponent(d.title)}`}
                    key={d.id}
                  >
                    <Photo src={d.image} alt={d.title} />
                    <div className="destination-shade" />
                    <span className="island-number">0{i + 1}</span>
                    <span className="night-pill">{d.nights} nopți</span>
                    <div className="destination-card-text">
                      <small>
                        {[
                          "ARRIVE & UNWIND",
                          "EXPLORE & CONNECT",
                          "DIVE & DISCOVER",
                        ][i] || "YOUR NEXT STOP"}
                      </small>
                      <h3>{d.title}</h3>
                      <span>
                        {format(parseISO(d.date), "d MMM")} –{" "}
                        {format(parseISO(d.endDate), "d MMM")}
                        <ArrowUpRight size={18} />
                      </span>
                    </div>
                  </Link>
                ))}
            </div>
            <div className="route-strip">
              <span>
                <Plane size={16} />
                București
              </span>
              {destinations.map((d) => (
                <span key={d.id}>
                  <i />
                  {d.title}
                </span>
              ))}
              <span>
                <i />
                Acasă
              </span>
            </div>
          </section>
          <section className="panel">
            <div className="section-title">
              <div>
                <span className="eyebrow">SMALL STEPS, BIG ADVENTURE</span>
                <h2>Ce pregătim în continuare</h2>
              </div>
              <Link to="/work">
                Toate task-urile <ArrowUpRight size={16} />
              </Link>
            </div>
            <div className="checklist">
              {records
                .filter((r) => r.kind === "task")
                .slice(0, 4)
                .map((r) => (
                  <label
                    key={r.id}
                    className={r.status === "Completed" ? "checked" : ""}
                  >
                    <input
                      type="checkbox"
                      checked={r.status === "Completed"}
                      onChange={() =>
                        upsert({
                          ...r,
                          status:
                            r.status === "Completed" ? "Planned" : "Completed",
                        })
                      }
                    />
                    <span>{r.title}</span>
                    <Badge tone="neutral">Înainte de plecare</Badge>
                  </label>
                ))}
            </div>
          </section>
          <section className="panel">
            <div className="section-title">
              <h2>Experiențe de neratat</h2>
              <Link to="/experiences">
                Descoperă mai multe <ArrowUpRight size={16} />
              </Link>
            </div>
            <div className="inspiration-grid">
              {records
                .filter((r) => r.kind === "activity" && r.favorite)
                .slice(0, 3)
                .map((r) => (
                  <Link
                    className="inspiration-card"
                    key={r.id}
                    to="/experiences"
                  >
                    <span className="round-icon">
                      <Compass size={22} />
                    </span>
                    <small>{r.destination}</small>
                    <h3>{r.title}</h3>
                    <span>
                      Pe lista de explorat <ArrowUpRight size={15} />
                    </span>
                  </Link>
                ))}
            </div>
          </section>
        </div>
        <aside className="dashboard-aside">
          <section className="panel preparation">
            <div className="section-title">
              <h2>Ready, set, Thailand.</h2>
              <Backpack size={20} />
            </div>
            <p>
              Puțină organizare acum.
              <br />
              Mai multă libertate acolo.
            </p>
            {[
              {
                label: "Pregătirea călătoriei",
                value: preparation(records),
                icon: CheckCircle2,
                path: "/documents",
              },
              {
                label: "Echipamente cumpărate",
                value: bought,
                icon: Backpack,
                path: "/gear",
              },
              {
                label: "Bagaj pregătit",
                value: packed,
                icon: Luggage,
                path: "/packing",
              },
            ].map((p) => (
              <Link to={p.path} className="progress-item" key={p.label}>
                <div>
                  <span>
                    <p.icon size={15} />
                    {p.label}
                  </span>
                  <b>{p.value}%</b>
                </div>
                <Progress value={p.value} />
              </Link>
            ))}
            <Link to="/packing" className="btn secondary full-width">
              Deschide checklist-ul
            </Link>
          </section>
          <section className="nomad-card">
            <span className="eyebrow">
              <Sun size={15} />
              SAME YOU. DIFFERENT TIME ZONE.
            </span>
            <h2>
              Biroul tău are
              <br />o altă priveliște.
            </h2>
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
                </div>
              ))}
            </div>
            <Link to="/work">
              Planifică timpul de lucru <ArrowUpRight size={16} />
            </Link>
          </section>
          <section className="tip-card">
            <Sparkles size={22} />
            <h3>Lasă loc pentru neprevăzut.</h3>
            <p>
              Cele mai frumoase momente nu sunt întotdeauna în calendar.
              Păstrează și câteva dimineți fără plan.
            </p>
            <Link to="/planner">Optimizează aventura</Link>
          </section>
        </aside>
      </div>
      {editing && (
        <RecordEditor item={editing} onClose={() => setEditing(null)} />
      )}
      <div className="saved-note">
        <Check size={13} />
        Modificările tale se salvează automat pe acest dispozitiv.
      </div>
    </motion.div>
  );
}
