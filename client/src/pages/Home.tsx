import { lazy, Suspense, useState } from "react";
import { Link, useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import {
  ArrowRight,
  ArrowUpRight,
  Search,
  Sparkles,
  Globe2,
  ChevronDown,
  MapPin,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { categories, restaurants, heroImage } from "../../../shared/catalog";
import { CategoryCard, RestaurantCard } from "../components/RestaurantCard";
import { DemoNotice } from "../components/Layout";
const Hero3D = lazy(() => import("../components/Hero3D"));

const MENU_TABS = [
  { key: "starters", labelKey: "appetizers" },
  { key: "mainDishes", labelKey: "dinner" },
  { key: "desserts", labelKey: "desserts" },
  { key: "drinks", labelKey: "beverages" },
] as const;

/** Dark-luxury Daily Dish + Menu board, animated in on scroll. Menu items and
 *  prices come from the website catalog itself. */
function LuxMenu() {
  const { t } = useTranslation();
  const [tab, setTab] = useState<string>("starters");
  const items = restaurants
    .flatMap(r => r.menu.filter(m => m.section === tab).map(m => ({ ...m, restaurant: r.name })))
    .filter((m, i, all) => all.findIndex(x => x.name === m.name) === i)
    .slice(0, 4);
  const daily = restaurants[0];
  return (
    <motion.section
      className="lux-menu wrap"
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="daily-dish">
        <img src="/images/sri-lankan.webp" alt="Daily dish" />
        <div className="daily-dish-copy">
          <h3>{t("dailyDish")}</h3>
          <p><b>{daily.dishes[0]}</b> — {t("dailyDishText", { restaurant: daily.name })}</p>
        </div>
      </div>
      <div className="menu-board">
        <h2>{t("menu")}</h2>
        <div className="menu-tabs" role="tablist" aria-label="Menu sections">
          {MENU_TABS.map(tabItem => (
            <button key={tabItem.key} role="tab" aria-selected={tab === tabItem.key}
              className={tab === tabItem.key ? "selected" : ""} onClick={() => setTab(tabItem.key)}>
              {t(tabItem.labelKey)}
            </button>
          ))}
        </div>
        {items.map((m, i) => (
          <motion.div className="menu-line" key={m.id}
            initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, delay: i * 0.1 }}>
            <div className="menu-line-head">
              <b>{m.name}</b><span className="menu-dots" /><span>¥{m.price.toLocaleString()}</span>
            </div>
            <p>{t("menuFrom", { restaurant: m.restaurant })}</p>
          </motion.div>
        ))}
        <Link href="/explore" className="button primary">{t("seeAll")}</Link>
      </div>
    </motion.section>
  );
}

function LuxCta() {
  const { t } = useTranslation();
  return (
    <motion.section
      className="lux-cta wrap"
      initial={{ opacity: 0, scale: 0.98 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
    >
      <div>
        <h2>{t("culinaryTitle")}</h2>
        <p>{t("culinaryText")}</p>
        <Link href="/explore" className="button primary">{t("reserveNow")}</Link>
      </div>
    </motion.section>
  );
}

export default function Home() {
  const { t } = useTranslation();
  const [, navigate] = useLocation();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const reduced = useReducedMotion();
  function search(e: React.FormEvent) {
    e.preventDefault();
    navigate(
      "/explore?q=" +
        encodeURIComponent(query) +
        (category ? "&category=" + category : "")
    );
  }
  return (
    <main>
      <section className="hero-section wrap">
        <motion.div
          className="hero-copy"
          initial={reduced ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <span className="hero-eyebrow">
            <span />
            {t("heroEyebrow")}
          </span>
          <h1>
            {t("heroTitle1")}
            <br />
            <em>{t("heroTitle2")}</em>
          </h1>
          <p className="hero-subtitle">{t("heroSubtitle")}</p>
          <div className="hero-buttons">
            <Link href="/explore" className="button primary">
              {t("explore")}
              <ArrowUpRight size={19} />
            </Link>
            <Link href="/assistant" className="button outline">
              <Sparkles size={17} />
              {t("askAi")}
            </Link>
          </div>
          <div className="hero-proof">
            <span className="proof-icon">
              <Globe2 size={20} />
            </span>
            <p>
              <b>5 {t("cuisines")}</b>
              <span>
                5 {t("languages")} · 25 {t("curated")}
              </span>
            </p>
          </div>
        </motion.div>
        <Suspense
          fallback={
            <div className="hero-art">
              <img src={heroImage} alt={t("foodScene")} />
            </div>
          }
        >
          <Hero3D />
        </Suspense>
      </section>
      <div className="search-area wrap">
        <form className="hero-search" onSubmit={search}>
          <div className="search-input">
            <Search size={21} />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              aria-label={t("searchLabel")}
              placeholder={t("searchPlaceholder")}
            />
          </div>
          <div className="search-cuisine">
            <Globe2 size={18} />
            <select
              aria-label={t("preferredCuisine")}
              value={category}
              onChange={e => setCategory(e.target.value)}
            >
              <option value="">{t("allCuisines")}</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>
                  {t(c.key)}
                </option>
              ))}
            </select>
          </div>
          <button className="button primary" type="submit">
            {t("search")}
            <ArrowRight size={18} />
          </button>
        </form>
        <div className="popular-searches">
          <span>{t("popularSearches")}</span>
          {["momo", "curry", "dumplings", "ramen"].map(key => (
            <Link
              key={key}
              href={
                "/explore?q=" +
                encodeURIComponent(key === "curry" ? "curry" : key)
              }
            >
              {t(key)}
              <ArrowUpRight size={11} />
            </Link>
          ))}
        </div>
      </div>
      <section className="collections-section wrap">
        <div className="section-heading">
          <div>
            <span className="eyebrow">{t("collectionEyebrow")}</span>
            <h2>{t("collectionTitle")}</h2>
            <p>{t("collectionSubtitle")}</p>
          </div>
          <span className="handwritten">
            a world of flavor <span>↘</span>
          </span>
        </div>
        <div className="category-grid">
          {categories.map(c => (
            <CategoryCard key={c.id} category={c} />
          ))}
        </div>
      </section>
      <section className="featured-section wrap">
        <div className="section-heading">
          <div>
            <span className="eyebrow">{t("featuredEyebrow")}</span>
            <h2>{t("featuredTitle")}</h2>
            <p>{t("featuredSubtitle")}</p>
          </div>
          <Link href="/explore" className="text-link">
            {t("viewAll")}
            <ArrowRight size={17} />
          </Link>
        </div>
        <div className="restaurant-grid">
          {[restaurants[0], restaurants[5], restaurants[10]].map(r => (
            <RestaurantCard key={r.id} restaurant={r} />
          ))}
        </div>
      </section>
      <LuxMenu />
      <section className="ai-callout wrap">
        <div className="ai-callout-inner">
          <div className="ai-callout-orb">
            <Sparkles size={44} />
            <span className="orb-small">✳</span>
          </div>
          <div className="ai-callout-copy">
            <span className="eyebrow">{t("aiEyebrow")}</span>
            <h2>{t("aiTitle")}</h2>
            <p>{t("aiSubtitle")}</p>
          </div>
          <Link href="/assistant" className="button primary">
            {t("aiCta")}
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>
      <LuxCta />
      <div className="wrap bottom-notice">
        <DemoNotice />
      </div>
    </main>
  );
}
