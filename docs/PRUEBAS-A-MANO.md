# Pruebas a mano

Lo que no se puede comprobar desde el navegador de pruebas automáticas. Se marca con una X al probarlo.

## Ya comprobado en Chrome (sin móvil real)

- [x] Menú Jugar → Estilo → Modo y volver con Escape
- [x] 8 combinaciones de estilo y modo, con 3000 pasos de juego aleatorio cada una y skins distintas
- [x] Pasar niveles: cambia el mapa cada dos niveles y el tamaño del lienzo
- [x] Desbloqueos por nivel y desafíos; Relajado no desbloquea
- [x] Opciones: flechas táctiles, sensibilidad al deslizar, vibración y borrar progreso en dos pulsaciones
- [x] Los 3 sonidos cargan (`pacmanchomp`, `pacmandeath`, `pacmanvictory`)
- [x] Móvil simulado (390 px): menú, skins y partida

## Para probar en un móvil real

- [ ] Deslizar el dedo cambia la dirección sin que la página se desplace
- [ ] Flechas táctiles: se ven, responden y se pueden ocultar en Opciones
- [ ] Sensibilidad Baja / Media / Alta se nota al deslizar
- [ ] Vibración al perder una vida y al comer un fantasma (solo Android; Opciones la desactiva)
- [ ] Mapa arcade en vertical: ¿se ve demasiado pequeño?

## Para probar en el ordenador

- [ ] Sonido arcade: melodía al empezar, waka-waka al comer, sirena de fondo, cambio al comer una bola grande, fantasma, fruta, muerte y victoria
- [ ] Volumen y Silenciar en Opciones
- [ ] Pantalla completa: entrar y salir (también con Escape)
- [ ] Comer fantasma y fruta jugando de verdad
- [ ] Una partida larga (10 minutos) con fantasmas persiguiendo: ¿se nota justa la dificultad?
- [ ] Skins: ver las tarjetas animadas al abrir la pantalla de skins
- [ ] 2 jugadores (por turnos y a la vez): jugar de verdad un rato con otra persona; a la vez, que las teclas J1 y J2 no estorben; que el cambio de turno se entienda y que el marcador J1 / J2 se vea bien en el móvil
- [ ] Instalar la app desde el botón de Opciones (Android) o con Compartir (iPhone) y abrirla sin conexión
- [ ] Estadísticas: que salgan los avisos de logro y no tapen la partida
