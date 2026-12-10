---
type: Decisiones
title: Decisiones de diseño
description: Qué se decidió, por qué y si sigue vigente.
timestamp: 2026-10-28
---

# Decisiones

## D-01 Node.js y Express

- **Qué se decidió:** el backend usa Node.js con Express.
- **Por qué:** según el [README](../README.md#tecnologías-elegidas), es un solo lenguaje en el servidor y en el cliente, el mismo que usa el material del curso, y Express es un framework mínimo y muy extendido para construir la API y servir el frontend desde el mismo origen.
- **Estado:** vigente.

## D-02 JavaScript nativo en el cliente, en dos módulos

- **Qué se decidió:** el cliente usa módulos ES sin framework, separados en interfaz y cliente de comunicación.
- **Por qué:** según el [README](../README.md#tecnologías-elegidas), así la interfaz y el cliente de comunicación son dos módulos separados sin necesidad de un framework.
- **Estado:** vigente. Introducida en el [PR #7](https://github.com/rafamartinez21/procesos-saas/pull/7).

## D-03 scrypt para las contraseñas

- **Qué se decidió:** las contraseñas se guardan con un hash scrypt (del módulo `crypto` de Node) y una sal aleatoria.
- **Por qué:** según el [README](../README.md#tecnologías-elegidas), es una función de hash pensada para contraseñas, lenta y con sal aleatoria, incluida en Node, así que no añade dependencias.
- **Estado:** vigente.

## D-04 Sesión en el servidor con una cookie `HttpOnly`

- **Qué se decidió:** el navegador solo guarda un identificador aleatorio en una cookie `HttpOnly`, `SameSite=Lax` y `Secure` en HTTPS; los datos de la sesión viven en el servidor.
- **Por qué:** según el [README](../README.md#tecnologías-elegidas), cerrar sesión la invalida de verdad. Según el [README](../README.md#seguridad-resumen), la página no puede leer la cookie.
- **Estado:** vigente.

## D-05 Sesiones en memoria

- **Qué se decidió:** en el hito 2, las sesiones se guardaban en un `Map` en memoria ([PR #6](https://github.com/rafamartinez21/procesos-saas/pull/6)).
- **Por qué:** el apartado 10 de la especificación pide para el hito 2 que "los datos siguen en memoria" y deja la base de datos para el hito 3. Empecé por lo más simple para tener el inicio de sesión funcionando y probado, y diseñé `Sesiones` con una interfaz que luego pude reimplementar sobre MongoDB sin tocar la API.
- **Estado:** sustituida por D-06 en producción. La versión en memoria se sigue usando en desarrollo y en las pruebas.

## D-06 Sesiones en MongoDB

- **Qué se decidió:** las sesiones se guardan en la colección `sesiones`, con un índice TTL que borra las caducadas ([PR #10](https://github.com/rafamartinez21/procesos-saas/pull/10)).
- **Por qué:** según el commit `a3e8495`, para que sobrevivan a reinicios. Según el comentario de [servidor/sesiones-mongo.js](../servidor/sesiones-mongo.js), también para que funcionen aunque Cloud Run arranque varias instancias.
- **Estado:** vigente.

## D-07 El CAD se inyecta en la lógica

- **Qué se decidió:** `Sistema` recibe la capa de acceso a datos por parámetro (`new Sistema(cad)`), y los dos CAD tienen la misma interfaz.
- **Por qué:** según el [README](../README.md#arquitectura), así pasar de memoria a base de datos no obliga a tocar la lógica. En el hito 3, `modelo.js` no cambió al añadir MongoDB ([PR #9](https://github.com/rafamartinez21/procesos-saas/pull/9)).
- **Estado:** vigente.

## D-08 MongoDB Atlas como base de datos

- **Qué se decidió:** se usa MongoDB Atlas (cluster gratuito M0 en Google Cloud) con el driver `mongodb` y un índice único sobre `email`.
- **Por qué:** según el [README](../README.md#tecnologías-elegidas), es una base de datos real con capa gratuita en la misma región que Cloud Run; el modelo de documentos encaja con un usuario por documento, y los índices únicos evitan emails duplicados.
- **Estado:** vigente.

## D-09 Primer administrador desde variables de entorno

- **Qué se decidió:** al arrancar, el servidor crea el administrador con `ADMIN_EMAIL` y `ADMIN_PASSWORD` si no existe.
- **Por qué:** según el [README](../README.md#acceso-como-administrador-para-la-revisión), no existe ningún endpoint para hacerse administrador, así que nadie puede autopromocionarse desde fuera.
- **Estado:** vigente.

## D-10 Confirmación automática provisional (`AUTO_CONFIRMAR`)

- **Qué se decidió:** en los hitos 2 y 3, con `AUTO_CONFIRMAR=true` las cuentas nuevas quedaban confirmadas al registrarse.
- **Por qué:** el README del hito 2 la describía como provisional hasta la confirmación por correo, y el comentario de `Sistema` en `modelo.js` de entonces, como una forma de poder probar el inicio de sesión mientras tanto ([PR #5](https://github.com/rafamartinez21/procesos-saas/pull/5)).
- **Estado:** sustituida por D-11.

## D-11 Confirmación de cuenta con un enlace escrito en el log

- **Qué se decidió:** el registro deja la cuenta pendiente y genera un token de un solo uso (se guarda su hash y caduca a las 24 h). El enlace `/api/confirmar` se escribe en el log en lugar de enviarse por correo. La lógica recibe `enviarConfirmacion` desde `index.js` ([PR #13](https://github.com/rafamartinez21/procesos-saas/pull/13)).
- **Por qué:** según el commit `142225c`, la lógica no sabe cómo se entrega el enlace. La confirmación por correo corresponde al hito 4, que no entraba en este sprint; escribir el enlace en el log me permitió implementar y probar todo el flujo (cuenta pendiente, token de un solo uso, caducidad y activación) sin depender todavía de un servicio externo. Pasar a correo real solo exige cambiar `enviarConfirmacion`.
- **Estado:** sustituida por D-16 en producción (el enlace en el log se mantiene solo cuando no hay proveedor de correo configurado, en desarrollo).

## D-12 Pruebas con `node:test` y `mongodb-memory-server`

- **Qué se decidió:** las pruebas usan el framework integrado en Node. MongoDB se prueba con un servidor temporal en local.
- **Por qué:** según el [README](../README.md#tecnologías-elegidas), `node:test` no añade dependencias y se ejecuta con un único comando, y `mongodb-memory-server` permite probar con una base de datos de verdad sin tocar Atlas ni necesitar secretos.
- **Estado:** vigente.

## D-13 GitHub Actions para la CI y Cloud Run para el despliegue

- **Qué se decidió:** la CI se hace con GitHub Actions. El despliegue va a Google Cloud Run mediante un activador de Cloud Build.
- **Por qué:** según el [README](../README.md#tecnologías-elegidas), GitHub Actions es CI integrada en el repositorio sin servicios externos, y Cloud Run permite un despliegue sencillo desde el repositorio, con capa gratuita y URL pública con HTTPS.
- **Estado:** vigente.

## D-14 Registro de actividad en JSON por la salida estándar

- **Qué se decidió:** el log escribe una línea JSON por evento, con el campo `severity`. Nunca incluye contraseñas, hashes ni cookies.
- **Por qué:** según el [README](../README.md#tecnologías-elegidas), Cloud Run lo envía a Cloud Logging, que puede filtrar por nivel sin añadir librerías.
- **Estado:** vigente.

## D-15 Mismo error para usuario inexistente y contraseña incorrecta

- **Qué se decidió:** el inicio de sesión devuelve `CREDENCIALES_INVALIDAS` en los dos casos. Si el usuario no existe, verifica contra un hash falso.
- **Por qué:** según el comentario de `iniciarSesion` en [servidor/modelo.js](../servidor/modelo.js), para no revelar qué emails están registrados.
- **Estado:** vigente. Revisada el 2026-12-07 por la issue #55 (Elena), que pedía decir «no existe ninguna cuenta con ese correo». Se mantiene el mismo mensaje en los dos casos, porque si no el inicio de sesión serviría para comprobar uno a uno qué correos están registrados, y además va contra el hash falso que iguala los tiempos. Lo que sí se cambió es el texto: ahora orienta a quien no recuerda si se registró a probar el registro, que ya avisa si el email está en uso (`EMAIL_EN_USO`). El registro sí revela que un email existe; queda anotado como límite conocido. En la revisión del PR #56, AAGS21 vio que con una cuenta de Google (sin contraseña) el login respondía al instante, sin pasar por scrypt; ahora también se compara contra el hash falso, cuya contraseña es aleatoria, y una cuenta sin hash propio nunca entra por contraseña.

## D-16 Brevo para enviar el correo de confirmación

- **Qué se decidió:** el enlace de confirmación se envía por correo con la API transaccional de Brevo. La lógica sigue recibiendo `enviarConfirmacion`; el cliente de Brevo se crea en `index.js` y se inyecta.
- **Por qué:** tiene capa gratuita (300 correos al día), se usa por API HTTPS (los proveedores cloud suelen bloquear el SMTP directo, apartado 9 de la especificación) y permite enviar a cualquier destinatario verificando solo el remitente, sin dominio propio.
- **Estado:** vigente.

## D-17 Google como proveedor de OAuth

- **Qué se decidió:** el inicio de sesión externo se hace con Google (OAuth 2.0 / OpenID Connect, flujo de código de autorización). El cliente de Google es un servicio externo que se crea en `index.js` y se inyecta en la API; la lógica solo recibe el perfil (email, nombre y si el email está verificado).
- **Por qué:** es el proveedor que usa el material del curso y el proyecto ya está en Google Cloud, donde se registra el cliente OAuth con las URL de retorno de localhost y de la URL pública.
- **Estado:** vigente.

## D-18 Un email con cuenta local no puede entrar con Google

- **Qué se decidió:** si alguien entra con Google y ya existe una cuenta local (con contraseña) con ese email, se rechaza el acceso y se le pide que inicie sesión con su contraseña. Una cuenta creada con Google queda activa directamente, porque Google ya verifica el email.
- **Por qué:** evita que la cuenta local quede vinculada a un acceso que su dueño no ha autorizado y mantiene un solo método de acceso por cuenta.
- **Estado:** vigente.


## D-19 Socket.IO para la comunicación en tiempo real

- **Qué se decidió:** las partidas usan Socket.IO sobre el mismo servidor HTTP de Express (mismo origen). La API REST sigue para usuarios y sesiones.
- **Por qué:** es la librería que usa el material del curso (Sprint 3, "gestionar partidas con WebSockets"), funciona en Cloud Run, que admite WebSockets, y aporta salas (`rooms`) y reconexión automática sin código propio.
- **Estado:** vigente.

## D-20 El servidor es la única autoridad del juego

- **Qué se decidió:** las reglas del juego (turnos, daño, eficacias, ganador) están en la capa de lógica (`servidor/juego/`), sin dependencias de Socket.IO ni de HTTP. La capa de tiempo real solo traduce eventos a llamadas a la lógica y difunde el estado resultante. El cliente envía intenciones, nunca resultados.
- **Por qué:** impide hacer trampas desde el navegador y permite probar el juego entero con pruebas unitarias, igual que la lógica de usuarios. El azar se inyecta (función `aleatorio`) para que las pruebas sean deterministas.
- **Estado:** vigente.

## D-21 Partidas en curso en memoria; resultados en MongoDB

- **Qué se decidió:** las partidas abiertas y en curso se guardan en memoria del servidor. Solo el resultado de cada partida terminada se guarda en MongoDB (hito 7).
- **Por qué:** una partida dura minutos y cambia en cada turno; guardarla en la base de datos en cada acción añade latencia sin beneficio. Consecuencia: el servicio de Cloud Run debe ejecutarse con una sola instancia para que los dos jugadores lleguen al mismo proceso. Por verificar: número máximo de instancias igual a 1 en la configuración de Cloud Run.
- **Estado:** vigente.

## D-22 El catálogo de criaturas es código, no datos de la base de datos

- **Qué se decidió:** las criaturas, sus movimientos y la tabla de eficacias están en [servidor/juego/criaturas.js](../servidor/juego/criaturas.js). El cliente las pide con `GET /api/criaturas`.
- **Por qué:** son reglas del juego, no datos de los usuarios: cambian con una versión del código, se revisan en un pull request y las pruebas comprueban su equilibrio (dos criaturas por elemento, estadísticas que suman 280, cada elemento eficaz contra dos y débil contra dos). En la base de datos no tendrían esas comprobaciones.
- **Estado:** vigente.

## D-23 Turnos simultáneos y cambios antes que ataques

- **Qué se decidió:** en cada turno los dos jugadores eligen su acción en secreto y el turno se resuelve cuando los dos han elegido. Primero se hacen los cambios de criatura y después los ataques, de la criatura más rápida a la más lenta (empate al azar). Si cae una criatura, su dueño saca otra antes del siguiente turno. Si los dos se quedan sin criaturas a la vez, es empate.
- **Por qué:** con turnos alternos el segundo jugador vería la acción del primero y tendría ventaja. Elegir a la vez obliga a anticiparse al rival y, como el servidor no revela la acción elegida hasta resolver (RNF-10), nadie puede aprovecharse de ella.
- **Estado:** vigente.

## D-24 Puntuación ELO para el ranking

- **Qué se decidió:** cada jugador empieza con 1000 puntos. Tras cada partida, los dos jugadores cambian su puntuación con la fórmula ELO y factor K = 32: ganar a alguien mejor da muchos puntos y ganar a alguien peor, pocos. Abandonar cuenta como derrota y un empate entre iguales no cambia nada. La puntuación y el resultado se guardan en el momento en que termina el combate.
- **Por qué:** un ranking por número de victorias premia a quien más juega, no a quien mejor juega. ELO es un sistema conocido, se calcula con una fórmula corta que se prueba con valores exactos y no necesita datos adicionales.
- **Estado:** vigente.

## D-25 La máquina juega con la misma información que un jugador y no puntúa

- **Qué se decidió:** el rival máquina decide solo a partir de `Combate.vista`, la misma vista que recibe un jugador humano: no conoce la acción elegida ni el banquillo de su rival. Actúa en el servidor en cuanto le toca. Las partidas contra la máquina no se guardan en el historial ni cambian el ELO.
- **Por qué:** si la máquina viera el estado completo haría trampas, y usar la vista demuestra que la vista basta para jugar. Si contaran para el ranking, se podría subir el ELO jugando contra la máquina en lugar de contra personas.
- **Estado:** vigente.

## D-26 El espectador ve lo mismo de los dos jugadores y solo lee el chat

- **Qué se decidió:** el espectador ve de cada jugador la criatura en combate, cuántas le quedan y si ya ha elegido su acción, pero nunca el banquillo ni la acción elegida. Puede leer el chat, pero no escribir. Se le avisa desde una sala de Socket.IO distinta de la de los jugadores.
- **Por qué:** si viera la acción o el banquillo podría chivárselo al rival por otro canal. La sala aparte garantiza que nunca recibe por error la vista privada de un jugador, y una prueba lo comprueba. Que el chat sea de solo lectura evita que el público moleste a los jugadores.
- **Estado:** vigente.

## D-27 Los retratos de las criaturas se dibujan con SVG desde el código

- **Qué se decidió:** cada criatura tiene un retrato SVG construido en el cliente con figuras simples ([cliente/retratos.js](../cliente/retratos.js)), con la paleta de su elemento. No hay archivos de imagen. El retrato del rival se dibuja en espejo para que las dos criaturas se miren.
- **Por qué:** los dibujos son originales y no dependen de imágenes de terceros. Pesan unos pocos kilobytes, se ven nítidos a cualquier tamaño y se pueden animar con CSS. Como el catálogo también está en el código (D-22), una prueba comprueba que ninguna criatura se queda sin retrato.
- **Estado:** vigente.

## D-28 El juego tiene su propio tema oscuro y no sigue el modo claro del sistema

- **Qué se decidió:** toda la interfaz usa una identidad visual propia de Aetheria (noche estrellada, oro y éter) definida con variables CSS en [cliente/estilos.css](../cliente/estilos.css). Ya no cambia con el modo claro u oscuro del sistema. Las fuentes Cinzel e Inter se cargan de Google Fonts; si no cargan, se usan las del sistema. Las animaciones decorativas se desactivan si el sistema pide reducir el movimiento.
- **Por qué:** un juego necesita una ambientación coherente, y mantener dos temas dobla el trabajo de diseño de cada pantalla. El contraste del texto sobre el fondo oscuro se mantiene alto. Las fuentes son la única dependencia externa del cliente y no afectan al funcionamiento.
- **Estado:** vigente.

## D-29 El servidor manda en cada evento lo necesario para animarlo; el cliente solo reproduce

- **Qué se decidió:** los eventos del turno llevan los datos para dibujarlos paso a paso: el ataque lleva el elemento del movimiento y los PS que le quedan al objetivo, el cambio lleva la criatura que entra con sus PS, y la quemadura y el drenaje llevan los PS resultantes. La vista del jugador incluye la eficacia de cada movimiento contra la criatura del rival, y la del espectador marca a qué jugador (`lado` 0 o 1) se refiere cada evento. En el cliente, la arena ([cliente/arena.js](../cliente/arena.js)) se conserva mientras dura el combate y reproduce cada turno nuevo en orden; los botones aparecen al terminar la reproducción, y al final se coloca todo exactamente como dice la última vista.
- **Por qué:** así el cliente no tiene que recalcular daño ni eficacias, que son reglas del servidor (D-20); solo traduce datos a movimiento. Comparar la vista anterior con la nueva no bastaría para saber el orden de lo ocurrido. Mantener la arena entre redibujados evita que una actualización de la lista de partidas corte una animación.
- **Estado:** vigente.

## D-30 Movimientos de apoyo con etapas de -2 a +2 que se pierden al cambiar

- **Qué se decidió:** seis movimientos de apoyo sin daño (Concentración, Escudo de roca, Viento de cola, Rugido, Nube de esporas y Marea curativa) sustituyen al movimiento redundante de las seis criaturas lentas y resistentes. Las etapas de ataque, defensa y velocidad van de -2 a +2 (+1 = x1,5, +2 = x2, -1 = x0,67, -2 = x0,5) y se pierden cuando la criatura sale del combate. Las etapas son públicas: las ven el rival y los espectadores, como el estado alterado. Los movimientos de subir son para uno mismo y los de bajar, para el rival.
- **Por qué:** con solo ataques, la mejor jugada era siempre el movimiento más eficaz. Las etapas premian preparar el golpe y castigan quedarse demasiado tiempo, porque cambiar de criatura las borra. Dárselos a las criaturas lentas compensa que casi siempre atacan después. El tope de ±2 evita combates que se decidan solo acumulando etapas.
- **Estado:** vigente.

## D-31 Los plazos viven en la lógica con un reloj inyectado y el tiempo real solo los revisa

- **Qué se decidió:** `Salas` guarda para cada partida el momento en que vence la decisión actual (60 s para elegir equipo y 45 s por turno) y lo reinicia cada vez que se abre una decisión nueva. `Salas.vencerPlazos()` decide por quien falta con la misma lógica que el Autómata (D-25) y cuenta sus ausencias seguidas; a la tercera, ese jugador pierde con el motivo `inactividad`, que cuenta para el ELO como un abandono. Decidir a tiempo pone las ausencias a cero. La capa de tiempo real llama a `vencerPlazos` cada segundo y avisa a los jugadores de las partidas que han cambiado. La vista de cada jugador lleva el tiempo que le queda (`plazoMs`) solo cuando le toca decidir.
- **Por qué:** sin plazo, un jugador podía dejar el combate parado para siempre y su rival solo podía rendirse. Con el reloj inyectado (`ahora`), las pruebas adelantan el tiempo sin esperar. El cliente recibe los milisegundos que quedan y no una hora absoluta, así que no le afecta que su reloj vaya adelantado o atrasado. Como las partidas viven en memoria en una sola instancia (D-21), un temporizador por servidor basta.
- **Estado:** vigente.

## D-32 Los aspectos de las criaturas son solo de aspecto y todos están disponibles

- **Qué se decidió:** cada criatura puede llevar uno de tres aspectos (normal, astral o sombra). Solo cambian el dibujo: mismas estadísticas y movimientos. El jugador elige el aspecto de cada criatura al elegir equipo; el servidor comprueba que exista y lo guarda en la instancia de la criatura, así que lo ven el rival y el público. Los tres están disponibles para todos desde el principio. El aspecto preferido de cada criatura se recuerda en el navegador (`localStorage`) como comodidad: el que cuenta es el que se envía con el equipo. Los aspectos se dibujan con filtros SVG sobre el mismo dibujo (giro de color y halo para el astral; tonos medios oscurecidos, tinte violeta y aura para el de sombra) más adornos propios (estrellas y humo).
- **Por qué:** personalizar el equipo da identidad sin tocar el equilibrio del combate. Desbloquearlos con victorias obligaría a guardar inventario por usuario y a decidir reglas de progreso que no se han pedido. Con filtros no hay que dibujar 36 criaturas: un dibujo y tres tratamientos. Si el servidor no validara el aspecto, un cliente podría mandar cualquier texto al rival.
- **Estado:** vigente.

## D-33 Los efectos se pintan en un canvas y el servidor elige el paraje sin azar

- **Qué se decidió:** las partículas (ambiente del paraje, proyectiles, estallidos, estados) se pintan en un `<canvas>` encima del escenario con `requestAnimationFrame` ([cliente/efectos.js](../cliente/efectos.js)); los parajes y las criaturas siguen siendo SVG. Cada proyectil se da por llegado aunque el canvas deje de pintarse (pestaña en segundo plano), para que la reproducción del turno nunca se quede esperando. Sin animaciones si el sistema pide reducir el movimiento. El paraje lo decide el servidor al empezar la fase de combate a partir de las dos criaturas que abren (`escenarioPara`) y viaja en las vistas.
- **Por qué:** cientos de partículas como nodos del DOM serían lentas; en un canvas cuestan poco. El paraje tiene que ser el mismo para los dos jugadores y el público, y no cambiar al recargar, así que no puede elegirlo cada cliente. No se usa el generador de azar del combate para no cambiar la secuencia de números de la que dependen las pruebas de daño y estados.
- **Estado:** vigente.

## D-34 Google One Tap con verificación del token en el servidor

- **Qué se decidió:** además del botón «Entrar con Google» (redirección, D-17), la pantalla de acceso ofrece Google One Tap. La librería de Google (`accounts.google.com/gsi/client`) se carga solo en esa pantalla y solo si el servidor tiene Google configurado (`GET /api/auth/google/one-tap` da el id de cliente, que es público). Google entrega al navegador un token de identidad; el cliente lo envía a `POST /api/auth/google/one-tap` y el servidor lo comprueba con el endpoint `tokeninfo` de Google (firma y caducidad) y además exige `aud` igual a nuestro id de cliente, `iss` de Google y email verificado. Después decide la misma lógica que en el otro flujo (`iniciarSesionExterna`, D-18) y se crea la sesión con la cookie `HttpOnly` de siempre.
- **Por qué:** el tutorial del curso lo incluye en el Sprint 2 (apartado 2.4) y ahorra un paso al usuario que ya tiene sesión en Google. Validar el token en el servidor es imprescindible: el navegador podría enviar cualquier cosa. Usar `tokeninfo` evita añadir una dependencia para comprobar firmas JWT; a cambio hace una petición a Google por inicio de sesión, que es suficiente para este proyecto. No se usa passport, igual que en D-17.
- **Estado:** vigente. Requiere que la URL pública esté en «Orígenes autorizados de JavaScript» del cliente OAuth en Google Cloud; si no lo está, Google no muestra One Tap y queda el botón de siempre.

## D-35 Sin JWT propio ni inicio de sesión automático al confirmar la cuenta

- **Qué se decidió:** las rutas protegidas se siguen protegiendo con la sesión en el servidor y la cookie `HttpOnly` (D-04) y el middleware `exigirSesion`; la aplicación no emite tokens JWT propios. Al confirmar la cuenta desde el enlace del correo (`GET /api/confirmar`), la página vuelve a la pantalla de acceso con el aviso de cuenta confirmada y el usuario inicia sesión con su contraseña; no se abre la sesión automáticamente.
- **Por qué:** el tutorial del Sprint 2 propone JWT como mejora opcional (apartado 2.10); su objetivo, que solo un usuario con sesión use las rutas protegidas, ya se cumple con la sesión en el servidor, que además se puede invalidar al salir (un JWT sigue siendo válido hasta que caduca). No abrir la sesión desde el enlace evita que quien tenga acceso al correo, o a un enlace reenviado, entre en la cuenta sin conocer la contraseña; el enlace sigue siendo de un solo uso (D-16).
- **Estado:** vigente. Revisión del Sprint 2 contra el tutorial (apartados 2.1 a 2.10) hecha el 2026-11-17.


## D-36 Cabeceras de seguridad propias, sin helmet, y Referrer-Policy compatible con One Tap

- **Qué se decidió:** el servidor deja de anunciar Express (`X-Powered-By` desactivado) y todas las respuestas llevan `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` y `Referrer-Policy: strict-origin-when-cross-origin`, puestas con un middleware de tres líneas en `servidor/api.js` y comprobadas en `spec/api.test.js`. Lo propuso Ana (anitathecheetah) en la issue #51 y el PR #52.
- **Por qué:** son cabeceras baratas que cierran el *clickjacking* y el *MIME sniffing* sin cambiar nada de la aplicación. No se añade `helmet` porque para tres cabeceras no compensa otra dependencia. En la revisión se cambió `Referrer-Policy: same-origin`, la propuesta inicial, por `strict-origin-when-cross-origin`: con `same-origin` el navegador no envía el origen a `accounts.google.com`, y Google recomienda la otra para Sign in with Google / One Tap (D-34). Esa política solo envía el origen, nunca la ruta.
- **Estado:** vigente. Una `Content-Security-Policy` queda pendiente: la pantalla de acceso carga el script de Google y habría que probar bien qué orígenes permitir.

## D-37 El último equipo se recuerda en el navegador, igual que los aspectos

- **Qué se decidió:** al elegir equipo, la selección empieza con las tres criaturas del último equipo que el servidor aceptó, en el mismo orden; se guarda en `localStorage` (`aetheria.equipo`) con [cliente/equipo-recordado.js](../cliente/equipo-recordado.js) solo después de que el servidor responda bien a `combate:equipo`. Al cargarlo se quitan las criaturas que ya no estén en el catálogo. La bandeja avisa «Equipo anterior cargado» y un botón «Vaciar» deja la selección vacía. Lo propuso 777alvertooo en la issue [#59](https://github.com/rafamartinez21/procesos-saas/issues/59).
- **Por qué:** en partidas seguidas, sobre todo en la revancha, se repite casi siempre el mismo equipo y elegirlo a mano con el plazo de 60 s (D-31) corta el ritmo. Es el mismo criterio que el aspecto preferido (D-32): comodidad de este navegador, no estado de la partida ni dato de la cuenta. El servidor valida el equipo igual que antes, así que lo guardado no puede saltarse ninguna regla.
- **Estado:** vigente. No se guarda en la cuenta: en otro navegador se empieza con la selección vacía.
