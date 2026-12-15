# Rediseño del portfolio — «Tu token de visita»

Fecha: 2026-12-15 · Estado: aprobado por Gustavo (propuesta + prototipo, variante «fondo oscuro»)

## Intención

La web actual (`gustavintavo8.github.io`) cumple, pero Gustavo la siente normativa y anticuada: negro + amarillo ácido inspirado en la web antigua de Lando Norris, animaciones de entrada genéricas. Quiere un portfolio profesional muy animado, con identidad propia, que destaque ante quien llega desde su CV o LinkedIn (recruiters y gente técnica, a menudo desde el móvil).

## Objetivos

- Una identidad que salga de su trabajo real: construye la identidad digital (OAuth 2.0 / OpenID Connect) de los fans de Sportian en Kirey.
- Animación rica y orquestada con GSAP + ScrollTrigger + Lenis y componentes de React Bits, sin que la web dependa de la animación para leerse.
- Misma información que hoy (trabajo, proyectos, cifras, trayectoria, stack, blog, contacto, CV), mejor contada.
- Rápida y usable en móvil; accesible por teclado; respeta `prefers-reduced-motion`.

## No-objetivos

- Versión en inglés (se queda en español, como ahora).
- WebGL / 3D (descartado por peso y por el móvil).
- Prerenderizado/SSR del blog (se mantiene SPA con el truco del 404 de GitHub Pages).
- Cambiar textos o cifras: se reutilizan los actuales tal cual.

## Anti-objetivos (fracaso aunque funcione)

- Que parezca una plantilla de portfolio dev (fondo negro + neón, «> hello world» tecleado, tarjetas con iconos, etiquetas mono en mayúsculas).
- Romper enlaces que ya circulan: la URL, `/cv-gustavo-sobrado.pdf`, `/blog`, `/blog/:slug`.
- Publicar sin su sí: un push a `main` despliega a producción.
- Una web que en un móvil desde LinkedIn vaya a tirones o tape el contenido con animaciones.
- Inventar datos (cifras, clientes, citas).

## Restricciones e invariantes

- GitHub Pages de usuario: URL `https://gustavintavo8.github.io/`, `base: '/'` en Vite.
- `public/cv-gustavo-sobrado.pdf` en la misma ruta.
- `public/404.html` + script decodificador de `index.html` se mantienen como pareja (deep links del blog).
- Workflow `.github/workflows/deploy.yml` (peaceiris → rama `gh-pages`) se mantiene; solo se sube Node a 22.
- Trabajo en la rama `redesign`. Nada llega a `main` sin aprobación explícita.

## Enfoques considerados

1. **Vite + React (elegido).** Reutiliza el proyecto, el blog y el despliegue; un solo árbol React facilita orquestar GSAP/ScrollTrigger/Lenis y usar React Bits (componentes React).
2. Astro con islas React. Mejor SEO del blog, pero coordinar scroll y animaciones entre islas es más torpe y obliga a reescribir más.
3. Next.js con export estático. Sobredimensionado para una web personal estática.

Gustavo dio libertad total sobre el stack; la elección es nuestra.

## Concepto

Al entrar, la web emite al visitante un **JWT real** (HS256, firmado en el navegador con WebCrypto y la clave pública «hablamos»), igual que un login OpenID Connect emite un token a cada fan. El token aparece en la portada y se **descifra** delante del visitante hasta formar «GUSTAVO SOBRADO». Más abajo, el token descifrado presenta a Gustavo claim a claim (`name`, `role`, `org`, `loc`, `picture`, `aud`, `iat`, `exp`). Se puede copiar y verificar en jwt.io. Ese es el elemento vivo de la página.

## Dirección visual

- **Paleta:** piedra `#ebe9e5` (fondo), piedra 2 `#dedad3` (superficies), tinta `#1a1918`, tinta suave `#57534e`, ácido `#d4f217` (acento). Campos oscuros en tinta con texto piedra y acento ácido.
- **Tipografía:** Bricolage Grotesque variable (opsz/wdth/wght) para todo, autoalojada con `@fontsource-variable`. JetBrains Mono **solo** dentro de `<code>` (el token y el código del blog).
- **Reglas de casa** (skills design-taste-frontend / frontend-design): sin eyebrows ni etiquetas mono en mayúsculas, sin numeración decorativa, sin líneas finas, sin degradados, sin sombras en reposo, sin glass, sin tarjetas con iconos, sin palabras destacadas en titulares, titulares en ≤ 2 líneas, márgenes exteriores iguales, un `h1`, un heading por sección.
- **Movimiento** (skills emil-design-eng / animate): curvas `cubic-bezier(0.23,1,0.32,1)` (salida) y `cubic-bezier(0.77,0,0.175,1)` (movimiento en pantalla); solo `transform`/`opacity`/`clip-path`; hover solo con `(hover:hover) and (pointer:fine)`; `:active` con `scale(0.97)`; reduced-motion = sin desplazamientos, solo fundidos breves.

## Recorrido de la página (home)

