# Fases de diseño — A2FPS

## Nota para Claude Code, para pegar o recordar al inicio de cada sesión

Este documento empieza después de que las 12 fases de `ETAPAS_CLAUDE_CODE.md` ya están completas y probadas (las 11 funcionales originales, más la Fase 12 de búsqueda/filtro/tendencias). A partir de aquí **no se cambia lógica de negocio, validaciones, endpoints ni el esquema de base de datos** — solo la capa visual del frontend. Si en algún punto una mejora visual parece requerir un cambio de backend, se dice explícitamente y se pregunta antes de tocarlo; no se asume.

Sigue siendo un proyecto universitario en local, así que todo lo de la nota de `ETAPAS_CLAUDE_CODE.md` (nada de producción, solo lo necesario, preguntar antes de instalar algo que no esté aprobado) sigue aplicando.

**Una fase de diseño a la vez.** No se implementan varias pantallas distintas en una sola sesión con Claude Code, aunque parezca más eficiente.

**Orden general: primero toda la vista de cliente (D0 a D4), después la vista de personal (empleado y administrador).** Las fases de la vista de personal se definen con detalle más adelante, cuando se llegue a ellas.

---

## Dirección visual acordada

- **Estilo:** oscuro, minimalista y moderno. Fondo casi negro (`#141318`), superficies/tarjetas un poco más claras (`#1E1A27`) para dar profundidad entre capas, texto blanco (no blanco puro), bastante espacio entre secciones.
- **Color de acento:** morado vibrante. Principal `#8B5CF6`, variante para hover/estados secundarios `#A78BFA`, fondo suave para insignias o elementos resaltados `rgba(139, 92, 246, 0.15)`.
- **Texto:** principal `#FAFAFA` (blanco), secundario `#A1A1AA` (gris claro) para descripciones y texto de menor jerarquía.
- **Tipografía:** una fuente de Google Fonts (por ejemplo Inter o Manrope), enlazada en `index.html`, usada en toda la aplicación.
- **Iconos:** `lucide-react`.
- **Componentes:** Tailwind CSS para todo el estilo, con componentes de shadcn/ui como base (botones, tarjetas, formularios, tablas, modales, notificaciones).
- **Animaciones de scroll:** livianas, con un hook pequeño de React basado en `IntersectionObserver` que agrega clases de Tailwind (por ejemplo de `opacity-0 translate-y-4` a `opacity-100 translate-y-0`) cuando un elemento entra en pantalla. Sin librería de animación aparte, para mantener el proyecto liviano.
- **Imágenes de referencia, en `references/`.** Son inspiración de **maquetación y estructura** (cómo se organizan los elementos, jerarquía visual, composición). El proyecto ya adoptó un tema oscuro con morado, así que el tono general de estas imágenes ahora es compatible — pero los colores exactos (fondo, tarjetas, acento, texto) son los definidos arriba, no los que aparezcan literalmente en cada imagen de referencia. Cuando se le pida a Claude Code que mire alguna de estas imágenes, hay que aclarar que es por su estructura, usando siempre la paleta ya definida.
  - `references/referencia-hero.jpg`: referencia para la Fase D1 — una tarjeta tipo "vidrio" (glassmorphism, fondo semitransparente con blur) flotando sobre una imagen/video de fondo, con titular grande centrado y un botón de llamada a la acción.
  - `references/Referencia-Productos-Destacados.jpg`: referencia para la Fase D2 — un producto grande destacado (el más vendido) junto a una fila de tarjetas más chicas al lado, al estilo "destacado + you might also like".
  - `references/referencia-estructura-productos.jpg`: referencia para la Fase D3 — un menú lateral angosto de solo iconos, un banner destacado arriba, y filas horizontales de tarjetas de producto debajo.
  - `references/Referencia-body.jpg`: referencia general de cómo se apilan varias secciones distintas en una sola página larga (destacados, más vendidos, galería) — útil como apoyo en varias fases para pensar el orden y la separación de secciones, no asociada a una sola fase.

---

## Fase D0. Fundación del diseño

Objetivo: dejar instalada y configurada la base visual, sin rediseñar ninguna pantalla todavía.

Incluye:
- Instalar y configurar Tailwind CSS en el proyecto de Vite.
- Instalar `lucide-react`.
- Inicializar shadcn/ui.
- Enlazar la fuente elegida de Google Fonts en `index.html` y configurarla como fuente base en Tailwind.
- Definir los tokens de color en la configuración de Tailwind según la paleta de arriba.
- El hook pequeño de animación de scroll basado en `IntersectionObserver`, listo para usarse en las fases siguientes.

Criterio de aceptación: el proyecto corre con Tailwind funcionando, la fuente y los colores se ven correctamente en una pantalla de prueba, sin que ninguna pantalla real se haya rediseñado todavía.

---

## Fase D1. Header y hero de Inicio (vista cliente)

Objetivo: la primera impresión de la tienda.

