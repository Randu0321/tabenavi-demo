import { useState } from "react";
import { Link } from "wouter";
import { useTranslation } from "react-i18next";
import {
  ArrowLeft,
  ArrowUpRight,
  Search,
  Star,
  MapPin,
  Clock,
  Mail,
  Leaf,
} from "lucide-react";
import { toast } from "sonner";
import { trpc } from "../lib/trpc";
import { useAuth } from "../_core/hooks/useAuth";
import { money } from "../lib/i18n";
import { responsiveSources } from "../lib/imageAssets";
import { DemoNotice, ErrorState, Skeletons } from "../components/Layout";
import ReservationForm from "../components/ReservationForm";
function Stars({ rating }: { rating: number }) {
  return (
    <span className="stars" aria-label={String(rating) + " / 5"}>
      {[1, 2, 3, 4, 5].map(n => (
        <Star key={n} size={12} fill={n <= rating ? "currentColor" : "none"} />
      ))}
    </span>
  );
}
function Reviews({ id }: { id: string }) {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const [sort, setSort] = useState<"newest" | "highest" | "lowest">("newest");
  const [filter, setFilter] = useState(0);
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState("");
  const utils = trpc.useUtils();
  const reviews = trpc.restaurants.reviews.useQuery({
    restaurantId: id,
    sort,
    rating: filter || undefined,
  });
  const submit = trpc.restaurants.review.useMutation({
    onSuccess: () => {
      toast.success(t("reviewPosted"));
      setBody("");
      utils.restaurants.myReviews.invalidate();
      utils.restaurants.reviews.invalidate({ restaurantId: id });
    },
    onError: () => toast.error(t("error")),
  });
  const entries = reviews.data || [];
  function send(e: React.FormEvent) {
    e.preventDefault();
    if (body.trim().length < 10) {
      toast.error(t("reviewValidation"));
      return;
    }
    submit.mutate({ restaurantId: id, rating, body });
  }
  return (
    <div className="detail-section">
      <h2>{t("reviews")}</h2>
      <div className="rating-bars" aria-label={t("ratingDistribution")}>
        {[5, 4, 3, 2, 1].map(n => (
          <div key={n}>
            <span>{n}</span>
            <Star size={10} />
            <span className="bar">
              <span
                style={{
                  width: entries.length
                    ? `${(entries.filter((r: any) => r.rating === n).length / entries.length) * 100}%`
                    : "0%",
                }}
              />
            </span>
            <span>{entries.filter((r: any) => r.rating === n).length}</span>
          </div>
        ))}
      </div>
      <div className="reviews-toolbar">
        <select
          aria-label={t("sort")}
          value={sort}
          onChange={e => setSort(e.target.value as typeof sort)}
        >
          <option value="newest">{t("newest")}</option>
          <option value="highest">{t("highest")}</option>
          <option value="lowest">{t("lowest")}</option>
        </select>
        <select
          aria-label={t("rating")}
          value={filter}
          onChange={e => setFilter(+e.target.value)}
        >
          <option value="0">{t("allRatings")}</option>
          {[5, 4, 3, 2, 1].map(n => (
            <option key={n} value={n}>
              {n} / 5
            </option>
          ))}
        </select>
      </div>
      {reviews.isLoading ? (
        <p className="body-copy">{t("loading")}</p>
      ) : reviews.error ? (
        <ErrorState />
      ) : entries.length ? (
        entries.map((r: any) => (
          <article className="review-card" key={r.id}>
            <div>
              <span className="review-author">{r.reviewerName?.trim() || "TABENAVI member"}</span>
              <Stars rating={r.rating} />
              <span>
                {new Intl.DateTimeFormat(i18n.language, {
                  dateStyle: "medium",
                }).format(new Date(r.createdAt))}
              </span>
            </div>
            <p>{r.body}</p>
          </article>
        ))
      ) : (
        <div className="empty-state">
          <Star size={30} />
          <h2>{t("noReviews")}</h2>
          <p>{t("noReviewsText")}</p>
        </div>
      )}
      {user ? (
        <form className="review-form" onSubmit={send}>
          <h3>{t("writeReview")}</h3>
          <div className="star-selector" aria-label={t("rating")}>
            {[1, 2, 3, 4, 5].map(n => (
              <button
                key={n}
                aria-label={String(n) + " / 5"}
                aria-pressed={rating === n}
                type="button"
                onClick={() => setRating(n)}
              >
                <Star size={22} fill={n <= rating ? "currentColor" : "none"} />
              </button>
            ))}
          </div>
          <textarea
            required
            minLength={10}
            maxLength={2000}
            value={body}
            onChange={e => setBody(e.target.value)}
            placeholder={t("reviewPlaceholder")}
            aria-label={t("writeReview")}
          />
          <button className="button primary" disabled={submit.isPending}>
            {t("submitReview")}
            <ArrowUpRight size={16} />
          </button>
          {submit.error && <p className="form-error">{t("error")}</p>}
        </form>
      ) : (
        <Link href="/login" className="button outline">
          {t("reviewLogin")}
          <ArrowUpRight size={16} />
        </Link>
      )}
    </div>
  );
}

