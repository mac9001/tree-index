import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand">
            <svg viewBox="0 0 36 36" width="30" height="30" aria-hidden="true">
              <rect width="36" height="36" rx="8" fill="#101b14" stroke="#22c55e" strokeWidth="1.5" strokeOpacity="0.7" />
              <path d="M15.8 29L16.5 18H19.5L20.2 29H15.8Z" fill="#b46a42" />
              <path d="M18 6L11.5 15H15L10 21.5H14.8L10.8 26H25.2L21.2 21.5H26L21 15H24.5L18 6Z" fill="#22c55e" />
              <path d="M18 8.5L13.8 14.5H16.5L12.6 20.5H18V8.5Z" fill="#4ade80" fillOpacity="0.45" />
            </svg>
            <span>Tree Index</span>
          </Link>
          <nav className="nav-links" aria-label="Primary navigation">
            <NavLink to="/" end>Atlas</NavLink>
            <NavLink to="/trees/">Trees</NavLink>
            <NavLink to="/lists/">Top 10 Lists</NavLink>
            <NavLink to="/compare/">Compare</NavLink>
            <NavLink to="/about/">About</NavLink>
          </nav>
        </div>
      </header>
      <main className="main-content">{children}</main>
      <footer className="site-footer">
        <div className="container footer-inner">
          <p className="muted">
            Ancient &amp; Giant Trees Index &middot; Open-data botanical atlas of Earth’s record-breaking trees &middot; Part of the{' '}
            <a href="https://mainindex.fun">mainindex.fun</a> network
          </p>
          <div className="footer-links">
            <Link to="/trees/">Trees</Link>
            <Link to="/lists/">Lists</Link>
            <Link to="/compare/">Compare</Link>
            <Link to="/about/">About</Link>
            <Link to="/contact/">Contact</Link>
            <Link to="/privacy/">Privacy</Link>
            <Link to="/terms/">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
