# Rediseño del portfolio — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Sustituir la web actual por el portfolio «Tu token de visita» descrito en el spec, en la rama `redesign`, sin romper URL, CV ni rutas del blog.

**Architecture:** SPA Vite + React 19 + React Router 7. Un `TokenProvider` emite el JWT una vez por visita y lo comparten portada y sección del token. La animación vive en `src/motion/` (Lenis movido por `gsap.ticker`, ScrollTrigger, curvas propias) y cada sección usa `useGSAP` con su propio scope para que la limpieza al cambiar de ruta sea automática. Contenido en `src/data/`, reutilizando los textos actuales.

**Tech Stack:** Vite 7, React 19, React Router 7, Tailwind 3 (utilidades) + variables CSS (tokens), gsap ≥ 3.13 (+ ScrollTrigger, SplitText, CustomEase), @gsap/react, lenis, React Bits (ScrollVelocity, Magnet), @fontsource-variable/bricolage-grotesque, @fontsource/jetbrains-mono, Vitest (solo lógica pura).

**Spec:** `docs/superpowers/specs/2026-12-15-portfolio-redesign-design.md`

## Global Constraints

- URL `https://gustavintavo8.github.io/`; `base: '/'` en `vite.config.js`.
- `public/cv-gustavo-sobrado.pdf`, `public/404.html` y el script decodificador de `index.html` no se tocan.
- Rutas: `/`, `/blog`, `/blog/:slug`.
- Paleta: `--stone #ebe9e5`, `--stone-2 #dedad3`, `--ink #1a1918`, `--ink-soft #57534e`, `--acid #d4f217`.
- Curvas: `--ease-out: cubic-bezier(0.23,1,0.32,1)`, `--ease-in-out: cubic-bezier(0.77,0,0.175,1)` (CustomEase `"out"` e `"inOut"` en GSAP).
- Tipografía: Bricolage Grotesque variable para todo; JetBrains Mono solo dentro de `<code>`/`<pre>`.
- Reglas de casa: sin eyebrows, sin etiquetas mono en mayúsculas, sin 01/02/03, sin líneas finas, sin degradados (salvo el relleno plano del rotulador), sin sombras en reposo, sin glass, titulares ≤ 2 líneas, un `h1` por página.
- Solo se animan `transform`, `opacity`, `clip-path` (y `font-variation-settings` en el efecto de proximidad). Hover solo bajo `(hover:hover) and (pointer:fine)`. `:active` → `scale(0.97)`.
- `prefers-reduced-motion: reduce` ⇒ sin Lenis, sin scramble, sin pin, sin desplazamientos; contenido final visible con fundidos ≤ 200 ms.
- Textos y cifras: los de la web actual, literales. Nada inventado.
- Clave del token: `hablamos`; HS256; `exp = iat + 3600`.
- Estados iniciales de animación siempre con `gsap.set`/`from` desde JS, nunca escondiendo contenido en CSS.
- Nada se sube a `main` sin el sí de Gustavo.

## Review Focus

1. Recarga directa de `/blog/<slug>` en GitHub Pages → el post se muestra (404 → `/?/blog/slug` → decodificador). Test: verificación manual en `vite preview` + inspección de que `404.html` y el script siguen idénticos (Task 12).
2. `prefers-reduced-motion` → todo visible, nombre y claims en claro desde el primer frame (Task 15, emulación en navegador).
3. Móvil a 375–390 px → sin scroll horizontal, nombre dentro de márgenes, el pin de proyectos no atrapa el scroll (Task 7 y Task 15).
4. `crypto.subtle` no disponible → la página no se rompe; el token se marca como no firmado y no se ofrece verificarlo (test unitario en Task 2).
5. Ir de `/` a `/blog` y volver → sin pins duplicados ni ScrollTriggers huérfanos, scroll arriba, una sola instancia de Lenis (Task 4, verificación en navegador con `ScrollTrigger.getAll().length`).

---

### Task 1: Base del stack y tokens de diseño

**Files:**
- Modify: `package.json`, `tailwind.config.js`, `src/main.jsx`, `index.html` (solo `<title>`/meta si hiciera falta; el script del 404 intacto), `.github/workflows/deploy.yml` (Node 22)
- Create: `src/styles/tokens.css`, `src/styles/base.css`
- Delete: `src/index.css`, `src/App.css`, `src/assets/react.svg`

