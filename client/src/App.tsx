/*
Design reminder for app shell: Editorial Afro-Modernism × Competitive Data Desk.
Keep the full report in a dark, premium analytical atmosphere so character data panels, savanna accents, and mono command notation remain visually consistent.
*/
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { trackPageView } from "@/lib/analytics";
import NotFound from "@/pages/NotFound";
import { useEffect } from "react";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import ArchiveHome from "./pages/ArchiveHome";
import CharacterPage from "./pages/CharacterPage";
import ComboToolPage from "./pages/ComboToolPage";
import "./lib/characters/elena";
import "./lib/characters/ingrid";
import "./lib/characters/yasmine";

function AnalyticsTracker() {
  const [location] = useLocation();

  useEffect(() => {
    const pagePath = `${location}${window.location.search}${window.location.hash}`;
    window.setTimeout(() => trackPageView(pagePath), 0);
  }, [location]);

  return null;
}

function Router() {
  return (
    <Switch>
      <Route path="/sf6" component={ArchiveHome} />
      {/* Vite development entry; production / is the static Monster Relic introduction. */}
      <Route path="/" component={ArchiveHome} />
      <Route path="/elena" component={() => <CharacterPage characterId="elena" />} />
      <Route path="/ingrid" component={() => <CharacterPage characterId="ingrid" />} />
      <Route path="/yasmine" component={() => <CharacterPage characterId="yasmine" />} />
      <Route path="/SF6_combo_tool" component={ComboToolPage} />
      <Route path="/sf6_combo_tool" component={ComboToolPage} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <AnalyticsTracker />
          <Router />
          <footer className="archive-site-footer">
            <p>SF6 コンボ図鑑【雅】</p>
            <nav aria-label="運営案内"><a href="/sf6/">トップ</a><a href="/operator.html">運営情報</a><a href="/contact.html">お問い合わせ</a><a href="/privacy.html">プライバシー</a></nav>
            <small>本サイトは個人運営の非公式攻略サイトです。ストリートファイター6の権利は各権利者に帰属します。</small>
          </footer>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
