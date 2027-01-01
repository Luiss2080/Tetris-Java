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
| Chat | chat/AsistenteChat.jsx y chat/components (10 archivos): leídos | Tito con mirada, saludo, insignia, temas, guía con resumen editable, memoria y reinicio | Entiende por palabras clave; el motor de lenguaje de Niko (chat/data, chat/hooks) no se leyó | 9a8485b |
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

Las redes se configuran en `.env`; editarlas desde Ajustes queda para el panel. Panel, tablas de gestión y modales
(CrucePass, LaBoutique, VOLTRA) no se han hecho ni leído en este tramo.

## Idea propia

«Pregúntale al maestro»: se elige un muro y una forma, y la misma heurística del piloto marca la jugada y muestra
hiladas, huecos, altura y desnivel resultantes. Además, el piloto juega en vivo en la entrada.

## Configuración

Redes, WhatsApp y correo salen de las variables de `.env.example`. Lo vacío no se muestra. No se inventó ninguna
cuenta ni número. Las capturas de comprobación con redes usaron valores falsos pasados por consola, no versionados.

## Pendiente o no comprobado

- Textos legales genéricos: necesitan revisión legal.
- No se probó en teléfonos reales, con lector de pantalla ni con Lighthouse.
- Tema «noche» y sin conexión (service worker) sin comprobar en este tramo.
