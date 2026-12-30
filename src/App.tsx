import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { Layout } from "./components/layout/Layout";
import { HomePage } from "./pages/Home/HomePage";
import { lazyPage } from "./utils/lazyPage";

const ProjectsPage = lazyPage(() =>
  import("./pages/Projects/ProjectsPage").then((m) => ({ default: m.ProjectsPage })),
);
const PoliciesPage = lazyPage(() =>
  import("./pages/Policies/PoliciesPage").then((m) => ({ default: m.PoliciesPage })),
);
const NotFoundPage = lazyPage(() =>
  import("./pages/NotFound/NotFoundPage").then((m) => ({ default: m.NotFoundPage })),
);

/** Redirige las URLs antiguas (*.html) a las nuevas rutas conservando el #ancla. */
function LegacyRedirect({ to }: { to: string }) {
  const { hash } = useLocation();
  return <Navigate to={`${to}${hash}`} replace />;
}

/** Todo el sitio salvo el router, que es distinto en el navegador y en el prerender. */
export function AppRoutes() {
  return (
    <ThemeProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="proyectos" element={<ProjectsPage />} />
          <Route path="politicas" element={<PoliciesPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        <Route path="index.html" element={<LegacyRedirect to="/" />} />
        <Route path="proyectos.html" element={<LegacyRedirect to="/proyectos" />} />
        <Route path="politicas.html" element={<LegacyRedirect to="/politicas" />} />
      </Routes>
    </ThemeProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
