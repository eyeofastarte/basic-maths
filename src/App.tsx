/**
 * @file App.tsx
 * @description Application shell: React Router routes, Helmet provider, and site layout.
 *
 * Interactive addition practice lives in {@link AdditionPractice}. Content data is
 * defined in `src/content/siteContent.ts`.
 */

import type { ReactElement } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";

import { SiteLayout } from "./components/SiteLayout";
import { AdditionPractice } from "./pages/AdditionPractice";
import { FreeGamesPage } from "./pages/FreeGamesPage";
import { HomePage } from "./pages/HomePage";
import { TimesTablesPage } from "./pages/TimesTablesPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { TopicPage } from "./pages/TopicPage";
import { TopicsIndexPage } from "./pages/TopicsIndexPage";
import { YearPage } from "./pages/YearPage";
import { YearsIndexPage } from "./pages/YearsIndexPage";
import { CalculusHubPage } from "./pages/calculus/CalculusHubPage";
import { CalculusLimitsPage } from "./pages/calculus/CalculusLimitsPage";
import { CalculusDerivativesPage } from "./pages/calculus/CalculusDerivativesPage";
import { CalculusRulesPage } from "./pages/calculus/CalculusRulesPage";
import { CalculusRiemannPage } from "./pages/calculus/CalculusRiemannPage";
import { CalculusGrapherPage } from "./pages/calculus/CalculusGrapherPage";

/**
 * Root application: routing, SEO context, and nested layout outlet.
 *
 * @returns The full routed app.
 */
export default function App(): ReactElement {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<SiteLayout />}>
            <Route index element={<HomePage />} />
            <Route path="practice" element={<AdditionPractice />} />
            <Route path="times-tables" element={<TimesTablesPage />} />
            <Route path="free-games" element={<FreeGamesPage />} />
            <Route path="topics" element={<TopicsIndexPage />} />
            <Route path="topics/:slug" element={<TopicPage />} />
            <Route path="years" element={<YearsIndexPage />} />
            <Route path="years/:year" element={<YearPage />} />
            <Route path="calculus" element={<CalculusHubPage />} />
            <Route path="calculus/grapher" element={<CalculusGrapherPage />} />
            <Route path="calculus/limits" element={<CalculusLimitsPage />} />
            <Route path="calculus/derivatives" element={<CalculusDerivativesPage />} />
            <Route path="calculus/rules" element={<CalculusRulesPage />} />
            <Route path="calculus/riemann" element={<CalculusRiemannPage />} />
            <Route path="404" element={<NotFoundPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </HelmetProvider>
  );
}
