import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Store, CreditCard, QrCode } from "lucide-react";

export type PaymentMethod =
  | "in_store"
  | "card"
  | "qr_paypay"
  | "qr_dbarai"
  | "qr_aupay"
  | "qr_rakuten";

/** Brand badge drawn as inline SVG (demo icons, no external logo files). */
export function BrandBadge({ brand }: { brand: string }) {
  const common = {
    width: 44,
    height: 28,
    viewBox: "0 0 44 28",
    role: "img" as const,
    "aria-label": brand,
    className: "pay-badge",
  };
  switch (brand) {
    case "VISA":
      return (
        <svg {...common}><rect width="44" height="28" rx="4" fill="#fff" />
          <text x="22" y="19" textAnchor="middle" fontSize="11" fontWeight="800" fontStyle="italic" fill="#1a1f71" fontFamily="Arial">VISA</text></svg>
      );
    case "Mastercard":
      return (
        <svg {...common}><rect width="44" height="28" rx="4" fill="#fff" />
          <circle cx="18" cy="14" r="8" fill="#eb001b" /><circle cx="27" cy="14" r="8" fill="#f79e1b" fillOpacity="0.85" /></svg>
      );
    case "AMEX":
      return (
        <svg {...common}><rect width="44" height="28" rx="4" fill="#2e77bc" />
          <text x="22" y="18" textAnchor="middle" fontSize="9" fontWeight="800" fill="#fff" fontFamily="Arial">AMEX</text></svg>
      );
    case "JCB":
      return (
        <svg {...common}><rect width="44" height="28" rx="4" fill="#fff" />
          <text x="13" y="19" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0b4ea2" fontFamily="Arial">J</text>
          <text x="22" y="19" textAnchor="middle" fontSize="11" fontWeight="800" fill="#d22630" fontFamily="Arial">C</text>
          <text x="31" y="19" textAnchor="middle" fontSize="11" fontWeight="800" fill="#009a44" fontFamily="Arial">B</text></svg>
      );
    case "PayPay":
      return (
        <svg {...common}><rect width="44" height="28" rx="4" fill="#ff0033" />
          <text x="22" y="18" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#fff" fontFamily="Arial">PayPay</text></svg>
      );
    case "d払い":
      return (
        <svg {...common}><rect width="44" height="28" rx="4" fill="#fff" />
          <circle cx="13" cy="14" r="8" fill="#e60012" />
          <text x="13" y="18" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff" fontFamily="Arial">d</text>
          <text x="29" y="18" textAnchor="middle" fontSize="9" fontWeight="700" fill="#222">払い</text></svg>
      );
    case "au PAY":
      return (
        <svg {...common}><rect width="44" height="28" rx="4" fill="#fff" />
          <text x="22" y="13" textAnchor="middle" fontSize="9" fontWeight="800" fill="#eb5505" fontFamily="Arial">au</text>
          <text x="22" y="23" textAnchor="middle" fontSize="8" fontWeight="800" fill="#222" fontFamily="Arial">PAY</text></svg>
      );
    case "楽天ペイ":
      return (
        <svg {...common}><rect width="44" height="28" rx="4" fill="#bf0000" />
          <text x="22" y="18" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#fff">楽天ペイ</text></svg>
      );
    default:
      return null;
  }
}

/** Decorative demo QR pattern (not a real, scannable payment code). */
function DemoQr() {
  const cells = [];
  let seed = 42;
  const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let y = 0; y < 21; y++)
    for (let x = 0; x < 21; x++) {
      const corner = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
      const on = corner
        ? x === 0 || x === 6 || y === 0 || y === 6 || (x >= 2 && x <= 4 && y >= 2 && y <= 4) ||
          x === 14 || x === 20 || (x >= 16 && x <= 18 && y >= 2 && y <= 4) ||
          y === 14 || y === 20 || (x >= 2 && x <= 4 && y >= 16 && y <= 18)
        : rand() > 0.52;
      if (on) cells.push(<rect key={`${x}-${y}`} x={x * 6} y={y * 6} width="6" height="6" fill="#141310" />);
    }
  return (
    <svg className="demo-qr" viewBox="0 0 126 126" role="img" aria-label="Demo QR code">
      <rect width="126" height="126" fill="#fff" />{cells}
    </svg>
  );
}

