import { lazy, Suspense, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Switch, Route, useLocation } from "wouter";
import { Toaster } from "@/components/ui/sonner";
import ErrorBoundary from "./components/ErrorBoundary";
import { Header, Footer } from "./components/Layout";
import Home from "./pages/Home";
import "./lib/i18n";
const Explore = lazy(() => import("./pages/Explore"));
const Restaurant = lazy(() => import("./pages/Restaurant"));
const Assistant = lazy(() => import("./pages/Assistant"));
const Account = lazy(() => import("./pages/Account"));
const Chatbot = lazy(() => import("./components/Chatbot"));
function ScrollReset() {
  const [location] = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [location]);
  return null;
}
export default function App() {
  const { t } = useTranslation();
  return (
    <ErrorBoundary>
      <ScrollReset />
      <a href="#main-content" className="skip-link">
        {t("overview")}
      </a>
      <Header />
      <div id="main-content">
        <Suspense
          fallback={
            <div className="page-loading" aria-busy="true">
              <span className="loading-ring" />
            </div>
          }
        >
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/explore">{() => <Explore />}</Route>
            <Route path="/category/:id">
              {p => <Explore categoryId={p.id} />}
            </Route>
            <Route path="/restaurants/:id">
              {p => <Restaurant id={p.id} />}
            </Route>
            <Route path="/assistant" component={Assistant} />
            <Route path="/favorites">
              {() => <Account page="favorites" />}
            </Route>
            <Route path="/reservations">
              {() => <Account page="reservations" />}
            </Route>
            <Route path="/profile">{() => <Account page="profile" />}</Route>
            <Route path="/login">{() => <Account page="login" />}</Route>
            <Route path="/signup">{() => <Account page="signup" />}</Route>
            <Route path="/forgot-password">
              {() => <Account page="recovery" />}
            </Route>
            <Route path="/about">{() => <Account page="about" />}</Route>
            <Route path="/privacy">{() => <Account page="privacy" />}</Route>
            <Route>{() => <Account page="notfound" />}</Route>
          </Switch>
        </Suspense>
      </div>
      <Footer />
      <Suspense fallback={null}>
        <Chatbot />
      </Suspense>
      <Toaster position="bottom-center" />
    </ErrorBoundary>
  );
}