- [ ] Instalar `gsap @gsap/react lenis @fontsource-variable/bricolage-grotesque @fontsource/jetbrains-mono` y `-D vitest`; desinstalar `@studio-freight/lenis`. Añadir script `"test": "vitest run"`.
- [ ] `tokens.css`: variables de paleta, curvas, márgenes `--m: clamp(16px, 2vw, 28px)` y escala tipográfica (`--step-small` 14–15px, `--step-body` 17–19px, `--step-lead` 20–26px, `--step-head` 36–68px, display por sección).
- [ ] `base.css`: reset, `body` con Bricolage en `--ink` sobre `--stone`, `code/pre` en JetBrains Mono, `:focus-visible` (2px `--ink`, offset 4px), selección en ácido, clase `.btn` (rectángulo, 46px de alto, `:active scale(.97)`, hover gateado).
- [ ] `tailwind.config.js`: colores y fuentes mapeados a las variables; quitar los `ln-*`.
- [ ] `deploy.yml`: `node-version: 22`.
- [ ] Verificar: `npm run build` → OK.

### Task 2: Módulo del token (lógica pura, con tests)

**Files:**
- Create: `src/lib/token.js`, `src/lib/token.test.js`, `src/data/identity.js`

**Interfaces:**
- Produces: `base64url(bytes: Uint8Array): string`; `issueToken({ secret = 'hablamos', now = Date.now(), claims = identityClaims, subtle = globalThis.crypto?.subtle }): Promise<{ header: string, payload: string, signature: string, raw: string, claims: object, signed: boolean }>`; `decodePayload(raw: string): object`; `identityClaims` (en `identity.js`: `iss 'gustavintavo8.github.io'`, `sub 'gustavo-sobrado'`, `aud 'visitante'`, `name 'Gustavo Sobrado Aller'`, `role 'Desarrollador backend .NET'`, `org 'Kirey, proyecto Sportian'`, `loc 'Mieres, Asturias'`, `picture 'https://gustavintavo8.github.io/tufoto.png'`).

- [ ] Tests (fallan primero):
  - `firma HS256 verificable`: la firma coincide con `createHmac('sha256','hablamos').update(header+'.'+payload).digest('base64url')` de `node:crypto`.
  - `base64url sin + / =` en las tres partes.
  - `UTF-8 ida y vuelta`: un claim con `«Mieres» · ñ á` sobrevive a `decodePayload`.
  - `iat/exp`: con `now = 1_800_000_000_000` → `iat 1800000000`, `exp 1800003600`.
  - `sin subtle`: con `subtle: undefined` → `signed === false`, `signature` de 43 caracteres base64url, no lanza.
- [ ] Implementar; `npm test` → PASS.

### Task 3: Infraestructura de movimiento

**Files:**
- Create: `src/motion/gsap.js`, `src/motion/SmoothScroll.jsx`, `src/motion/usePrefersReducedMotion.js`, `src/motion/scramble.js`, `src/motion/scramble.test.js`

**Interfaces:**
- Produces: `gsap`, `ScrollTrigger`, `SplitText` ya registrados (y eases `"out"`, `"inOut"`) exportados desde `src/motion/gsap.js`; `<SmoothScroll>` (provee `useLenis(): Lenis | null` por contexto); `usePrefersReducedMotion(): boolean`; `scrambleFrame(final: string, progress: number, rand: () => string): string`; `scrambleTo(el: HTMLElement, final: string, { duration = 650, delay = 0, reduced = false }): Promise<void>`; `B64URL_CHARS`.

- [ ] Tests de `scrambleFrame`: con progreso 0 no contiene el texto final (salvo espacios), con 1 es exactamente el final, conserva espacios en su sitio, longitud constante.
- [ ] `SmoothScroll`: Lenis con `gsap.ticker.add(t => lenis.raf(t*1000))`, `lenis.on('scroll', ScrollTrigger.update)`, `gsap.ticker.lagSmoothing(0)`; no se crea con reduced-motion; `destroy` en el cleanup.
- [ ] `npm test` → PASS; `npm run build` → OK.

### Task 4: Esqueleto de la app, cabecera, rutas y transición