const QR_APPS: { id: PaymentMethod; brand: string }[] = [
  { id: "qr_paypay", brand: "PayPay" },
  { id: "qr_dbarai", brand: "d払い" },
  { id: "qr_aupay", brand: "au PAY" },
  { id: "qr_rakuten", brand: "楽天ペイ" },
];

export default function PaymentOptions({
  value,
  onChange,
}: {
  value: PaymentMethod;
  onChange: (v: PaymentMethod) => void;
}) {
  const { t } = useTranslation();
  const [card, setCard] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const group = value === "in_store" ? "in_store" : value === "card" ? "card" : "qr";
  const formatCard = (v: string) =>
    v.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ");
  const formatExpiry = (v: string) => {
    const d = v.replace(/\D/g, "").slice(0, 4);
    return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
  };
  return (
    <div className="field payment-options">
      <span className="field-label">{t("paymentMethod")}</span>
      <div className="pay-groups" role="radiogroup" aria-label={t("paymentMethod")}>
        <button type="button" role="radio" aria-checked={group === "in_store"}
          className={group === "in_store" ? "pay-option selected" : "pay-option"}
          onClick={() => onChange("in_store")}>
          <Store size={20} /><span>{t("payInStore")}</span>
        </button>
        <button type="button" role="radio" aria-checked={group === "card"}
          className={group === "card" ? "pay-option selected" : "pay-option"}
          onClick={() => onChange("card")}>
          <CreditCard size={20} /><span>{t("payByCard")}</span>
          <span className="pay-badges">
            <BrandBadge brand="VISA" /><BrandBadge brand="Mastercard" />
            <BrandBadge brand="AMEX" /><BrandBadge brand="JCB" />
          </span>
        </button>
        <button type="button" role="radio" aria-checked={group === "qr"}
          className={group === "qr" ? "pay-option selected" : "pay-option"}
          onClick={() => onChange(group === "qr" ? value : "qr_paypay")}>
          <QrCode size={20} /><span>{t("payByQr")}</span>
          <span className="pay-badges">
            {QR_APPS.map(a => <BrandBadge key={a.id} brand={a.brand} />)}
          </span>
        </button>
      </div>

      {group === "in_store" && <p className="form-hint">{t("payInStoreText")}</p>}

      {group === "card" && (
        <div className="pay-card-fields">
          <div className="field">
            <label htmlFor="pay-card-number">{t("cardNumber")}</label>
            <input id="pay-card-number" inputMode="numeric" autoComplete="off"
              placeholder="4242 4242 4242 4242" value={card}
              onChange={e => setCard(formatCard(e.target.value))} />
          </div>
          <div className="form-row">
            <div className="field">
              <label htmlFor="pay-card-expiry">{t("cardExpiry")}</label>
              <input id="pay-card-expiry" inputMode="numeric" autoComplete="off"
                placeholder="12/28" value={expiry}
                onChange={e => setExpiry(formatExpiry(e.target.value))} />
            </div>
            <div className="field">
              <label htmlFor="pay-card-cvc">{t("cardCvc")}</label>
              <input id="pay-card-cvc" inputMode="numeric" autoComplete="off"
                placeholder="123" maxLength={4} value={cvc}
                onChange={e => setCvc(e.target.value.replace(/\D/g, "").slice(0, 4))} />
            </div>
          </div>
        </div>
      )}

      {group === "qr" && (
        <div className="pay-qr">
          <div className="pay-qr-apps" role="radiogroup" aria-label={t("payByQr")}>
            {QR_APPS.map(a => (
              <button type="button" key={a.id} role="radio" aria-checked={value === a.id}
                className={value === a.id ? "pay-app selected" : "pay-app"}
                onClick={() => onChange(a.id)}>
                <BrandBadge brand={a.brand} /><span>{a.brand}</span>
              </button>
            ))}
          </div>
          <DemoQr />
          <p className="form-hint">{t("qrDemoText")}</p>
        </div>
      )}
      <p className="form-hint">{t("paymentDemoNote")}</p>
    </div>
  );
}
