import { useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { Download, Plus, Pencil, Wallet } from "lucide-react";
import { useTrip } from "../stores/useApp";
import { ledger, sum, convert } from "../lib/calculations";
import { money, download } from "../lib/utils";
import { toCSV } from "../lib/exports";
import { record } from "../data/seed";
import type { RecordItem } from "../types";
import { PageHead, Button, Stat, Progress, Badge } from "../components/ui";
import RecordEditor from "../components/RecordEditor";
import Collection from "../components/Collection";
const colors = [
  "#07966c",
  "#254f43",
  "#83b5a0",
  "#dfa963",
  "#4d91ae",
  "#a6b45e",
  "#b3c8bf",
];
export default function Budget() {
  const { trip, records, settings, destinations } = useTrip();
  const [editing, setEditing] = useState<RecordItem | null>(null),
    [scenario, setScenario] = useState(1);
  const entries = ledger(records, settings),
    planned = sum(entries.map((r) => r.planned)),
    spent = sum(entries.map((r) => r.spent)),
    budget = convert(
      trip.budget + trip.gearBudget,
      "RON",
      settings.currency,
      settings.rates,
    ),
    days = sum(destinations.map((d) => d.nights)) + 1;
  const data = [...new Set(entries.map((r) => r.category))].map((name) => ({
    name,
    Estimat: sum(
      entries.filter((r) => r.category === name).map((r) => r.planned),
    ),
    Real: sum(entries.filter((r) => r.category === name).map((r) => r.spent)),
  }));
  return (
    <>
      <PageHead
        title="Mai multe amintiri. Mai puține griji."
        description="Un singur registru pentru estimări și cheltuieli reale."
      >
        <Button
          variant="secondary"
          onClick={() => download("budget.csv", toCSV(entries), "text/csv")}
        >
          <Download size={16} />
          Export CSV
        </Button>
        <Button
          onClick={() =>
            setEditing(record("expense", trip.id, { date: trip.startDate }))
          }
        >
          <Plus size={16} />
          Cheltuială
        </Button>
      </PageHead>
      <div className="stats-grid">
        <Stat
          label="Buget total"
          value={money(budget, settings.currency)}
          detail="Vacanță + echipamente"
          icon={<Wallet size={19} />}
        />
        <Stat
          label="Planificat"
          value={money(planned, settings.currency)}
          detail="Suma surselor, fără duplicare"
        />
        <Stat
          label="Cheltuit efectiv"
          value={money(spent, settings.currency)}
          detail={`${money(spent / trip.travelers, settings.currency)} / persoană`}
        />
        <Stat
          label="Rămas disponibil"
          value={money(budget - spent, settings.currency)}
          detail={`${money((budget - spent) / days, settings.currency)} / zi planificată`}
        />
      </div>
      {planned > budget && (
        <div className="notice danger">
          Estimarea depășește bugetul cu{" "}
          {money(planned - budget, settings.currency)}.
        </div>
      )}
      <div className="two-columns">
        <section className="panel">
          <h2>Unde merge bugetul</h2>
          <div className="chart">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="Estimat"
                  nameKey="name"
                  innerRadius={65}
                  outerRadius={100}
                  paddingAngle={3}
                >
                  {data.map((d, i) => (
                    <Cell fill={colors[i % colors.length]} key={d.name} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="panel">
          <h2>Planificat vs. real</h2>
          <div className="chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11 }}
                  interval={0}
                  angle={-15}
                  height={70}
                />
                <YAxis />
                <Tooltip />
                <Bar dataKey="Estimat" fill="#b9d9cb" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Real" fill="#059669" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
      <section className="panel">
        <div className="section-title">
          <h2>Registrul complet</h2>
          <Badge tone="neutral">
            {settings.currency} · cursuri manuale, orientative
          </Badge>
        </div>
        <Progress value={budget ? (spent / budget) * 100 : 0} />
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Element / sursă</th>
                <th>Categorie</th>
                <th>Estimat</th>
                <th>Real</th>
                <th>Plată</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {entries.map((r) => (
                <tr key={r.id}>
                  <td>
                    <b>{r.title}</b>
                    <small>
                      {r.kind} · {r.destination}
                    </small>
                  </td>
                  <td>{r.category}</td>
                  <td>{money(r.planned, settings.currency)}</td>
                  <td>{money(r.spent, settings.currency)}</td>
                  <td>
                    <Badge tone={r.paid ? "green" : "neutral"}>
                      {r.paid ? "Plătit" : "Neplătit"}
                    </Badge>
                  </td>
                  <td>
                    <Button
                      variant="ghost"
                      onClick={() => setEditing(r)}
                      aria-label={`Editează ${r.title}`}
                    >
                      <Pencil size={15} />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="panel">
        <h2>Explorează un scenariu</h2>
        <p>Simulare orientativă, fără modificarea datelor tale.</p>
        <div className="tabs">
          {[
            ["Economic", 0.85],
            ["Balanced", 1],
            ["Comfortable", 1.15],
            ["Premium", 1.35],
          ].map(([label, factor]) => (
            <button
              key={label}
              className={scenario === factor ? "active" : ""}
              onClick={() => setScenario(Number(factor))}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="scenario-total">
          {money(planned * scenario, settings.currency)}{" "}
          <small>
            + buffer {settings.buffer}%:{" "}
            {money(
              planned * scenario * (1 + settings.buffer / 100),
              settings.currency,
            )}
          </small>
        </p>
      </section>
      <Collection kind="expense" title="Cheltuieli și fonduri independente" />
      {editing && (
        <RecordEditor item={editing} onClose={() => setEditing(null)} />
      )}
    </>
  );
}
