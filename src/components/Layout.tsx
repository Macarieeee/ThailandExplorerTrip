import { useEffect, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  Search,
  Menu,
  Bell,
  ChevronDown,
  PanelLeftClose,
  Palmtree,
  Check,
  Globe2,
  CloudOff,
  Command,
  X,
  Phone,
} from "lucide-react";
import { navigation } from "../data/navigation";
import { useApp, useTrip } from "../stores/useApp";
import { Button, Modal, Progress } from "./ui";
import { preparation } from "../lib/calculations";
import HealthReminders from "../health/Reminders";
import { useHealth } from "../health/store";
import "../health/health.css";
export default function Layout() {
  const healthEntries = useHealth((s) => s.db.entries);
  const { db, trip, records, settings } = useTrip();
  const setSettings = useApp((s) => s.setSettings),
    error = useApp((s) => s.error);
  const [searchOpen, setSearchOpen] = useState(false),
    [query, setQuery] = useState(""),
    [mobile, setMobile] = useState(false),
    [notifications, setNotifications] = useState(false),
    [online, setOnline] = useState(navigator.onLine);
  const location = useLocation(),
    navigate = useNavigate();
  const en = settings.language === "en";
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    document.addEventListener("keydown", onKey);
    const onNetwork = () => setOnline(navigator.onLine);
    window.addEventListener("online", onNetwork);
    window.addEventListener("offline", onNetwork);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("online", onNetwork);
      window.removeEventListener("offline", onNetwork);
    };
  }, []);
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      document.documentElement.dataset.theme =
        settings.theme === "system"
          ? media.matches
            ? "dark"
            : "light"
          : settings.theme;
      document.documentElement.style.setProperty("--accent", settings.accent);
      document.documentElement.lang = settings.language;
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [settings.theme, settings.accent, settings.language]);
  const current = navigation.find((n) => n.path === location.pathname);
  const closeNavigate = (path: string) => {
    navigate(path);
    setMobile(false);
    setSearchOpen(false);
  };
  return (
    <div className={`app-shell ${settings.collapsed ? "collapsed" : ""}`}>
      <HealthReminders />
      <a href="#main" className="skip-link">
        Sari la conținut
      </a>
      {mobile && (
        <button
          className="sidebar-scrim"
          aria-label="Închide navigarea"
          onClick={() => setMobile(false)}
        />
      )}
      <aside className={`sidebar ${mobile ? "mobile-open" : ""}`}>
        <Link className="brand" to="/">
          <span className="brand-icon">
            <Palmtree size={27} />
          </span>
          <span>
            thailand<span className="brand-sub">ADVENTURE PLANNER</span>
          </span>
          <span className="year-tag">27</span>
        </Link>
        <button
          className="trip-select"
          onClick={() => closeNavigate("/planner")}
        >
          <span className="trip-emoji">🌴</span>
          <span>
            <b>{trip.name}</b>
            <small>Personal adventure</small>
          </span>
          <ChevronDown size={16} />
        </button>
        <nav aria-label="Navigare principală">
          {[...new Set(navigation.map((n) => n.group))].map((group) => (
            <div className="nav-group" key={group}>
              <span className="nav-label">{group}</span>
              {navigation
                .filter(
                  (n) =>
                    n.group === group &&
                    !settings.hiddenModules.includes(n.path),
                )
                .map((n) => (
                  <NavLink
                    key={n.path}
                    to={n.path}
                    end
                    onClick={() => setMobile(false)}
                    title={en ? n.en : n.label}
                    className={({ isActive }) =>
                      isActive ? "nav-item active" : "nav-item"
                    }
                  >
                    <n.icon size={18} />
                    <span>{en ? n.en : n.label}</span>
                    {n.path === "/bucket" && (
                      <small>
                        {
                          records.filter(
                            (r) =>
                              r.kind === "bucket" && r.status === "Completed",
                          ).length
                        }
                      </small>
                    )}
                  </NavLink>
                ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="trip-ready">
            <span>
              Aventura prinde contur <b>{preparation(records)}%</b>
            </span>
            <Progress value={preparation(records)} />
          </div>
          <div className="profile">
            <span className="avatar">M</span>
            <span>
              <b>My personal space</b>
              <small>
                <Check size={11} />
                Salvat pe acest dispozitiv
              </small>
            </span>
            <button
              aria-label="Restrânge meniul"
              className="icon-btn"
              onClick={() => setSettings({ collapsed: !settings.collapsed })}
            >
              <PanelLeftClose size={17} />
            </button>
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="icon-btn mobile-menu"
              onClick={() => setMobile(true)}
              aria-label="Deschide meniul"
            >
              <Menu size={21} />
            </button>
            <Globe2 size={16} />
            <span>Workspace</span>
            <span className="separator">/</span>
            <b>{en ? current?.en : current?.label}</b>
          </div>
          <div className="top-actions">
            <Link className="health-header-emergency" to="/health-safety?section=emergency"><Phone size={16}/><span>Emergency</span></Link>
            <button
              className="global-search"
              onClick={() => setSearchOpen(true)}
            >
              <Search size={16} />
              <span>{en ? "Search anything…" : "Caută în aventura ta…"}</span>
              <kbd>⌘ K</kbd>
            </button>
            {!online && (
              <span className="offline">
                <CloudOff size={16} />
                Offline
              </span>
            )}
            <button
              aria-label="Notificări"
              className="notification-button icon-btn"
              onClick={() => setNotifications(true)}
            >
              <Bell size={20} />
              <span />
            </button>
            <span className="avatar small">M</span>
          </div>
        </header>
        <main id="main">
          {error && (
            <div className="notice danger">
              {error}
              <Link to="/settings">Deschide Setări</Link>
            </div>
          )}
          <Outlet />
        </main>
        <footer className="app-footer">
          <span>Made for slow mornings & wild adventures.</span>
          <Link to="/settings">Surse foto & date · Local-first</Link>
        </footer>
      </div>
      <nav className="bottom-nav" aria-label="Navigare mobilă">
        <Link to="/health-safety?section=emergency"><Phone size={21}/><span>Emergency</span></Link>
        {navigation
          .filter((n) =>
            ["/", "/planner", "/itinerary", "/budget"].includes(n.path),
          )
          .map((n) => (
            <NavLink key={n.path} to={n.path} end>
              <n.icon size={21} />
              <span>
                {n.path === "/"
                  ? "Acasă"
                  : n.path === "/planner"
                    ? "Plan"
                    : n.path === "/itinerary"
                      ? "Zile"
                      : "Buget"}
              </span>
            </NavLink>
          ))}
        <button onClick={() => setMobile(true)}>
          <Menu size={21} />
          <span>Mai multe</span>
        </button>
      </nav>
      <Modal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title={en ? "Search your adventure" : "Caută în aventura ta"}
      >
        <div className="search-field">
          <Command size={18} />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Destinații, activități, pagini…"
          />
        </div>
        <div className="command-results">
          {healthEntries.filter(e=>e.tripId===trip.id&&(e.title+' '+e.destination).toLowerCase().includes(query.toLowerCase())).slice(0,8).map(e=><button key={e.id} onClick={()=>closeNavigate(`/health-safety?section=${e.kind==='contact'?'emergency':e.kind==='assessment'?'water':e.kind==='restaurant'?'food':e.kind==='reminder'?'settings':e.kind}`)}><span>{e.title}</span><small>Health · {e.kind}</small></button>)}
          {navigation
            .filter((n) =>
              (n.label + n.en).toLowerCase().includes(query.toLowerCase()),
            )
            .map((n) => (
              <button key={n.path} onClick={() => closeNavigate(n.path)}>
                <n.icon size={17} />
                {en ? n.en : n.label}
              </button>
            ))}
          {query &&
            records
              .filter((r) =>
                (r.title + " " + r.notes)
                  .toLowerCase()
                  .includes(query.toLowerCase()),
              )
              .slice(0, 15)
              .map((r) => (
                <button
                  key={r.id}
                  onClick={() =>
                    closeNavigate(
                      (
                        {
                          activity: "/experiences",
                          destination: "/destinations",
                          expense: "/budget",
                          gear: "/gear",
                          itinerary: "/itinerary",
                          document: "/documents",
                          bucket: "/bucket",
                          photo: "/gallery",
                          work: "/work",
                        } as Record<string, string>
                      )[r.kind] || "/" + r.kind,
                    )
                  }
                >
                  <Search size={16} />
                  <span>
                    {r.title}
                    <small>{r.kind}</small>
                  </span>
                </button>
              ))}
        </div>
      </Modal>
      <Modal
        open={notifications}
        onClose={() => setNotifications(false)}
        title="De pregătit înainte de plecare"
      >
        <div className="notification-list">
          {records
            .filter(
              (r) =>
                ["document", "task"].includes(r.kind) &&
                r.status !== "Completed",
            )
            .slice(0, 12)
            .map((r) => (
              <button
                key={r.id}
                onClick={() => {
                  closeNavigate(r.kind === "document" ? "/documents" : "/work");
                  setNotifications(false);
                }}
              >
                <Bell size={16} />
                <span>
                  {r.title}
                  <small>De verificat · {r.date}</small>
                </span>
              </button>
            ))}
        </div>
        <Button variant="secondary" onClick={() => setNotifications(false)}>
          <X size={15} />
          Închide
        </Button>
      </Modal>
      <span className="sr-only">{db.trips.length} călătorii</span>
    </div>
  );
}
