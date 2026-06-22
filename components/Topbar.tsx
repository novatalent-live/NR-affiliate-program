import Link from "next/link";
import NovaMark from "./NovaMark";

export default function Topbar({ landing = false }: { landing?: boolean }) {
  return (
    <header className="topbar">
      <Link href="/" className="brand">
        <NovaMark className="logo" />Nova Recruiter <span className="sub">Partners</span>
      </Link>
      {landing && (
        <nav className="nav-links">
          <a href="#about">Why Nova</a>
          <a href="#how">How it works</a>
          <a href="#earn">Earnings</a>
          <a href="#faq">FAQ</a>
        </nav>
      )}
      <div className="spacer" />
      <Link className="btn ghost sm" href="/login">
        Partner login
      </Link>
    </header>
  );
}