**Files:**
- Modify: `src/App.jsx`, `src/components/SEO.jsx` (textos por defecto iguales)
- Create: `src/components/SiteHeader.jsx`, `src/components/PageTransition.jsx`, `src/components/ScrollToTop.jsx`, `src/lib/TokenProvider.jsx`
- Delete: `src/components/Layout.jsx`, `Navbar.jsx`, `CustomCursor.jsx`, `Footer.jsx`, `ProjectCard.jsx`, `src/sections/*` antiguas (cuando sus sustitutas existan; hasta entonces Home renderiza lo nuevo que haya)

**Interfaces:**
- Produces: `useToken(): { token, reissue(): Promise<void> }` desde `TokenProvider`; `<SiteHeader variant="hero" | "page">` (GS, enlaces Proyectos `/#proyectos`, Trayectoria `/#trayectoria`, Blog `/blog`, botón «Escríbeme» `mailto:`); en móvil solo GS, Blog y Escríbeme.

- [ ] `PageTransition`: cortina en `--ink` que cubre (≤ 450 ms, `inOut`) y descubre al cambiar de ruta; con reduced-motion, fundido 150 ms.
- [ ] `ScrollToTop`: arriba en cada cambio de ruta (vía Lenis si existe), respetando anclas `#`.
- [ ] Verificar en navegador: `/` y `/blog` navegan; tras ir y volver, `ScrollTrigger.getAll().length` no crece.

### Task 5: Portada (línea de agua, variante oscura)

**Files:**
- Create: `src/sections/Hero.jsx`, `src/sections/hero.css`, `src/motion/useProximityWeight.js`

**Interfaces:**
- Consumes: `useToken`, `scrambleTo`, `gsap`, `usePrefersReducedMotion`.
- Produces: `useProximityWeight(lettersRef, { base = 620, max = 800, radius = 280 })`.

- [ ] Portar el prototipo (`.spike/portada.html`) con la variante oscura: campo bajo `--ink`, letras bajo la línea en `--acid`, frase en `--stone`. Dos copias del nombre (la baja `aria-hidden`), `h1` con `aria-label="Gustavo Sobrado"`.
- [ ] Entrada en un timeline (`useGSAP`): token 650 ms → líneas suben (1 s, `"out"`, 110 ms entre líneas) → letras se resuelven (450 ms + 60 ms/letra) → línea de agua 100 % → 50 % (46 % < 640px) en 1,1 s `"inOut"` → cabecera y pie de portada (0,6 s, stagger 80 ms). Fijar `y: 0` junto a `yPercent` (fallo visto en el prototipo).
- [ ] Scroll: las dos líneas se separan en X (±12vw) con `scrub` mientras la portada sale.
- [ ] Token clicable → copia; texto temporal «Token copiado» solo si el portapapeles respondió.
- [ ] Verificar en navegador a 1440 y 390 px: nombre dentro de márgenes, línea corta la segunda línea.

### Task 6: Sección «Tu token, descifrado»

**Files:**
- Create: `src/sections/TokenSection.jsx`, `src/sections/token.css`

- [ ] Texto del spec + `<pre><code>` con las tres partes (firma con rotulador ácido que se pinta al entrar) + «Copiar token» / «Emitir otro» + lista de claims (`name`, `role`, `org`, `loc`, `picture`, `aud` «Tú, que estás leyendo esto», `iat` «Hoy a las HH:MM», `exp` cuenta atrás «Caduca en mm:ss»).
- [ ] Al entrar (ScrollTrigger `once`): claims se descifran con stagger 80 ms; `picture` revela `/tufoto.png` con `clip-path` de abajo arriba.
- [ ] Si `token.signed === false`: se omite la frase de jwt.io.
- [ ] Verificar en navegador; copiar el token y comprobar la firma con Node.

### Task 7: Proyectos (campo oscuro, paneles apilados)

**Files:**
- Modify: `src/data/projects.js` (añadir `shots: string[]`)
- Create: `src/sections/Projects.jsx`, `src/sections/projects.css`, `public/projects/legaldev-*.png` (capturas reales de `legaldev-web.vercel.app`)

