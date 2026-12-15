import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import SiteHeader from "./components/SiteHeader";
import SiteFooter from "./components/SiteFooter";
import PageTransition from "./components/PageTransition";
import RouteErrorBoundary from "./components/RouteErrorBoundary";
import SmoothScroll from "./motion/SmoothScroll";
import { TokenProvider } from "./lib/TokenProvider";

const loadBlogIndex = () => import("./pages/BlogIndex");
const loadBlogPost = () => import("./pages/BlogPost");
const BlogIndex = lazy(loadBlogIndex);
const BlogPost = lazy(loadBlogPost);

// Promesa del chunk que necesita la ruta destino (import() cachea: es la misma que usa lazy).
function ready(location) {
  const { pathname } = location;
  if (pathname === "/blog") return loadBlogIndex();
  if (pathname.startsWith("/blog/")) return loadBlogPost();
  return null;
}

function App() {
  // Precarga los chunks del blog tras el primer pintado.
  useEffect(() => {
    const id = setTimeout(() => {
      loadBlogIndex().catch(() => {});
      loadBlogPost().catch(() => {});
    }, 1200);
    return () => clearTimeout(id);
  }, []);

  return (
    <BrowserRouter>
      <TokenProvider>
        <SmoothScroll>
          <PageTransition ready={ready}>
            {(location) => (
              <>
                <div className="page-frame">
                  <SiteHeader
                    variant={location.pathname === "/" ? "hero" : "page"}
                  />
                  <RouteErrorBoundary resetKey={location.pathname}>
                    <Suspense fallback={<div className="min-h-[60vh]" />}>
                      <Routes location={location}>
                        <Route path="/" element={<Home />} />
                        <Route path="/blog" element={<BlogIndex />} />
                        <Route path="/blog/:slug" element={<BlogPost />} />
                      </Routes>
                    </Suspense>
                  </RouteErrorBoundary>
                </div>
                <SiteFooter />
              </>
            )}
          </PageTransition>
        </SmoothScroll>
      </TokenProvider>
    </BrowserRouter>
  );
}

export default App;
