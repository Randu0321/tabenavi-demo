import { useState, type FormEvent } from "react";
import { Link, useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import {
  ArrowUpRight,
  UserRound,
  Heart,
  CalendarDays,
  Clock,
  Users,
  LogOut,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../_core/hooks/useAuth";
import { trpc } from "../lib/trpc";
import { localDate } from "../lib/i18n";
import { findRestaurant } from "../../../shared/catalog";
import {
  PageIntro,
  LoginPrompt,
  DemoNotice,
  ErrorState,
  Skeletons,
} from "../components/Layout";
import { RestaurantCard } from "../components/RestaurantCard";
import BackgroundVideo from "../components/BackgroundVideo";
type Page =
  | "login"
  | "signup"
  | "recovery"
  | "profile"
  | "favorites"
  | "reservations"
  | "about"
  | "privacy"
  | "notfound";
function Favorites() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const query = trpc.favorites.list.useQuery(undefined, { enabled: !!user });
  return (
    <>
      <div className="my-page-hero">
        <BackgroundVideo />
        <PageIntro
        eyebrow={t("favorites")}
        title={t("favoritesTitle")}
        subtitle={t("favoritesSubtitle")}
        />
      </div>
      {!user ? (
        <LoginPrompt />
      ) : query.isLoading ? (
        <Skeletons />
      ) : query.error ? (
        <ErrorState retry={() => query.refetch()} />
      ) : query.data?.length ? (
        <div className="restaurant-grid">
          {query.data.map(r => (
            <RestaurantCard key={r.id} restaurant={r} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Heart size={36} />
          <h2>{t("noFavorites")}</h2>
          <p>{t("noFavoritesText")}</p>
          <Link href="/explore" className="button primary">
            {t("explore")}
            <ArrowUpRight size={17} />
          </Link>
        </div>
      )}
    </>
  );
}
function Reservations() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const [tab, setTab] = useState("upcoming");
  const utils = trpc.useUtils();
  const query = trpc.reservations.mine.useQuery(undefined, { enabled: !!user });
  const cancel = trpc.reservations.cancel.useMutation({
    onSuccess: () => {
      utils.reservations.mine.invalidate();
      utils.reservations.availability.invalidate();
      toast.success(t("cancelSuccess"));
    },
    onError: () => toast.error(t("error")),
  });
  const isUpcoming = (reservation: { date: string; time: string }) =>
    new Date(`${reservation.date}T${reservation.time}:00+09:00`).getTime() >
    Date.now();
  const records = (query.data || []).filter(r =>
    tab === "upcoming"
      ? r.status !== "cancelled" && isUpcoming(r)
      : r.status === "cancelled" || !isUpcoming(r)
  );
  return (
    <>
      <div className="my-page-hero">
        <BackgroundVideo />
        <PageIntro
        eyebrow={t("reservations")}
        title={t("reservationHistory")}
        subtitle={t("reservationHistorySubtitle")}
        />
      </div>
      {!user ? (
        <LoginPrompt />
      ) : query.isLoading ? (
        <Skeletons />
      ) : query.error ? (
        <ErrorState retry={() => query.refetch()} />
      ) : (
        <>
          <div className="filter-pills history-tabs">
            {["upcoming", "past"].map(key => (
              <button
                className={tab === key ? "selected" : ""}
                key={key}
                onClick={() => setTab(key)}
              >
                {t(key)}
              </button>
            ))}
          </div>
          {records.length ? (
            <div className="reservation-list">
              {records.map(r => (
                <article className="reservation-card" key={r.id}>
                  <img
                    src={findRestaurant(r.restaurantId)?.image}
                    alt={r.restaurantName}
                  />
                  <div className="reservation-card-body">
                    <span className="reservation-status">
                      {t(r.status === "cancelled" ? "cancelled" : "confirmed")}{" "}
                      · #{r.id}
                    </span>
                    <Link href={"/restaurants/" + r.restaurantId}>
                      <h2>{r.restaurantName}</h2>
                    </Link>
                    <p>
                      <span>
                        <CalendarDays size={13} />
                        {localDate(r.date, i18n.language)}
                      </span>
                      <span>
                        <Clock size={13} />
                        {r.time} JST
                      </span>
                      <span>
                        <Users size={13} />
                        {t("guestCount", { count: r.guests })}
                      </span>
                      <span>
                        {t("paymentMethod")}:{" "}
                        {r.paymentMethod === "card"
                          ? t("paymentCardShort")
                          : r.paymentMethod?.startsWith("qr_")
                            ? t("paymentQrShort") +
                              " (" +
                              ({ qr_paypay: "PayPay", qr_dbarai: "d払い", qr_aupay: "au PAY", qr_rakuten: "楽天ペイ" } as Record<string, string>)[r.paymentMethod] +
                              ")"
                            : t("paymentInStoreShort")}
                      </span>
                    </p>
                  </div>
                  {r.status !== "cancelled" && isUpcoming(r) && (
                    <button
                      className="button outline"
                      disabled={cancel.isPending}
                      onClick={() => cancel.mutate({ id: r.id })}
                    >
                      {t("cancelReservation")}
                    </button>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <CalendarDays size={35} />
              <h2>{t("noReservations")}</h2>
              <p>{t("noReservationsText")}</p>
              <Link href="/explore" className="button primary">
                {t("explore")}
                <ArrowUpRight size={17} />
              </Link>
            </div>
          )}
          <DemoNotice compact />
        </>
      )}
    </>
  );
}
function Profile() {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const [name, setName] = useState("");
  const utils = trpc.useUtils();
  const update = trpc.auth.profile.useMutation({
    onSuccess: () => {
      utils.auth.me.invalidate();
      toast.success(t("profileSaved"));
    },
    onError: () => toast.error(t("error")),
  });
  const reviews = trpc.restaurants.myReviews.useQuery(undefined, {
    enabled: !!user,
  });
  return (
    <>
      <div className="my-page-hero">
        <BackgroundVideo />
        <PageIntro
        eyebrow={t("profile")}
        title={t("accountTitle")}
        subtitle={t("accountSubtitle")}
        />
      </div>
      {!user ? (
        <LoginPrompt />
      ) : (
        <div className="profile-layout">
          <div className="profile-panel">
            <div className="profile-avatar">
              {user.name?.charAt(0).toUpperCase() || <UserRound />}
            </div>
            <h2>{user.name || t("member")}</h2>
            <p>{user.email}</p>
            <div className="profile-links">
              <Link href="/favorites">
                <Heart size={15} />
                {t("favorites")}
              </Link>
              <Link href="/reservations">
                <CalendarDays size={15} />
                {t("reservations")}
              </Link>
            </div>
            <form
              onSubmit={e => {
                e.preventDefault();
                update.mutate({ name: name || user.name || "" });
              }}
            >
              <div className="field">
                <label htmlFor="profile-name">{t("name")}</label>
                <input
                  id="profile-name"
                  maxLength={100}
                  required
                  value={name || user.name || ""}
                  onChange={e => setName(e.target.value)}
                />
              </div>
              <button
                className="button primary full-width"
                disabled={update.isPending}
              >
                {t("save")}
              </button>
            </form>
            <button
              className="button outline full-width"
              onClick={() => logout()}
            >
              <LogOut size={15} />
              {t("logout")}
            </button>
          </div>
          <div className="review-history">
            <h2>{t("reviewHistory")}</h2>
            {reviews.isLoading ? (
              <p className="body-copy">{t("loading")}</p>
            ) : reviews.error ? (
              <ErrorState />
            ) : reviews.data?.length ? (
              reviews.data.map(r => (
                <article className="review-card" key={r.id}>
                  <div>
                    <Link href={"/restaurants/" + r.restaurantId}>
                      {findRestaurant(r.restaurantId)?.name}
                    </Link>
                    <span>{t(r.status)}</span>
                  </div>
                  <p>{r.body}</p>
                  <div style={{ marginTop: 14 }}>
                    <span>{r.rating} / 5</span>
                    <span>
                      {new Intl.DateTimeFormat(i18n.language, {
                        dateStyle: "medium",
                      }).format(new Date(r.createdAt))}
                    </span>
                  </div>
                </article>
              ))
            ) : (
              <div className="empty-state">
                <Star size={30} />
                <p>{t("noReviewHistory")}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
function LocalAuthForm({ mode }: { mode: "login" | "signup" }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [, setLocation] = useLocation();
  const utils = trpc.useUtils();
  const login = trpc.auth.login.useMutation({
    onSuccess: async () => {
      await utils.auth.me.invalidate();
      toast.success("Welcome back!");
      setLocation("/");
    },
    onError: error => toast.error(error.message || "Could not log in."),
  });
  const register = trpc.auth.register.useMutation({
    onSuccess: async () => {
      await utils.auth.me.invalidate();
      toast.success("Your TABENAVI account is ready!");
      setLocation("/");
    },
    onError: error => toast.error(error.message || "Could not create account."),
  });
  const pending = login.isPending || register.isPending;
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (mode === "signup") register.mutate({ name: name.trim(), email: email.trim(), password });
    else login.mutate({ email: email.trim(), password });
  };
  return (
    <form className="local-auth-form" onSubmit={submit}>
      {mode === "signup" && <label className="field"><span>Name</span><input autoComplete="name" required maxLength={100} value={name} onChange={e => setName(e.target.value)} placeholder="Your name" /></label>}
      <label className="field"><span>Email address</span><input type="email" autoComplete="email" required maxLength={320} value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></label>
      <label className="field"><span>Password</span><input type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} required minLength={mode === "signup" ? 8 : 1} maxLength={128} value={password} onChange={e => setPassword(e.target.value)} placeholder={mode === "signup" ? "At least 8 characters" : "Your password"} /></label>
      {mode === "signup" && <p className="body-copy auth-security-note">Use at least 8 characters. Your password is stored as a secure scrypt hash, never as plain text.</p>}
      <button className="button primary full-width" type="submit" disabled={pending}>{pending ? "Please wait…" : mode === "signup" ? "Create account" : "Log in"} <ArrowUpRight size={18} /></button>
      <div className="auth-links">
        {mode === "login" ? <><span>New to TABENAVI?</span><Link href="/signup">Create an account</Link><Link href="/forgot-password">Forgot password?</Link></> : <><span>Already have an account?</span><Link href="/login">Log in</Link></>}
      </div>
    </form>
  );
}

export default function Account({ page }: { page: Page }) {
  const { t } = useTranslation();
  return (
    <main className="wrap page-main profile-page">
      {page === "favorites" ? (
        <Favorites />
      ) : page === "reservations" ? (
        <Reservations />
      ) : page === "profile" ? (
        <Profile />
      ) : ["login", "signup", "recovery"].includes(page) ? (
        <div className="account-login">
          <span className="empty-icon"><UserRound size={28} /></span>
          <span className="eyebrow">{t("secureLogin")}</span>
          <h1>{page === "signup" ? "Create your TABENAVI account" : page === "recovery" ? "Password reset" : "Log in to TABENAVI"}</h1>
          {page === "recovery" ? (
            <>
              <p className="body-copy">Password reset by email is not configured in this local project yet. If you remember your password, log in below.</p>
              <Link href="/login" className="button primary full-width">Back to log in <ArrowUpRight size={18} /></Link>
            </>
          ) : (
            <>
              <p>{page === "signup" ? "Create an account to save favorite restaurants and manage reservations." : "Log in to manage your profile, favorites, and reservations."}</p>
              <LocalAuthForm mode={page === "signup" ? "signup" : "login"} />
            </>
          )}
        </div>
      ) : (
        <div className="prose-page">
          <PageIntro
            eyebrow="TABENAVI"
            title={t(
              page === "about"
                ? "aboutTitle"
                : page === "privacy"
                  ? "privacyTitle"
                  : "notFound"
            )}
          />
          <p className="body-copy">
            {t(
              page === "about"
                ? "aboutText"
                : page === "privacy"
                  ? "privacyText"
                  : "notFoundText"
            )}
          </p>
          <Link
            href={page === "notfound" ? "/" : "/explore"}
            className="button primary"
          >
            {t(page === "notfound" ? "returnHome" : "explore")}
            <ArrowUpRight size={17} />
          </Link>
        </div>
      )}
    </main>
  );
}
