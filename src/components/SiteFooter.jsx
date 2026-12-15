import { useRef } from "react";
import { useFitText } from "../motion/useFitText.js";
import { useLayoutEffect } from "react";
import "./site-footer.css";

export default function SiteFooter() {
  const footerRef = useRef(null);
  const nameRef = useRef(null);
  useFitText(nameRef);

  // El pie va fijo bajo el contenido: el contenido reserva su alto con --footer-h.
  useLayoutEffect(() => {
    const el = footerRef.current;
    const root = document.documentElement;
    const set = () =>
      root.style.setProperty("--footer-h", `${el.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--footer-h");
    };
  }, []);

  return (
    <footer ref={footerRef} className="site-footer">
      <p ref={nameRef} className="site-footer__name">
        GUSTAVO SOBRADO
      </p>
      <p className="site-footer__legal">
        © {new Date().getFullYear()} Gustavo Sobrado Aller
      </p>
    </footer>
  );
}
