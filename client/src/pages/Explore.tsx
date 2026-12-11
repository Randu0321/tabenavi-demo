import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { Search, SlidersHorizontal, ArrowDown, X } from "lucide-react";
import { categories } from "../../../shared/catalog";
import { trpc } from "../lib/trpc";
import { RestaurantCard } from "../components/RestaurantCard";
import {
  PageIntro,
  DemoNotice,
  Skeletons,
  ErrorState,
} from "../components/Layout";
export default function Explore({ categoryId }: { categoryId?: string }) {
  const { t } = useTranslation();
  const [location] = useLocation();
  const params = new URLSearchParams(window.location.search);
  const [query, setQuery] = useState(params.get("q") || "");
  const [submitted, setSubmitted] = useState(params.get("q") || "");
  const [category, setCategory] = useState(
    categoryId || params.get("category") || ""
  );
  const [sort, setSort] = useState<
    "recommended" | "priceLow" | "priceHigh" | "rating"
  >("recommended");
  const [limit, setLimit] = useState(9);
  useEffect(() => {
    setCategory(
      categoryId ||
        new URLSearchParams(window.location.search).get("category") ||
        ""
    );
    setQuery(new URLSearchParams(window.location.search).get("q") || "");
    setSubmitted(new URLSearchParams(window.location.search).get("q") || "");
    setLimit(9);
  }, [categoryId, location]);
  const result = trpc.restaurants.list.useQuery({
    query: submitted,
    category,
    sort,
    limit: 50,
    offset: 0,
  });
  const c = categories.find(c => c.id === categoryId);
  const data = result.data;
  const allResults = data || [];
  const total = allResults.length;
  const list = allResults.slice(0, limit);
  return (
    <main className="wrap page-main">
      <PageIntro
        eyebrow={c ? t(c.key) : t("collectionEyebrow")}
        title={c ? t(c.key) + " " + t("restaurantsWord") : t("exploreTitle")}
        subtitle={c ? t("categorySubtitle") : t("exploreSubtitle")}
      />
      <form
        className="explore-search"
        onSubmit={e => {
          e.preventDefault();
          setSubmitted(query);
          setLimit(9);
        }}
      >
        <Search size={21} />
        <input
          placeholder={t("searchPlaceholder")}
          aria-label={t("searchLabel")}
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
        {query && (
          <button
            type="button"
            className="clear-search"
            aria-label={t("resetFilters")}
            onClick={() => {
              setQuery("");
              setSubmitted("");
            }}
          >
            <X size={16} />
          </button>
        )}
        <button className="button primary">
          {t("search")}
          <ArrowDown size={16} />
        </button>
      </form>
      <div className="discovery-controls">
        <div className="filter-pills">
          {[{ id: "", key: "allCuisines" }, ...categories].map(c => (
            <button
              key={c.id}
              className={category === c.id ? "selected" : ""}
              onClick={() => {
                setCategory(c.id);
                setLimit(9);
              }}
            >
              {t(c.key)}
            </button>
          ))}
        </div>
        <label className="sort-control">
          <SlidersHorizontal size={15} />
          <span className="sr-only">{t("sort")}</span>
          <select
            value={sort}
            onChange={e => setSort(e.target.value as typeof sort)}
          >
            <option value="recommended">{t("recommended")}</option>
            <option value="priceLow">{t("priceLow")}</option>
            <option value="priceHigh">{t("priceHigh")}</option>
            <option value="rating">{t("ratingSort")}</option>
          </select>
        </label>
      </div>
      <div className="results-bar">
        <span>{t("results", { count: total })}</span>
        <span className="subtle-label">{t("demo")}</span>
      </div>
      {sort === "rating" && (
        <p className="inline-notice">{t("ratingUnavailable")}</p>
      )}
      {result.isLoading ? (
        <Skeletons />
      ) : result.error ? (
        <ErrorState retry={() => result.refetch()} />
      ) : list.length ? (
        <>
          <div className="restaurant-grid">
            {list.map(r => (
              <RestaurantCard key={r.id} restaurant={r} />
            ))}
          </div>
          {total > list.length && (
            <div className="load-more">
              <button
                className="button outline"
                onClick={() => setLimit(limit + 9)}
              >
                {t("loadMore")}
                <ArrowDown size={16} />
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="empty-state">
          <Search size={36} />
          <h2>{t("noResults")}</h2>
          <p>{t("noResultsText")}</p>
          <button
            className="button outline"
            onClick={() => {
              setQuery("");
              setSubmitted("");
              setCategory("");
            }}
          >
            {t("resetFilters")}
          </button>
        </div>
      )}
      <DemoNotice />
    </main>
  );
}
