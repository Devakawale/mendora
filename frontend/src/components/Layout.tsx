
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Activity, Bell, Boxes, ClipboardList, Home, Leaf, LogOut, Menu, ShieldCheck, Wrench } from "lucide-react";
import { useEffect, useState } from "react";
import { fetchAuthSession, signOut } from "../lib/auth";

const links = [
  ["/app", "Overview", Home],
  ["/app/requests", "Repair requests", ClipboardList],
  ["/app/appliances", "My appliances", Boxes],
  ["/app/repairers", "Find repairers", Wrench],
  ["/app/notifications", "Notifications", Bell]
] as const;

export default function Layout() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("Mendora account");
  const [role, setRole] = useState("Workspace");
  const navigate = useNavigate();

  useEffect(() => {
    async function loadAccount() {
      try {
        const session = await fetchAuthSession();
        const payload = session.tokens?.idToken?.payload;
        const groups = (payload?.["cognito:groups"] as string[] | undefined) ?? [];

        setEmail(String(payload?.email || "Mendora account"));
        setRole(
          groups.includes("ADMIN") ? "Administrator" :
          groups.includes("REPAIRER") ? "Repair professional" :
          "Customer"
        );
      } catch {
        setEmail("Mendora account");
        setRole("Workspace");
      }
    }

    loadAccount();
  }, []);

  async function handleSignOut() {
    try {
      await signOut();
    } finally {
      sessionStorage.removeItem("mendora.idToken");
      navigate("/", { replace: true });
    }
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="brand">
          <span className="brand-mark"><Leaf size={20}/></span>
          <span>Mendora<small>Repair smarter. Waste less.</small></span>
        </div>

        <div className="nav-caption">WORKSPACE</div>
        {links.map(([to, label, Icon]) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/app"}
            className={({isActive}) => `nav-link ${isActive ? "active" : ""}`}
            onClick={() => setOpen(false)}
          >
            <Icon size={18}/>{label}
          </NavLink>
        ))}

        <div className="nav-caption">ACCOUNT</div>
        <NavLink to="/app/repairer" className="nav-link">
          <ShieldCheck size={18}/>Repairer workspace
        </NavLink>

        <div className="sidebar-bottom">
          <div className="profile-mini">
            <div className="avatar">{email.charAt(0).toUpperCase()}</div>
            <div>
              <b>{email}</b>
              <small>{role}</small>
            </div>
          </div>
          <button className="nav-link ghost" onClick={handleSignOut}>
            <LogOut size={18}/>Sign out
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setOpen(!open)} aria-label="Toggle menu">
            <Menu/>
          </button>
          <div className="breadcrumb">Workspace <span>/</span> Overview</div>
          <div className="top-actions">
            <span className="status-pill"><i/> Live workspace</span>
            <button className="icon-button" aria-label="Activity"><Activity size={18}/></button>
            <div className="avatar">{email.charAt(0).toUpperCase()}</div>
          </div>
        </header>
        <div className="page-content"><Outlet/></div>
      </main>
    </div>
  );
}