1. **Portada (línea de agua, variante oscura).** Arriba piedra, abajo tinta; la línea corta la segunda línea del nombre (50 % escritorio / 46 % móvil). Nombre en mayúsculas ~13,4vw (17,6vw móvil); sobre la línea en tinta, bajo la línea en ácido. Token en mono sobre el nombre (clic = copiar). Barra: «GS» + enlaces (Proyectos, Trayectoria, Blog) + botón «Escríbeme». Abajo, sobre el campo oscuro: la frase de presentación y el enlace «Descifra tu token». Entrada: token se descifra, las líneas suben desde su máscara, las letras se descifran una a una, la línea de agua sube de 100 % a su sitio, barra y frase aparecen. Con ratón, el peso de las letras responde a la proximidad del cursor. Al hacer scroll, las dos líneas del nombre se separan en horizontal (scrub).
2. **Tu token, descifrado.** Texto + token completo (firma resaltada con rotulador ácido) + botones «Copiar token» / «Emitir otro»; a la derecha la lista de claims, que se descifran al entrar en pantalla. El claim `picture` muestra su foto (`/tufoto.png`) con revelado por `clip-path`. `exp` con cuenta atrás en vivo.
3. **Proyectos (campo oscuro).** LegalDev y PachagasApp, cada uno a pantalla completa, apilados con pin de ScrollTrigger (el anterior se encoge y oscurece). Cada panel: nombre grande, tagline, descripción, 4 highlights, stack, «Ver demo» / «Ver código», y captura real grande (PachagasApp: imágenes existentes; LegalDev: capturas de `legaldev-web.vercel.app`).
4. **Cifras.** Libro de cuentas alineado a la derecha con contadores: 450+ tests unitarios (microservicio de identidad, Kirey), 290+ tests y 93 % de cobertura (LegalDev), 22 documentos legales (RAG de LegalDev), 9 herramientas de function calling (Panenka), unos 30 jugadores (PachagasApp).
5. **Sobre mí.** Texto grande a dos columnas (el de la web actual), con 6–7 hechos marcados con rotulador ácido que se pinta con el scroll; la frase final resaltada enlaza a contacto.
6. **Stack.** Seis capacidades en tipografía enorme, una por línea (revelado por máscara), cada una con sus herramientas; debajo una cinta de tecnologías cuya velocidad sigue al scroll (React Bits ScrollVelocity).
7. **Trayectoria y ahora.** Izquierda «Ahora mismo» (trabajo, aprendiendo, cursando, idiomas, ubicación); derecha la trayectoria como filas de dos extremos (hito … fecha).
8. **Blog.** Los posts como filas (título … fecha), con resaltado al pasar; enlace a `/blog`.
9. **Contacto (campo oscuro, 100svh).** Frase arriba; el email en tipo display ajustado al ancho, magnético (React Bits Magnet), ácido al pasar; abajo Mieres + hora local en vivo, LinkedIn / GitHub / CV.
10. **Pie.** «GUSTAVO SOBRADO» a todo el ancho en ácido sobre tinta, descubierto con efecto sticky; línea legal.

**Blog** (`/blog`, `/blog/:slug`): misma cabecera, índice como lista editorial, artículo con tipografía de lectura (65–75 caracteres), código en superficie piedra 2 con JetBrains Mono. Transición de página tipo cortina.

## Stack técnico

- Vite 7 + React 19 + React Router 7 (se quedan). JavaScript (como ahora).
- Tailwind 3 se queda para utilidades y variantes TW de React Bits; tokens como variables CSS.
- `gsap` (≥ 3.13; ScrollTrigger y SplitText gratis) + `@gsap/react` (`useGSAP` para limpieza en StrictMode).
- `lenis` (sustituye a `@studio-freight/lenis`), movido por `gsap.ticker`, `lenis.on('scroll', ScrollTrigger.update)`, `lagSmoothing(0)`. Desactivado con reduced-motion.
- React Bits (CLI shadcn/jsrepo, variantes JS) donde encajen: ScrollVelocity, Magnet, y los que sirvan sin romper las reglas de casa; se adaptan a los tokens.
- Sale `framer-motion` (salvo que un componente de React Bits elegido lo necesite) y `react-icons` si queda sin uso.
- Se mantienen `react-helmet-async`, `react-markdown`, `remark-gfm`, `js-yaml`.
- Se añade imagen Open Graph (1200×630) y se actualiza el README.

## Verificación

- `npm run lint` y `npm run build` sin errores.
- `vite preview` revisado en el navegador a 1440, 768 y 390 px; con reduced-motion; rutas `/`, `/blog`, un post, recarga directa de un post, `/cv-gustavo-sobrado.pdf`.
- Inspector de design-taste-frontend sobre el build: 0 FAIL o cada excepción justificada.
- Firma del token verificable con la clave «hablamos».

## Lo que queda al criterio de quien construye

Distribución exacta de componentes y archivos, qué componentes concretos de React Bits encajan tras ver su código, microcopys de botones y estados, tiempos finos de animación dentro de las curvas fijadas, y el tratamiento de las capturas.
