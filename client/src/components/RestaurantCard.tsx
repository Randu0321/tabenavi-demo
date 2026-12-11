import { Link } from "wouter";
import { Heart, ArrowUpRight, ArrowRight, MapPin } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { trpc } from "../lib/trpc";
import { useAuth } from "../_core/hooks/useAuth";
import { categories, type DemoRestaurant } from "../../../shared/catalog";
import { money } from "../lib/i18n";
import { responsiveSources } from "../lib/imageAssets";
import CountryFlag from "@/components/CountryFlag";
export function RestaurantCard({
  restaurant: r,
  reason,
}: {
  restaurant: DemoRestaurant;
  reason?: string;
}) {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const utils = trpc.useUtils();
  const saved = trpc.favorites.list.useQuery(undefined, { enabled: !!user });
  const isSaved = saved.data?.some(f => f.id === r.id);
  const toggle = trpc.favorites.toggle.useMutation({
    onSuccess: d => {
      utils.favorites.list.invalidate();
      toast.success(t(d.saved ? "saved" : "removed"));
    },
    onError: () => toast.error(t("error")),
  });
  return (
    <article className="restaurant-card">
      <div className="restaurant-photo">
        <Link href={"/restaurants/" + r.id}>
          <img
            src={r.image}

            sizes="(max-width: 650px) 90vw, (max-width: 1100px) 30vw, 400px"
            width={1920}
            height={1280}
            alt={r.name + " — " + r.cuisine}
            loading="lazy"
          />
        </Link>
        <span className="photo-tag">{t("demo")}</span>
        <button
          className={"heart-button " + (isSaved ? "is-saved" : "")}
          disabled={toggle.isPending}
          aria-label={t(isSaved ? "unfavorite" : "favorite")}
          onClick={() => {
            if (!user) {
              toast(t("loginRequiredText"));
              return;
            }
            toggle.mutate({ restaurantId: r.id });
          }}
        >
          <Heart size={19} fill={isSaved ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="restaurant-card-content">
        <div className="card-topline">
          <div
              className="cuisine-tag"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                flexWrap: "wrap",
              }}
            >
              <CountryFlag country={r.country} />
              <span>· {t(r.categoryKey)}</span>
            </div>
          <span className="no-rating">{t("noRatings")}</span>
        </div>
        <Link className="restaurant-name" href={"/restaurants/" + r.id}>
          <h3>{r.name}</h3>
        </Link>
        <p className="location-text">
          <MapPin size={13} />
          {r.location} · ★ {r.rating.toFixed(1)}
        </p>
        {reason && (
          <p className="match-reason">
            <b>{t("matchReason")}: </b>
            {reason}
          </p>
        )}
        <div className="card-bottom">
          <span>
            <b>
              {money(r.priceMin, i18n.language)}–
              {money(r.priceMax, i18n.language)}
            </b>
            <small>
              {t("demoPrice")} · {t("perPerson")}
            </small>
          </span>
          <Link
            href={"/restaurants/" + r.id}
            className="card-arrow"
            aria-label={t("viewDetails")}
          >
            <ArrowUpRight size={21} />
          </Link>
        </div>
      </div>
    </article>
  );
}
export function CategoryCard({
  category: c,
}: {
  category: (typeof categories)[number];
}) {
  const { t } = useTranslation();
  return (
    <Link
      href={"/category/" + c.id}
      className={"category-card category-" + c.id}
    >
      <div className="category-image">
        <img
          src={c.image}
          srcSet={responsiveSources(c.id)}
          sizes="(max-width: 850px) 45vw, 240px"
          width={1920}
          height={1280}
          alt={t(c.key)}
          loading="lazy"
        />
        <span className="country-code">
          <CountryFlag country={c.country} showName={false} />
        </span>
        <span className="category-image-arrow">
          <ArrowUpRight size={18} />
        </span>
      </div>
      <div className="category-content">
        <h3>{t(c.key)}</h3>
        <p>{t(c.key + "Description")}</p>
        <div>
          <small>{t("fiveRestaurants")}</small>
          <span>
            {t("exploreCategory")}
            <ArrowRight size={13} />
          </span>
        </div>
      </div>
    </Link>
  );
}