- [ ] Un panel de 100svh por proyecto con nombre (display), tagline, descripción, 4 highlights, stack en texto, «Ver demo» / «Ver código» y captura grande con revelado `clip-path`.
- [ ] Escritorio: pin por panel; el anterior escala a 0.92 y baja opacidad mientras entra el siguiente. Móvil (< 768px) y reduced-motion: paneles en flujo normal, sin pin.
- [ ] Verificar: sin scroll horizontal en 390 px; el pin suelta al final.

### Task 8: Cifras

**Files:**
- Create: `src/data/stats.js`, `src/sections/Stats.jsx`

- [ ] Cifras literales del spec (450+, 290+, 93 %, 22, 9, ~30) con su frase; cuenta desde 0 al entrar (1,2 s `"out"`), números tabulares alineados a la derecha; reduced-motion = valor final.

### Task 9: Sobre mí con rotulador

**Files:**
- Create: `src/components/Highlight.jsx`, `src/sections/About.jsx`

- [ ] Texto actual de «Sobre mí» a dos columnas (una en móvil) a `--step-lead`; 6–7 `<Highlight>` (Universidad de Oviedo, entender el porqué, Kirey, OAuth 2.0 / OpenID Connect, Azure, IA, Matrícula de Honor) cuyo fondo ácido se pinta con `scrub`; la frase final resaltada enlaza a `#contacto`.

### Task 10: Stack

**Files:**
- Create: `src/data/stack.js`, `src/sections/Stack.jsx`, `src/components/bits/ScrollVelocity.jsx` (React Bits, adaptado a tokens)

- [ ] Seis capacidades a tamaño display, una por línea, con sus herramientas al lado; revelado por máscara al entrar. Cinta de tecnologías con ScrollVelocity (dos filas, sentidos opuestos); reduced-motion = cinta estática.

### Task 11: Ahora y trayectoria

**Files:**
- Create: `src/data/timeline.js`, `src/sections/Journey.jsx`

- [ ] Izquierda «Ahora mismo» (textos actuales de NowSection); derecha filas de dos extremos (hito/subtítulo … fecha) con el texto bajo cada hito; entrada escalonada 60 ms.

### Task 12: Blog (home y páginas)

**Files:**
- Create: `src/sections/BlogTeaser.jsx`
- Modify: `src/pages/BlogIndex.jsx`, `src/pages/BlogPost.jsx`, `src/lib/posts.js` (sin cambios de lógica)

- [ ] Home: filas título … fecha (es-ES), resalte ácido al pasar, enlace «Todos los artículos».
- [ ] `/blog` y `/blog/:slug` con la nueva tipografía (medida 65–75 caracteres, código en `--stone-2`), sin framer-motion.
- [ ] Verificar recarga directa de un post en `vite preview` con el 404.

### Task 13: Contacto y pie

**Files:**
- Create: `src/sections/Contact.jsx`, `src/components/SiteFooter.jsx`, `src/components/bits/Magnet.jsx` (React Bits)

- [ ] Contacto 100svh en `--ink`: frase arriba, email a tipo display ajustado al ancho (magnético, ácido al pasar), abajo «Mieres, Asturias» + hora local (Europe/Madrid, cada minuto) y LinkedIn / GitHub / CV (`/cv-gustavo-sobrado.pdf`, `download`).
- [ ] Pie: «GUSTAVO SOBRADO» a todo el ancho en ácido, descubierto con sticky; «© 2026 Gustavo Sobrado Aller».

### Task 14: SEO, limpieza y documentación

**Files:**
- Create: `public/og.png` (1200×630, captura de la portada)
- Modify: `index.html` (og:image, twitter:image, theme-color), `src/components/SEO.jsx`, `README.md`, `package.json`

- [ ] Quitar `framer-motion` y `react-icons` si nada los usa; `npm run lint` limpio.
- [ ] README con el stack y el concepto nuevos.

### Task 15: Verificación final

- [ ] `npm test`, `npm run lint`, `npm run build` → sin errores.
- [ ] `vite preview` en el navegador a 1440, 768 y 390 px: todas las secciones, sin scroll horizontal; con reduced-motion emulado.
- [ ] Rutas: `/`, `/blog`, un post, recarga directa del post, `/cv-gustavo-sobrado.pdf`.
- [ ] Inspector de design-taste-frontend sobre el build; FAIL corregidos o justificados.
- [ ] Borrar `.spike/` y parar servidores. Pedir a Gustavo el sí antes de cualquier commit/push.