/** Stylized location map image (streets + gold pin), drawn locally so it
 *  always loads; clicking opens the real location in Google Maps. */
function LocationMapImage({ seed, label }: { seed: string; label: string }) {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) % 9973;
  const rand = (n: number) => ((h * (n + 7) * 37) % 100) / 100;
  const streets = Array.from({ length: 9 }, (_, i) => 30 + i * 62 + rand(i) * 26);
  const avenues = Array.from({ length: 6 }, (_, i) => 24 + i * 58 + rand(i + 20) * 22);
  return (
    <svg className="location-map" viewBox="0 0 600 330" role="img" aria-label={label} preserveAspectRatio="xMidYMid slice">
      <rect width="600" height="330" fill="#191813" />
      <path d={`M0 ${250 + rand(3) * 40} C 160 ${210 + rand(4) * 50}, 380 ${300 - rand(5) * 60}, 600 ${240 + rand(6) * 50} L600 330 L0 330 Z`} fill="#22302a" />
      <ellipse cx={90 + rand(7) * 120} cy={60 + rand(8) * 60} rx="95" ry="46" fill="#24352a" />
      <ellipse cx={470 + rand(9) * 80} cy={70 + rand(10) * 50} rx="80" ry="40" fill="#24352a" />
      {streets.map((x, i) => (
        <line key={`v${i}`} x1={x} y1="0" x2={x + (rand(i + 30) - 0.5) * 70} y2="330"
          stroke={i % 3 === 0 ? "#4a4436" : "#333026"} strokeWidth={i % 3 === 0 ? 9 : 5} />
      ))}
      {avenues.map((y, i) => (
        <line key={`h${i}`} x1="0" y1={y} x2="600" y2={y + (rand(i + 40) - 0.5) * 46}
          stroke={i % 2 === 0 ? "#4a4436" : "#333026"} strokeWidth={i % 2 === 0 ? 9 : 5} />
      ))}
      {streets.map((x, i) => (
        <line key={`vd${i}`} x1={x} y1="0" x2={x + (rand(i + 30) - 0.5) * 70} y2="330"
          stroke="#8a7c55" strokeWidth="1" strokeDasharray="7 9" opacity="0.65" />
      ))}
      <circle cx="300" cy="158" r="46" fill="#c9a45c" opacity="0.16">
        <animate attributeName="r" values="34;58;34" dur="2.6s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.28;0.05;0.28" dur="2.6s" repeatCount="indefinite" />
      </circle>
      <path d="M300 118 c-19 0 -32 13 -32 30 c0 23 32 52 32 52 s32 -29 32 -52 c0 -17 -13 -30 -32 -30 Z" fill="#c9a45c" stroke="#141310" strokeWidth="2" />
      <circle cx="300" cy="149" r="11" fill="#141310" />
      <text x="300" y="238" textAnchor="middle" fill="#f2ead8" fontSize="17" fontFamily="Georgia, serif" letterSpacing="2">{label.toUpperCase()}</text>
    </svg>
  );
}

