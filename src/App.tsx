import { lazy, Suspense, useEffect } from 'react';
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { LanguageProvider } from "@/contexts/LanguageContext";
import RouteEffects from "@/components/site/RouteEffects";
import { captureUtm } from "@/lib/analytics";
import Index from "./pages/Index";
import { LEGACY_DESTINATIONS } from "@/config/siteRules";

// Home loads with the bundle; every other page is its own chunk.
const Landing = lazy(() => import("./pages/Landing"));
const Maya = lazy(() => import("./pages/Maya"));
const Voices = lazy(() => import("./pages/Voices"));
const Stores = lazy(() => import("./pages/Stores"));
const Services = lazy(() => import("./pages/Services"));
const Live = lazy(() => import("./pages/Live"));
const Content = lazy(() => import("./pages/Content"));
const AiPresenters = lazy(() => import("./pages/AiPresenters"));
const HeyGenAlternativeHe = lazy(() => import("./pages/HeyGenAlternativeHe"));
const Lab = lazy(() => import("./pages/Lab"));
const About = lazy(() => import("./pages/About"));
const Legal = lazy(() => import("./pages/Legal"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

/** Old URL -> new page, keeping any ?lang/utm and #hash the visitor arrived with. */
function Moved({ to, lang }: { to: string; lang?: string }) {
  const { search, hash } = useLocation();
  const params = new URLSearchParams(search);
  if (lang && !params.has('lang')) params.set('lang', lang);
  const qs = params.toString();
  return <Navigate to={`${to}${qs ? `?${qs}` : ''}${hash}`} replace />;
}

const Blank = () => <div className="min-h-screen bg-paper" aria-busy="true" />;

const App = () => {
  // Capture UTM params from the landing URL on first load
  useEffect(() => { captureUtm(); }, []);

  return (
  <QueryClientProvider client={queryClient}>
    <LanguageProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <RouteEffects />
          <Suspense fallback={<Blank />}>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/stores" element={<Stores />} />
              <Route path="/services" element={<Services />} />
              <Route path="/live" element={<Live />} />
              <Route path="/content" element={<Content />} />
              <Route path="/ai-presenters" element={<AiPresenters />} />
              <Route path="/heygen-alternative-he" element={<HeyGenAlternativeHe />} />
              <Route path="/lab" element={<Lab />} />
              <Route path="/about" element={<About />} />
              <Route path="/live-avatar" element={<Maya />} />
              <Route path="/ai-avatar" element={<Landing />} />
              <Route path="/brand-character" element={<Landing />} />
              <Route path="/avatar-videos" element={<Landing />} />
              <Route path="/voices" element={<Voices />} />
              <Route path="/legal/:slug" element={<Legal />} />

              {/* moved pages (Dec 2026 restructure: stores / services / live) */}
              {Object.entries(LEGACY_DESTINATIONS).map(([path, to]) => (
                <Route key={path} path={path} element={<Moved to={to} />} />
              ))}
              <Route path="/maya" element={<Moved to="/live-avatar" />} />
              <Route path="/maya-en" element={<Moved to="/live" lang="en" />} />
              <Route path="/maya-th" element={<Moved to="/live" lang="th" />} />
              <Route path="/ai-live-host" element={<Moved to="/live" />} />
              <Route path="/ai-avatar-business" element={<Moved to="/ai-avatar" />} />
              <Route path="/ai-brand-character" element={<Moved to="/brand-character" />} />
              <Route path="/privacy" element={<Moved to="/legal/privacy" />} />
              <Route path="/noa" element={<Moved to="/services" />} />
              <Route path="/live-agent" element={<Moved to="/services" />} />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </TooltipProvider>
    </LanguageProvider>
  </QueryClientProvider>
  );
};

export default App;
