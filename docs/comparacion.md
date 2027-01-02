# Comparación con HagamosTech (web pública)

Referencia en `C:\laragon\www\HagamosTech\src`, de solo lectura, levantada y capturada a 1440 y 390 px.
«Leído» significa archivo abierto entero. Alcance: reglas A y D (web, cabecera, pie, chat y widgets).

| Pieza | Referencia leída | Qué tiene Hornada | Qué faltaba o sigue distinto | Commit |
|---|---|---|---|---|
| Armazón | components/Layout/AppLayout.jsx: leído | Cabecera, migas, pie, chat y WhatsApp; durante la partida solo la barra | Los widgets no se difieren ni se ocultan al llegar al pie | 84fd593 |
| Cabecera | Layout/Header.jsx: leído | Franja que se encoge, Ctrl K, menús, botón Jugar | La referencia no tiene franja ni Ctrl K; se añadieron por la regla D | 9436491 |
| Megamenú | Layout/MegaMenuServicios.jsx y MenuPiezas.jsx: leídos | Flecha, contador, vista previa y franja inferior | Un panel por menú, sin columnas múltiples ni conversación animada | 8487cb5 |
| Paneles | Layout/MenuPanel.jsx y PanelDesplegable.jsx: leídos | Apertura al pasar o pulsar, Escape y cierre al perder el foco | Sin tarjeta de contacto en el panel | fc48dc9 |
| Menú de cuenta | Layout/MenuCuenta.jsx y MenuPerfil.jsx: leídos | «Mi horno» con cifras, ingreso, registro, perfil y salida | Sin avatar propio | 00dbc9c |
| Menú móvil | Layout/Header.jsx: leído | Pantalla completa en portal, acordeones, foco atrapado y Escape | Nada relevante | 12932bf |
| Migas | Layout/GlobalBreadcrumb.jsx: leído | Migas en las páginas interiores, no en la partida | Van sobre el contenido, no incrustadas en la primera sección | 273d5ec |
| Pie | Layout/Footer.jsx y footer.css: leídos | Banda «Necesito», columnas con iconos, redes, contacto con copiar, legales y subir | Sin mapa ni horario de atención: no hay dirección ni horario reales | 7f5b1f2 |
| Widget de WhatsApp | components/Widgets/ChatWhatsApp.jsx: leído | Consultas del juego, borrador editable y «Así llega» | Sin número configurado no se muestra | 2f98af6 |
| Chat | chat/AsistenteChat.jsx, components, hooks y data (buscador, configuración, guía, intenciones, lenguaje, sinónimos, temas, texto): leídos | Tito con mirada, saludo, insignia, temas, guía con resumen editable, memoria, reinicio y corrección de erratas | Niko además puntúa sinónimos, recuerda el tema anterior y atiende varias consultas en un mensaje; Tito no. Sin leer: estilosNiko.css y las pruebas | 9a8485b |
| Portada | Reglas A del proyecto (no se leyeron las páginas de la referencia) | Entrada, muro en vivo, cinta, modos, taller, puntos, casos, preguntas y cierre | Referencia de portada no comparada archivo por archivo; sin fotografías | b4f8af6 |

## Cuentas (tramo 3)

Referencia en `C:\laragon\www\FULIEB-Digital\frontend\src`, de solo lectura; se leyó el código, no se levantó.

| Pieza | Referencia leída | Qué tiene Hornada | Qué faltaba o sigue distinto |
|---|---|---|---|
| Acceso de dos zonas | layouts/CuentaLayout.astro y pages/login.astro: leídos | Escena con titular, tres ventajas, muro y redes; tarjeta con Tito | Sin fotografías: muro dibujado propio |
| Formulario de ingreso | components/cuenta/FormularioLogin.tsx: leído | Campos centrados con icono, ver clave y recuperación | Nada relevante |
| Acceso rápido | components/cuenta/AccesoRapido.tsx: leído | Tres roles, solo en desarrollo | Rellena de golpe, sin escritura animada |
| Pestañas | components/cuenta/Pestanas.astro: leído | Ingresar y Crear cuenta | Sin transición entre páginas |
| Mascota | components/cuenta/UliIngreso.tsx: leído | Tito sigue el cursor, cierra los ojos y se preocupa | Nada relevante |
| Clave nueva | components/cuenta/CampoClave.tsx: leído | Regla visible y la misma en la API | Nada relevante |

Las redes se editan desde Ajustes del panel y, si allí no se guardó nada, salen de `.env`.

## Panel (tramo 4)

Referencias de solo lectura; se leyó el código, no se levantaron.

