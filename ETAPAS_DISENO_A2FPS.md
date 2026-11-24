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

**Actualización de paleta (Fase D15):** después de que D0 a D14 se construyeron completas con la paleta oscura de arriba, la profesora pidió cambiar a fondo claro, manteniendo el morado como acento. La paleta vigente a partir de D15 es: fondo general `#FFFFFF`, superficies/tarjetas `#F7F5FB`, texto principal `#18181B`, texto secundario `#52525B`, acento principal `#8B5CF6` (sin cambio), acento hover `#7C3AED` (más oscuro que antes, porque en fondo claro un morado más claro que el principal pierde contraste), fondo suave para insignias `rgba(139, 92, 246, 0.12)`. Se deja la paleta oscura original arriba sin borrar, como registro de la decisión anterior — la paleta real del proyecto, a partir de D15, es esta.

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
- (Actualizado en la Fase D15) Cada tarjeta de esta fila también muestra una versión corta de la descripción del producto, no solo imagen/nombre/precio.

Criterio de aceptación: la fila de tendencias muestra datos reales del endpoint, con el producto más vendido claramente destacado del resto.

---

## Fase D3. Sidebar y vistas de Juegos / Consolas (vista cliente)

Objetivo: la navegación y el catálogo filtrable.

Referencia de estructura (no de color ni tipografía): `references/referencia-estructura-productos.jpg`.

Incluye:
- Menú lateral de navegación (Inicio, Juegos, Consolas, Carrito), con ícono y texto por sección, visible en toda la vista de cliente.
- Vista Juegos: filtro por categoría y barra de búsqueda (ambos con alcance solo a esta vista), consumiendo los parámetros nuevos de `GET /productos/disponibles` de la Fase 12. Grilla de tarjetas de producto con efecto hover.
- Vista Consolas: igual que Juegos, pero filtrado a `tipo=CONSOLA`.
- Cada tarjeta, en la vista de lista, muestra imagen y precio. Al hacer clic, se abre un modal (Dialog de shadcn/ui) con toda la información del producto (descripción, plataforma, disponibilidad, etc.), sin navegar a otra URL. (Actualizado en la Fase D15: la tarjeta en sí, sin necesidad de clic, también muestra una versión corta/recortada de la descripción — el modal sigue existiendo para el detalle completo.)

Criterio de aceptación: se puede navegar entre Inicio, Juegos y Consolas desde el sidebar, filtrar y buscar dentro de cada vista, ver una descripción corta directamente en cada tarjeta, y ver el detalle completo de un producto en un modal al hacer clic en su tarjeta.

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

La vista de cliente (D0–D4) ya está cerrada y verificada. A partir de aquí, mismas reglas: una fase a la vez, una pantalla por fase (salvo las dos fases de base, login y layout, que son estructurales igual que D0), sin tocar lógica de negocio ni endpoints, con confirmación visual real en el navegador antes de dar cada fase por cerrada — no solo lint/build.

Sin imágenes de referencia nuevas por ahora: se usa la misma dirección visual ya definida (paleta oscura, morado como acento, Tailwind + shadcn/ui + lucide-react), sin una imagen de maquetación específica para estas pantallas. Si más adelante aparecen referencias, se agregan aquí con el mismo formato usado en la vista de cliente.

El sidebar de personal es distinto al de cliente: los ítems de menú dependen del rol, y los roles no son jerárquicos (el administrador no ve "todo lo del empleado más algo extra"). Según la sección 7 de `DOCUMENTACION_PROYECTO_A2FPS.md`, Empleado gestiona Clientes, Inventario, Categorías, Alquileres, Multas y Ventas de mostrador; Administrador gestiona Proveedores y el Panel de administrador (estadísticas) — son dos conjuntos de pantallas separados, sin superposición. El patrón general para las pantallas CRUD (clientes, inventario, categorías, proveedores) es: tabla con las filas existentes, botón para abrir un formulario de alta (modal o pantalla aparte, a decidir en D7 y reutilizar después), edición desde la fila, confirmación antes de eliminar. Las pantallas de proceso (alquileres/devoluciones, multas, ventas de mostrador) siguen el flujo ya construido en las fases funcionales correspondientes, solo con el nuevo diseño.

---

## Fase D5. Login

Objetivo: la puerta de entrada para empleado y administrador.

Incluye:
- Pantalla de login (usuario y contraseña), reemplazando la actual sin estilo, con el mismo lenguaje visual oscuro/morado del resto del proyecto.
- Manejo de error visible y claro cuando las credenciales son incorrectas o la cuenta está inactiva (mismo comportamiento de la Fase 1 funcional, solo con el diseño nuevo).
- Estado de carga en el botón mientras se espera la respuesta del login.

Criterio de aceptación: con credenciales correctas se entra al layout de personal (D6); con credenciales incorrectas se ve un mensaje de error claro sin recargar la página de forma brusca.

---

## Fase D6. Layout y navegación de personal

