import { lazy, Suspense, useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useAnchorLinks } from "@/hooks/useAnchorLinks";
import { useHashScroll } from "@/hooks/useHashScroll";
import { usePageView } from "@/hooks/usePageView";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { WhatsAppButton } from "./WhatsAppButton";
import { ComplaintsModalProvider, useComplaintsModal } from "@/context/ComplaintsModalContext";

const ComplaintsBookModal = lazy(() =>
  import("@/components/legal/ComplaintsBookModal").then((m) => ({
    default: m.ComplaintsBookModal,
  })),
);

/** El formulario de reclamaciones se descarga la primera vez que se abre. */
function ComplaintsModalSlot() {
  const { isOpen } = useComplaintsModal();
  const [requested, setRequested] = useState(false);

  useEffect(() => {
    if (isOpen) setRequested(true);
  }, [isOpen]);

  if (!requested) return null;
  return (
    <Suspense fallback={null}>
      <ComplaintsBookModal />
    </Suspense>
  );
}

/** Va junto al <Outlet> para ejecutarse cuando la página diferida ya está en el DOM. */
function PageEffects() {
  useHashScroll();
  usePageView();
  return null;
}

export function Layout() {
  const { pathname } = useLocation();
  useAnchorLinks();

  return (
    <ComplaintsModalProvider>
      <div id="page-wrapper" className="min-h-screen flex flex-col">
        <Header />
        <Suspense fallback={<main className="min-h-screen" />}>
          <Outlet />
          <PageEffects />
        </Suspense>
        <Footer />
        {/* La página de proyectos no mostraba el botón flotante de WhatsApp */}
        {pathname !== "/proyectos" && <WhatsAppButton />}
      </div>
      <ComplaintsModalSlot />
    </ComplaintsModalProvider>
  );
}