Referencia de estructura (no de color ni tipografía): `references/referencia-hero.jpg`.

Incluye:
- Barra superior fija, visible en toda la vista de cliente (Inicio, Juegos, Consolas, Carrito): logo "A2FPS" a la izquierda, ícono de carrito con contador y acceso del personal (login) a la derecha. Sin enlaces de navegación aquí — esos van en el sidebar de la Fase D3.
- Sección hero, solo en Inicio, debajo de la barra superior: una imagen estática de fondo (no video), con una tarjeta tipo "vidrio" sobre la imagen con el nombre "A2FPS" como titular grande, y un indicador de scroll animado que invita a bajar.
- La imagen de fondo del hero se agrega después (archivo a definir); mientras tanto se deja un color de fondo sólido o un degradado con la paleta del proyecto como respaldo, para no bloquear el resto de la fase.

Criterio de aceptación: la pantalla de Inicio muestra la barra superior y el hero con buena composición; el resto de la vista de cliente (Juegos, Consolas, Carrito) ya usa la misma barra superior fija, sin el video.

---

## Fase D2. Fila de tendencias (vista cliente)

Objetivo: mostrar los productos más vendidos en Inicio, debajo del hero.

Referencia de estructura (no de color ni tipografía): `references/Referencia-Productos-Destacados.jpg`.

Incluye:
- Consumir el endpoint `GET /productos/tendencias` de la Fase 12.
- El producto más vendido destacado en grande, el resto en una fila de tarjetas más chicas al lado o debajo.
- Estado de carga mientras se obtienen los datos, y estado vacío si todavía no hay ventas registradas (por ejemplo, una base recién poblada).

Criterio de aceptación: la fila de tendencias muestra datos reales del endpoint, con el producto más vendido claramente destacado del resto.

---

## Fase D3. Sidebar y vistas de Juegos / Consolas (vista cliente)

Objetivo: la navegación y el catálogo filtrable.

Referencia de estructura (no de color ni tipografía): `references/referencia-estructura-productos.jpg`.

Incluye:
- Menú lateral de navegación (Inicio, Juegos, Consolas, Carrito), con ícono y texto por sección, visible en toda la vista de cliente.
- Vista Juegos: filtro por categoría y barra de búsqueda (ambos con alcance solo a esta vista), consumiendo los parámetros nuevos de `GET /productos/disponibles` de la Fase 12. Grilla de tarjetas de producto con efecto hover.
- Vista Consolas: igual que Juegos, pero filtrado a `tipo=CONSOLA`.
- Cada tarjeta, en la vista de lista, muestra solo imagen y precio. Al hacer clic, se abre un modal (Dialog de shadcn/ui) con toda la información del producto (descripción, plataforma, disponibilidad, etc.), sin navegar a otra URL.

Criterio de aceptación: se puede navegar entre Inicio, Juegos y Consolas desde el sidebar, filtrar y buscar dentro de cada vista, y ver el detalle completo de un producto en un modal al hacer clic en su tarjeta.

---

## Fase D4. Carrito (vista cliente)

Objetivo: el carrito como pantalla propia dentro de la navegación, no solo un contador.

Incluye:
- Pantalla de carrito accesible desde el sidebar, con las líneas agregadas, el formulario de datos del cliente, y el botón de confirmar compra (mismo comportamiento ya construido en la Fase 4 funcional, solo con el nuevo diseño).
- Mensajes de confirmación y error con el componente de notificación (toast) de shadcn/ui.
- Estado vacío cuidado si el carrito no tiene productos.

Criterio de aceptación: el carrito se ve y se siente como parte integrada de la tienda, con el mismo flujo de compra ya probado en la fase funcional.

---

## Vista de personal (empleado y administrador)

Se define con el mismo nivel de detalle que las fases D0 a D4 cuando se llegue a este punto, después de cerrar toda la vista de cliente. Lo que ya se sabe hasta ahora:

- Login y navegación interna (probablemente una barra lateral distinta a la del cliente, ya que las secciones por rol son distintas).
- Pantallas de empleado (clientes, inventario, categorías, alquileres, devoluciones, multas, ventas de mostrador) con el mismo lenguaje visual de componentes (Tailwind + shadcn/ui).
- Panel de administrador como dashboard de resumen ejecutivo: pocas tarjetas de KPI arriba y los gráficos existentes debajo, sin tablas de detalle adicionales en la primera pasada.
- Una fase final de pulido (responsive básico, estados de carga/error, contraste, limpieza de clases sin usar).

---

## Cómo usar esto con Claude Code

Una fase a la vez, revisando el resultado antes de pasar a la siguiente, con commit en git al cerrar cada una. Al inicio de cada sesión nueva, recuerda a Claude Code que la funcionalidad ya está completa (incluida la Fase 12) y que esta fase es solo de diseño, y que por ahora el foco es la vista de cliente (D0 a D4) antes de pasar a empleado/administrador.
