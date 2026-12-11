import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Sparkles, ArrowUpRight, Loader2 } from "lucide-react";
import { categories } from "../../../shared/catalog";
import { trpc } from "../lib/trpc";
import { PageIntro, DemoNotice } from "../components/Layout";
import { Conversation } from "../components/Chatbot";
import { RestaurantCard } from "../components/RestaurantCard";
import type { Locale } from "../lib/i18n";
export default function Assistant() {
  const { t, i18n } = useTranslation();
  const [cuisine, setCuisine] = useState("");
  const [city, setCity] = useState("");
  const [budget, setBudget] = useState(2500);
  const [dietary, setDietary] = useState("");
  const [atmosphere, setAtmosphere] = useState("");
  const [guests, setGuests] = useState(2);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const recommendation = trpc.assistant.recommend.useMutation();
  return (
    <main className="wrap page-main">
      <PageIntro
        eyebrow={t("aiTag")}
        title={t("assistantTitle")}
        subtitle={t("assistantSubtitle")}
      />
      <div className="assistant-layout">
        <aside className="preferences-panel">
          <h2>{t("preferences")}</h2>
          <form
            onSubmit={e => {
              e.preventDefault();
              recommendation.mutate({
                cuisine,
                city,
                budget,
                dietary,
                atmosphere,
                guests,
                date: date || undefined,
                time: time || undefined,
                locale: i18n.language as Locale,
              });
            }}
          >
            <div className="field">
              <label htmlFor="ai-cuisine">{t("preferredCuisine")}</label>
              <select
                id="ai-cuisine"
                value={cuisine}
                onChange={e => setCuisine(e.target.value)}
              >
                <option value="">{t("allCuisines")}</option>
                {categories.map(c => (
                  <option value={c.id} key={c.id}>
                    {t(c.key)}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="ai-city">{t("city")}</label>
              <input
                id="ai-city"
                placeholder={t("cityPlaceholder")}
                maxLength={100}
                value={city}
                onChange={e => setCity(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="ai-budget">{t("budget")}</label>
              <input
                id="ai-budget"
                type="number"
                required
                min={350}
                max={50000}
                step={50}
                value={budget}
                onChange={e => setBudget(+e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="ai-dietary">{t("dietaryLabel")}</label>
              <select
                id="ai-dietary"
                value={dietary}
                onChange={e => setDietary(e.target.value)}
              >
                {["", "vegetarian", "halal", "vegan"].map(key => (
                  <option key={key} value={key}>
                    {t(key || "none")}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="ai-atmosphere">{t("atmosphere")}</label>
              <select
                id="ai-atmosphere"
                value={atmosphere}
                onChange={e => setAtmosphere(e.target.value)}
              >
                {["", "cozy", "casual", "lively", "intimate", "family"].map(
                  key => (
                    <option key={key} value={key}>
                      {t(key || "none")}
                    </option>
                  )
                )}
              </select>
            </div>
            <div className="field">
              <label htmlFor="ai-guests">{t("guests")}</label>
              <select
                id="ai-guests"
                value={guests}
                onChange={e => setGuests(+e.target.value)}
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i} value={i + 1}>
                    {t("guestCount", { count: i + 1 })}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-row">
              <div className="field">
                <label htmlFor="ai-date">{t("preferredDate")}</label>
                <input
                  id="ai-date"
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="ai-time">{t("preferredTime")}</label>
                <input
                  id="ai-time"
                  type="time"
                  value={time}
                  onChange={e => setTime(e.target.value)}
                />
              </div>
            </div>
            <button
              className="button primary full-width"
              disabled={recommendation.isPending}
            >
              {recommendation.isPending ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Sparkles size={17} />
              )}{" "}
              {t(recommendation.isPending ? "matching" : "findMatches")}
            </button>
            <p className="form-hint">{t("preferencesNotice")}</p>
          </form>
        </aside>
        <div className="assistant-main">
          <Conversation />
          {recommendation.error && (
            <p role="alert" className="form-error">
              {t("error")}
            </p>
          )}
          {recommendation.data && (
            <section className="recommendations" aria-live="polite">
              <h2>{t("yourMatches")}</h2>
              <p className="body-copy">{recommendation.data.explanation}</p>
              {recommendation.data.restaurants.length ? (
                <div className="restaurant-grid">
                  {recommendation.data.restaurants.map(r => (
                    <RestaurantCard
                      key={r.id}
                      restaurant={r}
                      reason={recommendation.data.reasons[r.id]}
                    />
                  ))}
                </div>
              ) : (
                <p className="inline-notice" style={{ marginTop: 20 }}>
                  {t("matchEmpty")}
                </p>
              )}
            </section>
          )}
        </div>
      </div>
      <DemoNotice />
    </main>
  );
}