Objetivo: la estructura compartida que van a heredar todas las pantallas de empleado y administrador, igual que `ClientPage`/sidebar lo son para la vista de cliente.

Incluye:
- Barra superior y/o sidebar de personal (a definir con Claude Code cuál combinación es más clara), con las secciones según el rol del usuario logueado: Clientes, Inventario, Categorías, Alquileres, Multas, Ventas de mostrador para empleado; las mismas más Proveedores y Panel de administrador para administrador.
- Botón de logout visible.
- Reserva de espacio correcta para header/sidebar de personal, con el mismo cuidado que en D1/D3 del lado de cliente (altura y/o ancho fijos conocidos, padding/margin que empuje el contenido — no repetir el bug de superposición que tuvimos en D2).
- Redirección a login si no hay token válido, y ocultar del menú las secciones que no correspondan al rol (recordando que esto es solo de interfaz; la API ya revisa el permiso real).

Criterio de aceptación: al iniciar sesión como empleado se ve un menú distinto al de administrador; el layout no se superpone con el contenido en ninguna pantalla; cerrar sesión vuelve al login y borra el acceso.

---

## Fase D7. Inventario y categorías

Objetivo: pantalla de gestión de productos para el empleado, incluyendo la gestión de categorías tal como ya está integrada en esa misma pantalla (sin pantalla ni ruta aparte para categorías).

Incluye:
- Tabla con los productos existentes (nombre, tipo, categoría, precio, stock).
- Formulario de alta y edición de productos (campos según RN05: plataforma obligatoria solo para videojuegos, precios y cantidades no negativos).
- Confirmación antes de eliminar un producto, respetando la restricción existente (no se puede eliminar un producto con historial — RN19).
- Rediseño de la gestión de categorías (el modal, tab o sección donde ya vive hoy dentro de Inventario): tabla de categorías existentes (nombre, descripción), alta, edición y confirmación antes de eliminar.

Criterio de aceptación: el empleado puede crear, ver, editar y borrar productos y categorías desde la pantalla rediseñada, con el mismo comportamiento ya probado en la Fase 2 funcional.

---

## Fase D8. Clientes

Objetivo: pantalla de gestión de clientes para el empleado.

Incluye:
- Tabla con los clientes existentes (nombre, documento, teléfono, correo).
- Formulario de alta y edición, con validación de documento único (RN01) y campos obligatorios (RN02) reflejada claramente en la interfaz.

Criterio de aceptación: el empleado puede registrar y editar un cliente desde la pantalla rediseñada; un documento duplicado o un campo vacío muestra un error claro.

---

## Fase D9. Alquileres y devoluciones

Objetivo: pantalla de gestión de alquileres para el empleado.

Incluye:
- Formulario para registrar un alquiler (cliente, producto, fechas).
- Lista de alquileres activos, con opción de registrar la devolución (fecha real) desde la misma pantalla.
- Indicación visual clara de los días de retraso cuando aplique (RN10).

Criterio de aceptación: el empleado puede crear un alquiler, verlo como activo y registrar su devolución desde la pantalla rediseñada, con el mismo comportamiento ya probado en la Fase 6 funcional.

---

## Fase D10. Multas

Objetivo: pantalla de consulta y registro de multas.

Incluye:
- Al cerrar una devolución con retraso (desde D9), ofrecer el registro de la multa con el valor ya calculado.
- Pantalla de consulta de multas (lista con cliente, motivo, valor, estado).

Criterio de aceptación: una devolución con retraso permite registrar la multa correspondiente desde la interfaz; la lista de multas se ve clara y es consultable.

---

## Fase D11. Ventas de mostrador

Objetivo: pantalla para que el empleado registre una venta presencial.

Incluye:
- Formulario de venta de mostrador (cliente, producto, cantidad), con el total calculado y mostrado antes de confirmar.

Criterio de aceptación: el empleado puede registrar una venta de mostrador desde la pantalla rediseñada y el stock se actualiza igual que antes.

---

## Fase D12. Proveedores y suministros (administrador)

Objetivo: pantallas exclusivas de administrador para gestionar proveedores y registrar suministros.

Incluye:
- Tabla de proveedores existentes, con alta y edición.
- Formulario para registrar un suministro (proveedor, producto, cantidad), validando cantidad mayor que cero (RN15).

Criterio de aceptación: el administrador puede registrar un proveedor y un suministro desde la pantalla rediseñada, y el stock del producto aumenta en consecuencia; un empleado sin rol de administrador no ve esta sección en el menú.

---

## Fase D13. Panel de administrador

Objetivo: dashboard de resumen ejecutivo, no una pantalla densa de tablas.

Incluye:
- Pocas tarjetas de KPI arriba (por ejemplo: total de ventas, productos más vendidos, alquileres activos — a definir cuáles son más útiles).
- Los gráficos ya construidos en la Fase 10 funcional (Recharts) debajo de las tarjetas, con el nuevo lenguaje visual.
- Sin tablas de detalle adicionales en esta primera pasada.

