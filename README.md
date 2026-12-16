# Portfolio de Gustavo Sobrado Aller

Portfolio personal de Gustavo Sobrado Aller, desarrollador backend .NET especializado en identidad digital (OAuth 2.0 / OpenID Connect) y Azure. Publicado en https://gustavintavo8.github.io

## Concepto

Al entrar, la web emite al visitante un JWT real: HS256, firmado en el navegador con WebCrypto y la clave pública «hablamos» (`src/lib/token.js`). Si el navegador no ofrece WebCrypto, la firma se sustituye por una aleatoria y el token se marca como no firmado. Es la misma idea que un inicio de sesión OpenID Connect, que emite un token a cada usuario.

- **Portada («línea de agua»):** el token se descifra y forma el nombre; una línea de agua divide la portada entre un campo claro y otro oscuro. Con ratón, el peso de las letras responde a la proximidad del cursor.
- **«Tu token, descifrado»:** el token completo, con la firma resaltada, y la lista de claims (`name`, `role`, `org`, `loc`, `picture`, `aud`, `iat`, `exp`) que se descifran al entrar en pantalla. Se puede copiar, emitir otro y verificar su firma en jwt.io con la clave «hablamos».

El resto de la página cuenta el trabajo, los proyectos (LegalDev y PachagasApp), las cifras, la trayectoria, el stack, el blog y el contacto. Respeta `prefers-reduced-motion`.

## Stack

- Vite 7, React 19 y React Router 7, en JavaScript.
- Tailwind CSS 3 para utilidades; los tokens de diseño son variables CSS (`src/styles/tokens.css`).
- GSAP con ScrollTrigger, SplitText y CustomEase, a través de `@gsap/react`.
- Lenis para el scroll suave.
- Componentes de React Bits (ScrollVelocity y Magnet) adaptados a GSAP.
- Bricolage Grotesque variable y JetBrains Mono, autoalojadas con Fontsource.
- react-markdown (con remark-gfm) para el blog y react-helmet-async para las etiquetas SEO.
- Vitest para las pruebas.

## Scripts

```
npm run dev       # servidor de desarrollo
npm test          # pruebas (Vitest)
npm run lint      # ESLint
npm run build     # build de producción en dist/
npm run preview   # sirve el build en local
```

## Despliegue

Un workflow de GitHub Actions (`.github/workflows/deploy.yml`) instala las dependencias con `npm ci`, construye el proyecto y publica `dist/` en GitHub Pages en cada push a `main`.

## Enlaces directos en una SPA

GitHub Pages no sabe de rutas de React, así que `/blog/mi-post` devolvería un 404. `public/404.html` redirige a la raíz con la ruta codificada en la query, y un pequeño script al principio de `index.html` la decodifica y restaura la URL con `history.replaceState`. Las dos piezas van juntas: si se toca una, hay que revisar la otra.

## Blog

Los posts son archivos Markdown en `src/content/posts/*.md`, con front matter en YAML. Añadir un archivo nuevo basta para que aparezca en `/blog` y en la home.

## Estructura

```
src/
  sections/    secciones de la home (portada, token, proyectos, cifras, ...) y su CSS
  components/  cabecera, pie, SEO, transición de página y componentes de React Bits
  motion/      configuración de GSAP, scroll suave y hooks de animación
  lib/         emisión y decodificación del token, carga de posts
  data/        contenido: identidad, proyectos, stack, cifras y trayectoria
  pages/       Home, índice del blog y artículo
  styles/      tokens y estilos base
  content/     posts en Markdown
public/        og.png, favicon, CV, capturas de proyectos y 404.html
```
