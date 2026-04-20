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
import { SubtractionPractice } from "./pages/SubtractionPractice";
import { DivisionPractice } from "./pages/DivisionPractice";
import { MePage } from "./pages/me/MePage";
import { ReviewPage } from "./pages/review/ReviewPage";
import { AlgebraHubPage } from "./pages/algebra/AlgebraHubPage";
import { EquationSolverPage } from "./pages/algebra/EquationSolverPage";
import { LinearExplorerPage } from "./pages/algebra/LinearExplorerPage";
import { QuadraticLabPage } from "./pages/algebra/QuadraticLabPage";
import { SystemsPage } from "./pages/algebra/SystemsPage";
import { FactoriserPage } from "./pages/algebra/FactoriserPage";
import { TrigHubPage } from "./pages/trigonometry/TrigHubPage";
import { UnitCirclePage } from "./pages/trigonometry/UnitCirclePage";
import { RightTrianglePage } from "./pages/trigonometry/RightTrianglePage";
import { SineCosineRulePage } from "./pages/trigonometry/SineCosineRulePage";
import { WaveExplorerPage } from "./pages/trigonometry/WaveExplorerPage";
import { SolveDrillPage } from "./pages/trigonometry/SolveDrillPage";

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
            <Route path="subtraction" element={<SubtractionPractice />} />
            <Route path="times-tables" element={<TimesTablesPage />} />
            <Route path="division" element={<DivisionPractice />} />
            <Route path="me" element={<MePage />} />
            <Route path="review" element={<ReviewPage />} />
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
            <Route path="algebra" element={<AlgebraHubPage />} />
            <Route path="algebra/solver" element={<EquationSolverPage />} />
            <Route path="algebra/linear" element={<LinearExplorerPage />} />
            <Route path="algebra/quadratic" element={<QuadraticLabPage />} />
            <Route path="algebra/systems" element={<SystemsPage />} />
            <Route path="algebra/factoriser" element={<FactoriserPage />} />
            <Route path="trigonometry" element={<TrigHubPage />} />
            <Route path="trigonometry/unit-circle" element={<UnitCirclePage />} />
            <Route path="trigonometry/right-triangle" element={<RightTrianglePage />} />
            <Route path="trigonometry/sine-cosine-rule" element={<SineCosineRulePage />} />
            <Route path="trigonometry/wave" element={<WaveExplorerPage />} />
            <Route path="trigonometry/solve-drill" element={<SolveDrillPage />} />
            <Route path="404" element={<NotFoundPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </HelmetProvider>
  );
}
