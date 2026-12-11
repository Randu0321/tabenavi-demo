import { Link, useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import {
  Globe2,
  Heart,
  Menu,
  X,
  ArrowUpRight,
  ArrowRight,
  Utensils,
  UserRound,
  CalendarDays,
  Sun, Moon, ChevronDown, Check,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "../_core/hooks/useAuth";
import { useTheme } from "../contexts/ThemeContext";
import { supportedLanguages } from "../lib/i18n";

const LANGUAGE_FLAGS: Record<string, { flag: string; name: string; code: string }> = {
  en: { flag: "🇬🇧", name: "English", code: "EN" },
  ja: { flag: "🇯🇵", name: "日本語", code: "JA" },
  ne: { flag: "🇳🇵", name: "नेपाली", code: "NE" },
  zh: { flag: "🇨🇳", name: "简体中文", code: "ZH" },
  ko: { flag: "🇰🇷", name: "한국어", code: "KO" },
};

/** Animated language switcher with flag icons. */
export function LanguageSwitcher() {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = LANGUAGE_FLAGS[i18n.language] ?? LANGUAGE_FLAGS.en;
  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) { if (e.key === "Escape") setOpen(false); }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, []);
  return (
    <div className="language-switcher" ref={ref}>
      <button type="button" className="language-button" aria-haspopup="listbox" aria-expanded={open}
        aria-label={t("language")} onClick={() => setOpen(!open)}>
        <motion.span className="language-flag" key={i18n.language}
          initial={{ rotateY: 90, scale: 0.6 }} animate={{ rotateY: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 320, damping: 20 }}>
          {current.flag}
        </motion.span>
        <span className="language-code">{current.code}</span>
        <ChevronDown size={14} className={open ? "language-chevron open" : "language-chevron"} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul className="language-menu" role="listbox" aria-label={t("language")}
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}>
            {supportedLanguages.map((l, i) => {
              const meta = LANGUAGE_FLAGS[l.id];
              const selected = i18n.language === l.id;
              return (
                <motion.li key={l.id}
                  initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.055, duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
                  <button type="button" role="option" aria-selected={selected}
                    className={selected ? "language-item selected" : "language-item"}
                    onClick={() => { i18n.changeLanguage(l.id); setOpen(false); }}>
                    <span className="language-flag big">{meta.flag}</span>
                    <span className="language-name">{meta.name}</span>
                    <span className="language-code dim">{meta.code}</span>
                    {selected && <Check size={15} className="language-check" />}
                  </button>
                </motion.li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="TABENAVI home">
      <span className="brand-mark logo-3d" aria-hidden="true">
        <svg viewBox="0 0 64 56" className="logo-3d-svg">
          <defs>
            <linearGradient id="logoGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f6e3b4" />
              <stop offset="45%" stopColor="#c9a45c" />
              <stop offset="100%" stopColor="#8a6a2f" />
            </linearGradient>
            <linearGradient id="logoBowl" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e8cf9a" />
              <stop offset="55%" stopColor="#c9a45c" />
              <stop offset="100%" stopColor="#7c5a1e" />
            </linearGradient>
            <radialGradient id="logoSoup" cx="0.5" cy="0.4" r="0.75">
              <stop offset="0%" stopColor="#fff3d6" />
              <stop offset="70%" stopColor="#e0b96f" />
              <stop offset="100%" stopColor="#b98a3e" />
            </radialGradient>
          </defs>
          <ellipse className="logo-orbit" cx="32" cy="34" rx="29" ry="10" fill="none"
            stroke="url(#logoGold)" strokeWidth="1.6" strokeDasharray="4 5" opacity="0.85" />
          <path className="logo-steam s1" d="M24 20 c-3 -4 3 -6 0 -11" fill="none" stroke="#e8cf9a" strokeWidth="2.4" strokeLinecap="round" />
          <path className="logo-steam s2" d="M33 19 c-3 -4 3 -6 0 -11" fill="none" stroke="#f6e3b4" strokeWidth="2.4" strokeLinecap="round" />
          <path className="logo-steam s3" d="M42 20 c-3 -4 3 -6 0 -11" fill="none" stroke="#e8cf9a" strokeWidth="2.4" strokeLinecap="round" />
          <line className="logo-chopstick" x1="40" y1="4" x2="30" y2="27" stroke="url(#logoGold)" strokeWidth="3" strokeLinecap="round" />
          <line className="logo-chopstick two" x1="49" y1="6" x2="36" y2="27" stroke="url(#logoGold)" strokeWidth="3" strokeLinecap="round" />
          <path d="M8 28 h48 c0 13 -10 22 -24 22 c-14 0 -24 -9 -24 -22 Z" fill="url(#logoBowl)" />
          <ellipse cx="32" cy="28" rx="24" ry="5.5" fill="url(#logoSoup)" />
          <ellipse cx="24" cy="27" rx="9" ry="2.2" fill="#fff8e6" opacity="0.75" />
          <path d="M13 36 c3 8 10 12 19 12" fill="none" stroke="#fff3d6" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
          <rect x="22" y="51" width="20" height="3" rx="1.5" fill="url(#logoGold)" />
          <circle className="logo-sparkle" cx="55" cy="14" r="2" fill="#f6e3b4" />
        </svg>
        <span className="logo-shadow" />
      </span>
      <span className="brand-type">
        <b>
          食べナビ<span className="brand-dot">.</span>
        </b>
        <small>TABENAVI</small>
      </span>
    </Link>
  );
}
export function Header() {
  const { t, i18n } = useTranslation();
  const [location] = useLocation();
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const links = [
    ["/", "home"],
    ["/explore", "explore"],
    ["/assistant", "assistant"],
  ];
  return (
    <header className="site-header">
      <div className="header-inner">
        <Brand />
        <nav className="desktop-nav" aria-label={t("openMenu")}>
          {links.map(([url, key]) => (
            <Link
              key={url}
              href={url}
              className={location === url ? "active" : ""}
            >
              {t(key)}
              {key === "assistant" && <span className="new-dot" />}
            </Link>
          ))}
        </nav>
        <div className="header-tools">
          <button type="button" className="icon-link theme-toggle" onClick={toggleTheme} aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"} title={theme === "dark" ? "Light mode" : "Dark mode"}>{theme === "dark" ? <Sun size={19}/> : <Moon size={19}/>}</button>
          <Link
            href="/favorites"
            className={
              "icon-link " + (location === "/favorites" ? "active" : "")
            }
            aria-label={t("favorites")}
          >
            <Heart size={19} />
            <span className="nav-label">{t("favorites")}</span>
          </Link>
          <Link
            href="/reservations"
            className="icon-link reservations-link"
            aria-label={t("reservations")}
          >
            <CalendarDays size={18} />
            <span>{t("reservations")}</span>
          </Link>
          <LanguageSwitcher />
          <Link href={user ? "/profile" : "/login"} className="login-button">
            {user ? <UserRound size={18} /> : null}
            {user ? t("profile") : t("login")}
            <ArrowUpRight size={15} />
          </Link>
          <button
            className="mobile-toggle"
            onClick={() => setOpen(!open)}
            aria-label={open ? t("close") : t("openMenu")}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="mobile-nav">
          {[
            ...links,
            ["/favorites", "favorites"],
            ["/reservations", "reservations"],
            [user ? "/profile" : "/login", user ? "profile" : "login"],
          ].map(([url, key]) => (
            <Link key={url} href={url} onClick={() => setOpen(false)}>
              {t(key)}
              <ArrowUpRight size={16} />
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
export function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="site-footer">
      <div className="footer-main wrap">
        <div>
          <Brand />
          <p>{t("footerText")}</p>
        </div>
        <div className="footer-links">
          <span>{t("footerExplore")}</span>
          <Link href="/explore">{t("explore")}</Link>
          <Link href="/assistant">{t("assistant")}</Link>
          <Link href="/favorites">{t("favorites")}</Link>
        </div>
        <div className="footer-links">
          <span>TABENAVI</span>
          <Link href="/about">{t("footerAbout")}</Link>
          <Link href="/privacy">{t("privacy")}</Link>
          <Link href="/reservations">{t("reservations")}</Link>
        </div>
        <div className="footer-signoff">
          <Utensils size={23} />
          <p>{t("builtFor")}</p>
        </div>
      </div>
      <div className="footer-bottom wrap">
        <span>{t("copyright")}</span>
        <span>EN · 日本語 · नेपाली · 中文 · 한국어</span>
      </div>
    </footer>
  );
}
export function LoginPrompt() {
  const { t } = useTranslation();
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <UserRound />
      </span>
      <h2>{t("loginRequired")}</h2>
      <p>{t("loginRequiredText")}</p>
      <Link href="/login" className="button primary">
        {t("login")}
        <ArrowRight size={17} />
      </Link>
    </div>
  );
}
export function DemoNotice({ compact = false }: { compact?: boolean }) {
  const { t } = useTranslation();
  return (
    <div className={"demo-notice " + (compact ? "compact" : "")}>
      <span className="demo-dot" />
      <p>{t(compact ? "reservationDemo" : "demoNotice")}</p>
    </div>
  );
}
export function PageIntro({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="page-intro">
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h1>{title}</h1>
      {subtitle && <p>{subtitle}</p>}
    </div>
  );
}
export function ErrorState({
  message,
  retry,
}: {
  message?: string;
  retry?: () => void;
}) {
  const { t } = useTranslation();
  return (
    <div role="alert" className="empty-state">
      <h2>{t("error")}</h2>
      <p>{message || t("networkError")}</p>
      {retry && (
        <button className="button outline" onClick={retry}>
          {t("retry")}
        </button>
      )}
    </div>
  );
}
export function Skeletons() {
  return (
    <div className="restaurant-grid">
      {[1, 2, 3].map(x => (
        <div className="card-skeleton" key={x}>
          <div />
          <span />
          <span />
        </div>
      ))}
    </div>
  );
}