export default function Restaurant({ id }: { id: string }) {
  const { t, i18n } = useTranslation();
  const [tab, setTab] = useState("overview");
  const [search, setSearch] = useState("");
  const [section, setSection] = useState("");
  const result = trpc.restaurants.detail.useQuery({ id });
  const r = result.data;
  if (result.isLoading)
    return (
      <main className="wrap page-main">
        <Skeletons />
      </main>
    );
  if (result.error || !r)
    return (
      <main className="wrap page-main">
        <ErrorState retry={() => result.refetch()} />
      </main>
    );
  const items = r.menu.filter(
    m =>
      (!section || m.section === section) &&
      m.name.toLowerCase().includes(search.toLowerCase())
  );
  return (
    <main className="wrap page-main">
      <Link className="breadcrumb" href="/explore">
        <ArrowLeft size={14} />
        {t("backExplore")}
      </Link>
      <div className="detail-header">
        <div>
          <span className="cuisine-tag">{r.flag} {r.country} · {t(r.categoryKey)}</span>
          <h1>{r.name}</h1>
          <div className="detail-tags">
            <span>
              <MapPin size={13} />
              {r.location}
            </span>
            <span>★ {r.rating.toFixed(1)} / 5</span>
            <span>
              {money(r.priceMin, i18n.language)}–
              {money(r.priceMax, i18n.language)} · {t("demoPrice")}
            </span>
          </div>
        </div>
        <a href="#reservation" className="button primary">
          {t("reserve")}
          <ArrowUpRight size={17} />
        </a>
      </div>
      <div className="detail-gallery">
        <video
          className="detail-gallery-video"
          src={r.video}
          poster={r.images[0]}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          ref={el => {
            if (el && window.matchMedia("(prefers-reduced-motion: reduce)").matches) el.pause();
          }}
          aria-label={`${r.name} — food video`}
        />
        <img
          src={r.images[1] ?? r.images[0]}
          alt={r.name + " — " + t("illustrativePhotos")}
          loading="lazy"
          onError={e => { const img = e.currentTarget; if (!img.src.endsWith("/images/hero.webp")) img.src = "/images/hero.webp"; }}
        />
      </div>
      <DemoNotice />
      <div className="detail-layout">
        <div>
          <div className="detail-tabs" role="tablist">
            {["overview", "menu", "reviews"].map(key => (
              <button
                key={key}
                role="tab"
                aria-selected={tab === key}
                className={tab === key ? "active" : ""}
                onClick={() => setTab(key)}
              >
                {t(key)}
              </button>
            ))}
          </div>
          {tab === "overview" ? (
            <section className="detail-section">
              <h2>{t("overview")}</h2>
              <p className="body-copy">
                {r.overview}
              </p>
              <div className="information-grid">
                <div><span><MapPin size={14} />{t("location")}</span>
                  <b>{r.address}</b><small>{r.nearestStation}</small></div>
                <div><span><Clock size={14} />{t("openingHours")}</span>
                  <b>{r.hours}</b><small>{t("closedDay")}: {r.closedDay}</small></div>
                <div><span><Mail size={14} />{t("contact")}</span>
                  <b><a href={`tel:${r.phone}`}>{r.phone}</a></b>
                  <small><a href={`mailto:${r.email}`}>{r.email}</a></small></div>
                <div><span><Leaf size={14} />{t("dietary")}</span>
                  <span className="dietary-chips">
                    {r.dietary.map(d => <span className="dietary-chip" key={d}>{t(d)}</span>)}
                  </span>
                  <small>{t("dietaryAsk")}</small></div>
              </div>
              <a className="map-embed" target="_blank" rel="noreferrer"
                 href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.address)}`}
                 aria-label={`${t("viewOnMap")} — ${r.location}`}>
                <LocationMapImage seed={r.id} label={r.location} />
                <span className="map-embed-button">
                  <MapPin size={15} /> {t("viewOnMap")} · {r.location}
                </span>
              </a>
              <p className="inline-notice">{t("dietaryNotice")}</p>
              
              <button
                className="button outline"
                style={{ marginTop: 25 }}
                onClick={() => setTab("menu")}
              >
                {t("menu")}
                <ArrowRightIcon />
              </button>
            </section>
          ) : tab === "menu" ? (
            <section className="detail-section">
              <h2>{t("menu")}</h2>
              <p className="inline-notice">{t("menuDemo")}</p>
              <div className="menu-search">
                <Search size={17} />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder={t("menuSearch")}
                  aria-label={t("menuSearch")}
                />
              </div>
              <div className="filter-pills menu-filters">
                {[
                  "",
                  "starters",
                  "mainDishes",
                  "noodles",
                  "rice",
                  "desserts",
                  "drinks",
                ].map(key => (
                  <button
                    key={key}
                    className={section === key ? "selected" : ""}
                    onClick={() => setSection(key)}
                  >
                    {t(key || "all")}
                  </button>
                ))}
              </div>
              <div className="menu-grid">
                {items.map(m => (
                  <article className="menu-item" key={m.id}>
                    <img
                      src={m.image}
                      alt={m.name}
                      loading="lazy"
                      width={380}
                      height={250}
                      style={{
                        width: "100%",
                        height: "220px",
                        objectFit: "cover",
                        borderRadius: "12px",
                      }}
                    />
                    <div>
                      <div className="menu-item-heading">
                        <h3>{m.name}</h3>
                        <b>{money(m.price, i18n.language)}</b>
                      </div>
                      <p>{t(m.descriptionKey)}</p>
                      <small>
                        {t("demoPrice")} · {t("notVerified")}
                      </small>
                    </div>
                  </article>
                ))}
              </div>
              {!items.length && <p className="body-copy">{t("noMenu")}</p>}
            </section>
          ) : (
            <Reviews id={id} />
          )}
        </div>
        <ReservationForm restaurantId={id} />
      </div>
    </main>
  );
}
function ArrowRightIcon() {
  return <ArrowUpRight size={17} />;
}