Criterio de aceptación: el administrador ve el panel con datos reales de la base, con buena jerarquía visual entre las tarjetas de KPI y los gráficos; un empleado sin rol de administrador no puede acceder a esta pantalla.

---

## Fase D14. Pulido final (vista de personal y revisión general)

Objetivo: cerrar detalles sueltos antes de dar el proyecto por terminado visualmente.

Incluye:
- Responsive básico en las pantallas que lo necesiten (sin ser el foco de ninguna fase anterior).
- Estados de carga y error consistentes en todas las pantallas de personal.
- Revisión de contraste de texto sobre fondo oscuro en toda la aplicación (cliente y personal).
- Limpieza de clases de Tailwind sin usar y de código muerto que haya quedado de fases anteriores (por ejemplo, `PublicCatalog.jsx` si quedó sin uso después de D3).

Criterio de aceptación: revisión visual completa de principio a fin, cliente y personal, sin bugs visuales conocidos pendientes.

---

## Fase D15. Recolorización global (fondo claro, pedido por la profesora)

Objetivo: cambiar la paleta de todo el proyecto (vista de cliente y de personal, D0 a D14 completas) de oscura a clara, manteniendo el morado como acento, según la nueva paleta definida arriba en "Actualización de paleta (Fase D15)". Esta fase también agrega una descripción corta a las tarjetas de producto, ya que de todas formas se van a tocar esos mismos componentes para recolorearlos.

Incluye:
- Antes de tocar ningún componente, confirma dónde están definidos los colores: si se usaron tokens centralizados (por ejemplo variables de Tailwind config o variables CSS en `:root`, como suele hacer shadcn/ui), este cambio debería poder hacerse actualizando esos valores en un solo lugar. Si encuentras colores "quemados" (hex directos) repetidos en componentes individuales en vez de usar esos tokens, dilo explícitamente antes de decidir cómo migrarlos.
- Actualizar los tokens/valores a la nueva paleta clara.
- Revisar uno por uno, visualmente, cada pantalla ya construida (Inicio, Juegos, Consolas, Carrito, Login, y las 9 pantallas de personal: Inventario/Categorías, Clientes, Alquileres, Multas, Ventas de mostrador, Proveedores, Panel de administrador) para confirmar que el contraste de texto sigue siendo legible sobre fondo claro — en particular, revisar cualquier texto que antes fuera gris claro sobre fondo oscuro (texto secundario), porque ese mismo gris puede no funcionar igual sobre blanco.
- Revisar especialmente los gráficos de Recharts (Panel de administrador y comparativo de proveedores): los colores de ejes, líneas y texto que se ajustaron para fondo oscuro probablemente necesiten ajustarse de nuevo para fondo claro.
- Agregar una versión corta/recortada de la descripción del producto (1-2 líneas, cortada con "..." si es larga) a las tarjetas de producto de: la fila de tendencias en Inicio (D2) y las grillas de Juegos y Consolas (D3). El modal de detalle (D3) sigue mostrando la descripción completa sin cambios — esto es además del modal, no en su lugar.
- No cambies lógica de negocio, endpoints, validaciones ni estructura de componentes más allá de lo necesario para mostrar la descripción corta — el resto es un cambio puramente de color.

Criterio de aceptación: las 14 fases de diseño anteriores (D0-D14) se ven correctamente con la nueva paleta clara, sin problemas de contraste en ninguna pantalla; las tarjetas de Inicio, Juegos y Consolas muestran la descripción corta; el modal de detalle sigue mostrando la descripción completa. Todo verificado visualmente en el navegador, no solo compilado.

---

## Fase D16. Historial de auditoría (vista de administrador)

Objetivo: pantalla para que el administrador consulte el historial de cambios de los empleados (RF15, construido funcionalmente en la Fase 13 de `ETAPAS_CLAUDE_CODE.md`).

Incluye:
- Rediseño de la pantalla de historial: tabla o lista con usuario, descripción de la acción y fecha/hora, ordenada del más reciente al más antiguo, con la paleta clara ya definida en D15.
- Estado de carga y estado vacío (si todavía no hay historial registrado).
- Acceso solo para administrador, agregado al sidebar de personal junto a Proveedores y Panel de administrador.

Criterio de aceptación: el administrador ve el historial con datos reales, con buena legibilidad; un empleado no ve esta sección en el menú ni puede acceder a la ruta directamente.

---

## Cómo usar esto con Claude Code

Una fase a la vez, revisando el resultado antes de pasar a la siguiente, con commit en git al cerrar cada una. Al inicio de cada sesión nueva, recuerda a Claude Code que la funcionalidad ya está completa (incluidas las Fases 12, 13 y 14) y que esta fase es solo de diseño. D0 a D14 (vista de cliente y de personal) ya están cerradas. Ahora siguen D15 (recolorización global a fondo claro, pedida por la profesora) y D16 (pantalla de historial de auditoría) — en ese orden, porque D16 se diseña directamente con la paleta clara nueva, no con la oscura que ya se está dejando atrás.
