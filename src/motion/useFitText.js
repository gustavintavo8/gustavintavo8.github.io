import { useLayoutEffect } from "react";

const REF_SIZE = 100; // px: tamaño de referencia con el que se mide el texto

/**
 * Ajusta el `font-size` de `ref.current` para que su línea más ancha ocupe el ancho
 * disponible (el de su padre menos el padding horizontal del padre).
 * El elemento debe ser `display: block; width: max-content; white-space: nowrap` y no
 * variar la tipografía con el tamaño (sin opsz automático). Se reajusta al cambiar de
 * tamaño el padre y cuando las fuentes terminan de cargar.
 */
export function useFitText(ref, deps = []) {
  useLayoutEffect(() => {
    const el = ref.current;
    const parent = el?.parentElement;
    if (!el || !parent) return undefined;

    const fit = () => {
      const cs = getComputedStyle(parent);
      const avail =
        parent.clientWidth -
        parseFloat(cs.paddingLeft) -
        parseFloat(cs.paddingRight);
      if (avail <= 0) return;
      el.style.fontSize = `${REF_SIZE}px`;
      const w = el.getBoundingClientRect().width;
      if (w <= 0) return;
      // El ancho de la línea no escala perfecto con el tamaño: se redondea hacia abajo.
      el.style.fontSize = `${Math.floor(((REF_SIZE * avail) / w) * 100) / 100}px`;
    };

    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(parent);
    let alive = true;
    document.fonts?.ready.then(() => alive && fit());
    return () => {
      alive = false;
      ro.disconnect();
      el.style.fontSize = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

export default useFitText;
