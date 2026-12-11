import { Link, useLocation, useHydrated } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  FileText,
  ScanSearch,
  MessagesSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  ArrowUpRight,
  ShieldCheck,
  CircleHelp,
  ChevronRight,
} from "lucide-react";
import { cn } from "../lib/utils";
const links = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/meetings", label: "Meeting notes", icon: FileText },
  { to: "/research", label: "Research assistant", icon: ScanSearch },
  { to: "/chat", label: "Workplace chat", icon: MessagesSquare },
] as const;
export function BrandMark({ small = false }: { small?: boolean }) {
  return <img src="/favicon.svg" alt="AI Workplace" className={small ? "size-8" : "size-10"} />;
}
export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [help, setHelp] = useState(false);
  const path = useLocation().pathname;
  const hydrated = useHydrated();
  return (
    <div className={cn("app-shell", collapsed && "sidebar-collapsed")}>
      {mobile && (
        <button
          className="mobile-backdrop"
          aria-label="Close navigation"
          onClick={() => setMobile(false)}
        />
      )}
      <aside className={cn("app-sidebar", mobile && "mobile-open")} aria-label="Main navigation">
        <Link to="/" className="brand" onClick={() => setMobile(false)}>
          <BrandMark />
          <span className="sidebar-label">
            <strong>
              workplace<span className="text-primary">.</span>
            </strong>
            <span className="brand-subtitle">YOUR AI PRODUCTIVITY PARTNER</span>
          </span>
        </Link>
        <button
          className="mobile-close icon-button"
          aria-label="Close menu"
          onClick={() => setMobile(false)}
        >
          <X size={18} />
        </button>
        <div className="sidebar-section sidebar-label">WORKSPACE</div>
        <nav>
          {links.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              title={item.label}
              onClick={() => setMobile(false)}
              className={cn("nav-link", path === item.to && "active")}
            >
              <item.icon size={19} strokeWidth={1.7} />
              <span className="sidebar-label">{item.label}</span>
              {path === item.to && <span className="nav-dot sidebar-label" />}
            </Link>
          ))}
        </nav>
        <div className="sidebar-note sidebar-label">
          <span className="note-icon">
            <ShieldCheck size={19} />
          </span>
          <strong>Your work. Your space.</strong>
          <p>
            No accounts. No clutter.
            <br />
            Just a little help when you need it.
          </p>
          <span>
            Designed for your workday <ArrowUpRight size={13} />
          </span>
        </div>
        <div className="sidebar-bottom">
          <button className="nav-link" onClick={() => setHelp(true)} title="Help and tips">
            <CircleHelp size={19} />
            <span className="sidebar-label">Help & tips</span>
          </button>
          <div className="sidebar-divider" />
          <div className="sidebar-footer">
            <span className="sidebar-label">A calmer way to work.</span>
            {hydrated && (
              <button
                className="icon-button desktop-collapse"
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                onClick={() => setCollapsed(!collapsed)}
              >
                {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
              </button>
            )}
          </div>
        </div>
      </aside>
      <div className="main-column">
        <header className="topbar">
          <div className="flex items-center gap-3">
            <button
              className="icon-button mobile-menu"
              aria-label="Open menu"
              onClick={() => setMobile(true)}
            >
              <Menu size={20} />
            </button>
            <span className="text-muted-foreground text-sm">Workspace</span>
            <ChevronRight size={14} className="text-muted-foreground" />
            <span className="text-sm font-medium">
              {links.find((item) => item.to === path)?.label ?? "Workspace"}
            </span>
          </div>
          <span className="connection-badge">
            <span /> Powered by Lovable AI
          </span>
        </header>
        <main>{children}</main>
        <footer className="disclaimer">
          <ShieldCheck size={16} />
          <p>
            <strong>A little reminder:</strong> AI-generated content may be inaccurate. Verify
            important information.
          </p>
          <span>Thoughtful AI. Human judgment.</span>
        </footer>
      </div>
      {help && (
        <div className="dialog-backdrop" onClick={() => setHelp(false)}>
          <section
            className="help-dialog panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="help-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between">
              <h2 id="help-title">A little guidance</h2>
              <button
                autoFocus
                className="icon-button"
                aria-label="Close help"
                onClick={() => setHelp(false)}
              >
                <X size={18} />
              </button>
            </div>
            <p>Pick a tool, add your context, and let AI help with the first draft.</p>
            <ul>
              <li>
                <strong>Meeting notes:</strong> paste your notes, including names and dates when you
                have them.
              </li>
              <li>
                <strong>Research:</strong> explore a topic, paste an article, or share a public
                HTTPS URL.
              </li>
              <li>
                <strong>Workplace chat:</strong> ask a question and add context. Your conversation
                stays in this browser.
              </li>
            </ul>
            <p>
              Edit any result, refine it with an instruction, then copy or export it. Always verify
              important details.
            </p>
            <button className="primary-button" onClick={() => setHelp(false)}>
              Got it
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
