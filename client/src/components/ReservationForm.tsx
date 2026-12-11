import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { ArrowUpRight, Check, CalendarDays } from "lucide-react";
import { trpc } from "../lib/trpc";
import { useAuth } from "../_core/hooks/useAuth";
import { localDate } from "../lib/i18n";
import { DemoNotice } from "./Layout";
import PaymentOptions, { type PaymentMethod } from "./PaymentOptions";
export default function ReservationForm({
  restaurantId,
}: {
  restaurantId: string;
}) {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const utils = trpc.useUtils();
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  const [date, setDate] = useState("");
  const [guests, setGuests] = useState(2);
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [requests, setRequests] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("in_store");
  const [idempotencyKey, setIdempotencyKey] = useState(() =>
    crypto.randomUUID()
  );
  const availability = trpc.reservations.availability.useQuery(
    { restaurantId, date, guests },
    { enabled: !!date }
  );
  const create = trpc.reservations.create.useMutation({
    onSuccess: () => {
      utils.reservations.mine.invalidate();
      utils.reservations.availability.invalidate();
    },
  });
  const times = availability.data?.times || [];
  function changedDate(v: string) {
    setDate(v);
    setTime("");
    setIdempotencyKey(crypto.randomUUID());
    create.reset();
  }
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!time || !user) return;
    create.mutate({
      restaurantId,
      date,
      time,
      guests,
      name: name || user.name || "",
      email: email || user.email || "",
      phone,
      requests,
      paymentMethod,
      idempotencyKey,
    });
  }
  return (
    <aside className="reservation-panel" id="reservation">
      <h2>{t("reserve")}</h2>
      <p>{t("reservationSubtitle")}</p>
      <DemoNotice compact />
      {create.data ? (
        <div className="success-card" role="status">
          <span className="success-icon">
            <Check size={30} />
          </span>
          <h3>{t("reservationSuccess")}</h3>
          <small>{t("confirmation", { id: create.data.id })}</small>
          <p>
            {localDate(date, i18n.language)} · {time}
            <br />
            {t("guestCount", { count: guests })}
          </p>
          <p>{t("reservationSaved")}</p>
          <Link href="/reservations" className="button primary">
            {t("viewReservations")}
            <ArrowUpRight size={17} />
          </Link>
        </div>
      ) : (
        <form onSubmit={submit}>
          <div className="form-row">
            <div className="field">
              <label htmlFor="reservation-date">{t("date")}</label>
              <input
                id="reservation-date"
                type="date"
                min={today}
                max={new Date(Date.now() + 90 * 86400000)
                  .toISOString()
                  .slice(0, 10)}
                required
                value={date}
                onChange={e => changedDate(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="reservation-guests">{t("guests")}</label>
              <select
                id="reservation-guests"
                value={guests}
                onChange={e => {
                  setGuests(+e.target.value);
                  setTime("");
                  setIdempotencyKey(crypto.randomUUID());
                }}
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i} value={i + 1}>
                    {t("guestCount", { count: i + 1 })}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {date && (
            <div className="field">
              <span className="field-label">{t("selectTime")}</span>
              {availability.isLoading ? (
                <p className="form-hint" role="status">
                  {t("loading")}
                </p>
              ) : availability.error ? (
                <p className="form-error">{t("validation")}</p>
              ) : times.length ? (
                <div className="time-grid">
                  {times.map(slot => (
                    <button
                      type="button"
                      key={slot}
                      aria-pressed={time === slot}
                      className={time === slot ? "selected" : ""}
                      onClick={() => setTime(slot)}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="form-hint">{t("noSlots")}</p>
              )}
            </div>
          )}
          {user ? (
            <>
              <div className="field">
                <label htmlFor="reservation-name">{t("name")}</label>
                <input
                  id="reservation-name"
                  required
                  maxLength={100}
                  autoComplete="name"
                  value={name || user.name || ""}
                  onChange={e => setName(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="reservation-email">{t("email")}</label>
                <input
                  id="reservation-email"
                  type="email"
                  required
                  maxLength={320}
                  autoComplete="email"
                  value={email || user.email || ""}
                  onChange={e => setEmail(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="reservation-phone">{t("phone")}</label>
                <input
                  id="reservation-phone"
                  type="tel"
                  maxLength={30}
                  autoComplete="tel"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="reservation-requests">{t("requests")}</label>
                <textarea
                  id="reservation-requests"
                  value={requests}
                  onChange={e => setRequests(e.target.value)}
                  maxLength={1000}
                  placeholder={t("requestsPlaceholder")}
                />
              </div>
              <PaymentOptions value={paymentMethod} onChange={setPaymentMethod} />
              <button
                disabled={!time || create.isPending}
                className="button primary full-width"
                type="submit"
              >
                {t(create.isPending ? "booking" : "confirmReservation")}
                <ArrowUpRight size={16} />
              </button>
            </>
          ) : (
            <Link className="button primary full-width" href="/login">
              {t("loginReserve")}
              <ArrowUpRight size={16} />
            </Link>
          )}
          {create.error && (
            <p className="form-error" role="alert">
              {t("error")}
            </p>
          )}
          <p className="form-hint">{t("japanTime")}</p>
        </form>
      )}
    </aside>
  );
}
