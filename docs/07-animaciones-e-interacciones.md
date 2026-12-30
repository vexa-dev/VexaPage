# 07 · Animaciones e interacciones

## Animaciones de Tailwind personalizadas

Definidas en [`tailwind.config.ts`](../tailwind.config.ts) (`theme.extend.animation` y `keyframes`):

| Clase             | Keyframes | Duración / curva             | Efecto                                      | Uso            |
| ----------------- | --------- | ---------------------------- | ------------------------------------------- | -------------- |
| `animate-shimmer` | `shimmer` | 2.5 s, infinita, ease-in-out | Desplaza un brillo de `-200%` a `400%` en X | Tarjeta "24/7" |
| `animate-fadeIn`  | `fadeIn`  | 0.5 s                        | Opacidad 0 → 1                              | Disponible     |

Animaciones nativas de Tailwind usadas: `animate-ping` (punto del badge), `animate-spin` (icono de carga del formulario).

## Transiciones (hover)

| Efecto                   | Clases                                                             |
| ------------------------ | ------------------------------------------------------------------ |
| Elevación de tarjeta     | `group-hover:-translate-y-2 transition-all duration-500`           |
| Zoom de imagen           | `hover:scale-105 transition-transform duration-700`                |
| Foto de equipo a color   | `grayscale group-hover:grayscale-0 transition-all duration-500`    |
| Overlay del portafolio   | `translate-y-full group-hover:translate-y-0 duration-500 ease-out` |
| Flecha "Regresar"        | `group-hover:-translate-x-1 transition-transform`                  |
| Rotación del desplegable | `group-open:rotate-180 transition-transform`                       |

Regla global: todos los `a` y `button` tienen `transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1)`.

## Interacciones con JavaScript

| Comportamiento                  | Implementación                                                                                                          | Detalles                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **V de estrellas**              | [`StarLogo.tsx`](../src/components/animations/StarLogo.tsx) (WebGL)                                                     | Las estrellas de la portada se reúnen hasta dibujar la V y fluyen por ella. El puntero las barre y un muelle las devuelve a su sitio; arrastrando se gira y un clic la repite. La GPU calcula el movimiento; se detiene fuera de pantalla y baja de resolución en equipos lentos. La silueta está en [`logoShape.ts`](../src/data/logoShape.ts). Con movimiento reducido o sin WebGL se ve `vexa-estrellas.webp` |
| **Fondo de estrellas**          | [`StarBackdrop.tsx`](../src/components/animations/StarBackdrop.tsx) (WebGL)                                             | Un lienzo fijo detrás de Quiénes somos, Servicios, Portafolio y Equipo (por eso no llevan color de fondo), con pocas estrellas tenues. La cantidad (`count`) y el brillo (`light`) se ajustan ahí. Con movimiento reducido queda quieto. Comparte el barrido y el dibujo con la V en [`stars.ts`](../src/lib/stars.ts)                                                                                           |
| **Intro de la portada**         | Clases `.intro-*` y `.hero-enter` en [`index.css`](../src/styles/index.css); se activa en [`index.html`](../index.html) | El logo del menú nace en el centro, se escribe VEXA y vuela a su sitio; luego entra la portada (1,5 s en total). Solo CSS, así no se traba mientras carga el JavaScript. Se omite con #ancla, en otras páginas, con movimiento reducido o si el visitante hace scroll. Si cambia el padding del menú, actualiza `--brand-left`                                                                                   |
| **Objetos de la laptop**        | [`About.tsx`](../src/pages/Home/sections/About.tsx) con ScrollTrigger                                                   | Se separan al entrar la sección en pantalla, sin fijarla                                                                                                                                                                                                                                                                                                                                                         |
| **Header al hacer scroll**      | [`useHeaderScroll`](../src/hooks/useHeaderScroll.ts)                                                                    | Añade `.header-scrolled` cuando `scrollY > 20`                                                                                                                                                                                                                                                                                                                                                                   |
| **Scroll suave a secciones**    | [`useAnchorLinks`](../src/hooks/useAnchorLinks.ts) + [`smoothScroll.ts`](../src/utils/smoothScroll.ts)                  | Easing cúbico de 800 ms, compensa 80 px del header; no cambia la URL                                                                                                                                                                                                                                                                                                                                             |
| **Anclas entre páginas**        | [`useHashScroll`](../src/hooks/useHashScroll.ts)                                                                        | `/proyectos#proyecto-urba` salta a la sección y se re-alinea mientras cargan imágenes                                                                                                                                                                                                                                                                                                                            |
| **Resaltado de sección activa** | [`useScrollSpy`](../src/hooks/useScrollSpy.ts)                                                                          | Header (offset 120 px), índice de proyectos (200 px) y de políticas (200 px)                                                                                                                                                                                                                                                                                                                                     |
| **Línea de servicios**          | [`Services.tsx`](../src/pages/Home/sections/Services.tsx) con ScrollTrigger                                             | La línea avanza con el scroll y enciende cada icono al alcanzarlo (65 % de la pantalla); texto e imagen aparecen una vez. No fija el scroll                                                                                                                                                                                                                                                                      |
| **Slider de proyectos**         | [`CinematicSlider.tsx`](../src/components/animations/CinematicSlider.tsx)                                               | Avanza cada 6,5 s; se pausa con el cursor encima                                                                                                                                                                                                                                                                                                                                                                 |
| **Modal de éxito**              | [`Contact.tsx`](../src/pages/Home/sections/Contact.tsx)                                                                 | Se abre tras enviar el formulario correctamente                                                                                                                                                                                                                                                                                                                                                                  |

## Protección de contenido

Igual que el sitio original, en [`src/main.tsx`](../src/main.tsx) se bloquean el menú contextual (clic derecho), arrastrar y soltar, y el `<body>` tiene `select-none` (no se puede seleccionar texto).

## Buenas prácticas

- Mantén las duraciones en el rango usado (300–800 ms para transiciones, 2–2.5 s para bucles).
- Evita animaciones infinitas y fijar el scroll: los únicos efectos permanentes son la V y el fondo de estrellas.
- No pongas `backdrop-blur` ni `blur-*` grandes sobre el fondo de estrellas: se recalculan en cada fotograma y traban el scroll. Para un resplandor usa un `radial-gradient`.
- Respeta `prefers-reduced-motion`: el CSS ya lo hace de forma global; con GSAP hay que comprobarlo en `gsap.matchMedia()`.
- Si agregas animaciones nuevas, regístralas en `tailwind.config.ts` en lugar de escribir CSS suelto.