| Pieza | Referencia leída | Qué tiene Hornada | Qué faltaba o sigue distinto | Commit |
|---|---|---|---|---|
| Menú y cabecera | CrucePass/backend/panel/src/App.jsx: leído | Categorías plegables con descripción y contadores, reducción a iconos con memoria, tarjeta de usuario con salida, Ctrl K, avisos, fecha y perfil | Sin enlaces rápidos en la cabecera; estilos CSS de la referencia no leídos | 662f9d6 |
| Encabezado | CrucePass components/CabeceraPagina.jsx: leído | Migas, icono, etiqueta, título resaltado, texto y acciones | Nada relevante | 3c703e9 |
| Paginación | CrucePass components/PiePagina.jsx: leído | Resumen, páginas y filas por página, en el servidor | Nada relevante | abe7024 |
| Filtros, pestañas y tabla | CrucePass pages/Usuarios.jsx, blocks.jsx e icons.jsx: leídos | Cifras, filtros, pestañas con conteo, tabla con icono por columna | Estilos CSS no leídos | d0204db |
| Modal de dos columnas | LaBoutique PanelLateralModal.jsx: leído | Panel de color con dato destacado y contenido sin repetir | Sin fotografías ni lista en el panel de color | eaa6873 |
| Confirmaciones | LaBoutique Modales/ModalConfirmacion.jsx: leído | Confirmación propia en dos columnas | Nada relevante | 7c7acf4 |
| Formularios y filtros avanzados | ModalGestion.jsx, ModalFiltrosAvanzados.jsx, DetalleClienteModal.jsx y ModalClienteForm.jsx: leídos | Formulario con foco en el primer campo, editar desde el detalle, contador, chips y reinicio | El detalle no lleva listas relacionadas ni acciones de contacto | 9e2df93 |
| Segunda referencia | VOLTRA Modal, RowActions, ConfirmDialog, ConfirmProvider, PageHero y SummaryCards (.tsx): leídos | Modal de dos columnas, acciones por fila, confirmación propia, encabezado y cifras | Las cifras de cada módulo no son enlaces ni llevan anillo de porcentaje | |

## Idea propia

«Pregúntale al maestro»: se elige un muro y una forma, y la misma heurística del piloto marca la jugada y muestra
hiladas, huecos, altura y desnivel resultantes. Además, el piloto juega en vivo en la entrada.

## Configuración

Redes, WhatsApp y correo salen de las variables de `.env.example`. Lo vacío no se muestra. No se inventó ninguna
cuenta ni número. Las capturas de comprobación con redes usaron valores falsos pasados por consola, no versionados.

## Pendiente o no comprobado

- Textos legales genéricos: necesitan revisión legal.
- El servicio de MySQL del CI no se ha ejecutado en GitHub (no se ha subido nada).
- En teléfono, Tito puede tapar contenido si se está quieto o subiendo a media página.
- No se probó en teléfonos reales, con lector de pantalla ni con Lighthouse.
- Tema «noche» y sin conexión (service worker) sin comprobar en este tramo.

## Ronda visual de la obra

Referencia: LibroDesk, **solo sus capturas** `docs/capturas/inicio.jpg` y `resumen.jpg`; su código no se abrió, así que
ninguna fila cuenta como «leído». HagamosTech, CrucePass y LaBoutique no se volvieron a abrir en esta ronda.

| Pieza | Qué tiene Hornada ahora | Sigue distinto de LibroDesk | Comprobado en navegador |
|---|---|---|---|
| Cabecera y menús | Logo en boca de horno, cornisa de ladrillo, desplegables con pared y losetas | Sin buscador visible como campo | Escritorio y teléfono |
| Pie | Silueta de obra, cornisa, columnas en bloque | Sin mapa ni horario | Escritorio |
| Buscador, chat y ventanas | Marco de horno, pared de ladrillo, burbujas sobre el muro | WhatsApp sin número configurado: no se vio | Buscador y chat; WhatsApp no |
| Botones flotantes en teléfono | Sin globo y se apartan al bajar | Pueden tapar contenido mientras se está quieto o subiendo | 390 px |
| Panel: tablas | Avatar con iniciales, miniatura por modo, hiladas y pastillas | Sin miniaturas de fotos | Marcas y jugadores |
| Panel: gráficos | Actividad de 14 días y reparto por modo, con vista de tabla | Sin anillo ni minigráficas en las cifras | Escritorio y teléfono |
| Modales | Crear, editar, borrar (jugadores y sellos) y ver | El reto diario no se creó ni se borró | Sí |
| Temas y movimiento | `cal`, `noche` y movimiento reducido | Lo único invisible con movimiento reducido es el humo, que es decorativo | Sí |
| Funciones nuevas | Reto superado, tarjeta, enlace, esmalte, sombrero e insertable | Sin sincronizar con la cuenta | Sí |
