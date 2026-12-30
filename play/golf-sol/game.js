
(function () {
'use strict';
if (typeof THREE === 'undefined') { // ohne 3D-Bibliothek ehrlich Bescheid geben statt still zu scheitern
  document.getElementById('mode-info').textContent = 'Die 3D-Bibliothek konnte nicht geladen werden. Bitte die Internetverbindung prüfen und die Seite neu laden.';
  document.getElementById('b-start').disabled = true; return;
}
// ===================================================================
// lang.js : Sprachen. Deutsch steht im Code, Englisch und Spanisch hier. Lg('Text {0}', wert) liefert die gewählte Sprache.
// ===================================================================
const LANGS = { de: 'Deutsch', en: 'English', es: 'Español' }, LOCALE = { de: 'de-DE', en: 'en-GB', es: 'es-ES' };
const WORDS = {
  // Menü
  'Spielansicht': ['Game view', 'Vista del juego'], 'Hauptmenü': ['Main menu', 'Menú principal'], 'Sprache': ['Language', 'Idioma'],
  'Ruhiges Golf ohne Hektik: eine Runde auf Bandama oder Lahinch, Bälle schlagen auf der Range, kurzes Spiel oder Minigolf.': ['Golf at an easy pace: a round at Bandama or Lahinch, hitting balls on the range, a short game or minigolf.', 'Golf con calma: una vuelta en Bandama o Lahinch, bolas en el campo de prácticas, juego corto o minigolf.'],
  'Spielart': ['Game', 'Modalidad'], 'Platzrunde': ['Round of golf', 'Vuelta al campo'], 'bis 18 Loch': ['up to 18 holes', 'hasta 18 hoyos'], 'Range': ['Range', 'Prácticas'], 'frei üben': ['free practice', 'práctica libre'],
  '9 kurze Bahnen': ['9 short holes', '9 hoyos cortos'], 'Minigolf': ['Minigolf', 'Minigolf'], '18 Bahnen': ['18 lanes', '18 pistas'], 'Pitch & Putt': ['Pitch & Putt', 'Pitch & Putt'],
  'Platz': ['Course', 'Campo'], 'Gran Canaria · Par 71 · 5.481 m': ['Gran Canaria · par 71 · 5,481 m', 'Gran Canaria · par 71 · 5.481 m'], 'Irland · Par 72 · 6.414 m': ['Ireland · par 72 · 6,414 m', 'Irlanda · par 72 · 6.414 m'],
  'Umfang': ['Length', 'Recorrido'], 'Alle Bahnen': ['All holes', 'Todos los hoyos'], 'Erste 9': ['Front 9', 'Primeros 9'], 'Zweite 9': ['Back 9', 'Segundos 9'], '3 Bahnen': ['3 holes', '3 hoyos'], 'Einzelne Bahn': ['Single hole', 'Un solo hoyo'], 'Start bei Bahn': ['Start at hole', 'Empezar en el hoyo'],
  'Spieler': ['Players', 'Jugadores'], 'Online': ['Online', 'En línea'], '1 bis 3 spielen am selben Gerät abwechselnd. Online spielt jeder an seinem eigenen Gerät, bis zu drei gegeneinander.': ['1 to 3 players take turns on the same device. Online, everyone plays on their own device, up to three against each other.', 'De 1 a 3 jugadores se turnan en el mismo dispositivo. En línea, cada uno juega en el suyo, hasta tres a la vez.'],
  'Weißer Ball': ['White ball', 'Bola blanca'], 'Gelber Ball': ['Yellow ball', 'Bola amarilla'], 'Oranger Ball': ['Orange ball', 'Bola naranja'], 'Dein Name': ['Your name', 'Tu nombre'], 'Golfer im gestreiften Polo': ['Golfer in a striped polo', 'Golfista con polo de rayas'], 'Golferin in Pink': ['Golfer in pink', 'Golfista de rosa'], 'Golfer mit Rautenmuster': ['Golfer in argyle', 'Golfista con rombos'],
  'Raum öffnen': ['Open a room', 'Abrir sala'], 'oder': ['or', 'o'], 'Code': ['Code', 'Código'], 'Raumcode': ['Room code', 'Código de sala'], 'Beitreten': ['Join', 'Entrar'], 'Link kopieren': ['Copy link', 'Copiar enlace'], 'Kopiert': ['Copied', 'Copiado'], 'Verlassen': ['Leave', 'Salir'],
  'Schwierigkeit, Grafik und Klang': ['Difficulty, graphics and sound', 'Dificultad, gráficos y sonido'], 'Schwierigkeit': ['Difficulty', 'Dificultad'], 'Leicht': ['Easy', 'Fácil'], 'Normal': ['Normal', 'Normal'], 'Profi': ['Pro', 'Profesional'],
  'Schlag': ['Swing', 'Golpe'], 'Durchziehen von Hand': ['Swing by hand', 'Swing a mano'], 'Bogen mit drei Klicks': ['Three-click arc', 'Arco de tres clics'], 'Grafik': ['Graphics', 'Gráficos'], 'Hoch': ['High', 'Alta'], 'Mittel': ['Medium', 'Media'], 'Niedrig': ['Low', 'Baja'],
  'Ruhige Musik': ['Calm music', 'Música tranquila'], 'Vögel, Wind und Meer': ['Birds, wind and sea', 'Pájaros, viento y mar'],
  'Bandama und Lahinch: Lage und Form der Bahnen, Grüns, Bunker, Wege, Häuser und Küste aus OpenStreetMap (© OpenStreetMap-Mitwirkende, ODbL), Gelände aus offenen Höhendaten (Terrain Tiles, 30 m Raster). Himmel, Böden, Pflanzen und Gegenstände: Fotos und Scans von Poly Haven und ambientCG (CC0). Golfer: Microsoft Rocketbox (MIT), Schwung aus der CMU Motion Capture Database. Bewuchs, Farben und Kleinrelief sind ergänzt. Golf Sol 3D ist ein eigenständiges Spiel ohne Verbindung zu den Clubs.': ['Bandama and Lahinch: position and shape of holes, greens, bunkers, paths, buildings and coast from OpenStreetMap (© OpenStreetMap contributors, ODbL), terrain from open elevation data (Terrain Tiles, 30 m grid). Sky, ground, plants and objects: photos and scans from Poly Haven and ambientCG (CC0). Golfers: Microsoft Rocketbox (MIT), swing from the CMU Motion Capture Database. Vegetation, colours and fine relief have been added. Golf Sol 3D is an independent game with no connection to the clubs.', 'Bandama y Lahinch: posición y forma de hoyos, greens, búnkeres, caminos, edificios y costa de OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), terreno a partir de datos abiertos de elevación (Terrain Tiles, malla de 30 m). Cielo, suelos, plantas y objetos: fotos y escaneos de Poly Haven y ambientCG (CC0). Golfistas: Microsoft Rocketbox (MIT), swing de la CMU Motion Capture Database. La vegetación, los colores y el microrrelieve son añadidos. Golf Sol 3D es un juego independiente, sin relación con los clubes.'],
  'Abschlag': ['Tee off', 'Jugar'], 'Runde starten': ['Start round', 'Empezar'],
  'Zählspiel über die Bahnen des gewählten Platzes. Wer am weitesten von der Fahne liegt, schlägt zuerst.': ['Stroke play over the holes of the chosen course. Whoever is furthest from the pin plays first.', 'Juego por golpes en los hoyos del campo elegido. Juega primero quien está más lejos de la bandera.'],
  'Alle Schläger, beliebig viele Bälle. Nach jedem Schlag siehst du Flugweite, Gesamtweite, Abweichung und Höhe.': ['All clubs, as many balls as you like. After each shot you see carry, total distance, offline distance and height.', 'Todos los palos y bolas sin límite. Tras cada golpe ves el vuelo, la distancia total, la desviación y la altura.'],
  'Neun kurze Bahnen zwischen 46 und 94 Metern. Nur Wedges, Chip und Putter.': ['Nine short holes between 46 and 94 metres. Wedges, chip and putter only.', 'Nueve hoyos cortos de entre 46 y 94 metros. Solo wedges, chip y putter.'],
  'Achtzehn Bahnen mit Banden, Hügeln, Windmühle und Pendel. Höchstens sechs Schläge je Bahn.': ['Eighteen lanes with banks, humps, a windmill and a pendulum. Six strokes at most per lane.', 'Dieciocho pistas con bandas, montículos, molino y péndulo. Seis golpes como máximo por pista.'],
  'Real Club de Golf de Las Palmas am Krater von Bandama. Bahnen, Grüns, Bunker und Gelände nach Karten- und Höhendaten.': ['Real Club de Golf de Las Palmas beside the Bandama crater. Holes, greens, bunkers and terrain follow map and elevation data.', 'Real Club de Golf de Las Palmas, junto a la caldera de Bandama. Hoyos, greens, búnkeres y terreno según mapas y datos de elevación.'],
  'Old Course von Lahinch an der Bucht von Liscannor. Bahnen, Grüns, Bunker, Küste und Ort nach Karten- und Höhendaten.': ['The Old Course at Lahinch on Liscannor Bay. Holes, greens, bunkers, coast and village follow map and elevation data.', 'El Old Course de Lahinch, en la bahía de Liscannor. Hoyos, greens, búnkeres, costa y pueblo según mapas y datos de elevación.'],
  // Anzeige
  'Wind': ['Wind', 'Viento'], 'Übersichtskarte der Bahn': ['Map of the hole', 'Mapa del hoyo'], 'Übersicht von oben (Taste V)': ['View from above (V key)', 'Vista desde arriba (tecla V)'], 'Übersicht': ['Overview', 'Desde arriba'], 'Ballsicht': ['Ball view', 'Vista de bola'], 'Scorekarte (Taste C)': ['Scorecard (C key)', 'Tarjeta (tecla C)'], 'Karte': ['Card', 'Tarjeta'], 'Pause (Esc)': ['Pause (Esc)', 'Pausa (Esc)'], 'Pause': ['Pause', 'Pausa'],
  'Längerer Schläger': ['Longer club', 'Palo más largo'], 'Kürzerer Schläger': ['Shorter club', 'Palo más corto'], 'Treffpunkt am Ball: seitlich für Kurven, unten für hohe, oben für flache Bälle': ['Contact point on the ball: sideways for curves, low for high shots, high for low shots', 'Punto de impacto en la bola: a los lados para curvas, abajo para bolas altas, arriba para bolas bajas'], 'Treffpunkt': ['Contact', 'Impacto'], 'gerade': ['straight', 'recto'], 'hoch': ['high', 'alta'], 'flach': ['low', 'baja'], 'Rechtskurve': ['curves right', 'curva a la derecha'], 'Linkskurve ': ['curves left', 'curva a la izquierda'],
  'Bereich der Schwunganzeige umschalten': ['Change the swing range', 'Cambiar la amplitud del swing'], 'Voller Schwung': ['Full swing', 'Swing completo'], 'Halber Schwung': ['Half swing', 'Medio swing'], 'Kurzer Schwung': ['Short swing', 'Swing corto'],
  'Schwungfeld: nach unten ziehen zum Ausholen, nach oben durchziehen zum Schlagen': ['Swing pad: pull down for the backswing, push up through to hit', 'Zona de swing: arrastra hacia abajo para subir el palo y hacia arriba para golpear'],
  'Schwung': ['Swing', 'Swing'], 'Stärke': ['Power', 'Fuerza'], 'Treffen': ['Hit', 'Golpear'], 'Warten': ['Wait', 'Espera'], 'Zur Fahne': ['To the pin', 'A bandera'], 'Ziel nach links': ['Aim left', 'Apuntar a la izquierda'], 'Ziel nach rechts': ['Aim right', 'Apuntar a la derecha'], 'Weiter': ['Continue', 'Continuar'],
  'Schlagen: am Ball oder im Schwungfeld anfassen, nach unten ziehen (je weiter, desto stärker) und zügig nach oben durchziehen. Gerade durchziehen heißt gerader Ball. Langsam zurück nach oben verringert die Stärke, Loslassen bricht ab.': ['Hitting: grab the ball or the swing pad, pull down (the further, the stronger) and push up through quickly. A straight stroke means a straight ball. Moving back up slowly reduces the power, letting go cancels.', 'Golpear: agarra la bola o la zona de swing, arrastra hacia abajo (cuanto más lejos, más fuerza) y sube con decisión. Si subes recto, la bola sale recta. Subir despacio reduce la fuerza, soltar cancela.'],
  'Zielen: in der Landschaft ziehen oder Pfeiltasten links und rechts. Schläger: Pfeil hoch und runter. Übersicht: V. Scorekarte: C. Leertaste: Schlag mit dem Bogen.': ['Aiming: drag in the landscape or use the left and right arrow keys. Clubs: up and down arrows. Overview: V. Scorecard: C. Space bar: shot with the arc.', 'Apuntar: arrastra en el paisaje o usa las flechas izquierda y derecha. Palos: flechas arriba y abajo. Vista desde arriba: V. Tarjeta: C. Barra espaciadora: golpe con el arco.'],
  'Weiterspielen': ['Keep playing', 'Seguir jugando'], 'Scorekarte': ['Scorecard', 'Tarjeta'], 'Runde beenden': ['End round', 'Terminar la vuelta'], 'Gelände wird aufgebaut': ['Building the terrain', 'Preparando el terreno'],
  'Die 3D-Bibliothek konnte nicht geladen werden. Bitte die Internetverbindung prüfen und die Seite neu laden.': ['The 3D library could not be loaded. Please check your internet connection and reload the page.', 'No se pudo cargar la biblioteca 3D. Comprueba tu conexión a internet y recarga la página.'],
  'Landschaft wird geladen, {0} %': ['Loading the landscape, {0} %', 'Cargando el paisaje, {0} %'], 'Die Spieldateien konnten nicht geladen werden. ({0})': ['The game files could not be loaded. ({0})', 'No se pudieron cargar los archivos del juego. ({0})'], 'Bilder konnten nicht geladen werden': ['The images could not be loaded', 'No se pudieron cargar las imágenes'],
  // Schläger und Lagen
  'Driver': ['Driver', 'Driver'], 'Holz {0}': ['{0} wood', 'Madera {0}'], 'Hybrid {0}': ['{0} hybrid', 'Híbrido {0}'], 'Eisen {0}': ['{0} iron', 'Hierro {0}'], 'Pitching Wedge': ['Pitching wedge', 'Pitching wedge'], 'Gap Wedge': ['Gap wedge', 'Gap wedge'], 'Sand Wedge': ['Sand wedge', 'Sand wedge'], 'Lob Wedge': ['Lob wedge', 'Lob wedge'], 'Chip (flach)': ['Chip (low)', 'Chip (bajo)'], 'Putter': ['Putter', 'Putter'],
  'Grün': ['green', 'green'], 'Vorgrün': ['fringe', 'antegreen'], 'Fairway': ['fairway', 'calle'], 'Abschlag ': ['tee', 'salida'], 'Semirough': ['semi rough', 'semirrough'], 'Rough': ['rough', 'rough'], 'Tiefes Rough': ['deep rough', 'rough alto'], 'Bunker': ['bunker', 'búnker'], 'Wasser': ['water', 'agua'], 'Aus': ['out of bounds', 'fuera de límites'], 'Bahn': ['lane', 'pista'], 'Strand': ['beach', 'playa'],
  'Lage: {0}': ['Lie: {0}', 'Posición: {0}'], 'Eben': ['Level', 'Llano'], '{0} m bergauf': ['{0} m uphill', '{0} m cuesta arriba'], '{0} m bergab': ['{0} m downhill', '{0} m cuesta abajo'], 'Flugweite': ['Carry', 'Vuelo'], 'Flug {0} m': ['Carry {0} m', 'Vuelo {0} m'], 'Flug {0} m aus dieser Lage': ['Carry {0} m from this lie', 'Vuelo {0} m desde aquí'], 'Bogen bis {0} m': ['Up to {0} m', 'Hasta {0} m'],
  // Ablauf
  'Bahn {0}: {1}': ['Lane {0}: {1}', 'Pista {0}: {1}'], 'Loch {0}': ['Hole {0}', 'Hoyo {0}'], 'Bahn {0} von 18 · Par {1}': ['Lane {0} of 18 · par {1}', 'Pista {0} de 18 · par {1}'], 'Loch {0} · Par {1} · {2} m': ['Hole {0} · par {1} · {2} m', 'Hoyo {0} · par {1} · {2} m'], 'Driving Range': ['Driving range', 'Campo de prácticas'], 'Übungswiese': ['Practice ground', 'Zona de prácticas'],
  'Ball {0}': ['Ball {0}', 'Bola {0}'], 'nicht da': ['away', 'ausente'], 'andere Bahn': ['other hole', 'otro hoyo'], 'Schlag {0}': ['Shot {0}', 'Golpe {0}'], 'Abschlag  ': ['Tee shot', 'Salida'], '{0} (du)': ['{0} (you)', '{0} (tú)'], 'Du bist dran': ['Your turn', 'Te toca'], '{0} ist dran': ['{0} to play', 'Turno de {0}'], 'Du schaust zu': ['You are watching', 'Estás mirando'], '{0} spielt, du schaust zu': ['{0} is playing, you are watching', 'Juega {0}, tú miras'],
  'Jetzt zügig nach oben durchziehen': ['Now push up through quickly', 'Ahora sube con decisión'], 'Ball anfassen und nach unten ziehen, oder hier': ['Grab the ball and pull down, or use this pad', 'Agarra la bola y arrastra hacia abajo, o hazlo aquí'], 'Halten, loslassen, dann am linken Ende treffen': ['Hold, let go, then hit at the left end', 'Mantén, suelta y golpea en el extremo izquierdo'], 'Loslassen legt die Stärke fest': ['Let go to set the power', 'Suelta para fijar la fuerza'], 'Drücken legt die Stärke fest': ['Press to set the power', 'Pulsa para fijar la fuerza'], 'Jetzt im hellen Feld treffen': ['Now hit inside the light zone', 'Ahora golpea en la zona clara'],
  'Schwung abgebrochen': ['Swing cancelled', 'Swing cancelado'], 'Kein Schlag gezählt': ['No stroke counted', 'No cuenta como golpe'],
  'Sauber getroffen': ['Clean strike', 'Golpe limpio'], 'Guter Kontakt': ['Good contact', 'Buen contacto'], 'Verzogen': ['Mishit', 'Mal golpe'], 'Nach rechts durchgezogen': ['Swung to the right', 'Swing hacia la derecha'], 'Nach links durchgezogen': ['Swung to the left', 'Swing hacia la izquierda'], 'Etwas früh': ['A little early', 'Un poco pronto'], 'Etwas spät': ['A little late', 'Un poco tarde'], 'Durchschwung zu zögerlich': ['Swing too hesitant', 'Swing demasiado lento'], 'Durchschwung sehr hastig': ['Swing very hasty', 'Swing muy precipitado'], 'Ball dreht nach rechts': ['The ball turns right', 'La bola gira a la derecha'], 'Ball dreht nach links': ['The ball turns left', 'La bola gira a la izquierda'],
  'Ass!': ['Hole in one!', '¡Hoyo en uno!'], 'Albatros': ['Albatross', 'Albatros'], 'Eagle': ['Eagle', 'Eagle'], 'Birdie': ['Birdie', 'Birdie'], 'Par': ['Par', 'Par'], 'Bogey': ['Bogey', 'Bogey'], 'Doppelbogey': ['Double bogey', 'Doble bogey'], '{0}: {1} Schlag': ['{0}: {1} stroke', '{0}: {1} golpe'], '{0}: {1} Schläge': ['{0}: {1} strokes', '{0}: {1} golpes'],
  'Flug': ['Carry', 'Vuelo'], 'Gesamt': ['Total', 'Total'], 'Abweichung': ['Offline', 'Desviación'], 'Höhe': ['Height', 'Altura'], '{0} m rechts': ['{0} m right', '{0} m a la derecha'], '{0} m links': ['{0} m left', '{0} m a la izquierda'],
  'Im Wasser': ['In the water', 'Al agua'], 'Ein Strafschlag, der Ball wird am Ufer fallen gelassen': ['One penalty stroke, the ball is dropped at the edge', 'Un golpe de penalización, la bola se dropa en la orilla'], 'Von der Bahn': ['Off the lane', 'Fuera de la pista'], 'Im Aus': ['Out of bounds', 'Fuera de límites'], 'Ein Strafschlag, weiter von der alten Stelle': ['One penalty stroke, play again from the same spot', 'Un golpe de penalización, se repite desde el mismo sitio'], 'Bahn beendet': ['Hole over', 'Hoyo terminado'], '{0} notiert {1}': ['{0} takes {1}', '{0} anota {1}'],
  'Hin': ['Out', 'Ida'], 'Zurück': ['In', 'Vuelta'], 'Summe': ['Total', 'Total'], 'zu Par': ['To par', 'Al par'], 'Loch': ['Hole', 'Hoyo'], 'Bahn ': ['Lane', 'Pista'], '{0} · {1} von {2} Bahnen': ['{0} · {1} of {2} lanes', '{0} · {1} de {2} pistas'], '{0} · {1} von {2} Löchern': ['{0} · {1} of {2} holes', '{0} · {1} de {2} hoyos'],
  'Runde beendet: {0} Schläge ({1})': ['Round finished: {0} strokes ({1})', 'Vuelta terminada: {0} golpes ({1})'], 'Unentschieden an der Spitze': ['Tied for first place', 'Empate en cabeza'], '{0} gewinnt mit {1} Schlägen': ['{0} wins with {1} strokes', 'Gana {0} con {1} golpes'], 'Zurück zum Menü': ['Back to the menu', 'Volver al menú'], 'Neue Runde': ['New round', 'Nueva vuelta'], 'Bahn {0} gespielt': ['Lane {0} played', 'Pista {0} terminada'], 'Loch {0} gespielt': ['Hole {0} played', 'Hoyo {0} terminado'], 'Nächste Bahn': ['Next lane', 'Siguiente pista'], 'Nächstes Loch': ['Next hole', 'Siguiente hoyo'],
  // Online
  'Spieler {0}': ['Player {0}', 'Jugador {0}'], 'Spieler ': ['Player', 'Jugador'], 'Raum ist offen. Gib deinen Mitspielern den Code oder den kopierten Link.': ['The room is open. Give the other players the code or the copied link.', 'La sala está abierta. Pasa el código o el enlace copiado a los demás.'], 'Verbunden. Warte auf die anderen.': ['Connected. Waiting for the others.', 'Conectado. Esperando a los demás.'], '{0} Spieler bereit. Wer auf Runde starten drückt, legt Platz und Umfang fest.': ['{0} players ready. Whoever presses Start round decides on course and length.', '{0} jugadores listos. Quien pulse Empezar decide el campo y el recorrido.'], 'Es spielen die ersten drei.': ['The first three will play.', 'Juegan los tres primeros.'], '{0} weitere spielen gerade eine Runde': ['{0} more are in the middle of a round', '{0} más están jugando una vuelta'], 'Einer öffnet einen Raum und gibt den Code weiter, bis zu zwei andere treten damit bei.': ['One player opens a room and shares the code, up to two others join with it.', 'Un jugador abre una sala y comparte el código, hasta dos más entran con él.'],
  'Der Raum ist schon voll.': ['The room is already full.', 'La sala ya está llena.'], 'Der Gastgeber ist nicht mehr erreichbar.': ['The host can no longer be reached.', 'Ya no se puede contactar con el anfitrión.'], 'Raum wird geöffnet.': ['Opening the room.', 'Abriendo la sala.'], 'Raum {0} wird gesucht.': ['Looking for room {0}.', 'Buscando la sala {0}.'], 'Verbindung zum Gastgeber unterbrochen, neuer Versuch läuft.': ['Connection to the host lost, trying again.', 'Se ha perdido la conexión con el anfitrión, reintentando.'], 'Keine Verbindung. Bitte die Internetverbindung prüfen.': ['No connection. Please check your internet connection.', 'Sin conexión. Comprueba tu conexión a internet.'], 'Der Gastgeber wurde gefunden, aber die Verbindung klappt nicht. Bitte noch einmal versuchen.': ['The host was found but the connection does not work. Please try again.', 'Se ha encontrado al anfitrión, pero la conexión falla. Inténtalo de nuevo.'], 'Raum nicht gefunden. Stimmt der Code, und hat der Gastgeber das Spiel offen?': ['Room not found. Is the code right, and does the host have the game open?', 'Sala no encontrada. ¿Es correcto el código y tiene el anfitrión el juego abierto?'], 'Der Code hat fünf Zeichen.': ['The code has five characters.', 'El código tiene cinco caracteres.'],
  // Minigolfbahnen
  'Zum Einspielen': ['Warm-up', 'Calentamiento'], 'Der Stein': ['The Stone', 'La piedra'], 'Linkskurve': ['Left Bend', 'Curva a la izquierda'], 'Kleiner Hügel': ['Little Hill', 'Pequeña loma'], 'Slalom': ['Slalom', 'Eslalon'], 'Hochplateau': ['Plateau', 'Meseta'], 'Vulkan': ['Volcano', 'Volcán'], 'S-Kurve': ['S-Bend', 'Curva en S'], 'Windmühle': ['Windmill', 'Molino'], 'Schräglage': ['Side Slope', 'Pendiente'], 'Flipper': ['Pinball', 'Pinball'], 'Kehre': ['Hairpin', 'Horquilla'], 'Wellenbahn': ['Waves', 'Olas'], 'Nadelöhr': ["Needle's Eye", 'Ojo de aguja'], 'Pendel': ['Pendulum', 'Péndulo'], 'Kessel': ['Basin', 'Hondonada'], 'Zickzack': ['Zigzag', 'Zigzag'], 'Großes Finale': ['Grand Finale', 'Gran final']
};
let LANG = (() => { let q = null, s = null, r = null; try { const m = /^https:\/\/spiele\.inspiroware\.com\/(?:(de|es)\/)?/.exec(document.referrer); if (m && location.hostname === 'spiele.inspiroware.com' && !/\/play\//.test(document.referrer)) r = m[1] || 'en'; } catch (e) { /* egal */ } try { q = new URLSearchParams(location.search).get('lang'); } catch (e) { /* egal */ } try { s = localStorage.getItem('golfsol.lang'); } catch (e) { /* ohne Speicher */ } const nav = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'de']).map(x => String(x).slice(0, 2).toLowerCase()); return [q, s, r, ...nav].find(x => x && LANGS[x]) || 'en'; })();
const LgMiss = new Set();
// Leerzeichen am Ende unterscheiden gleich geschriebene deutsche Wörter ('Abschlag' als Knopf, als Lage und als Schlag)
function Lg(de, ...v) { let t = de; if (LANG !== 'de') { const w = WORDS[de]; if (w) t = w[LANG === 'en' ? 0 : 1]; else if (/[A-Za-zÄÖÜäöüß]{2}/.test(de)) LgMiss.add(de); } else t = de.replace(/ +$/, ''); return t.replace(/\{(\d)\}/g, (m, i) => (v[i] === undefined ? '' : v[i])); }
// Schlägername: Zahl und Art getrennt, damit "Eisen 7" zu "7 iron" wird
const clubName = c => { const m = /^(Holz|Hybrid|Eisen) (\d)$/.exec(c.name); return m ? Lg(m[1] + ' {0}', m[2]) : Lg(c.name); };
// Feste Texte der Seite: beim ersten Mal merken, danach in jede Sprache umsetzen
const Page = { t: null, a: null };
Page.scan = function () {
  Page.t = []; Page.a = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, { acceptNode: n => (n.nodeType === 1 && /^(SCRIPT|STYLE)$/.test(n.tagName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
  for (let n = w.nextNode(); n; n = w.nextNode()) { if (n.nodeType === 3) { const s = n.data.trim(); if (/[A-Za-zÄÖÜäöüß]{2}/.test(s) && WORDS[s]) Page.t.push([n, s]); } else for (const k of ['title', 'aria-label', 'placeholder']) { const s = n.getAttribute(k); if (s && WORDS[s]) Page.a.push([n, k, s]); } }
};
Page.set = function (l, keep) {
  if (!LANGS[l]) return; LANG = l; if (keep) try { localStorage.setItem('golfsol.lang', l); } catch (e) { /* ohne Speicher */ }
  if (!Page.t) Page.scan(); document.documentElement.lang = l; for (const [n, s] of Page.t) n.data = Lg(s); for (const [n, k, s] of Page.a) n.setAttribute(k, Lg(s));
};

// ===================================================================
// core.js : Mathe, Zufall, Untergründe, Schläger, Ballphysik
// Achsen: x = rechts, y = oben, Spielrichtung = minus z. Einheiten: Meter, Sekunden.
// ===================================================================
const GRAV = 9.81, BALL_R = 0.02135, BALL_M = 0.04593, HOLE_R = 0.054;
const KAERO = 0.5 * 1.2 * Math.PI * BALL_R * BALL_R / BALL_M;
const DEG = Math.PI / 180;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash2(ix, iz, seed) {
  let h = (Math.imul(ix, 374761393) + Math.imul(iz, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vnoise(x, z, seed) {
  const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz;
  const sx = fx * fx * (3 - 2 * fx), sz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz, seed), b = hash2(ix + 1, iz, seed), c = hash2(ix, iz + 1, seed), d = hash2(ix + 1, iz + 1, seed);
  return a + (b - a) * sx + (c - a) * sz + (a - b - c + d) * sx * sz;
}
function fbm(x, z, seed, oct) {
  let s = 0, a = 0.5, f = 1, n = 0;
  for (let i = 0; i < oct; i++) { s += a * vnoise(x * f, z * f, seed + i * 17); n += a; a *= 0.5; f *= 2.03; }
  return s / n;
}
const ridged = (x, z, seed, oct) => 1 - Math.abs(2 * fbm(x, z, seed, oct) - 1);
function gauss(rnd) { return Math.sqrt(-2 * Math.log(1 - rnd() * 0.999999)) * Math.cos(6.2831853 * rnd()); }

// ---------- Untergründe ----------
const S = { GREEN: 0, FRINGE: 1, FAIRWAY: 2, TEE: 3, SEMI: 4, ROUGH: 5, DEEP: 6, BUNKER: 7, WATER: 8, OUT: 9, FELT: 10, BEACH: 11 };
// mu = Rollwiderstand, e = Abprall, kt = Erhalt der Vorwärtsbewegung, grip = Wirkung von Backspin,
// pen = Längenverlust aus dieser Lage, disp = Streuung aus dieser Lage
const SURF = [
  { name: 'Grün', mu: 0.058, e: 0.36, kt: 0.72, grip: 1.0, pen: 1, disp: 1 },
  { name: 'Vorgrün', mu: 0.09, e: 0.38, kt: 0.74, grip: 0.8, pen: 1, disp: 1 },
  { name: 'Fairway', mu: 0.15, e: 0.42, kt: 0.78, grip: 0.5, pen: 1, disp: 1 },
  { name: 'Abschlag', mu: 0.15, e: 0.42, kt: 0.78, grip: 0.5, pen: 1, disp: 1 },
  { name: 'Semirough', mu: 0.26, e: 0.3, kt: 0.62, grip: 0.25, pen: 0.94, disp: 1.3 },
  { name: 'Rough', mu: 0.42, e: 0.22, kt: 0.46, grip: 0.1, pen: 0.84, disp: 1.8 },
  { name: 'Tiefes Rough', mu: 0.7, e: 0.12, kt: 0.3, grip: 0, pen: 0.64, disp: 2.5 },
  { name: 'Bunker', mu: 0.8, e: 0.08, kt: 0.18, grip: 0, pen: 0.8, disp: 1.6 },
  { name: 'Wasser', mu: 1, e: 0, kt: 0, grip: 0, pen: 1, disp: 1 },
  { name: 'Aus', mu: 1, e: 0.1, kt: 0.3, grip: 0, pen: 1, disp: 1 },
  { name: 'Bahn', mu: 0.07, e: 0.3, kt: 0.9, grip: 0.3, pen: 1, disp: 1 },
  { name: 'Strand', mu: 0.7, e: 0.1, kt: 0.2, grip: 0, pen: 0.82, disp: 1.6 }
];

// ---------- Schläger ----------
// carry = Flugweite in Metern bei vollem Schwung von gutem Untergrund, ohne Wind
const CLUBS = [
  { id: 'DR', name: 'Driver', carry: 215, launch: 11.5, spin: 2700, long: 2, disp: 1.35 },
  { id: 'W3', name: 'Holz 3', carry: 198, launch: 12.5, spin: 3400, long: 2, disp: 1.25 },
  { id: 'W5', name: 'Holz 5', carry: 184, launch: 14, spin: 4100, long: 2, disp: 1.2 },
  { id: 'H4', name: 'Hybrid 4', carry: 173, launch: 15, spin: 4500, long: 1, disp: 1.12 },
  { id: 'I5', name: 'Eisen 5', carry: 163, launch: 15.5, spin: 5200, long: 1, disp: 1.08 },
  { id: 'I6', name: 'Eisen 6', carry: 153, launch: 16.5, spin: 5900, long: 0, disp: 1.04 },
  { id: 'I7', name: 'Eisen 7', carry: 143, launch: 18, spin: 6700, long: 0, disp: 1 },
  { id: 'I8', name: 'Eisen 8', carry: 132, launch: 20, spin: 7500, long: 0, disp: 0.96 },
  { id: 'I9', name: 'Eisen 9', carry: 120, launch: 22.5, spin: 8300, long: 0, disp: 0.92 },
  { id: 'PW', name: 'Pitching Wedge', carry: 107, launch: 25.5, spin: 9000, long: -1, disp: 0.86 },
  { id: 'GW', name: 'Gap Wedge', carry: 93, launch: 28.5, spin: 9400, long: -1, disp: 0.82 },
  { id: 'SW', name: 'Sand Wedge', carry: 79, launch: 31.5, spin: 9800, long: -1, disp: 0.8 },
  { id: 'LW', name: 'Lob Wedge', carry: 63, launch: 35, spin: 10000, long: -1, disp: 0.8 },
  { id: 'CH', name: 'Chip (flach)', carry: 34, launch: 19, spin: 3200, long: -1, disp: 0.7 },
  { id: 'PT', name: 'Putter', putter: true, long: -1, disp: 0.5 }
];
const clubById = id => CLUBS.find(c => c.id === id);

function newBall() {
  return { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, ax: 1, ay: 0, az: 0, w: 0, mode: 'rest',
    apex: 0, landed: false, land: null, bounces: 0, tRoll: 0, inCup: false, lastTree: -1, ev: [],
    safe: { x: 0, z: 0 } };
}

// Luftkräfte: Widerstand und Auftrieb durch Drall (Magnus), Wind wird mit der Höhe stärker
function aeroStep(b, dt, wx, wz) {
  const rx = b.vx - wx, ry = b.vy, rz = b.vz - wz;
  const v = Math.hypot(rx, ry, rz) || 1e-6;
  const sp = Math.min(b.w * BALL_R / v, 0.6);
  const cd = 0.22 + 0.36 * sp, cl = 0.38 * (1 - Math.exp(-7 * sp));
  const kd = KAERO * cd * v;
  let lx = b.ay * rz - b.az * ry, ly = b.az * rx - b.ax * rz, lz = b.ax * ry - b.ay * rx;
  const ll = Math.hypot(lx, ly, lz) || 1, kl = KAERO * cl * v * v / ll;
  b.vx += (-kd * rx + kl * lx) * dt;
  b.vy += (-GRAV - kd * ry + kl * ly) * dt;
  b.vz += (-kd * rz + kl * lz) * dt;
  b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
  b.w *= 1 - dt / 20;
}

// Abschlag in die Luft. heading: 0 = minus z, positiv = nach rechts. tilt > 0 = Slice nach rechts.
function launchBall(b, heading, speed, launchDeg, spinRpm, tilt) {
  const sh = Math.sin(heading), ch = Math.cos(heading), a = launchDeg * DEG;
  b.vx = speed * Math.cos(a) * sh; b.vy = speed * Math.sin(a); b.vz = -speed * Math.cos(a) * ch;
  const ct = Math.cos(tilt || 0), st = Math.sin(tilt || 0);
  b.ax = ch * ct; b.ay = -st; b.az = sh * ct;
  b.w = spinRpm * 2 * Math.PI / 60;
  b.mode = 'fly'; b.apex = b.y; b.landed = false; b.land = null; b.bounces = 0; b.tRoll = 0;
  b.inCup = false; b.lastTree = -1; b.y += 0.01;
}
function launchPutt(b, heading, speed) {
  b.vx = Math.sin(heading) * speed; b.vz = -Math.cos(heading) * speed; b.vy = 0; b.w = 0;
  b.mode = 'roll'; b.landed = true; b.bounces = 0; b.tRoll = 0; b.inCup = false;
}

function segHit(b, x1, z1, x2, z2, R, e) {
  const dx = x2 - x1, dz = z2 - z1, l2 = dx * dx + dz * dz || 1e-9;
  const t = clamp(((b.x - x1) * dx + (b.z - z1) * dz) / l2, 0, 1);
  const px = x1 + t * dx, pz = z1 + t * dz;
  let nx = b.x - px, nz = b.z - pz; const d = Math.hypot(nx, nz);
  if (d < R && d > 1e-9) {
    nx /= d; nz /= d; b.x = px + nx * R; b.z = pz + nz * R;
    const vn = b.vx * nx + b.vz * nz;
    if (vn < 0) { b.vx -= (1 + e) * vn * nx; b.vz -= (1 + e) * vn * nz; return -vn; }
  }
  return 0;
}

// Ein Zeitschritt für einen Ball in der Welt W. wind = {x, z} in m/s oder null. time = Weltzeit für bewegte Hindernisse.
function stepBall(b, W, dt, wind, time) {
  if (b.mode === 'fly') {
    const agl = b.y - W.heightAt(b.x, b.z);
    const wf = wind ? clamp(0.35 + 0.65 * Math.sqrt(Math.max(agl, 0) / 20), 0.35, 1.15) : 0;
    aeroStep(b, dt, wind ? wind.x * wf : 0, wind ? wind.z * wf : 0);
    if (b.y > b.apex) b.apex = b.y;
    // Bäume
    if (W.trees && b.y - W.heightAt(b.x, b.z) < 16) {
      for (let i = 0; i < W.trees.length; i++) {
        const t = W.trees[i], dx = b.x - t.x, dz = b.z - t.z;
        if (dx * dx + dz * dz > t.r * t.r || i === b.lastTree) continue;
        const hy = b.y - t.y;
        if (hy > t.h0 && hy < t.h1) {
          const k = 0.25 + 0.2 * hash2(i, b.bounces, 7), a = (hash2(i, 3, b.bounces) - 0.5) * 1.2;
          const c = Math.cos(a), s = Math.sin(a), vx = b.vx, vz = b.vz;
          b.vx = (vx * c - vz * s) * k; b.vz = (vx * s + vz * c) * k; b.vy = Math.min(b.vy * 0.3, 0) - 1.5;
          b.w = 0; b.lastTree = i; b.ev.push(['tree', 1]);
        } else if (hy <= t.h0 && dx * dx + dz * dz < 0.16) {
          b.vx *= -0.35; b.vz *= -0.35; b.w = 0; b.lastTree = i; b.ev.push(['tree', 1]);
        }
      }
    }
    const gy = W.groundY ? W.groundY(b.x, b.z) : W.heightAt(b.x, b.z);
    if (b.y <= gy + BALL_R) {
      b.y = gy + BALL_R;
      const s = W.surfAt(b.x, b.z);
      if (!b.landed) { b.landed = true; b.land = { x: b.x, z: b.z }; }
      if (s === S.WATER) { b.mode = 'water'; b.ev.push(['splash', 1]); return; }
      if (s === S.OUT) { b.mode = 'out'; return; }
      const g = W.gradAt(b.x, b.z);
      let nx = -g[0], ny = 1, nz = -g[1]; const nl = Math.hypot(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
      const vn = b.vx * nx + b.vy * ny + b.vz * nz;
      if (vn < 0) {
        const sf = SURF[s], sp = Math.hypot(b.vx, b.vy, b.vz) || 1e-6, sinp = -vn / sp;
        const tx = b.vx - vn * nx, ty = b.vy - vn * ny, tz = b.vz - vn * nz, tl = Math.hypot(tx, ty, tz);
        const e = sf.e * (1 - 0.5 * sinp), kt = sf.kt * (1 - 0.6 * sinp);
        let nt = tl * kt - b.w * BALL_R * 0.22 * sf.grip * Math.abs(b.ax * b.ax + b.az * b.az);
        nt = Math.max(nt, -1.6);
        const f = tl > 1e-6 ? nt / tl : 0, vn2 = -e * vn;
        b.vx = tx * f + vn2 * nx; b.vy = ty * f + vn2 * ny; b.vz = tz * f + vn2 * nz;
        b.w *= 0.35; b.bounces++;
        b.ev.push([s === S.BUNKER || s === S.BEACH ? 'sand' : 'land', Math.min(1, -vn / 14)]);
        if (W.hole && Math.hypot(b.x - W.hole.x, b.z - W.hole.z) < HOLE_R * 1.15 && sp < 6) { b.mode = 'sunk'; b.ev.push(['cup', 1]); return; }
        if (vn2 < 0.6 || s === S.BUNKER || s === S.BEACH) { b.vx = tx * f; b.vz = tz * f; b.vy = 0; b.mode = 'roll'; b.tRoll = 0; }
      }
    }
    if (b.y < -400) b.mode = 'out';
  } else if (b.mode === 'roll') {
    const s = W.surfAt(b.x, b.z);
    if (s === S.WATER) { b.mode = 'water'; b.ev.push(['splash', 0.6]); return; }
    if (s === S.OUT) { b.mode = 'out'; return; }
    const sf = SURF[s], g = W.gradAt(b.x, b.z), sp = Math.hypot(b.vx, b.vz);
    let ax = -GRAV * 0.714 * g[0], az = -GRAV * 0.714 * g[1];
    const slopeA = Math.hypot(ax, az), fr = sf.mu * GRAV;
    b.tRoll += dt;
    if (sp < 0.03) {
      if (slopeA <= fr * 1.2 || b.tRoll > 45) { b.vx = b.vz = 0; b.mode = 'rest'; return; }
    } else { ax -= fr * b.vx / sp; az -= fr * b.vz / sp; }
    const nvx = b.vx + ax * dt, nvz = b.vz + az * dt;
    if (sp >= 0.03 && nvx * b.vx + nvz * b.vz < 0 && slopeA <= fr * 1.2) { b.vx = b.vz = 0; b.mode = 'rest'; return; }
    if (b.tRoll > 60) { b.vx = b.vz = 0; b.mode = 'rest'; return; }
    b.vx = nvx; b.vz = nvz; b.x += b.vx * dt; b.z += b.vz * dt;
    // Banden und Hindernisse (Minigolf)
    if (W.walls) {
      let hit = 0;
      for (let i = 0; i < W.walls.length; i++) { const w = W.walls[i]; hit = Math.max(hit, segHit(b, w[0], w[1], w[2], w[3], BALL_R, 0.72)); }
      if (W.pegs) for (let i = 0; i < W.pegs.length; i++) {
        const p = W.pegs[i]; let nx = b.x - p[0], nz = b.z - p[1]; const d = Math.hypot(nx, nz), R = p[2] + BALL_R;
        if (d < R && d > 1e-9) { nx /= d; nz /= d; b.x = p[0] + nx * R; b.z = p[1] + nz * R; const vn = b.vx * nx + b.vz * nz; if (vn < 0) { b.vx -= 1.8 * vn * nx; b.vz -= 1.8 * vn * nz; hit = Math.max(hit, -vn); } }
      }
      if (W.movers) for (let i = 0; i < W.movers.length; i++) {
        const m = W.movers[i].at(time || 0);
        if (!m) continue;
        if (m.length === 4) hit = Math.max(hit, segHit(b, m[0], m[1], m[2], m[3], BALL_R + 0.02, 0.6));
        else { let nx = b.x - m[0], nz = b.z - m[1]; const d = Math.hypot(nx, nz), R = m[2] + BALL_R; if (d < R && d > 1e-9) { nx /= d; nz /= d; b.x = m[0] + nx * R; b.z = m[1] + nz * R; const vn = b.vx * nx + b.vz * nz - (m[3] || 0) * nx; if (vn < 0) { b.vx -= 1.7 * vn * nx; b.vz -= 1.7 * vn * nz; hit = Math.max(hit, -vn); } } }
      }
      if (hit > 0.15) b.ev.push(['wall', Math.min(1, hit / 4)]);
    }
    b.y = W.heightAt(b.x, b.z) + BALL_R;
    if (W.hole) {
      const d = Math.hypot(b.x - W.hole.x, b.z - W.hole.z);
      if (d < HOLE_R) {
        const v = Math.hypot(b.vx, b.vz);
        if (v < 1.65 - 0.95 * (d / HOLE_R)) { b.mode = 'sunk'; b.ev.push(['cup', 1]); return; }
        if (!b.inCup) { b.inCup = true; b.vx *= 0.8; b.vz *= 0.8; b.ev.push(['lip', 1]); }
      } else b.inCup = false;
    }
  }
}

// Reine Flugbahn bis zum ersten Bodenkontakt (für Zielhilfe und Schlägerkalibrierung)
function simFlight(W, x, y, z, heading, speed, launchDeg, spinRpm, tilt, wind, pts) {
  const b = newBall(); b.x = x; b.y = y; b.z = z;
  launchBall(b, heading, speed, launchDeg, spinRpm, tilt);
  const dt = 1 / 120; let t = 0, n = 0;
  while (t < 14) {
    const gy0 = W ? W.heightAt(b.x, b.z) : 0;
    const wf = wind ? clamp(0.35 + 0.65 * Math.sqrt(Math.max(b.y - gy0, 0) / 20), 0.35, 1.15) : 0;
    aeroStep(b, dt, wind ? wind.x * wf : 0, wind ? wind.z * wf : 0); t += dt;
    if (b.y > b.apex) b.apex = b.y;
    if (pts && n++ % 6 === 0) pts.push(b.x, b.y, b.z);
    const gy = W ? (W.groundY ? W.groundY(b.x, b.z) : W.heightAt(b.x, b.z)) : 0;
    if (b.y <= gy + BALL_R && t > 0.05) { b.y = gy + BALL_R; break; }
  }
  if (pts) pts.push(b.x, b.y, b.z);
  return { x: b.x, y: b.y, z: b.z, t, apex: b.apex, carry: Math.hypot(b.x - x, b.z - z), vx: b.vx, vy: b.vy, vz: b.vz };
}

// Für jeden Schläger: Ballgeschwindigkeit je Schwungstärke so bestimmen, dass die Flugweite stimmt
const POW_STEPS = 24; // Tabelle für 0 .. 1.15
function calibrateClubs() {
  for (const c of CLUBS) {
    if (c.putter) continue;
    c.tab = [0];
    for (let i = 1; i <= POW_STEPS; i++) {
      const p = i / POW_STEPS * 1.15, target = c.carry * p, spin = clubSpin(c, p);
      let lo = 1, hi = 110;
      for (let k = 0; k < 22; k++) { const mid = (lo + hi) / 2; if (simFlight(null, 0, 0, 0, 0, mid, c.launch, spin, 0, null).carry < target) lo = mid; else hi = mid; }
      c.tab.push((lo + hi) / 2);
    }
  }
}
const clubSpin = (c, p) => c.spin * (0.3 + 0.7 * Math.min(p, 1));
function clubSpeed(c, p) {
  const f = clamp(p / 1.15, 0, 1) * POW_STEPS, i = Math.min(Math.floor(f), POW_STEPS - 1);
  return lerp(c.tab[i], c.tab[i + 1], f - i);
}
// Längenfaktor aus der Lage: lange Schläger leiden im Rough und Sand stärker
function liePen(s, c) {
  let pen = SURF[s].pen;
  if (s === S.ROUGH || s === S.DEEP || s === S.BUNKER || s === S.BEACH) pen += c.long > 0 ? -0.07 * c.long : c.long < 0 ? 0.07 : 0;
  if (c.id === 'DR' && s !== S.TEE) pen *= 0.9;
  return clamp(pen, 0.4, 1);
}
// Rollweite eines Putts auf ebenem Grün -> Startgeschwindigkeit
const puttSpeed = (dist, mu) => Math.sqrt(2 * (mu || SURF[S.GREEN].mu) * GRAV * Math.max(dist, 0));

// ===================================================================
// realdata.js : Kartendaten der echten Plätze. Quelle Lage und Formen: OpenStreetMap-Mitwirkende (ODbL).
// Quelle Höhen: Terrain Tiles (Mapzen, AWS Open Data; SRTM und weitere offene Geländemodelle).
// Koordinaten in Metern, Ost und Nord ab einem festen Punkt je Platz. Jede Zeile trägt eine Prüfsumme.
// ===================================================================
const REALDATA = {"bandama":"K:219,263,78,-78,8,9,51,-13,13,-16,2,-39,8,-7,-25,-60,11,-19,39,-29,31,-49,-5,-45,-33,0,-13,20,-22,-30,-41,-21,-1,-23,16,-29,60,-40,21,-25,16,-43,-6,-14,-95,11,-175,-15,-45,10,-119,-9,-50,-43,-106,104,-55,8,-27,83,-20,8,-55,-9,2,259,84,88,36,16,143,17,69,27,120,105,48,21,66,64,13,-30,-48,-111,-3,-25#501|k:-322,-153,-1,-34,14,-1,35,-42,27,-8,24,9,-31,89,-15,4#592|P:169,391,-2,-99,9,-31,4,-44,-7,-21#369|P:241,-270,8,17,-14,18,-98,62,-11,4,-70,-6,-41,33,-29,10,-9,9,-23,76,-2,19,22,53,12,16,28,16,10,20,39,25,90,11,10,7,10,76#369|P:-186,198,3,-21,16,-17,16,-3#6|P:190,276,-2,80,-10,13,-11,-2,-53,-47,-40,-56,-49,-49,-85,-33,-64,-13,-27,-12,-5,-12,8,-40,0,-59,-8,-31,23,-81,-10,-26,8,-20,8,-2,6,9,30,15,53,18#887|P:-181,-122,23,23,15,7#762|P:-176,-172,38,33,11,25#756|Q:347,94,73,32,98#644|F:216,-29,-3,4,-7,2,-13,-10,-38,-56,7,-26,18,-11,10,3,10,7,12,25,4,22,10,21#178|B:184,-74,-4,0,-2,-3,7,-4,4,-1,1,4,-2,2#112|B:174,-81,0,2,-9,0,-7,-7,1,-2,3,-1,9,5#87|B:209,-85,-2,1,-4,-2,0,-4,4,-5,4,3#119|B:192,-96,1,-5,-9,-10,-2,0,-2,4,3,4,8,8#96|G:182,-101,3,11,-8,4,-8,-2,-7,-8,-1,-4,2,-4,4,-3,5,-2,5,2#70|H1p4:366,19,-10,-5,-20,-4,-15,-8,-97,-43,-21,-9,-27,-48#78|F:320,-214,-78,40,-45,18,-6,-3,-8,-24,-10,-10,89,-34,26,0,15,-6,51,-34,27,-3,11,-6,21,5,-5,13,-16,16,-31,16#135|B:411,-264,-9,-5,-9,2,-3,-3,2,-2,13,-1,6,3#141|B:371,-253,-3,1,-2,-1,1,-9,1,-1,4,-2,3,2#112|B:366,-233,-8,3,5,-11,5,0,5,2,0,3#137|H2p4:118,-78,23,-20,68,-88,182,-70#135|B:257,-216,-8,3,-2,-2,8,-7,8,-1,0,4#44|B:269,-271,-6,5,-3,1,-2,-2,11,-11,7,-1,1,2#0|B:287,-251,-11,0,7,-9,4,-1,3,-3,2,0,-1,9#36|H3p3:407,-280,-14,-1,-13,3,-51,15,-61,1#6|H14p0:-143,151,139,18,61,32,72,73#403|F:-106,95,-5,-3,-9,-13,0,-12,8,-12,18,-2,34,23,59,15,80,33,22,3,56,-4,4,5,0,7,-7,13,-18,6,-58,0,-48,-11#173|B:-24,101,5,1,1,-4,-6,-3,-2,5#74|B:-85,99,6,-1,3,-7,-5,-5,-1,1,0,3,-5,4#7|B:-93,74,4,0,7,-9,0,-2,-11,-9,-4,2,7,8#971|B:-120,71,2,1,2,-1,5,-11,-1,-2,-5,2,-3,7#944|H16p0:-106,72,74,33,94,32,87,-1,126,-34,27,-3#401|B:283,144,6,-1,2,-4,-3,-1,-7,2#421|B:259,127,12,10,1,-12,9,-8,-4,-1#393|H15p0:287,122,-55,54,-74,68#402|F:6,246,5,-4,4,-11,-1,-13,-27,-13,-55,-14,-58,-6,-13,-4,-3,-8,-7,-5,-19,4,-13,22,3,11,11,9,73,9,82,22#233|B:-103,209,13,0,2,-4,-3,-3,-8,-1,-5,5#102|H11p0:-162,197,58,11,92,19,122,103,6,7,39,32,23,9#556|P:-84,-42,0,-13,36,27#921|P:-205,-186,29,14#649|P:-69,-122,36,28#870|P:-38,-72,45,11#943|P:15,-142,10,6,14,22#922|P:160,-187,15,0,9,12,7,44,27,18,6,-4,-13,-19,10,-9,77,-10,25,13#181|P:339,-275,-66,-7,-32,13,-45,-5,-67,8#860|P:218,-113,7,15,-6,32,9,17,77,28,42,26,-5,36,-15,19,-14,33,-11,69,-85,86,-29,16,2,12#466|P:154,113,95,-6,17,-9,47,-5#406|P:180,217,86,-46,26,0#463|P:-80,63,66,19,51,3#122|P:172,178,-69,3,-19,-12,-28,6#231|Y:348,-25,-2,-4,28,-15,19,-29,-2,17,-15,16#336|G:125,288,9,-1,4,-11,-1,-12,-10,-5,-9,6,-1,5#387|B:-149,207,3,3,0,4,-5,2,-4,-1,0,-6#54|B:-161,212,1,-4,-3,-3,-8,4,-1,3,5,2#47|B:-173,188,8,-4,7,-2,3,-2,-2,-2,-8,1,-10,6#10|G:-168,201,6,-1,8,-5,1,-8,-3,-4,-8,1,-6,4,-2,9#25|G:378,-275,-1,-5,2,-1,20,-2,11,1,-1,3,-1,1,-5,-1,-12,1#113|G:376,-247,8,3,8,-2,9,-9,2,-4,-1,-5,-2,-1,-7,0,-13,2,-5,7#119|F:254,-256,3,-12,15,-12,16,1,23,13,-12,12,-16,5,-21,0#13|G:260,-254,3,1,4,-1,10,-5,7,-8,0,-5,-2,-1,-4,-1,-21,12,-1,4#995|F:255,169,4,0,29,-21,10,-11,5,-20,-4,-6,-13,-2,-34,3,-10,7,-7,16,-1,10,7,12#398|G:277,132,6,3,8,-4,7,-7,1,-9,-4,-2,-10,1,-7,9,-2,4#403|P:-63,-293,-60,44,-16,-11#598|P:-122,-245,112,15,9,37,17,29,-1,22#870|P:10,-182,20,7,26,0#878|P:-14,-132,-48,-4,-69,-26,-11,2,-7,10#698|F:-231,177,9,7,10,1,12,-2,6,-7,6,-23,24,-57,3,-67,-21,-2,-3,3,-20,79,-19,41,-8,10,-1,9#933|G:-222,176,8,2,8,-4,2,-7,-2,-7,-5,-1,-10,4,-3,2,-1,3,0,5#945|B:-214,184,6,-2,1,-5,-2,-1,-4,3,-4,0,0,3#962|B:-230,175,3,-2,0,-8,6,-4,0,-4,-9,5,-2,7#934|B:-204,172,3,1,2,0,5,-15,-1,-2,-4,0,-1,2#955|B:-218,153,-1,1,3,4,6,-4,0,-4,-1,-1#935|H13p0:-213,171,24,-56,13,-66,38,-113#795|G:-104,82,7,-7,1,-5,0,-7,-4,-5,-10,2,-5,14,3,7#966|B:-22,124,5,0,1,-6,-6,0,-2,5#99|P:112,317,27,-13,19,-25,16,-9#444|P:128,333,11,-29#443|P:-142,221,-21,3,-11,-7,-8,-17,-42,-7,-16,-35,43,-150,12,-6,10,2,23,23#872|F:-142,77,11,2,9,-24,21,-13,25,-56,0,-3,-14,-17,6,-11,-8,-17,-10,-16,-7,-4,-12,3,-2,7,3,29,9,14,-32,101#926|G:-109,-56,6,-1,3,-6,0,-4,-5,-8,-8,-1,-4,2,-2,3,0,8,3,5#823|B:-89,-42,-8,-9,2,-7,4,1,1,6,4,5,0,4#869|B:-109,-45,8,1,-2,-4,-8,-4,-6,-1,-3,3,4,5#836|H17p0:-110,-65,12,56,-88,222#27|F:-90,-96,5,1,8,-8,1,-14,-4,-10,-30,-16,-15,1,-4,9,7,22,8,7#779|B:-97,-121,-5,-2,-1,-5,7,2,10,-2,3,3,-2,2#789|B:-117,-110,-3,-3,0,-2,8,0,2,3,1,6,-5,2#779|G:-103,-106,11,3,10,-2,6,-5,0,-5,-7,-7,-17,3,-4,3#777|B:-87,-98,0,1,3,1,5,-4,1,-2,-4,-1#812|H8p0:-89,-111,-92,-72,-12,-17,-17,-14#573|P:153,178,-8,13,-16,8,-9,1,-1,-10,4,-1,6,10#328|P:-48,-28,-38,57,12,28,11,9#3|B:201,254,5,0,6,-6,-1,-1,-7,3#454|B:217,245,-2,-1,6,-7,2,0,1,2#463|B:199,228,6,-4,-1,-4,-6,0,-7,8,0,3,4,2#428|B:272,26,6,3,2,-5,-2,-4,-3,-1,-3,3#294|B:302,61,2,-6,-8,-2,-9,4,-6,-1,-2,4,2,3#344|B:259,87,1,1,3,1,4,-1,1,-6,-4,-1,-5,3#343|B:257,79,2,2,4,-1,1,-5,-1,-2,-4,1,-2,2#333|B:245,58,4,1,9,-4,-4,-3,-15,0,-1,5#295|B:404,-66,0,-6,3,-4,2,6#339|G:198,245,9,1,5,-3,4,-8,-1,-6,-10,-2,-6,4,-2,5,-1,6#438|F:199,256,-8,-5,-6,-8,-1,-14,3,-7,26,-16,11,-4,16,-1,10,5,2,10,-6,8,-35,29#464|P:266,171,18,-10,19,-1#463|H10p0:204,237,67,-52,53,-35,13,-12#475|G:214,-237,8,0,8,-3,3,-4,-1,-6,-10,-4,-12,3,-2,8#962|F:214,-230,19,-6,4,-10,-9,-11,-20,-5,-40,18,-66,16,-92,-3,-7,7,-2,13,8,16,6,2,17,4,36,1,47,-9,55,-16,12,-1,10,-3,6,-11#967|F:-120,-222,7,5,13,0,42,9,41,6,8,-4,1,-14,-3,-5,-2,-3,-12,-3,-70,-9,-12,1,-9,4#646|H5p0:-143,-239,12,5,70,14,136,13,146,-38#973|G:-62,-297,3,1,10,-1,3,-2,2,-8,-2,-12,-4,-1,-3,1,-9,11,-3,6#630|F:-68,-300,14,28,63,30,48,2,51,-2,12,-4,8,-8,1,-17,-6,-5,-136,-14,-11,-7,-24,-27,-13,3,-9,10#616|H4p0:-54,-308,60,43,218,-14,23,0#965|G:-166,-207,6,5,8,0,3,-3,1,-9,-5,-8,-9,1,-3,3,-3,4#615|F:-167,-199,21,19,19,11,60,26,62,0,9,-1,6,-9,-1,-19,-4,-6,-71,0,-24,-5,-34,-15,-9,-18,-18,-9,-10,-1,-6,3,-3,13#617|H7p0:-158,-212,48,38,68,15,168,-24#940|B:139,-216,5,0,1,-1,0,-4,-5,-1,-1,3#917|B:149,-231,7,0,2,-4,-4,-3,-5,3#911|B:188,-219,3,-1,2,-2,-8,-7,-2,3,1,2#957|B:197,-248,2,0,2,-1,-3,-5,-6,0,-5,2,1,3#936|B:204,-251,-3,-6,3,-3,4,0,3,3,-1,1,-3,1#949|B:48,-277,-1,-2,2,-2,3,0,4,2,-2,2#774|B:33,-277,6,0,1,-4,-7,-1,-2,2#748|B:17,-280,8,1,1,-3,-2,-2,-6,0,-2,3#732|B:-40,-299,5,1,3,-4,-5,-6,-3,-9,-2,3,0,13#654|B:-56,-284,7,-1,2,-9,-3,0,-7,3,-1,3#651|B:-63,-306,-5,3,-1,-5,8,-9,2,-2,2,1,0,4#626|P:142,-92,9,-3,36,-54#38|G:6,-98,9,4,5,0,3,-7,-3,-6,-6,-4,-7,-1,-13,6,3,6#894|F:11,-86,8,2,10,-8,26,7,27,-6,87,-65,4,-5,-1,-14,-5,-6,-10,0,-51,33,-37,27,-10,11,-17,2,-35,-10,-10,5,-8,14#887|H6p0:9,-102,52,5,102,-72,81,-68,30,-6#31|F:0,-33,1,-11,10,-16,16,-7,13,-1,35,13,69,30,25,6,30,16,36,4,41,15,7,10,4,3,32,2,8,8,-2,11,-6,12,-42,-9,-2,-9,-3,-1,-21,1,-76,-9,-29,-17,-124,-38#2|G:311,57,7,-4,3,-11,-6,-8,-10,-3,-6,1,-4,5,1,7#340|G:287,84,-10,-6,0,-8,2,-2,5,-4,15,0,7,1,5,5,-1,8,-6,6#388|F:27,66,-8,-11,-32,-29,-1,-15,4,-13,6,-9,7,-2,34,18,14,29,10,9,40,11,23,3,105,-1,19,3,24,-1,5,-5,42,9,-10,26,-42,6,-24,-3,-15,-10,-10,7,-40,2,-48,-7,-46,-1,-48,-11#107|H9p0:-122,-99,42,19,10,-7,212,85,167,45#352|H18p0:-136,-89,15,3,39,21,127,119,140,23,110,-3#369|F:-205,-162,14,3,7,21,0,9,-18,19,0,30,5,-4,3,3,8,-16,12,-3,10,4,3,8,8,2,2,6,-9,7,-15,-3,-12,17,-24,100,-7,7,-11,-2,-13,-12,0,-14,7,-23,19,-41,3,-18,-12,-28,2,-22,4,-28,8,-18#628|G:-191,-79,4,4,14,-2,10,3,6,-1,3,-4,-1,-3,-10,-8,-11,-3,-13,8#723|G:-206,-130,-4,-18,1,-3,3,-3,6,0,2,1,2,6,-1,15,-3,3,-4,0#664|B:-215,-131,4,1,2,-1,-2,-9,-2,-2,-2,2#642|B:-192,-132,2,0,2,-9,-3,-9,-2,2,-2,12#666|B:-192,-68,4,-2,-9,-14,-2,9,2,4#729|B:-177,-67,8,1,2,-3,0,-2,-10,0,-1,3#751|B:-160,-95,-2,3,1,4,2,3,6,-1,1,-3,-1,-3#752|H12p0:-251,177,4,-41,38,-167,8,-30,-15,-37,13,-48#648|N:-251,177,4,-41,30,-343,7,-7,7,24,10,-10,7,413,28,-425,15,363,0,-390,5,175,2,-25,5,-145,9,135,40,34,2,-15,10,-7,186,424,2,-415,8,-105,15,85,14,467,3,-125,20,134,46,-657,20,42,3,-42,27,36,1,345,27,-3,19,-97,3,148,12,-140,1,128,19,-124,10,5,41,-299#127|I:-203,-146,30,62,302,358,47,-372,45,-147,47,-17,27,336,14,-31,82,-299#135|T:-249,147,0,32,32,-386,8,-5,5,22,10,-9,9,410,6,-59,18,-268,18,267,1,-391,3,176,3,-26,4,-144,9,148,6,-12,33,32,3,-15,10,-7,187,426,2,-418,3,-102,22,81,11,471,3,-126,21,132,45,-654,19,43,7,-44,24,37,1,344,27,-2,18,12,4,39,0,-151,12,140,4,-132,17,6,10,6#386|X575:555,776#334|X256:2140,1482#631|X233:1836,1363#208|X357:1270,998#274|X443:1092,-182#910|X493:162,328#490|X425:1096,397#496|X325:1512,89#604|X418:1228,140#371|X580:-508,274#763|X572:-1431,-398#165|X534:-786,-1424#781|X433:-17,-1997#977|D2:333,634,39,-30,78,-24,72,37,77,25,127,16#387|D2:517,752,56,16,8,18,-12,8,-28,-7,-24,-35#272|D1:-685,-106,17,6,-11,17#235|D2:250,468,14,-42,-39,-88#563|D3:-382,117,-7,-308#417|D3:-383,47,-21,-5,-37,-33,-8,-100,-69,-29#359|D2:849,-661,-16,-14,-29,1,-43,39,-111,56,-25,22,-8,-2,-5,-38,-123,-114,-31,4,-26,25,-30,13,-26,-25,-25,-6,-88,9,-40,-37,-23,-10#459|D3:-463,176,8,14,42,25,21,25#845|D2:-626,150,18,8,46,0#593|D3:-516,526,229,-80,0,-110,36,-139#943|D3:-456,244,-57,-73#655|D3:406,-287,-68,7,-136,-6,-37,-9,-45,10,-123,-8,-54,-45,-109,107,-56,9,-23,79,-25,10,-58,-12#524|D3:-407,150,4,25,144,10#923|D3:-506,-60,8,58,-10,32#519|D3:-387,-142,-68,-13,-29,-21,-5,-13#319|D3:-318,181,2,-49#813|D3:-330,-190,5,316#798|D2:-562,158,99,18,14,-11,0,-10,-185,-162,-1,-18,23,-17,17,0,17,11,166,142,96,21,65,65#943|D2:-251,197,46,28,121,12,80,25,133,111,59,29,62,66#718|W:-790,-484,13,1,27,-7,-8,-27,-12,-1,-8,13,-7,3,-7,14#714|W:-262,886,16,6,-5,-19#622|W:642,-695,8,15,9,-8,-10,-12#946|W:-537,231,18,16,11,-13,-19,-20#684|W:-696,-834,-4,11,18,5,7,-12,-10,-5#474|W:-962,-932,6,13,12,-1,2,-16#116|W:-1148,391,1,29,14,0,4,-11,-1,-14#262|W:178,-787,3,7,11,6,5,-3,4,-18,-6,-2#395|W:-521,571,2,6,5,2,6,-2,2,-5,-2,-6,-5,-2,-5,2#48|W:-854,-414,-23,38,-9,28,15,-17,31,-9,7,-12,15,-7#783|W:-530,-756,-2,9,2,5,6,-7,5,0,0,-5#721|W:911,1276,10,18,9,-5,-3,-16#206|W:1106,-567,9,3,4,-9,-10,-4#532|D2:726,658,18,11,3,24,-4,42,-21,58#518|D2:438,830,-37,-9,-6,-11,5,-21,41,-56,26,-17,25,-6,27,1,103,35,7,23,-25,61#437|D2:586,833,-84,-59,-3,-13,18,-9#272|D2:326,644,-84,168#57|D2:225,338,-12,-41,9,-33,44,-46,82,-63,9,-28#484|D2:250,468,39,93,36,60#946|C:1126,223,23,-28,13,-44,-12,-49,-14,-13,16,-13,44,0,13,-39,-12,-37,-29,-32,-28,2,-13,-17,13,-26,-8,-28,-47,-24,-27,-33,-62,0,-33,-25,32,-30,-8,-17,-100,-7,-82,13,-251,111,22,33,-57,0,-4,22,11,34,-58,10,24,29,-56,21,-13,39,3,45#546|C:900,544,-13,-66,12,4,12,-40,26,0,12,-43,37,-24,43,2,8,-32,21,-26,19,-3,28,-68,-15,-22#319|C:662,529,118,-11#301|C:580,515,66,32#196|C:426,120,3,23,56,75,-29,67,29,115,-6,47#926|D2:325,621,17,5#968|D2:326,644,-1,-23#946|D2:325,621,8,13#967|D2:333,634,-7,10#970|D2:344,572,-27,37#926|D2:340,574,19,6#939|D2:333,594,-11,-13#903|O:3,-1070,1,39,116,6,65,58,-18,-75,25,16,61,125,-13,-78,18,-83,61,58,33,3,12,-50,32,-17,-14,-22,-115,-4,5,-58,-36,-11,6,49,-60,10,-44,39#70|O:-398,-1215,34,-38,71,-17,180,14,57,24,11,29,-36,19,-63,-14,-120,10,-111,-4#427|O:-292,-1046,-68,73,5,82,-54,13,31,28,-75,42,128,29,53,-70,80,-8,190,91,43,-18,-16,-30,-76,-26,62,-7,-21,-77,-165,-83,-5,-21,36,-29,-11,-26,-37,-2,-36,50#731|O:-737,-983,-27,46,73,34,112,29,5,-38,35,3,6,74,33,-95,-2,41,42,20,-6,-82,-43,-31,-41,47,-72,-92,-67,66,-40,-4,51,-30#321|O:-854,-898,23,-21,19,27,82,22,4,11,-84,-11,-37,-12#265|O:-992,-1143,20,46,-14,72,10,20,25,3,10,-18,-8,-43,19,-61,20,3,6,-23,-44,-39,-19,2#843|V:264,-820,-75,60,48,33,-44,32,34,39,113,-61,83,27,101,-130,-51,-62,-194,-7#387|V:716,-580,-6,-19,-21,12,5,38,33,21,15,-4,34,-65,-36,17,-1,-24#135|V:686,-588,6,47,-50,-5#96|V:561,-621,-24,-19,-5,10,-23,-9,-31,37,11,21,51,-24,48,40,17,-2,-1,-31#6|O:449,70,76,50,20,133,-26,57,17,23,59,-16,52,-155,74,-122,78,-28,144,30,46,-20,-34,-96,-68,-9,-19,-56,-115,-12,-153,25,-9,59,-36,9,-39,104#562|V:-126,731,-19,25,161,127,14,-24,-7,-14,-32,-11#825|V:35,582,-35,45,149,171,-14,-39,55,-4,37,-81,0,-78,-72,-91,-107,-3,-70,-43,-10,87,35,-4#545|V:-46,1089,44,56,179,33,-21,66,62,25,-32,169,-109,-104,-99,25,-81,-19,2,-129,27,-95#45|V:-1069,889,-14,24,19,6,2,29,28,9,61,-175,-36,-7,-68,33,-24,69#773|V:-1121,1024,-62,128,74,9,49,-131#967|V:-782,1067,-40,95,48,15,18,25,50,-105#391|V:-986,1176,59,13,13,-39,-13,-3,74,-184,-49,-11#50|U:-320,-495,17,9,4,10,144,11,6,10,5,-8,11,10,29,7,-128,11,6,5,2,300,25,5,9,2,-187,8,7,33,8,176,29,20,9,7,-180,7,6,20,0,168,20,10,10,3,33,18,7,27,3,-176,11,10,18,0,-9,8,5,0,2,151,28,4,12,4,-166,17,5,2,3,191,10,6,17,4,-160,10,6,5,45,560,6,6,3,11,3,16,7,3,1,-11,10,8,23,98,-534,8,8,10,40,-27,14,11,24,97,268,5,5,3,110,404,11,5,0,2,-7,12,9,0,7,21,18,6,0,0,-7,18,9,0,7,-25,8,5,21,2,-8,7,5,21,1,-6,7,5,2,9,-71,13,13,13,5,84,11,5,0,0,-6,11,7,1,0,50,12,11,18,1,-59,14,9,21,97,194,26,17,32,5,19,23,22,14#982|U:288,523,28,25,14,5,24,20,13,15,5,10,8,6,29,3,-15,14,7,16,3,24,14,8,11,1,53,14,6,25,2,-62,12,5,12,1,-7,13,4,16,0,25,8,7,29,6,5,9,6,28,2,-10,7,5,8,1,-15,15,5,30,1,30,9,7,28,1,-20,10,7,10,5,27,11,6,10,0,-15,14,6,8,4,-5,14,7,8,5,34,11,7,9,3,-520,20,7,20,0,475,17,12,9,6,1,9,9,27,3,31,17,8,3,2,-499,73,32,20,1,14,10,9,20,2,-47,7,4,2,1,513,8,4,5,2,11,28,11,3,0,-507,16,5,20,5,34,9,5,20,11,476,17,6,21,4,-626,67,11,29,5,631,15,6,0,1,-5,14,3,0,7,-601,42,34,27,18,-26,11,10,26,13,638,31,15,32#582|U:442,592,24,15,34,289,-340,12,8,15,5,-84,29,25,1#70|a0:404,-9,-12,-10,-4,4,11,17,14,6,-2,-9,-13,-12,-14,-14,-10,-6,-3,-2,-2,-3,-5,-7,-11,-9,-9,-9,-6#275|a1:412,-10,-11,-10,-2,4,11,17,17,11,-1,-9,-11,-12,-13,-11,-10,-5,-2,-3,-3,-4,-4,-8,-10,-11,-12,-9,-7#294|a2:420,-8,-10,-8,-2,6,9,15,16,12,1,-6,-11,-11,-11,-9,-6,-5,-2,-2,-2,-3,-4,-7,-10,-13,-13,-11,-11#314|a3:429,-6,-8,-5,0,6,8,11,12,11,5,-3,-9,-11,-9,-7,-4,-4,-1,-1,-2,-1,-3,-7,-11,-14,-15,-14,-14#333|a4:441,-3,-5,-1,1,3,5,7,9,10,5,0,-7,-8,-7,-5,-4,-2,-2,-1,-1,-1,-3,-8,-12,-15,-16,-18,-15#347|a5:459,-2,-1,-1,1,1,2,2,6,7,4,-1,-4,-4,-5,-5,-3,-2,-2,z3,-4,-8,-16,-19,-17,-19,-16#353|a6:477,1,z3,-1,-1,0,1,3,1,-2,-3,-2,-3,-4,-3,-2,-1,1,0,-2,-2,-8,-19,-25,-18,-18,-17#353|a7:490,3,1,0,-1,-2,-2,-2,-2,-1,-2,-2,-3,-2,-3,-4,-3,-2,0,0,-1,-1,-2,-9,-17,-24,-22,-18,-16#353|a8:497,3,1,-1,-1,-1,-2,-3,-3,-3,-4,-4,-3,-2,-2,-4,-2,-2,0,1,-3,-2,-3,-8,-16,-24,-22,-18,-16#353|a9:501,2,0,-1,0,-2,-4,-3,-2,-4,-3,-4,-4,-3,-2,-2,-2,-1,0,-1,-2,-2,-3,-8,-16,-21,-24,-20,-17#352|a10:504,z4,-5,-7,-2,0,-5,-3,-3,-3,-2,-2,-2,-2,-1,-2,-1,0,-2,-2,-7,-15,-21,-25,-24,-23#345|a11:508,0,-2,-2,-2,-8,-8,-1,0,-2,-3,-1,-2,-2,-1,-2,-3,-3,-1,0,0,-1,-1,-5,-15,-23,-30,-30,-27#333|a12:514,-1,-4,-5,-5,-7,-7,-3,0,0,-1,-2,-1,-1,-1,-3,-3,-3,-1,1,-1,-1,-2,-5,-13,-26,-38,-35,-29#317|a13:523,-4,-8,-7,-7,-6,-7,-2,-1,1,0,-1,-1,-2,-1,-2,-4,-3,-1,2,0,-1,-3,-9,-16,-32,-39,-28,-41#300|a14:530,-8,-7,-8,-9,-6,-8,-2,z3,-1,-1,-1,-1,-2,-4,-3,-2,2,2,0,-4,-11,-24,-33,-39,-31,-40#289|a15:534,-8,-7,-9,-9,-8,-7,-4,z3,-1,-2,0,0,-2,-2,-4,-3,4,2,-1,-5,-15,-26,-32,-43,-39,-33#280|a16:541,-11,-9,-9,-8,-8,-8,-4,-1,0,-2,-2,z4,-2,-2,1,2,-3,-1,-7,-16,-24,-36,-48,-46,-24#273|a17:548,-11,-11,-11,-9,-7,-7,-5,-3,-1,-2,-2,0,1,1,0,-1,-1,1,-4,-2,-1,-8,-17,-24,-40,-51,-44,-23#266|a18:555,-9,-12,-14,-11,-9,-6,-6,-3,-3,-1,0,1,0,1,0,0,-2,-3,-1,-3,-5,-10,-16,-25,-43,-50,-39,-22#264|a19:560,-9,-12,-14,-13,-11,-7,-8,-4,-3,-1,0,2,4,2,0,-1,-2,-5,-3,-6,-9,-10,-16,-24,-42,-48,-33,-20#267|a20:560,-7,-11,-14,-14,-12,-9,-9,-8,-5,-1,1,4,5,5,2,0,-2,-7,-7,-9,-10,-12,-14,-22,-36,-44,-30,-20#274|a21:557,-5,-11,-11,-14,-13,-10,-12,-10,-8,-2,1,4,7,7,6,2,-3,-8,-10,-10,-12,-12,-12,-20,-29,-39,-27,-21#285|a22:552,-5,-8,-9,-14,-11,-11,-14,-13,-10,-4,-1,3,7,9,8,5,-3,-7,-10,-10,-13,-11,-13,-21,-25,-29,-25,-19#298|a23:544,-4,-6,-6,-11,-11,-12,-15,-15,-11,-6,-2,0,5,8,10,6,1,-5,-7,-10,-13,-13,-15,-19,-21,-20,-18,-16#318|a24:535,-4,-3,-5,-10,-8,-13,-15,-14,-11,-7,-6,-3,1,6,9,8,5,2,-3,-8,-13,-15,-16,-16,-16,-13,-13,-11#343|a25:526,-4,-4,-4,-9,-7,-10,-14,-12,-9,-8,-8,-7,-3,1,7,10,10,7,2,-5,-9,-12,-14,-14,-13,-10,-10,-7#370|a26:520,-5,-5,-7,-10,-7,-7,-9,-8,-7,-8,-9,-10,-7,-2,3,9,11,12,8,-1,-5,-5,-9,-9,-12,-12,-9,-7#393|a27:518,-5,-7,-11,-12,-8,-6,-6,-3,-3,-5,-10,-10,-10,-6,-2,5,10,13,13,5,0,-1,-1,-4,-9,-11,-8,-7#419|a28:517,-5,-9,-12,-12,-11,-8,-2,0,0,-3,-6,-10,-11,-9,-6,-1,6,12,13,12,7,4,4,2,-2,-7,-8,-6#449|b0:607,-17,-24,-24,-23,-13,-15,0,2,-22,-20,-26,-29,-23,-24,-8,-9,-6,-1,10,-7,-20,-13,-7,-3,0,-2,9,20,22,8#342|b1:632,-20,-18,-22,-27,-27,-39,-18,-9,-10,-22,-20,-13,-4,-12,-8,-3,5,30,24,-36,-37,-13,0,-1,3,7,12,12,-2,-6#358|b2:642,-26,-17,-17,-16,-11,-39,-33,-12,-6,-22,-12,5,5,-10,-16,8,11,13,1,-22,-32,-10,6,-9,-5,0,-5,-14,-10,-5#342|b3:640,-25,-21,-18,-14,-22,-33,-1,17,1,-13,-15,3,-2,-14,-11,-7,-4,-6,-4,-7,-6,-13,-9,-22,-8,-9,-10,-9,-14,-6#338|b4:614,-12,-10,-20,-24,-50,-53,0,34,21,8,-6,-10,-4,-6,-4,-12,-7,-9,-6,-1,-4,-9,-16,-2,-2,-3,-11,-9,-12,-15#360|b5:575,-19,-23,-54,25,-55,-40,-21,7,19,37,30,-4,-31,-3,14,-13,-9,2,2,-6,-11,-5,4,4,-13,-6,-5,-16,-13,-10#362|b6:525,-14,-35,-30,-25,-10,-30,-37,3,13,19,36,13,-24,-10,17,-6,-16,11,9,-5,-8,-1,25,7,-13,-13,-10,-19,-12,-11#349|b7:440,24,-35,-39,-28,-7,-13,-22,-2,-2,12,23,13,-30,-3,31,-9,-23,-6,-1,11,10,-7,26,19,8,-1,-10,-24,-11,-11#333|b8:398,-16,-4,-3,-19,-9,0,13,-11,-29,-16,-4,-1,-17,0,12,-6,-8,-7,3,18,9,-16,13,5,-4,18,2,1,10,-6#326|b9:456,-14,-8,-20,-23,-13,11,19,-7,-27,-56,-11,-8,7,2,-16,-16,-6,-6,-3,6,3,-21,0,3,-7,-4,0,16,32,14#303|b10:532,-34,-20,3,-39,-25,10,-4,-26,-19,-17,16,-25,11,10,-25,-32,-16,-4,-16,-22,-8,4,-11,-6,-9,-12,-9,4,13,14#238|b11:570,-36,-16,25,-35,-56,4,-18,-41,-14,21,8,-31,14,42,-20,-36,-18,-8,-22,-32,-8,29,-18,-28,-18,-28,-23,-5,-4,3#201|b12:570,-14,-9,6,-9,-43,-30,-24,-28,2,10,11,-10,9,25,-1,-20,-8,-2,-23,-49,-27,44,2,-22,-33,-56,-40,-19,-13,-6#193|b13:543,-4,-3,-4,-2,-9,-28,-20,-16,-17,12,37,4,-5,-4,-7,-9,-5,-2,-29,-64,-34,21,41,19,-34,-70,-47,-33,-16,-22#193|b14:531,-19,8,-16,3,11,2,-13,-15,-17,14,15,0,-12,-6,-10,-6,-5,-3,-24,-70,-66,-21,34,73,22,-70,-53,-46,-28,-22#191|b15:549,-32,-19,-21,19,24,15,0,7,-1,-7,-11,-19,-20,-2,-3,-5,-7,1,-28,-104,-74,-27,8,67,69,-8,-50,-43,-39,-36#203|b16:552,-17,-31,-34,21,31,13,-6,6,9,8,-12,-27,-24,-6,-4,0,-4,-1,-47,-128,-54,-21,5,66,72,3,-46,-2,-24,-64#234|b17:531,-10,-13,-27,-11,29,18,-7,7,25,19,-2,-34,-32,-15,2,6,-8,-17,-51,-122,-47,-10,17,72,45,-25,-46,-2,6,-21#277|b18:515,-3,-22,-18,-15,28,16,-7,11,23,17,6,-22,-36,-36,-1,23,-5,-32,-45,-79,-43,-8,31,74,22,-53,-61,-20,12,22#294|b19:491,16,-13,-21,-18,24,12,1,-1,15,19,1,-13,-26,-34,-23,5,28,-13,-40,-34,-21,-2,33,27,-6,-32,-83,-46,-5,20#261|b20:465,23,2,-17,-19,25,0,-10,7,20,16,5,-26,-31,-2,-19,-26,17,31,11,-16,-12,-16,-30,-18,4,-7,-70,-60,-26,5#226|b21:443,14,9,-7,-12,22,-8,2,25,19,10,8,-22,-41,-14,1,-25,-7,62,48,4,-28,-66,-67,-19,5,-2,-35,-61,-49,-4#205|b22:446,-7,10,-5,9,4,-13,11,18,23,13,4,-6,-27,-35,-27,-9,23,59,38,2,-41,-67,-67,-29,9,-10,-51,-30,-32,-13#200|b23:465,-30,-6,1,16,-5,-5,-3,7,16,19,-3,-1,-2,-25,-25,-19,31,34,0,28,-22,-75,-74,-28,26,2,-53,-38,-22,-8#201|b24:488,-31,-19,-10,2,-10,2,0,2,8,16,9,-9,-4,-23,-25,-11,15,29,4,31,-27,-93,-55,-7,17,18,-32,-42,-30,-6#207|b25:471,-9,-13,-9,-15,-6,-1,-2,2,2,6,12,-4,-5,-24,-38,-11,2,21,26,14,-53,-60,-21,-5,-2,9,-10,-39,-22,-5#211|b26:456,-14,-10,-6,-7,-3,-1,0,-3,-2,-2,7,13,6,-22,-47,-12,-8,-5,3,-1,-31,-17,-8,-3,-4,-5,-10,-20,-17,-3#224|b27:449,-3,-8,-9,-4,0,0,-13,-6,-2,-2,-1,32,16,-13,-56,-30,-10,-12,-11,-8,-10,-5,-5,-6,-3,-10,-8,-8,-10,-7#237|b28:414,25,4,0,-1,10,-13,-24,-8,-10,-10,-3,24,15,0,-35,-38,-14,-15,-6,-5,-12,-3,-7,-4,-2,-18,-8,-8,-5,-11#232|b29:378,22,27,21,9,4,-15,-9,-6,-35,-7,-9,-19,-4,0,-5,-15,-7,-10,-2,5,-14,-8,-15,-17,-4,-9,-11,-3,-4,-12#226|b30:373,11,30,31,23,0,-9,-3,-11,-25,-4,-15,-19,-18,-8,-9,-9,-8,-9,1,28,-1,-13,-18,-25,-18,-8,-5,2,-5,-13#246|c0:299,42,-10,-37,-9,-4,3,-18,-21,-14,-19,-23,-19,-19,-9,-21,-19,-4,-10,-16,-8,-12,-13,-11,-6,-5,-5,-7,-3,-2,0#0|c1:348,-4,-17,-23,6,-27,-12,-14,-23,-21,-16,-19,-15,-13,-11,-3,-12,-17,-10,6,-22,-24,-16,-15,-4,-9,-2,-1,-3,-5,-2#0|c2:362,-9,-19,-38,7,-14,-40,-23,0,-6,-29,-14,-15,-22,-1,-12,-19,-4,-8,-13,-4,-21,-6,-10,-17,-1,-3,-8,-5,-8,0#0|c3:359,-17,-9,-18,-45,-26,5,-5,-32,-27,-18,3,-23,-10,-12,-2,-8,-15,-7,-16,-19,-10,-7,-3,-6,-4,-8,-7,-8,-4,-1#0|c4:345,0,-45,-34,-23,-25,19,-11,-12,-21,-32,-29,1,-9,-1,-14,-2,-11,-13,-15,-9,-11,-8,-9,-2,-9,-3,-6,-7,-2,-2#0|c5:293,36,-29,-72,-22,-19,16,-14,-32,-14,-4,-11,-5,-21,7,-11,-5,-13,-10,-8,-9,-8,-8,-4,-6,-7,-5,-6,-3,-4,-1#1|c6:272,29,-13,-61,-35,-17,-7,-13,-13,-18,-7,1,5,-16,-18,-13,-2,1,-14,-6,-9,-5,-6,-5,-3,-2,-9,-7,-3,-4,0#2|c7:255,32,-34,-11,-25,-52,-16,-8,-10,-13,-9,-7,-15,-5,-1,-14,1,-10,3,-6,-9,-8,-7,-1,-5,-5,-3,-5,-5,-4,-1#2|c8:229,5,-2,-22,-16,-10,-33,-15,-4,-16,-6,-6,-6,-8,-6,1,-12,-15,-6,-5,-4,-6,-4,-6,-5,-2,-4,-4,-4,-1,0#7|c9:228,-23,-7,15,-12,-35,-4,-2,-6,-31,-10,-7,-9,2,-1,-24,23,-12,-16,-20,-9,-8,-2,-2,-5,-4,-5,-3,-4,-1,-5#1|c10:210,-4,-15,-9,-3,24,-23,-2,-18,-26,-20,-11,-13,-10,-14,-1,1,7,-4,-13,-7,-14,-13,2,-2,-4,-4,-2,-4,-3,-5#0|c11:210,-14,-11,-12,-7,9,-2,-22,11,-19,-14,-21,-10,-10,-12,-14,-7,-6,-7,-5,-3,-2,1,-14,0,-3,-2,-3,-4,-4,-3#0|c12:172,15,-8,-7,-16,1,1,-13,-14,-9,3,0,-3,-20,-14,-19,-3,-8,8,-8,-12,1,-9,-16,-9,-2,-2,1,-3,-5,-2#0|c13:166,-19,4,9,-13,-2,-9,-11,-7,15,8,-41,15,-25,2,-1,-5,-2,-13,-17,-4,-20,-3,-3,-10,-4,-2,-3,-2,-3,0#0|c14:191,-10,-15,-27,4,-23,16,-10,-12,-8,32,-9,-25,-18,-14,-2,-16,-8,3,4,-10,-13,-7,0,-6,-5,-2,-7,-3,0,0#0|c15:177,8,-18,-13,-13,-9,-21,1,-2,-9,5,14,-11,-6,2,-10,-27,6,-31,-2,-6,-11,-10,-3,-4,3,-7,-2,-1,0,0#0|c16:168,-6,10,-6,-21,-12,-14,-10,-11,-3,-1,8,-9,0,11,-17,5,-15,-31,-5,-14,-6,-4,1,0,-16,0,-1,-1,0,0#0|c17:167,-19,23,3,-13,-18,-19,-13,-14,-12,5,-6,11,-11,1,-9,3,-22,-14,-11,-10,-4,-2,4,-19,0,-1,z4#0|c18:166,-23,-4,17,-6,-6,-9,6,-18,-14,-21,-13,1,17,-11,-12,-1,-11,-9,-4,-1,-11,-8,-22,-1,-2,z5#0|c19:169,-28,-16,15,3,-14,-5,-7,0,4,-5,-20,-25,15,-2,-4,-14,-8,3,-8,-8,-9,-11,-18,-7,z6#0|c20:129,-12,-7,6,21,1,-33,-1,9,-12,7,-4,-24,-11,-4,5,-1,-5,-5,-12,-6,-12,-8,-15,-6,z6#0|c21:140,-13,-9,-18,4,9,8,-16,-24,12,-2,3,-6,-13,-13,-7,20,-15,-18,0,-11,1,-21,-6,-5,z6#0|c22:157,-11,-15,-30,-3,-8,25,-9,-13,-6,-18,1,-5,3,-5,-1,0,4,-23,7,-18,-15,1,-17,-1,z6#0|c23:174,-31,-15,-25,-22,-6,12,28,-26,-19,-3,-5,-9,-7,7,6,-8,8,-8,-15,4,-13,-10,-16,-1,z6#0|c24:178,-32,-22,-13,-9,-17,-19,21,10,-17,-2,-15,0,-20,5,7,-18,15,-12,-7,-8,17,-25,-15,-2,z6#0|c25:142,4,-26,-17,-5,-14,-7,-21,32,-13,-7,10,-14,-23,7,-1,-5,-10,12,-14,-8,4,-13,-12,-1,z6#0|c26:120,-4,10,-22,8,-9,-39,0,-4,14,-17,7,-9,-17,0,9,2,-6,-9,-14,13,-18,2,-15,-2,z6#0|c27:109,-10,4,-9,-14,21,-13,-35,-8,11,-5,-6,2,-8,-4,1,10,-3,-8,2,-21,6,-3,-15,-4,z6#0|c28:101,-2,-17,7,-22,6,13,-18,-28,20,-11,-6,2,-4,0,-7,6,-1,-4,-8,-3,-16,6,-9,-5,z6#0|c29:83,11,-13,1,-16,-14,7,-5,-3,-18,12,-2,0,-5,-5,-2,7,-1,-2,-5,-9,-4,-10,-4,-3,z6#0|c30:77,10,-15,-14,-6,-5,-1,7,-5,-13,11,-6,-4,15,-9,-20,6,6,-3,-2,-7,-8,-10,-3,-1,z6#0","lahinch":"K:232,-635,7,-9,72,39,-5,44,37,8,-45,203,-20,64,-91,160,-66,244,-143,379,-16,39,-9,3,-29,109,-71,127,-24,27,-11,-9,-48,-145,-45,-39,-59,-89,-71,-61,-68,-38,-73,-80,-14,-37,4,-84,19,-47,74,-116,31,-88,97,-125,272,-256,86,-36,-5,-4,129,-133,32,6,44,-62#579|k:81,822,-24,19,-60,-6,-82,-22,-52,-32,68,-127,85,-231,19,6,62,-93,72,-191,48,-150,15,-86,17,-34,37,-62,9,4,31,-62,9,4,11,-21,-9,-5,24,-52,13,14,52,21,-4,11,99,23,22,-81,110,49,-7,123,-44,190,-63,148,-122,217,-80,78,-263,310#858|B:190,-177,2,4,-3,5,-3,0,-1,-2,0,-5#10|G:268,-364,8,-13,5,-3,4,0,6,4,1,5,-7,17,-8,2,-6,-1,-3,-3#909|B:288,-331,-3,3,-3,-2,3,-5#947|B:287,-342,-3,1,-2,0,-1,-4,3,-1,2,1#938|B:257,-351,-2,1,-3,-1,-1,-5,7,2#901|B:256,-363,-2,-2,0,-2,2,-1,3,1,1,2#892|B:-106,-292,1,-3,-1,-2,-4,1,0,4#595|B:-94,-269,2,-5,-4,-1,-3,3,1,2,3,2#634|G:-104,-286,-10,-4,-7,-1,-7,7,-1,4,7,11,7,4,14,-12,0,-6#613|G:50,-194,-17,19,-4,0,-4,-3,-1,-2,2,-9,12,-13,3,-1,7,2#844|B:55,-195,3,0,0,3,-2,0#861|B:59,-202,0,3,-4,1,0,-4#850|B:141,-308,1,-2,-2,-1,-3,1,1,3#828|B:148,-319,-2,0,-1,-3,4,-1#823|B:123,-345,-2,0,-2,-2,2,-4,2,-1,3,2,-1,3#775|B:129,-357,-2,2,-2,0,-1,-3,1,-2,2,-1,1,1#765|B:126,-397,3,-4,-2,-4,-5,3,1,4#722|B:137,-403,3,-2,-2,-4,-1,-1,-3,1,-1,5#726|G:231,-579,4,-12,-1,-10,8,-5,9,3,2,8,-8,21,-5,3,-4,-1#661|B:254,-564,1,2,-3,3,-3,-1,-1,-2,2,-4,4,1#686|B:224,-582,-1,-5,4,-2,2,1,0,5#643|B:219,-558,-2,-4,4,-2,1,1,1,4#661|B:220,-546,-1,-2,2,-3,5,1,0,3,-1,2,-3,1#675|B:213,-523,-2,-4,1,-1,4,0,1,3#689|B:243,-514,-2,-2,1,-4,5,0,0,4#728|B:-306,-118,2,-1,0,-2,-3,-4,-2,2,0,1,2,3#571|B:-298,-105,3,4,3,-2,-1,-4,-3,0#594|B:-220,-59,3,-1,-6,-5,-1,2,1,3#714|B:11,230,0,-5,3,1,0,4#244|G:-32,70,1,4,5,4,9,0,4,-3,5,-8,3,-10,-4,-7,-9,-2,-8,5#27|B:-38,67,-4,0,0,-4,5,0#26|B:-11,80,3,3,3,-3,-1,-2,-3,-1#68|G:68,68,8,3,7,-3,1,-7,5,-9,-1,-9,-3,-2,-8,-1,-8,4,-4,15#124|B:74,88,4,3,3,-3,-4,-3,-2,0#160|B:61,83,-3,2,0,-1,-1,-3,1,-3,3,1#140|B:87,65,0,-2,4,0,1,3,-2,1#157|G:134,-27,4,8,0,15,10,3,5,-2,3,-3,4,-16,-2,-11,-14,-7,-7,1#98|B:135,-72,-1,4,-4,-2,1,-3#58|B:180,-140,-2,3,-4,-2,2,-4,4,1#38|B:54,-137,0,2,-2,0,-4,-1,-1,-2,4,-1#909|B:76,-141,-2,3,-3,-3,4,-1#930|B:90,-117,-1,-4,-2,0,-2,1,1,4#967|B:117,-126,2,-7,-3,-1,-3,1,-1,6,2,1#985|B:132,-161,4,-6,-4,-2,-4,5#961|Q:255,-435,44,22,132#18|F:127,-108,-7,-7,1,-7,57,-108,25,-32,47,-84,10,-6,3,-15,15,-17,12,1,5,9,-4,32,-9,6,-1,13,-38,68,-18,18,-21,13,-13,13,-11,19,2,17,-2,6,-30,53,-9,10#35|H18p5:96,106,48,-164,53,-178,83,-130#911|G:292,-494,18,6,-5,24,-4,1,-4,-2,-14,-13,1,-4#799|F:49,-187,6,-16,10,0,61,-41,31,-30,34,-63,30,-33,0,-8,-8,-2,-40,30,-45,67,-25,27,-46,39,-9,6,-17,5,-10,15,-1,12,6,7,9,0#860|H1p4:280,-428,-129,143,-114,94#843|G:284,-569,-3,-5,0,-5,8,-9,1,-7,5,0,-2,22,-3,4#718|B:298,-587,-2,-2,2,-3,2,3#708|F:296,-586,0,13,-6,9,-9,-4,-6,-6,0,-11,12,-12,9,0#696|F:249,-609,6,4,3,6,-8,28,-4,4,4,14,-10,34,5,12,-3,24,-13,35,-11,3,-16,-9,-1,-10,22,-60,-1,-11,7,-11,-6,-32,8,-7,-1,-16,6,-7#625|F:199,-427,3,7,-6,9,-68,42,-31,44,-8,0,-13,-9,-1,-5,5,-11,38,-41,31,-14,37,-26,5,-1#756|H2p5:-7,-188,123,-185,105,-93,20,-122#650|F:-112,-264,15,-12,11,-1,13,-8,5,-4,0,-9,-17,-5,-19,12,-4,1,-6,-6,-14,7,-5,8,2,6,11,13#615|F:5,-353,4,-19,7,-6,18,-15,17,-6,11,-14,10,2,-9,28,-25,38,-26,11,-10,-5,-1,-5#654|H3p4:168,-558,-145,203,-138,76#603|F:77,-85,-3,5,5,13,18,15,22,26,16,4,2,18,7,3,10,-1,6,-19,0,-16,-51,-35,-18,-16,-9,-2#989|F:21,-109,-31,-30,-38,-14,-8,-7,1,-8,45,15,18,21,20,10,-2,10#911|H4p5:-206,-271,224,149,131,102#129|G:0,6,-3,-3,3,-12,-3,-10,1,-6,4,-3,6,4,6,26,-5,4#15|G:62,-33,-2,1,-5,0,-5,-3,-2,-7,2,-4,5,0,8,6#23|H5p3:145,19,-138,-28#995|G:-314,-132,1,-5,14,-4,2,1,15,16,-4,6,-9,3,-4,-2,-4,-8,-10,-4#555|F:-305,-144,-7,2,-6,7,6,16,14,10,9,2,1,9,5,6,20,10,4,-6,-3,-12,-10,-10,-18,-31#566|F:-198,-46,-6,18,6,9,8,3,63,5,18,-6,3,-7,-3,-11,-7,-5,-17,3,-17,-2,-33,-20,-10,3#748|H6p4:49,-57,-230,23,-117,-95#570|B:-443,111,-2,-4,4,-1,1,4#667|G:-466,123,-3,-7,7,-10,3,-8,8,-5,5,3,2,7,-6,11,-8,10#663|F:-453,122,6,-8,9,2,16,-21,18,-11,19,-8,15,3,6,0,4,-3,32,-47,2,-17,-10,-31,-4,-3,-9,4,-5,26,-7,17,-26,34,-13,10,-27,2,-11,15,-21,8,-12,18,0,8,11,5#662|G:-388,171,-7,-6,-1,-10,3,-9,2,-2,9,-1,4,4,5,18,0,4,-4,5#794|F:-394,171,-6,-12,6,-19,6,-4,18,1,9,16,-1,11,-4,9,-11,6#799|B:-424,264,-1,-3,3,-2,1,3#838|B:-433,247,-1,-3,3,-1,1,3#813|B:-446,267,-1,-4,4,-1,0,2#818|G:-440,284,-5,-4,0,-7,4,-8,-1,-10,7,-4,5,3,3,9,-5,20#848|F:-445,285,-3,-13,6,-10,-11,-15,7,-10,10,-1,3,-6,5,-1,5,5,4,12,-1,7,-6,7,-2,22,-4,5#852|B:-139,79,-2,-2,1,-4,7,1,-1,5#942|G:-131,88,1,-5,11,-9,13,-18,6,-3,7,2,-1,10,-14,16,-15,9#964|F:-139,82,15,-6,18,-23,10,-1,5,4,-1,9,-22,29,-36,24,-19,30,-82,36,-9,-3,1,-6,14,-17#910|H7p4:-280,-200,-86,257,-90,53#651|H8p3:-473,130,38,139#831|H9p4:-407,291,297,-218#960|B:-313,332,-1,-4,5,-1,-1,5#22|B:-298,361,-3,-2,2,-4,2,0,2,3#63|B:-315,365,-2,-3,4,-2,2,3,-1,2#53|B:-345,356,-1,-1,1,-3,5,0,0,2,-3,3#14|G:-340,371,-3,-12,12,-11,3,-1,7,2,2,6,0,4,-4,8,-11,7,-5,-1#34|F:-343,373,-3,-14,6,-4,7,-14,4,-3,20,0,5,-10,16,-6,31,-35,12,-3,17,-13,21,-26,18,-13,13,-14,12,-1,11,7,-5,19,-17,12,-4,15,-28,8,-30,22,-7,9,-14,4,-7,5,-11,26,-17,11,-7,0,-5,18,-29,8#47|H10p4:-69,64,-154,213,-108,83#29|B:-508,337,-1,-4,3,-1,2,3#828|B:-520,344,-1,-1,0,-3,3,-1,2,4#824|B:-519,320,-1,-2,2,-2,5,2,-2,3#803|G:-535,329,1,-9,3,-4,3,0,7,7,8,0,3,4,0,4,-4,5,-14,-2#803|F:-538,319,1,12,24,8,5,12,3,1,7,-4,14,-19,-6,-5,-19,-6,-14,-10,-12,5#775|G:-437,376,-3,-3,-2,-9,1,-5,4,-3,5,3,5,9,-3,6,-3,2#940|B:-440,385,-1,-4,3,-1,3,3,-1,1#945|B:-420,372,-1,0,0,-3,3,0,1,3#952|F:-440,350,-6,5,5,23,32,6,1,-3,-14,-8,-9,-19#920|H11p3:-368,340,-155,-13#801|B:-225,563,-1,-1,0,-4,4,-1,2,1,-1,4#341|B:-165,702,0,-3,1,-2,4,1,-1,5#542|B:-154,709,-1,-2,1,-2,3,0,2,3,-1,1#559|B:-174,721,0,-5,5,1,-2,4#550|B:-153,741,-1,-4,4,-1,1,1,-1,4#591|G:-171,737,-1,6,4,5,13,-3,-1,-6,4,-9,-6,-14,-6,-1,-7,8#552|F:-165,752,-6,-3,-5,-11,-5,-40,1,-19,-12,-31,-13,-20,-47,-58,-96,-93,3,-10,12,0,59,45,40,38,8,14,31,34,49,109,0,25,-8,6,5,7,-6,7#597|H12p5:-514,368,282,196,71,167#570|P:37,-76,-47,-6,-12,7#900|P:-168,563,31,-25#401|P:-176,375,12,19,-14,25,8,23#272|P:-53,542,-17,30,-24,9,-43,-43#401|B:-280,415,0,-5,4,-1,0,5#138|B:-289,406,0,-4,4,0,1,3#121|G:-303,419,-6,-14,7,-6,17,16,0,4,-8,7#133|F:-312,400,5,23,10,9,9,2,25,22,20,22,8,0,7,-21,-5,-13,-28,-13,-4,-5,-3,-17,-12,-10,-29,-2#88|H13p3:-145,672,-153,-258#116|B:-103,214,-1,-5,2,-1,4,0,0,2,-1,3#114|F:-21,44,-6,3,-8,10,-7,21,2,20,-31,60,-16,41,-7,14,-12,10,-15,23,-15,28,-2,11,4,3,10,-1,29,-31,38,-71,8,-21,-3,-17,4,-15,14,-31,8,-10,13,-6,11,-22,1,-7,-3,-7,-9,-6#30|H14p4:-207,437,126,-229,62,-144#45|B:-75,301,0,-3,5,0,0,2,-2,1,-2,1#228|B:-152,413,2,-2,3,-1,3,3,-4,3#268|B:-118,420,-1,-4,5,0,0,3#305|B:-118,438,1,-3,6,-1,0,4,-4,2#325|G:-143,437,-5,-9,7,-9,4,0,13,8,1,7,-2,4,-2,4,-8,7,-7,-2#305|F:-143,452,-9,-24,10,-12,0,-9,29,-33,27,-49,20,-22,-3,-14,9,-15,2,-15,22,-49,11,-6,9,2,5,3,0,11,-12,16,1,14,-24,53,-24,25,-17,33,-9,32,-9,18,-15,6,3,14,-5,12,-11,11#321|H15p4:31,44,-89,258,-78,131#297|B:-63,444,-1,-2,3,-2,4,3,-4,3#385|B:-40,448,1,-4,4,2,-1,2#412|B:-41,424,-1,-4,3,0,1,4#386|B:-21,440,-1,-4,3,-1,2,2,0,2#422|G:-46,432,2,-4,7,-3,6,-7,10,-1,0,12,-6,10,-16,0,-3,-3#390|F:-56,426,3,16,9,6,5,-5,8,2,8,-3,0,-7,8,-9,-7,-14,-19,-1,-13,10#367|H16p3:-194,502,162,-71#399|F:88,38,6,5,0,8,-8,12,1,8,-13,12,0,7,5,8,-19,42,9,41,-33,91,-3,5,-5,2,-20,-13,-1,-10,22,-48,-2,-14,7,-13,0,-12,7,-11,5,-21,9,-21,-1,-19,11,-15,-8,-19,3,-12,6,-12#105|H17p4:-22,468,74,-303,24,-111#130|f:366,-202,6,-33,19,-2,4,22#180|f:264,37,-6,-30,18,-1,105,-118,-12,49#306|f:314,-183,5,11,-62,138,2,19,-14,8,-10,-20,56,-134#130|f:95,409,2,-26,21,-5,-7,33#522|W:109,355,25,27,2,-1,-26,-27#464|f:131,357,109,-203,-1,-19,-16,2,-57,98,-51,112#462|B:24,493,0,-4,3,1,0,3#520|f:72,436,2,20,-37,67,-8,42,-16,4,-4,-27,53,-107#497|f:-14,721,-11,8,-2,32,19,36,12,-14#787|f:7,818,20,13,27,-8,7,-15,-10,-6#853|f:182,584,-14,26,-118,27,-34,24,24,-37#664|W:205,587,-17,-18,-20,-14,-81,-14,18,-25,4,-20,30,-48,-27,50,-3,18,-18,24,67,7,18,9,22,-22,-20,23,30,27#792|f:336,201,-23,68,14,15,33,-95,-5,-18#526|W:308,277,105,121,2,-2,-69,-81,-37,-41#583|W:280,248,-59,-49,1,-2,34,26,26,23#528|f:315,294,3,24,-61,134,-20,15,-5,-21,46,-113#611|f:241,302,9,-43,22,-17,-9,48,-11,16#558|f:41,598,-9,-15,9,-16,78,-19#667|f:116,528,24,-16,45,-89,21,-3,-23,75,-24,36,-28,9#671|W:418,191,12,18,9,21,2,-2,-5,-15,-15,-25#609|W:353,40,-12,5,-12,-8,-2,-5,9,-27,11,-16,7,-3,29,-2,3,3,-2,9,-17,22,-2,-13,-8,-3,-7,5,2,14,-4,13#382|f:272,153,13,-11,17,11,-27,58,-26,2,-10,-12#440|f:242,219,5,16,-77,143,-23,7,58,-137,23,-31#445|f:433,116,-17,-10,23,-12,9,13#555|f:343,397,-5,-28,20,-8,0,30#749|f:354,317,16,-81,15,-9,-6,84,-11,13#692|f:487,-2,0,82,-78,230,25,-8,26,-43,4,-78,45,-91,4,-95#508|f:562,-290,-26,186,-3,-138,11,-43#259|f:596,-275,51,13,2,-10,-51,-15#311|f:595,-225,-2,-11#357|f:637,-218,-4,-9#406|f:604,-199,0,-10#395|f:638,-194,-2,-8#434|f:590,-181,4,-8#405|f:622,-176,3,-9#440|f:582,-89,3,-9#487|f:584,-130,0,-12#442|f:606,-110,3,-9#490|f:364,89,20,-56,58,-61,46,-127,-21,126,-71,75,-15,41#468|f:464,-242,-63,167,1,49,22,-28,44,-156,15,-15#258|f:342,-485,115,41,-32,121,-105,-46#948|f:430,-288,39,-158,93,24,-41,156#255|P:-13,660,-7,-72,-9,-20,7,-22,-2,-5,-9,-2#506|P:-24,541,35,-97,26,-10,13,4#488|P:-181,-190,13,20,43,26,5,9#742|P:-51,-75,6,-7,31,1#902|P:125,116,-11,-5,10,-20,-12,-25,7,-19#166|P:2,582,1,28,-26,81,5,22#695|P:114,111,-9,12,-2,18#244|W:-89,417,-3,6,5,1,4,-6#335|P:-130,34,-11,10,-13,3,-37,-20,-10,1,-29,16,-26,24,0,7,12,4#832|P:-143,498,3,11,-6,13,9,16#401|P:-119,683,22,-4,12,-17,37,-108,-6,-6#494|F:-197,-125,11,-24,47,21,-11,24#743|B:-268,41,-7,5,-2,17,27,-14,-5,-14,-10,0#767|P:59,272,-64,175#442|P:-57,542,18,-14,23,-57#455|P:-150,-323,92,-80,71,-34,35,-39#569|B:-452,86,0,3,3,0,0,-3#634|I:-523,327,67,-217,21,159,104,91,33,54,0,-543,137,860,25,-298,21,-712,5,352,78,358,13,-367,26,-73,30,-182,39,245,73,-74,92,-568,39,222#911|M:-11,780,30,-225,28,30,0,230,59,-419,62,202,80,-620,3,312,17,-267,17,138,64,219,0,-189,22,-112,9,-298,54,325,33,-331,34,228,52,-278#278|T:-513,369,41,-235,12,271,8,-264,7,272,4,-271,11,199,3,-185,5,253,8,-239,3,181,2,66,2,-143,0,16,8,65,1,-86,12,91,13,-20,1,-75,12,-8,19,-358,7,516,5,-549,4,-14,8,-13,29,373,6,-409,75,633,3,-708,2,698,4,-19,8,-690,2,788,1,-763,1,651,12,88,1,98,1,-871,5,887,0,-88,7,-757,1,858,7,11,7,52,9,-187,31,-355,15,-27,9,-20,10,-15,21,329,1,-30,4,-585,2,162,7,449,9,-628,1,635,4,69,9,-540,4,512,1,-628,2,601,6,-618,2,113,3,218,2,-190,12,-161,4,564,6,-402,1,111,6,38,0,-32#90|T~:36,54,2,21,8,-131,20,80,27,-4,4,84,15,-96,21,-507,1,538,4,-24,2,-533,11,-14,14,-23,0,480,76,-562,32,225#858|D1:368,-629,26,-36#726|E:-409,484,-81,-59,-51,-51,-35,-72,5,-85,54,-88,42,-95,9,-46,50,-86,81,-92,260,-233,2,-28,171,-197,102,-196,5,-37,-22,1,-43,-48,-42,79,-220,233,-393,346,-278,227,-70,40,-177,77,154,109,45,55,173,146#713|E:-420,505,-37,-20,-59,-4,-85,-43,-57,0,-177,-47,-132,-167,-111,40,-234,55,-343,-51,14,155,163,38,202,1,353,-15,125,3,102,15,92,-8,66,20,55,57#51|D2:282,-852,36,19,7,64#553|D2:-514,1061,17,-40,-52,-66,-12,-34,-6,-84#270|D2:245,-715,-38,-19#470|D3:259,-774,-41,-16#425|D3:274,-828,-49,-20,-9,21#386|D1:299,-910,-17,58#427|D1:245,-715,27,16,84,23#677|D3:195,-743,23,-47#425|D1:-163,810,91,-159,197,-535,69,-250,100,-185,74,-310#736|D1:-208,886,35,-58#655|D1:394,-665,153,44,172,26#124|D1:367,-634,-11,-42#677|D3:288,-869,-26,-7#383|D3:413,-660,13,-51,-2,-28#682|D1:-567,837,159,42,118,44,49,-9,33,-28#678|D3:-257,921,122,102#888|D3:441,-599,-11,37#865|D3:518,-540,29,-81#923|D3:-406,1038,-91,-17#524|D3:576,-533,-49,-24#967|D3:359,-586,89,33,18,13,23,37,66,29#81|D1:-942,552,176,90,126,107,73,88#270|D2:207,-734,-31,-22#417|J:913,543,-40,-12,-61,-52,-47,-69,-49,-24,-64,31#72|D1:249,-926,50,16#386|D2:325,-769,5,56,-7,29#636|D1:282,-852,-37,137#527|D2:618,-836,-319,-74#386|J:652,417,-193,83,-24,24,-8,40,27,96,10,152,-12,42,-46,52,-153,120,-37,13,-105,-5,-46,-22,-101,-71,-40,6,-147,-101,-85,-22,-45,-44,-30,-77,-4,-59,19,-30,-1,-22,-49,-64,-38,-30,-52,-35,-69,-32,-92,-21,-69,-31,-190,-185,-181,-61#21|J:390,1218,-25,48,-25,18,-27,8,-111,1,-42,8,-46,-26,-80,-13,-30,-17,-17,-18,-5,-20,16,-57,1,-31,-11,-43,-54,-84,-10,-45#871|J:140,1398,11,-102#450|D2:-577,1142,16,-33,47,-48#547|J:781,1388,-60,-24,-76,-48,-35,-59,-42,-43,-24,-13,-120,-9,-34,26#611|D1:356,-676,38,11#726|D2:-514,1061,7,12#566|D1:-173,828,10,-18#647|D1:368,-629,-1,-5#730|D3:225,-848,0,-8#366|D3:218,-790,-14,-6#405|W:205,587,-37,-32,-81,-14,52,-93,-27,50,-3,18,-18,24,67,7,18,9,22,-22,-20,23,30,27#792|W:418,191,21,39,2,-2,-5,-15,-15,-25#609|W:353,40,-12,5,-12,-8,7,-32,18,-19,29,-2,1,12,-17,22,-2,-13,-8,-3,-7,5,-2,27#382|D2:622,-932,-42,88#733|D1:242,-1035,7,109#320|S:-1793,301,101,57,51,65,163,38,202,1,353,-15,125,3,102,15,92,-8,66,20,55,57,12,47,-10,25,-46,43,5,13,69,4,29,23,40,56,31,72,42,32,117,37,96,79,66,95,21,53,-20,77,4,29,18,24,37,27,85,13,43,26,161,-4,57,-42,16,-45,-13,-2,-72,51,-33,10,-98,-3,-106,-23,-24,-16,1,-34,27,-51,181,-79,48,-31,47,-61,153,-161,23,-40,6,-97,-64,-126,5,-45,187,-76,-7,-29,-56,13,-148,75,-24,28,-8,32,27,86,4,108,-9,40,-31,43,-138,109,-46,31,-74,16,-31,-5,-19,-26,9,-20,31,-29,-44,2,-19,-18,47,-39,-3,-7,-50,26#939|S~:69,870,-29,1,-103,-32,-28,4,-64,-14,-14,5,-12,-9,-45,-159,-41,-52,-48,-32,-34,-57,-43,-48,-98,-52,-51,-51,-35,-72,5,-85,54,-88,42,-95,9,-46,50,-86,81,-92,260,-233,2,-28,171,-197,102,-196,18,-72,14,-2,-11,-78,-38,-91,2,-52,-170,-193,-11,-75,15,-79,-63,-47,4,-9,26,-8,-55,-88,9,-9,-20,-83,-11,-148,12,-129#905|U:-545,874,12,9,27,27,12,14,14,3,26,9,17,13,3,30,7,17,12,4,32,9,20,18,3,14,90,16,10,1,18,-83,19,13,3,10,94,16,10,3,21,-86,21,15,4,23,11,15,10,3,32,8,18,10,3,40,9,26,11,3,30,15,13,9,7,20,-37,25,16,7,35,26,15,13,8,26,21,18,9,9,27,26,25,12,9,21,-455,25,7,6,8,-20,35,20,6,143,-126,15,12,24,15,384,11,9,31,4,-413,15,11,25,10,-26,16,13,22,20,-43,18,10,22,1,-908,6,5,26,2,889,18,12,22,18,-52,16,9,22,9,-16,16,16,4,8,-153,9,9,5,4,119,18,16,4,19,-35,21,15,23,17,-60,23,17,22,6,-51,17,14,21,1,-776,23,10,25,4,107,88,54,25,2,623,13,10,3#795|U:182,-729,26,12,25,2,743,17,17,3,4,-688,24,22,6,0,-86,11,8,7,4,737,19,15,21,3,-38,16,12,21,2,-698,17,9,25,5,679,16,16,3,6,-673,20,8,24,2,656,15,9,5,1,-598,34,12,6,6,-101,15,7,4,0,-7,10,5,4,1,56,22,15,24,1,636,12,11,23,0,-697,10,6,4,2,-5,10,5,4,2,-6,10,7,4,3,108,28,10,6,0,-22,15,9,6,5,609,20,14,5,1,-648,37,13,4,3,43,14,7,21,0,-64,15,10,21,1,-30,12,8,1,1,-33,20,19,25,1,115,13,7,22,1,602,17,11,23,0,-616,15,12,22,1,-52,12,10,21,2,-23,10,7,5,1,40,15,7,21,1,89,15,8,6,2,-145,10,9,23,2,691,14,12,23,3,-630,12,10,3#914|U:253,-795,12,9,3,1,621,14,13,23,0,-668,9,9,4,0,40,14,7,3,1,367,44,22,26,2,-376,14,12,3,0,118,16,8,6,3,-131,15,13,3,1,-15,11,6,22,1,-10,22,8,3,2,98,8,7,3,0,563,17,15,23,3,-649,12,8,22,1,73,7,7,3,3,8,18,6,4,0,-99,8,8,21,1,649,17,13,23,0,-477,14,14,6,1,27,13,11,5,7,434,14,14,4,1,-577,15,12,3,3,122,12,11,5,0,-153,13,8,21,1,183,12,9,5,3,406,18,15,4,4,-587,12,7,21,2,-11,22,9,3,1,-24,19,8,21,3,193,14,11,5,4,248,29,11,22,0,155,16,14,5,4,-317,10,4,20,1,-244,22,22,22,9,157,12,9,4,2,-190,39,37,21,1,576,20,17,23#450|U:322,-312,19,11,23,11,-353,14,10,4,7,-81,38,8,17,7,54,32,12,4,3,-42,42,17,22,0,-30,22,8,33,9,268,14,13,21,9,-350,131,77,4,5,334,19,15,21,5,-183,16,15,22,2,133,26,17,4,1,22,17,15,3,5,-58,14,13,22,2,-13,17,9,4,2,-10,17,9,4,10,-59,15,9,3,2,-54,17,16,3,3,43,7,4,3,1,103,14,9,22,11,-20,16,9,4,5,22,18,10,22,6,-278,9,6,21,4,98,17,11,16,2,-96,9,6,21,4,224,42,13,3,0,-36,20,18,35,3,-68,13,9,14,4,17,18,15,16,0,23,13,11,17,3,-157,10,8,21,1,279,12,9,3,13,-45,12,11,3,0,-232,12,10,1,4,265,16,9,3,10,-261,13,10,2,2,233,15,12,3#525|U:484,-563,20,12,21,3,29,16,8,21,3,-318,12,8,2,0,150,17,16,17,6,113,17,9,3,2,-77,21,14,3,0,144,16,7,22,6,8,10,7,22,3,-334,13,8,2,1,294,21,12,21,6,45,10,7,22,3,-78,16,9,21,7,79,16,8,22,2,-96,14,13,3,0,-54,18,10,6,4,156,10,7,22,8,4,10,7,22,0,-338,23,13,1,0,295,22,11,4,8,46,15,7,22,7,-72,16,8,21,1,76,15,9,22,1,-156,29,17,12,8,158,17,8,22#62|a0:11,1,1,0,1,1,0,1,1,0,1,0,1,1,0,1,1,1,0,1,1,0,1,-15,-3,7,7,3,0,-7,3,2,2#25|a1:11,1,1,0,1,1,0,1,0,1,1,0,1,1,0,1,1,0,1,1,0,1,1,-20,4,8,1,-5,-1,2,3,3,2#23|a2:11,1,1,1,0,1,0,1,0,1,1,0,1,0,1,1,0,1,1,0,1,1,1,-19,4,4,0,-2,-1,2,2,3,2#21|a3:12,0,1,1,0,1,0,1,0,1,1,0,1,0,1,1,0,1,-20,1,1,0,1,3,3,3,-1,-1,-1,2,2,3,4#22|a4:12,0,1,1,0,1,0,1,0,1,0,1,1,0,1,0,1,1,-18,2,1,1,-1,1,3,1,0,-2,0,2,3,3,3#21|a5:12,0,1,1,0,1,0,1,0,1,0,1,0,1,1,0,1,0,-17,3,0,-1,1,1,2,1,0,-1,-1,2,3,4,3#21|a6:12,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,1,0,-16,3,0,-3,2,1,1,1,0,-1,0,1,3,4,3#20|a7:13,0,1,0,0,1,0,1,0,1,0,1,0,1,0,1,0,1,-15,2,-6,3,2,1,1,1,0,-1,-1,0,2,4,3#17|a8:13,0,1,0,1,0,0,1,0,1,0,1,0,1,0,1,0,1,-16,-4,2,2,3,0,1,1,0,-1,-1,-1,-1,3,3#12|a9:13,0,1,0,1,0,0,1,0,1,0,1,0,0,1,0,1,1,-18,1,1,3,2,0,1,0,-1,-1,-1,-1,-2,0,2#7|a10:14,0,1,z3,1,0,0,1,0,-14,3,0,0,1,1,-2,1,1,1,3,2,0,-1,-2,0,-1,-1,-2,-2,-1,1#5|a11:14,0,1,0,0,1,z3,1,0,-12,3,1,0,-3,1,2,1,2,2,2,2,-2,-2,-3,0,-1,-2,-1,-2,-1,0#4|a12:15,z4,1,z3,1,0,-11,4,0,-2,-1,2,2,3,2,2,1,1,-3,-4,-2,-2,-1,-1,-1,-1,-1,0#4|a13:15,0,0,1,z4,1,0,0,-10,5,-7,2,3,2,3,2,4,1,0,-1,-4,-4,-3,-2,-1,-1,-1,-1,-1,0#3|a14:15,1,z6,1,0,0,-6,-3,0,3,3,4,2,2,1,0,-1,-2,-3,-4,-3,-2,-1,-1,-1,-2,-1,1#3|a15:16,z5,1,0,0,-8,4,1,-6,4,4,5,3,2,-2,0,0,-2,-3,-3,-3,-3,-2,-2,-1,-1,-2,0,0#2|a16:16,z3,1,z4,-6,5,-10,5,6,6,4,1,-1,-2,-1,-1,-3,-4,-3,-2,-3,-1,-2,-1,0,-1,-1,1#3|a17:17,z8,-7,-4,2,8,9,4,1,-1,-1,-3,-2,-3,-3,-3,-3,-2,-2,-2,-1,-1,1,0,0,-1#3|a18:17,z7,-13,1,3,5,10,10,2,-3,-2,-2,-3,-3,-4,-3,-3,-2,-2,-2,-1,-2,0,1,2,-1,-1#4|a19:18,z7,-12,2,4,8,9,10,0,-5,-3,-3,-3,-4,-5,-3,-3,-1,-2,-1,-1,-1,0,1,1,0,-1#5|a20:18,z6,-11,2,3,5,9,8,6,0,-4,-5,-4,-4,-4,-5,-3,-3,0,-1,-1,0,-1,0,1,1,-1,-1#5|a21:19,z3,-2,0,-8,-1,4,4,6,9,6,3,0,-3,-6,-7,-4,-4,-4,-3,-2,z7,-1,-1,-1#4|a22:19,z3,-8,-5,-1,5,5,6,7,7,3,1,0,-3,-7,-7,-4,-5,-3,-2,-1,-1,1,0,0,1,0,-1,-1,-2,0#4|a23:20,z3,-8,-9,5,5,7,7,5,6,0,-2,-1,-4,-6,-6,-4,-4,-2,-1,0,-1,z3,1,1,-1,-2,-2,0#4|a24:21,0,-1,0,-8,-6,5,6,8,6,5,4,-4,-4,-3,-4,-5,-4,-3,-2,-1,-1,0,-1,-1,0,0,1,0,0,-2,-1,-1#4|a25:21,z3,-9,-4,5,7,9,5,3,1,-5,-5,-3,-4,-4,-4,-1,-2,z3,-1,-1,-1,0,1,0,0,-2,-1,-1#4|a26:1,1,1,2,3,1,5,8,8,5,1,-2,-5,-4,-3,-3,-4,-2,-1,-2,z3,-1,z5,-1,-2,-1,-1#4|a27:2,1,2,2,1,2,5,7,7,3,-1,-2,-5,-3,-2,-2,-2,-2,-2,-1,-1,z8,-2,-1,-1,-1#4|a28:3,1,1,2,2,1,5,5,5,1,-1,-1,-4,-2,-1,-1,-2,-2,-2,-1,z8,-1,-1,-2,-1,0#4|a29:4,0,1,2,1,3,4,4,3,1,0,-1,-3,-2,-1,-1,-2,-2,-1,-1,-1,z5,-1,0,0,-1,-2,0,0#4|a30:5,0,1,1,1,2,4,4,3,1,0,-1,-2,-2,-1,-1,-2,-2,-1,-2,0,0,-1,0,0,-1,z3,-1,-1,-1,0#3|a31:6,0,0,1,1,2,2,3,5,2,1,-2,-2,-2,-1,-2,-1,-2,-1,-2,0,-1,-1,0,-1,-1,z4,-1,-1,0#2|a32:10,-1,z3,1,0,2,4,5,2,-1,-3,-3,0,-1,-2,-1,-2,-1,-1,-1,-1,-1,-1,-1,z6,-1#2|a33:12,0,0,-1,0,-1,-1,0,2,5,4,2,-3,-3,0,-1,-1,-2,-1,-1,-2,-1,-2,-1,0,-1,-1,z3,1,0,0#3|a34:11,1,0,0,-2,-1,-1,-2,0,3,5,4,-1,-1,-1,0,-2,-1,-1,-1,-2,-2,-2,-1,0,-1,z4,1,0,0#3|a35:9,z4,-2,-1,-1,-2,1,3,5,3,2,-3,-1,-1,-1,0,-1,-2,-2,-3,0,-1,0,0,1,0,-1,0,-1,0#1|a36:7,0,0,1,0,-2,-1,-1,-2,0,1,4,4,4,-2,-1,-1,0,-1,-1,-2,-2,-2,-1,z3,1,0,-1,-1,0,0#1|a37:6,0,1,0,0,-1,-1,-2,-1,0,1,1,4,4,z3,-1,-1,-2,-2,-2,-2,0,0,1,z3,-1,-1,0,0#1|a38:6,z5,-1,-1,-1,-1,1,1,2,3,1,1,1,0,-3,-2,-2,-1,-2,0,1,z3,-1,z4#2|a39:7,0,-1,z3,-1,-1,0,-1,1,0,1,2,1,2,1,0,-2,-2,-2,-1,-1,z4,-1,-1,1,0,1,0#3|a40:9,-1,-1,-1,z3,-1,z3,-1,1,1,1,1,1,0,-1,-2,-1,0,-1,-1,0,-1,0,-1,0,1,1,0,0#3|a41:11,-1,-1,0,0,-1,-1,0,0,-1,-1,0,0,1,1,0,1,0,-1,-2,0,-1,0,0,-1,-1,0,-1,0,1,2,0,0#4|a42:13,z5,-2,-1,-1,-1,-1,-1,0,1,1,-1,-1,0,-2,-1,0,0,1,0,-1,-1,z3,1,2,0,0#5|a43:16,1,0,-1,0,2,-1,-2,-2,-1,-2,-2,0,3,1,-2,-3,-2,-1,-2,0,1,1,0,-1,-1,0,0,1,1,1,0,0#5|a44:20,0,-1,-1,0,2,1,-2,-1,-1,-2,-1,-1,3,3,-1,-4,-3,-2,-4,-1,0,1,-1,-1,-2,1,0,1,1,0,1,-1#4|a45:23,-1,0,-1,z6,1,0,-1,0,3,1,-2,-4,-6,-6,-1,0,-1,0,-2,-2,1,1,1,z4#4|a46:26,-1,0,-1,-1,-2,-1,0,0,1,2,2,0,0,1,1,-2,-5,-7,-5,-1,-1,0,-1,-2,-1,1,0,1,0,-1,0,0#3|b0:2,0,0,1,1,0,1,1,1,1,2,1,1,2,-11,10,6,4,7,10,4,4,-7,4,-7,2,14,13,10,11,8#96|b1:1,0,1,0,1,1,1,0,1,2,1,1,1,2,-10,8,7,2,7,7,10,9,0,3,-4,2,6,10,4,3,13#90|b2:1,0,0,1,0,1,1,1,1,1,1,1,2,1,-8,6,7,5,5,5,6,8,5,14,0,0,3,6,2,2,9#87|b3:1,0,0,1,0,1,0,1,1,1,2,1,1,1,-7,5,9,4,4,8,2,-1,0,11,14,-1,5,10,1,2,7#84|b4:1,0,0,1,0,1,0,1,1,1,1,1,2,1,1,-2,11,0,2,2,4,3,3,2,7,7,4,4,7,4,4#74|b5:1,0,0,1,0,1,0,1,1,1,1,1,1,1,2,-6,0,9,7,1,4,7,1,2,1,2,12,3,-2,6,7#66|b6:2,z4,1,0,1,1,1,1,1,1,1,1,2,1,3,5,1,6,6,3,2,-3,-1,2,3,-2,7,3#49|b7:2,z3,1,0,0,1,1,1,1,1,1,1,1,1,1,-2,7,3,1,3,3,5,2,-2,-1,2,0,3,0#37|b8:3,z5,1,0,1,1,1,1,1,1,1,1,1,-5,4,0,2,1,2,0,6,5,3,3,0,2,2#38|b9:4,-1,0,1,z3,1,1,0,1,1,1,0,1,-7,2,2,-1,3,5,0,-2,1,2,6,7,6,1,1,1#37|b10:5,-1,z3,1,0,0,1,0,1,1,0,1,1,-6,-1,2,-1,4,4,2,-2,-1,1,4,6,9,3,0,-2#32|b11:6,-1,z3,1,z3,1,0,1,0,1,1,-8,3,0,-1,-1,2,2,1,-1,3,4,4,4,3,0,-1#24|b12:7,0,-1,0,0,1,z4,1,0,0,-4,1,3,2,-5,-1,-2,-1,1,1,0,0,3,5,6,2,0,-1#18|b13:8,z11,-2,0,6,0,-3,-4,-2,-2,1,-1,0,1,0,0,2,5,7,3,-4#15|b14:10,-1,z10,-5,12,-1,-4,-5,-3,-1,1,-2,0,0,1,2,1,1,4,6,7,-5#18|b15:9,2,-1,z5,-1,0,-1,-3,6,9,-5,-7,-4,-1,0,0,-2,z3,1,3,1,1,2,3,2#14|b16:7,5,0,0,-1,z3,-1,0,-3,2,9,-2,-6,-5,-1,-1,1,-2,-1,0,1,-1,0,1,0,1,1,1,1#6|b17:2,-1,1,-1,0,0,11,-11,0,0,3,7,4,-4,-4,-2,0,-1,0,-2,-1,1,0,-1,0,1,0,-1,z3#1|b18:5,-1,-4,0,1,0,12,-12,1,1,1,5,2,-2,-3,-2,0,-1,0,-1,-1,z4,1,0,-1,1,-1,0#1|b19:9,-1,-2,-2,-2,1,-1,0,2,1,0,0,4,-1,-1,-2,-3,-1,z4,1,-1,0,0,1,0,0,-1,1#2|b20:14,0,-5,-3,-2,-2,-1,1,1,1,0,-2,0,5,-1,-2,-3,0,0,-1,1,0,1,-1,1,-1,0,0,2,1,1#5|b21:22,0,-8,-5,-2,-3,-1,1,-1,0,0,-1,0,2,1,-2,-1,-1,z4,1,z3,-1,1,3,2,1#8|b22:23,-2,-3,-2,-4,-5,1,0,0,-1,-1,-1,-1,0,-1,-1,0,-1,0,1,0,-1,1,0,0,-1,0,1,1,1,2#6|b23:21,0,-1,0,-1,-7,2,1,-2,-2,-1,0,0,1,-1,-6,-1,-2,1,0,-1,0,1,0,-1,0,1,z3,3#5|b24:22,1,1,1,-2,-4,2,0,-1,-2,-6,-3,0,1,-1,-5,-2,0,0,-1,0,0,1,0,0,-1,0,0,1,2,4#8|b25:33,-2,-3,-1,-2,0,3,-4,-1,-1,-5,-5,-5,-2,-2,0,-2,1,0,0,-1,z7,1,2,7#11|b26:39,2,-3,-7,-5,1,1,0,-1,-5,-3,-4,-5,-5,-2,0,-1,1,2,0,0,-1,-2,-1,z3,1,0,2,3#7|b27:40,-2,0,-2,-5,0,-1,1,-2,-4,-5,-4,-4,-2,-4,0,-1,-2,3,2,2,-2,-3,-2,-1,z3,3,2,2#9|b28:41,-2,-3,2,1,-3,-2,-1,-3,2,-1,-7,-3,-6,-6,-2,-2,-3,1,1,2,3,-1,-1,-4,-1,0,0,2,5,3#12|b29:50,-8,-4,1,4,2,-2,-2,-9,-2,2,1,-1,-11,-7,-3,-3,-4,-2,1,2,4,2,0,-6,-2,-1,1,3,4,4#14|b30:50,-2,-8,-2,2,3,3,-3,-9,-5,0,-1,1,-3,-7,-2,-3,-5,-3,-1,3,5,7,-3,-8,-4,-3,0,3,5,5#15|c0:0,z4,1,2,3,2,1,3,4,4,1,0,1,0,2,7,13,0,-7,-6,5,5,-8,-7,0,-2,-1,1#24|c1:0,z4,1,1,2,2,2,3,3,4,6,3,2,4,-4,2,11,3,-5,-13,0,4,-1,-3,-4,-6,-1,1#17|c2:0,z4,1,2,0,5,1,1,2,4,4,7,8,2,0,-6,5,1,2,-10,-7,1,-2,1,-2,-1,-4,-2#13|c3:0,z5,2,2,4,2,2,0,4,2,3,9,7,1,-6,-3,-1,0,-5,-6,-1,-2,-1,2,0,1,-5#11|c4:0,z5,3,1,3,6,2,2,1,4,0,10,3,0,-5,-6,-1,-5,-2,-3,-1,-2,2,-1,0,-1,-1#9|c5:0,z5,1,2,4,3,5,3,5,3,0,2,7,-3,-8,-3,-1,-3,3,-1,-4,-5,z3,-1,1#10|c6:0,z6,2,1,4,3,4,5,3,2,3,3,-3,-5,-4,0,3,3,-5,-7,1,1,0,-4,2,-3#9|c7:0,z6,1,1,2,2,5,4,6,3,-2,-3,-1,-2,0,4,4,-1,-4,-5,1,1,1,-4,-3,-1#9|c8:0,z7,1,1,2,-1,6,2,6,-1,-1,-1,-1,4,1,2,-2,-1,0,-1,1,-4,-2,-1,0#10|c9:0,z8,1,1,2,-2,3,2,4,1,0,0,6,4,3,0,-6,-3,0,-3,-1,-3,1,4#14|c10:0,z9,1,1,1,-1,2,1,-1,3,6,3,3,2,2,-1,-5,-3,-2,-5,2,5,1#15|c11:0,z10,1,0,1,1,-1,2,4,3,2,2,0,2,0,-4,-3,-2,-2,5,2,3#16|c12:0,z7,1,0,-1,0,0,1,1,0,5,3,8,2,-2,-2,-2,-4,-3,-1,1,2,4,3,-1#15|c13:0,0,1,z5,1,0,-1,0,-1,1,0,1,4,3,4,5,0,-5,-4,-2,1,1,1,2,3,1,0#16|c14:0,2,3,-2,-1,1,0,-1,z3,-1,z4,1,1,3,0,2,0,-2,4,1,4,-1,2,-1,0,3#18|c15:0,4,7,-1,-2,-4,-1,-2,3,1,-3,-1,0,1,0,0,-2,1,1,-1,3,0,4,6,7,1,0,-2,0,-1,-1#18|c16:0,0,16,0,-1,-3,-4,-2,0,1,-2,-3,1,-2,0,0,-1,0,1,0,3,3,5,6,6,5,0,0,-3,-2,-2#22|c17:0,0,2,19,0,0,-3,-7,-4,0,0,1,-2,-1,-2,-2,0,-1,2,3,2,4,0,3,6,5,3,1,0,-1,-5#23|c18:0,0,0,5,19,1,-2,-5,-7,-1,1,0,-1,-2,-1,-3,-2,-1,2,3,3,1,3,-1,1,3,4,1,1,1,-4#19|c19:0,0,0,2,6,16,3,-7,-4,-1,1,-1,-1,-3,-2,-1,-3,-2,-1,2,5,2,1,1,2,-1,2,-1,0,0,-1#14|c20:0,z3,4,1,23,-3,-3,-3,-1,0,-1,-1,-2,-2,-2,-4,-3,0,1,5,3,3,2,3,0,-3,-2,2,-1#16|c21:0,z3,2,6,8,14,-4,-2,-2,-1,-1,-1,-3,0,-3,-3,-3,-1,-2,1,4,5,4,4,3,0,-7,-2,-1#15|c22:0,z4,5,7,23,-4,-1,-3,-1,-1,-3,-1,-2,-1,-5,-3,-1,-2,-2,0,2,3,4,5,3,4,-5,-5#16|c23:0,z4,2,3,24,5,-1,-1,-1,-1,-2,-3,-3,-2,-4,-1,-2,0,-6,1,-1,1,2,2,3,2,-1,-2#14|c24:0,z5,5,5,12,6,4,3,1,-3,-2,-2,-4,-4,-3,-2,-2,-4,1,-2,1,0,2,-1,0,1,2#14|c25:0,z5,2,5,4,9,5,6,4,2,-2,-3,-4,-2,-5,-2,-4,-3,z3,1,1,-3,2,-2,0#11|c26:0,z6,3,1,4,8,7,4,2,1,-1,0,0,-3,-6,-4,-1,-1,1,1,1,-1,1,-3,0,-1#13|c27:0,z6,1,3,3,-2,6,6,3,2,1,1,1,-2,-5,-1,0,1,-1,2,-1,1,0,1,1,-2#19|c28:0,z7,1,4,-2,3,3,1,2,5,2,1,-1,-2,0,0,1,1,0,0,1,2,0,2,1#25|c29:0,z8,1,2,1,1,3,1,2,2,2,1,0,1,1,0,0,1,1,1,4,0,1,0#26|c30:0,z8,3,2,0,1,0,3,4,0,1,1,1,1,2,1,1,1,0,2,-1,2,2,0#27"};

// ===================================================================
// real.js : Bandama und Lahinch aus echten Karten- und Höhendaten
// Platzkoordinaten: e nach Osten, n nach Norden (Meter). Bahnkoordinaten wie im übrigen Spiel:
// Abschlag im Ursprung, Spielrichtung minus z, x nach rechts, y nach oben (0 = Höhe des Abschlags).
// ===================================================================
const REALMETA = {
  bandama: { a: [-480, -520, 40, 29, 29, 1], b: [-1800, -1800, 120, 31, 31, 1], c: [-9000, -9000, 600, 31, 31, 5], bunkerD: 0.85, dune: 0.55, roll: 0.22, gslope: 0.026, rockS: 0.6, roughW: 9, trees: 1 },
  lahinch: { a: [-760, -840, 40, 33, 47, 0.5], b: [-1800, -1800, 120, 31, 31, 1], c: [-9000, -9000, 600, 31, 31, 5], bunkerD: 1.3, dune: 2.4, roll: 0.4, gslope: 0.03, rockS: 9, roughW: 14, coast: true, trees: 0 }
};
const REALCACHE = {};

function realCourse(id) {
  if (REALCACHE[id]) return REALCACHE[id];
  const meta = REALMETA[id];
  const C = { id, meta, holes: {}, greens: [], fairways: [], bunkers: [], tees: [], teeN: [], water: [], beach: [], coast: [], paths: [], roads: [], rivers: [], woods: [], vines: [], cliffs: [], builds: [], bgFair: [], bgGreen: [], bound: [], bound2: [], peaks: [], range: [], club: null, dem: {} };
  const rows = { a: [], b: [], c: [] }, last = {};
  const lists = { G: C.greens, F: C.fairways, B: C.bunkers, W: C.water, E: C.beach, S: C.coast, P: C.paths, J: C.rivers, O: C.woods, V: C.vines, C: C.cliffs, f: C.bgFair, K: C.bound, k: C.bound2, Y: C.range };
  for (const el of REALDATA[id].split('|')) {
    const ci = el.indexOf(':'), type = el.slice(0, ci), body = el.slice(ci + 1, el.lastIndexOf('#'));
    const dm = /^([abc])(\d+)$/.exec(type);
    if (dm) { const row = []; let v = 0, first = true; for (const t of body.split(',')) { if (t[0] === 'z') { for (let i = +t.slice(1); i > 0; i--) row.push(v); continue; } if (first) { v = +t; first = false; } else v += +t; row.push(v); } rows[dm[1]][+dm[2]] = row; continue; }
    const n = body.split(',').map(Number), t0 = type[0];
    if (t0 === 'U') { let x = 0, y = 0; for (let i = 0; i + 4 < n.length; i += 5) { x += n[i]; y += n[i + 1]; C.builds.push({ e: x, n: y, l: n[i + 2], w: n[i + 3], a: n[i + 4] * 5 }); } continue; }
    if (t0 === 'Q') { C.club = { e: n[0], n: n[1], l: n[2], w: n[3], a: n[4] }; continue; }
    if (t0 === 'X') { C.peaks.push({ e: n[0], n: n[1], ele: +type.slice(1) }); continue; }
    const pts = [[n[0], n[1]]]; for (let i = 2; i + 1 < n.length; i += 2) pts.push([pts[pts.length - 1][0] + n[i], pts[pts.length - 1][1] + n[i + 1]]);
    if (type[type.length - 1] === '~') { const tgt = last[type.slice(0, -1)]; if (tgt) for (let i = 1; i < pts.length; i++) tgt.push(pts[i]); continue; }
    last[type] = pts;
    if (t0 === 'H') C.holes[parseInt(type.slice(1), 10)] = pts;
    else if (t0 === 'D') C.roads.push({ c: +type[1], pts });
    else if (t0 === 'T') C.tees = pts; else if (t0 === 'N') C.teeN = pts; else if (t0 === 'M') C.bgGreen = pts; else if (t0 === 'I') C.pins = pts;
    else if (lists[t0]) lists[t0].push(pts);
  }
  if (!C.tees.length) C.tees = C.teeN;
  // Kleine als Grün erfasste Flächen sind Abschläge. Manche Spiellinien sind vom Grün zum Abschlag gezeichnet: umdrehen.
  { const pipQ = (poly, x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
    const small = C.greens.filter(g => polyArea(g) < 200); C.greens = C.greens.filter(g => polyArea(g) >= 200); for (const g of small) C.tees.push(polyCen(g));
    const inG = p => C.greens.some(g => pipQ(g, p[0], p[1]));
    for (const h in C.holes) { const l = C.holes[h]; if (inG(l[0]) && !inG(l[l.length - 1])) l.reverse(); } }
  for (const g of 'abc') { const m = meta[g], H = new Float32Array(m[3] * m[4]); for (let j = 0; j < m[4]; j++) for (let i = 0; i < m[3]; i++) H[j * m[3] + i] = rows[g][j][i] * m[5]; C.dem[g] = { x0: m[0], n0: m[1], step: m[2], nx: m[3], nn: m[4], H }; }

  // ---------- Höhen: drei Raster, das feinste nah am Platz ----------
  const cr = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
  function demAt(d, e, n) {
    const fx = clamp((e - d.x0) / d.step, 0, d.nx - 1.0001), fy = clamp((n - d.n0) / d.step, 0, d.nn - 1.0001), i = fx | 0, j = fy | 0, u = fx - i, v = fy - j, H = d.H;
    const i0 = Math.max(i - 1, 0), i2 = Math.min(i + 1, d.nx - 1), i3 = Math.min(i + 2, d.nx - 1);
    const r = m => { const jj = clamp(j + m, 0, d.nn - 1) * d.nx; return cr(H[jj + i0], H[jj + i], H[jj + i2], H[jj + i3], u); };
    return cr(r(-1), r(0), r(1), r(2), v);
  }
  const inside = (d, e, n) => Math.min(e - d.x0, d.x0 + (d.nx - 1) * d.step - e, n - d.n0, d.n0 + (d.nn - 1) * d.step - n);
  function elev(e, n) {
    const A = C.dem.a, B = C.dem.b, wa = sstep(0, 120, inside(A, e, n)), wb = sstep(0, 420, inside(B, e, n));
    let h = wa >= 1 ? 0 : wb > 0 ? lerp(demAt(C.dem.c, e, n), demAt(B, e, n), wb) : demAt(C.dem.c, e, n);
    if (wa > 0) h = lerp(h, demAt(A, e, n), wa);
    return h;
  }
  // ---------- Küste: Land liegt links der Küstenlinie, der Strand gehört zur Seeseite ----------
  const coast = C.coast[0] || null;
  function coastSD(e, n) { // positiv an Land, negativ auf der Seeseite
    if (!coast) return 9999;
    let best = 1e18, sg = 1;
    for (let i = 0; i < coast.length - 1; i++) {
      const a = coast[i], b = coast[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy; let t = L2 ? ((e - a[0]) * dx + (n - a[1]) * dy) / L2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = e - a[0] - t * dx, qy = n - a[1] - t * dy, q = qx * qx + qy * qy;
      if (q < best) { best = q; sg = dx * (n - a[1]) - dy * (e - a[0]) >= 0 ? 1 : -1; }
    }
    return Math.sqrt(best) * sg;
  }
  const pip = (poly, x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  const inBeach = (e, n) => { for (const p of C.beach) if (pip(p, e, n)) return true; return false; };
  // Geländehöhe über dem Meer, an der Küste geformt: Strand fällt flach ab, sonst steiles Ufer
  function ground(e, n) {
    const h = elev(e, n);
    if (!meta.coast) return h;
    const cs = coastSD(e, n);
    if (Math.abs(cs) > 2400) return h < 0.4 ? -3 : h;
    if (cs >= 0) return lerp(Math.max(h, 2.2), h, sstep(0, 28, cs));
    return inBeach(e, n) ? 2.2 + cs * 0.013 : 2.2 + cs * 0.09;
  }
  C.elev = elev; C.ground = ground; C.coastSD = coastSD; C.inBeach = inBeach; C.pip = pip;

  // ---------- Grobe Maske der gepflegten Flächen: dort bleibt das Gelände ruhig ----------
  { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const smooth = C.fairways.concat(C.greens, C.bgFair);
    for (const p of smooth) for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    const cs = 6, m = 36; x0 -= m; y0 -= m; const nx = Math.ceil((x1 + m - x0) / cs) + 1, ny = Math.ceil((y1 + m - y0) / cs) + 1;
    const tees = C.tees.map(t => [[t[0] - 4, t[1] - 4], [t[0] + 4, t[1] - 4], [t[0] + 4, t[1] + 4], [t[0] - 4, t[1] + 4]]);
    const g = sdfGrid(smooth.concat(tees), x0, y0, cs, nx, ny, 30, true).D;
    C.calm = (e, n) => { const fx = (e - x0) / cs, fy = (n - y0) / cs; if (fx < 0 || fy < 0 || fx > nx - 1.001 || fy > ny - 1.001) return 30; const i = fx | 0, j = fy | 0, u = fx - i, v = fy - j, k = j * nx + i; return lerp(lerp(g[k], g[k + 1], u), lerp(g[k + nx], g[k + nx + 1], u), v); }; }
  // Gelände mit Kleinrelief (Dünen, Bodenwellen), überall auf dem Platz gleich
  const seed = id === 'lahinch' ? 23 : 11;
  C.relief = (e, n) => {
    const d = C.calm(e, n), away = sstep(1, 26, d);
    let h = meta.roll * (fbm(e / 46 + 3.1, n / 46 - 1.7, seed, 3) - 0.5) * 2;
    if (away > 0) h += meta.dune * away * (Math.pow(ridged(e / 44, n / 44, seed + 3, 3), 1.5) - 0.25) + meta.dune * 0.25 * away * (fbm(e / 13, n / 13, seed + 5, 2) - 0.5);
    return h;
  };
  C.seed = seed;
  return (REALCACHE[id] = C);
}

// Abstandsraster zu Flächen (closed) oder Linien. Negativ innen. I merkt sich die nächste Fläche.
function sdfGrid(polys, x0, z0, cs, nx, nz, maxD, closed) {
  const D = new Float32Array(nx * nz).fill(maxD), I = new Int16Array(nx * nz).fill(-1);
  polys.forEach((p, pi) => {
    let ax = 1e9, bx = -1e9, az = 1e9, bz = -1e9; for (const q of p) { ax = Math.min(ax, q[0]); bx = Math.max(bx, q[0]); az = Math.min(az, q[1]); bz = Math.max(bz, q[1]); }
    const i0 = Math.max(0, Math.floor((ax - maxD - x0) / cs)), i1 = Math.min(nx - 1, Math.ceil((bx + maxD - x0) / cs)), j0 = Math.max(0, Math.floor((az - maxD - z0) / cs)), j1 = Math.min(nz - 1, Math.ceil((bz + maxD - z0) / cs));
    if (i0 > i1 || j0 > j1) return;
    const n = p.length, m = closed ? n : n - 1;
    for (let j = j0; j <= j1; j++) { const z = z0 + j * cs; for (let i = i0; i <= i1; i++) {
      const x = x0 + i * cs; let d2 = 1e18, ins = false;
      for (let k = 0; k < m; k++) {
        const a = p[k], b = p[(k + 1) % n], dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz; let t = L2 ? ((x - a[0]) * dx + (z - a[1]) * dz) / L2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
        const qx = x - a[0] - t * dx, qz = z - a[1] - t * dz, q = qx * qx + qz * qz; if (q < d2) d2 = q;
        if (closed && (a[1] > z) !== (b[1] > z) && x < dx * (z - a[1]) / dz + a[0]) ins = !ins;
      }
      let d = Math.sqrt(d2); if (ins) d = -d; const kk = j * nx + i; if (d < D[kk]) { D[kk] = d; I[kk] = pi; }
    } }
  });
  return { D, I };
}
const polyArea = p => { let s = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; s += p[i][0] * q[1] - q[0] * p[i][1]; } return Math.abs(s) / 2; };
const polyCen = p => { let x = 0, z = 0; for (const q of p) { x += q[0]; z += q[1]; } return [x / p.length, z / p.length]; };

function buildRealHole(course, idx, pinSeed) {
  const C = realCourse(course.real), meta = C.meta, def = course.holes[idx], th = THEMES[course.theme], par = def.p;
  const seed = (course.seed * 131 + idx * 977 + 5) | 0, rnd = mulberry32(seed);
  const line = C.holes[idx + 1];
  // Grün dieser Bahn: die Fläche um das Ende der Spiellinie
  const end = line[line.length - 1]; let gi = 0, gbest = 1e9;
  C.greens.forEach((g, i) => { const c = polyCen(g), d = C.pip(g, end[0], end[1]) ? 0 : Math.hypot(c[0] - end[0], c[1] - end[1]); if (d < gbest) { gbest = d; gi = i; } });
  const tee = line[0], gc = polyCen(C.greens[gi]);
  let de = gc[0] - tee[0], dn = gc[1] - tee[1]; const dl = Math.hypot(de, dn); de /= dl; dn /= dl;
  const toHole = p => { const a = p[0] - tee[0], b = p[1] - tee[1]; return [a * dn - b * de, -(a * de + b * dn)]; };
  const toCourse = (x, z) => [tee[0] + x * dn - z * de, tee[1] - x * de - z * dn];
  const teeElev = C.ground(tee[0], tee[1]) + C.relief(tee[0], tee[1]);
  const X = list => list.map(p => p.map(toHole));

  // ---------- Spiellinie, gleichmäßig unterteilt ----------
  const raw = line.slice(0, -1).map(toHole); raw.push(toHole(gc));
  let L = 0; for (let i = 1; i < raw.length; i++) L += Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]);
  const N = Math.max(10, Math.round(L / 4)), segL = L / N, px = new Float32Array(N + 1), pz = new Float32Array(N + 1), ph = new Float32Array(N + 1);
  { let k = 0, acc = 0; for (let i = 0; i <= N; i++) { const s = i * segL; while (k < raw.length - 2 && acc + Math.hypot(raw[k + 1][0] - raw[k][0], raw[k + 1][1] - raw[k][1]) < s) { acc += Math.hypot(raw[k + 1][0] - raw[k][0], raw[k + 1][1] - raw[k][1]); k++; } const a = raw[k], b = raw[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = clamp((s - acc) / l, 0, 1); px[i] = a[0] + (b[0] - a[0]) * t; pz[i] = a[1] + (b[1] - a[1]) * t; } }
  // Ecken leicht runden
  for (let it = 0; it < 3; it++) for (let i = 1; i < N; i++) { px[i] = (px[i - 1] + 2 * px[i] + px[i + 1]) / 4; pz[i] = (pz[i - 1] + 2 * pz[i] + pz[i + 1]) / 4; }
  for (let i = 0; i < N; i++) ph[i] = Math.atan2(px[i + 1] - px[i], -(pz[i + 1] - pz[i])); ph[N] = ph[N - 1];
  const segs = new Float32Array(N); for (let i = 0; i < N; i++) segs[i] = Math.hypot(px[i + 1] - px[i], pz[i + 1] - pz[i]) || 1e-6;
  function pathAt(s) { const f = clamp(s / segL, 0, N - 0.0001), i = Math.floor(f), t = f - i; return { x: lerp(px[i], px[i + 1], t), z: lerp(pz[i], pz[i + 1], t), h: ph[i] }; }
  const near = [0, 0];
  function nearest(x, z) {
    let best = 1e18, bs = 0, side = 1;
    for (let i = 0; i < N; i++) {
      const ax = px[i], az = pz[i], dx = px[i + 1] - ax, dz = pz[i + 1] - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (segs[i] * segs[i]), 0, 1);
      const qx = x - ax - dx * t, qz = z - az - dz * t, d = qx * qx + qz * qz;
      if (d < best) { best = d; bs = (i + t) * segL; side = (x - ax) * -dz + (z - az) * dx >= 0 ? 1 : -1; }
    }
    near[0] = Math.sqrt(best) * side; near[1] = bs; return near;
  }

  // ---------- Raster ----------
  let minx = 1e9, maxx = -1e9, minz = 1e9, maxz = -1e9;
  for (let i = 0; i <= N; i++) { minx = Math.min(minx, px[i]); maxx = Math.max(maxx, px[i]); minz = Math.min(minz, pz[i]); maxz = Math.max(maxz, pz[i]); }
  const Cc = 24, M = 78, MF = 70, MN = 46;
  const x0 = Math.floor((minx - M) / Cc) * Cc, x1 = Math.ceil((maxx + M) / Cc) * Cc, z0 = Math.floor((minz - MF) / Cc) * Cc, z1 = Math.ceil((maxz + MN) / Cc) * Cc;
  let cs = 1.5; if (((x1 - x0) / cs + 1) * ((z1 - z0) / cs + 1) > 100000) cs = 2; if (((x1 - x0) / cs + 1) * ((z1 - z0) / cs + 1) > 100000) cs = 3;
  const nx = Math.round((x1 - x0) / cs) + 1, nz = Math.round((z1 - z0) / cs) + 1;
  const inBox = (p, m) => p.some(q => q[0] > x0 - m && q[0] < x1 + m && q[1] > z0 - m && q[1] < z1 + m);
  const greens = X(C.greens), gIdx = [], gIn = greens.filter((g, i) => { const ok = inBox(g, 25); if (ok) gIdx.push(i); return ok; }), act = gIdx.indexOf(gi);
  const fairs = X(C.fairways).filter(p => inBox(p, 45)), bunks = X(C.bunkers).filter(p => inBox(p, 12));
  const waters = X(C.water).filter(p => inBox(p, 12)), paths = X(C.paths).filter(p => inBox(p, 6)), roads = C.roads.map(r => r.pts.map(toHole)).filter(p => inBox(p, 60));
  const teePts = C.tees.map(toHole).filter(t => Math.hypot(t[0], t[1]) > 9 && t[0] > x0 && t[0] < x1 && t[1] > z0 && t[1] < z1);
  const teeSq = teePts.map(t => [[t[0] - 3.2, t[1] - 4.4], [t[0] + 3.2, t[1] - 4.4], [t[0] + 3.2, t[1] + 4.4], [t[0] - 3.2, t[1] + 4.4]]);
  const Gg = sdfGrid(gIn, x0, z0, cs, nx, nz, 24, true), Gf = sdfGrid(fairs, x0, z0, cs, nx, nz, 44, true), Gb = sdfGrid(bunks, x0, z0, cs, nx, nz, 10, true);
  const Gw = waters.length ? sdfGrid(waters, x0, z0, cs, nx, nz, 12, true) : null, Gp = paths.length ? sdfGrid(paths, x0, z0, cs, nx, nz, 6, false) : null, Gt = teeSq.length ? sdfGrid(teeSq, x0, z0, cs, nx, nz, 10, true) : null, Gr = roads.length ? sdfGrid(roads, x0, z0, cs, nx, nz, 8, false) : null;
  const bm = bunks.map(p => clamp(Math.sqrt(polyArea(p) / Math.PI), 1.6, 7)), gA = polyArea(greens[gi]), gm = clamp(Math.sqrt(gA / Math.PI) * 0.8, 7, 13);
  const fringe = 1 + 1.7 / gm, semiR = fringe + 5 / gm;
  // Küste im Raster: Abstand zur Küstenlinie, negativ auf der Seeseite
  let Cs = null, coastNear = false;
  if (meta.coast) { for (const c of [[x0, z0], [x1, z0], [x0, z1], [x1, z1], [(x0 + x1) / 2, (z0 + z1) / 2]]) { const p = toCourse(c[0], c[1]); if (C.coastSD(p[0], p[1]) < 90) coastNear = true; }
    if (coastNear) { Cs = new Float32Array(nx * nz); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const p = toCourse(x0 + i * cs, z0 + j * cs); Cs[j * nx + i] = clamp(C.coastSD(p[0], p[1]), -60, 60); } } }

  function cell(x, z) { const fx = clamp((x - x0) / cs, 0, nx - 1.001), fz = clamp((z - z0) / cs, 0, nz - 1.001); cell.i = fx | 0; cell.j = fz | 0; cell.u = fx - cell.i; cell.v = fz - cell.j; return cell.j * nx + cell.i; }
  const bil = (A, k, u, v) => lerp(lerp(A[k], A[k + 1], u), lerp(A[k + nx], A[k + nx + 1], u), v);
  const smp = (A, x, z) => { const k = cell(x, z); return bil(A, k, cell.u, cell.v); };
  const idxAt = (I, x, z) => I[Math.round(clamp((z - z0) / cs, 0, nz - 1)) * nx + Math.round(clamp((x - x0) / cs, 0, nx - 1))];

  // ---------- Höhen ----------
  const baseH = (x, z) => { const p = toCourse(x, z); return C.ground(p[0], p[1]) + C.relief(p[0], p[1]) - teeElev; };
  // Grüns: ruhige, leicht geneigte Flächen statt des rohen Geländes
  const gPlane = gIn.map((g, i) => {
    const c = polyCen(g), h0 = baseH(c[0], c[1]); let sx = (baseH(c[0] + 9, c[1]) - baseH(c[0] - 9, c[1])) / 18, sz = (baseH(c[0], c[1] + 9) - baseH(c[0], c[1] - 9)) / 18;
    const sl = Math.hypot(sx, sz), lim = meta.gslope * (0.55 + 0.45 * hash2(gIdx[i], 3, C.seed)); if (sl > lim) { sx *= lim / sl; sz *= lim / sl; } else if (sl < 0.008) { const a = hash2(gIdx[i], 5, C.seed) * 6.283; sx = Math.cos(a) * 0.012; sz = Math.sin(a) * 0.012; }
    return { x: c[0], z: c[1], h0: h0 + 0.25, sx, sz, s: gIdx[i] };
  });
  const greenH = (g, x, z) => { const p = toCourse(x, z); return g.h0 + g.sx * (x - g.x) + g.sz * (z - g.z) + 0.13 * (fbm(p[0] / 12, p[1] / 12, C.seed + 21, 2) - 0.5) * 2 + 0.045 * (fbm(p[0] / 5, p[1] / 5, C.seed + 22, 2) - 0.5) * 2; };
  const teeH = 0.3, teeR = 13;
  const pondY = waters.map(p => { let m = 1e9; for (const q of p) m = Math.min(m, baseH(q[0], q[1])); return m - 0.35; });
  const seaY = -teeElev;
  const Hg = new Float32Array(nx * nz), SD = new Float32Array(nx * nz), SP = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = x0 + i * cs, z = z0 + j * cs, k = j * nx + i, nn = nearest(x, z); SD[k] = nn[0]; SP[k] = nn[1];
    let h = baseH(x, z);
    const dt = Math.hypot(x, z); if (dt < teeR) h = lerp(h, teeH, 1 - sstep(6.5, teeR, dt));
    if (Gt && Gt.D[k] < 5) { const t = teePts[Gt.I[k]]; if (t) h = lerp(h, baseH(t[0], t[1]) + 0.25, 1 - sstep(0, 5, Gt.D[k])); }
    const dg = Gg.D[k];
    if (dg < 10) { const g = gPlane[Gg.I[k]]; if (g) h = lerp(h, greenH(g, x, z), 1 - sstep(0.4, 10, dg)); }
    const db = Gb.D[k];
    if (db < 5) { const b = bm[Gb.I[k]] || 3, rn = Math.max(0, 1 + db / b), prot = sstep(-0.2, 1.4, dg), d = meta.bunkerD * clamp(b / 3.2, 0.7, 1.25); h += prot * d * (0.2 * sstep(0.95, 1.15, rn) * (1 - sstep(1.15, 1.7, rn)) - (1 - sstep(0.25, 1, rn))); }
    if (Gw && Gw.D[k] < 6) { const y = pondY[Gw.I[k]]; if (y !== undefined) { let q = lerp(y + 0.15, h, sstep(0, 6, Gw.D[k])); if (Gw.D[k] < 0) q = lerp(q, y - 1, sstep(0, -3, Gw.D[k])); h = lerp(h, q, sstep(0, 1.2, dg)); } }
    Hg[k] = h;
  }
  // Fernes Gelände, grob gerastert
  const E = 58, ax0 = x0 - E * Cc, az0 = z0 - E * Cc, anx = Math.round((x1 - x0) / Cc) + 2 * E + 1, anz = Math.round((z1 - z0) / Cc) + 2 * E + 1, AH = new Float32Array(anx * anz);
  for (let j = 0; j < anz; j++) for (let i = 0; i < anx; i++) AH[j * anx + i] = baseH(ax0 + i * Cc, az0 + j * Cc);
  const coarse = (x, z) => { const fx = (x - ax0) / Cc, fz = (z - az0) / Cc, i = Math.min(Math.floor(fx), anx - 2), j = Math.min(Math.floor(fz), anz - 2), u = fx - i, v = fz - j, k = j * anx + i; return lerp(lerp(AH[k], AH[k + 1], u), lerp(AH[k + anx], AH[k + anx + 1], u), v); };
  const edgeN = Math.round(12 / cs);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const e = Math.min(i, j, nx - 1 - i, nz - 1 - j); if (e < edgeN) { const k = j * nx + i; Hg[k] = lerp(coarse(x0 + i * cs, z0 + j * cs), Hg[k], sstep(0, edgeN, e)); } }
  const GX = new Float32Array(nx * nz), GZ = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i, il = Math.max(i - 1, 0), ir = Math.min(i + 1, nx - 1), jl = Math.max(j - 1, 0), jr = Math.min(j + 1, nz - 1); GX[k] = (Hg[j * nx + ir] - Hg[j * nx + il]) / ((ir - il) * cs); GZ[k] = (Hg[jr * nx + i] - Hg[jl * nx + i]) / ((jr - jl) * cs); }
  function heightAt(x, z) { const k = cell(x, z), u = cell.u, v = cell.v, h00 = Hg[k], h10 = Hg[k + 1], h01 = Hg[k + nx], h11 = Hg[k + nx + 1]; return u + v <= 1 ? h00 + u * (h10 - h00) + v * (h01 - h00) : h11 + (1 - u) * (h01 - h11) + (1 - v) * (h10 - h11); }
  const g2 = [0, 0];
  function gradAt(x, z) { const k = cell(x, z); g2[0] = bil(GX, k, cell.u, cell.v); g2[1] = bil(GZ, k, cell.u, cell.v); return g2; }
  function lineAt(x, z) { const k = cell(x, z); near[0] = bil(SD, k, cell.u, cell.v); near[1] = bil(SP, k, cell.u, cell.v); return near; }
  const teeBox = (x, z) => Math.max(Math.abs(x) - 5, Math.abs(z - 0.25) - 6.75);

  function surfAt(x, z) {
    if (x < x0 + 1 || x > x1 - 1 || z < z0 + 1 || z > z1 - 1) return S.OUT;
    const k = cell(x, z), u = cell.u, v = cell.v, dg = bil(Gg.D, k, u, v);
    if (dg < 0) return S.GREEN;
    if (bil(Gb.D, k, u, v) < 0) return S.BUNKER;
    if (dg < 1.7) return S.FRINGE;
    if (Gw && bil(Gw.D, k, u, v) < -0.15) return S.WATER;
    if (Cs && bil(Cs, k, u, v) < 0) return heightAt(x, z) < seaY + 0.03 ? S.WATER : S.BEACH;
    if (teeBox(x, z) < 0 || (Gt && bil(Gt.D, k, u, v) < 0)) return S.TEE;
    const df = bil(Gf.D, k, u, v);
    if (df < 0) return S.FAIRWAY;
    if (dg < 6.7 || df < 5) return S.SEMI;
    if (df < 5 + meta.roughW) return S.ROUGH;
    return S.DEEP;
  }
  function mixAt(x, z, o) {
    const k = cell(x, z), u = cell.u, v = cell.v;
    o.rg = 1 + bil(Gg.D, k, u, v) / gm;
    const db = bil(Gb.D, k, u, v); o.bm = bm[Gb.I[cell.j * nx + cell.i]] || 3; o.rb = db >= 10 ? 9 : Math.max(0, 1 + db / o.bm);
    o.rt = 9; o.tr = 8; o.pm = 6; o.rp = Gw ? Math.max(0, 1 + bil(Gw.D, k, u, v) / 6) : 9;
    o.sD = bil(SD, k, u, v); o.s = bil(SP, k, u, v); o.hw = 20; o.D = 20 + bil(Gf.D, k, u, v);
    o.sea = Cs ? -13.5 - bil(Cs, k, u, v) : -99;
    o.rav = (Math.hypot(bil(GX, k, u, v), bil(GZ, k, u, v)) - meta.rockS) * 18;
    o.tee = teeBox(x, z); if (Gt) o.tee = Math.min(o.tee, bil(Gt.D, k, u, v));
    o.pth = Gp ? bil(Gp.D, k, u, v) : 99; o.rd = Gr ? bil(Gr.D, k, u, v) : 99;
    return o;
  }
  function groundY(x, z) {
    const h = heightAt(x, z);
    if (h < seaY) return seaY;
    if (Gw) { const k = cell(x, z); if (bil(Gw.D, k, cell.u, cell.v) < 0) { const y = pondY[Gw.I[cell.j * nx + cell.i]]; if (y !== undefined && h < y) return y; } }
    return h;
  }
  const greenRn = (x, z) => 1 + smp(Gg.D, x, z) / gm;

  // ---------- Fahne ----------
  const gp = gIn[act], gcH = polyCen(gp); let gminx = 1e9, gmaxx = -1e9, gminz = 1e9, gmaxz = -1e9; for (const q of gp) { gminx = Math.min(gminx, q[0]); gmaxx = Math.max(gmaxx, q[0]); gminz = Math.min(gminz, q[1]); gmaxz = Math.max(gmaxz, q[1]); }
  const hole = { x: gcH[0], z: gcH[1] }; { const pr = mulberry32(seed * 7 + (pinSeed || 0) * 131 + 1);
    for (let t = 0; t < 60; t++) { const x = lerp(gminx, gmaxx, pr()), z = lerp(gminz, gmaxz, pr()); if (smp(Gg.D, x, z) < -3.4 && idxAt(Gg.I, x, z) === act && smp(Gb.D, x, z) > 4) { hole.x = x; hole.z = z; break; } } }
  hole.y = heightAt(hole.x, hole.z);

  // ---------- Gebäude, Straßen, Wald im Umkreis (für die Darstellung) ----------
  const far = 1500, nearB = p => p[0] > x0 - far && p[0] < x1 + far && p[1] > z0 - far && p[1] < z1 + far;
  const rot = Math.atan2(de, dn); // Drehung der Bahn gegen Norden
  const builds = C.builds.concat(C.club ? [Object.assign({ club: 1 }, C.club)] : []).map(b => { const p = toHole([b.e, b.n]); return { x: p[0], z: p[1], l: b.l, w: b.w, a: b.a * DEG + rot, club: b.club || 0 }; }).filter(b => nearB([b.x, b.z]));
  const inBuild = (x, z) => { for (const b of builds) { const dx = x - b.x, dz = z - b.z; if (Math.abs(dx) + Math.abs(dz) < b.l + 4 && Math.hypot(dx, dz) < b.l * 0.75 + 2) return true; } return false; };

  // ---------- Bäume, Büsche, Felsen ----------
  const trees = [], decos = [];
  const mix = meta.trees ? [['pine', 0.46], ['palm', 0.26], ['leaf', 0.28]] : [], dims = { pine: [2.3, 4.2, 11.5], palm: [2.5, 5.5, 8.6], leaf: [3.3, 2.4, 8.2] };
  const area = (x1 - x0) * (z1 - z0), tries = Math.round(area / 1000 * (meta.trees ? 7.5 : 1.1));
  for (let k = 0; k < tries; k++) {
    const x = x0 + 4 + rnd() * (x1 - x0 - 8), z = z0 + 4 + rnd() * (z1 - z0 - 8), r1 = rnd(), r2 = rnd(), r3 = rnd(), s = surfAt(x, z);
    if (s !== S.DEEP && !(s === S.ROUGH && r1 < 0.25)) continue;
    if (Math.hypot(x, z + 6) < 16 || (Gp && smp(Gp.D, x, z) < 3) || (Gr && smp(Gr.D, x, z) < 6) || smp(Gg.D, x, z) < 9 || inBuild(x, z)) continue;
    const g = gradAt(x, z), steep = Math.hypot(g[0], g[1]), y = heightAt(x, z);
    if (y < seaY + 1.5) continue;
    if (Math.abs(lineAt(x, z)[0]) < 12) continue; // Spiellinie frei halten
    if (mix.length && r2 < 0.62 && steep < 0.5) {
      let acc = 0, type = mix[0][0]; for (const m of mix) { acc += m[1]; if (r3 < acc) { type = m[0]; break; } }
      const sc = 0.8 + 0.5 * hash2(k, 5, seed), d = dims[type];
      trees.push({ type, x, z, y, s: sc, rot: r3 * 40, r: d[0] * sc, h0: d[1] * sc, h1: d[2] * sc });
    } else decos.push({ type: r3 < (meta.trees ? 0.4 : 0.12) ? 'rock' : 'bush', x, z, y, s: 0.6 + 0.9 * hash2(k, 9, seed), rot: r3 * 40 });
  }

  return {
    kind: 'golf', real: C, course, idx, def: {}, par, L: Math.round(L), th, seed, theme: course.theme, name: def.n || '',
    x0, x1, z0, z1, cs, nx, nz, H: Hg, apron: { x0: ax0, z0: az0, nx: anx, nz: anz, C: Cc, H: AH },
    seaY, seaSide: 0, sd: 0, seaSize: 40000, ponds: [], polyPonds: waters.map((p, i) => ({ pts: p, y: pondY[i] })), targets: [], bunkers: [], trees, decos, hole, tee: { x: 0, z: 0, h: 0 },
    green: { x: gcH[0], z: gcH[1], rx: (gmaxx - gminx) / 2, rz: (gmaxz - gminz) / 2, h: ph[N] }, fringe,
    heightAt, groundY, gradAt, surfAt, hwAt: () => 12, pathAt, greenRn, lineAt, mixAt, semiR, grMin: gm, roughW: meta.roughW, seaLevel: seaY,
    nearestS: (x, z) => lineAt(x, z)[1], toHole, toCourse, teeElev, rot, builds, baseH, coastNear
  };
}

// ===================================================================
// courses.js : Platzdaten und Generator für einzelne Bahnen
// Bandama und Lahinch werden aus echten Kartendaten gebaut (siehe real.js). Die Angaben hier liefern
// Par und Namen und dienen als Ersatz, falls die Kartendaten fehlen. Pitch & Putt und Range sind erfunden.
// Felder: p Par, m Meter, up Höhenunterschied Abschlag zu Grün, b Knicke [Anteil, Grad, Breite],
// w Fairwaybreite, rv Barranco-Seite, sea Meerseite, dip/dune [Anteil, Höhe, Radius, seitlich],
// gap Fairwaylücke, gs Grüngröße, gt Grünneigung [Richtung, Prozent], gb Grünbunker (Winkel),
// fb Fairwaybunker [Anteil, Seite], pond Teich [Anteil, seitlich, rx, rz]
// ===================================================================
const THEMES = {
  canary: { roll: 0.9, dune: 4.5, mount: 300, roughW: 15, bunkerR: [4.6, 7.5], bunkerD: 1.0, fwW: 25, gr: [8.5, 11.5, 10, 14], seaDrop: 6, ravD: 24 },
  links: { roll: 1.5, dune: 8.5, mount: 45, roughW: 13, bunkerR: [2.6, 4.0], bunkerD: 1.5, fwW: 31, gr: [10.5, 15, 13, 19], seaDrop: 6, ravD: 0 },
  park: { roll: 0.45, dune: 1.6, mount: 70, roughW: 24, bunkerR: [2.8, 4.4], bunkerD: 0.7, fwW: 22, gr: [6.5, 8.5, 7, 9.5], seaDrop: 5, ravD: 0 }
};

const COURSES = {
  bandama: {
    id: 'bandama', name: 'Bandama', sub: 'Gran Canaria', theme: 'canary', seed: 11, wind: [2, 6.5], real: 'bandama',
    info: 'Real Club de Golf de Las Palmas am Krater von Bandama. Bahnen, Grüns, Bunker und Gelände nach Karten- und Höhendaten.',
    holes: [
      { p: 4, m: 223, up: -15, teeUp: 2.5, b: [[0.5, -10]], w: 28, gs: [9, 11], gb: [40, 320] },
      { p: 4, m: 352, rv: 1, b: [[0.45, 6]], w: 24, gb: [330, 60], fb: [[0.62, -1]] },
      { p: 3, m: 141, up: 7, dip: [[0.5, 10, 34, 0]], gs: [9, 10], gb: [90, 250] },
      { p: 4, m: 317, rv: -1, b: [[0.5, -7]], w: 23, gs: [7, 13], gb: [60, 290], fb: [[0.6, 1]] },
      { p: 4, m: 374, rv: 1, b: [[0.5, 7]], w: 24, gs: [7, 13], gb: [300, 70], fb: [[0.58, -1]] },
      { p: 4, m: 321, b: [[0.4, -12]], w: 26, gs: [11, 12], gt: [120, 3.2], gu: 1.6, gb: [20, 200, 300] },
      { p: 4, m: 312, up: 4, b: [[0.6, 14]], gs: [10, 13], gt: [250, 3], gu: 1.6, gb: [60, 330], fb: [[0.55, 1]] },
      { p: 3, m: 164, up: -3, gs: [11, 12], gb: [45, 315] },
      { p: 5, m: 466, dip: [[0.5, 7, 46, 0]], b: [[0.3, -8], [0.7, 10]], w: 27, gb: [30, 300, 180], fb: [[0.33, 1], [0.72, -1]] },
      { p: 3, m: 167, up: 5, gs: [8, 10], gb: [20, 340, 110, 250] },
      { p: 4, m: 398, up: -12, teeUp: 3, b: [[0.5, -6]], w: 25, bd: 1.7, gb: [35, 325] },
      { p: 4, m: 331, head: 1, b: [[0.5, 9]], gs: [11, 12], gu: 1.9, gb: [310, 80] },
      { p: 4, m: 291, head: 1, b: [[0.45, -9]], gb: [40, 200], fb: [[0.6, 1]] },
      { p: 4, m: 368, rv: -1, up: 6, w: 21, b: [[0.55, -13]], gs: [8, 11], gb: [50, 300, 170], fb: [[0.55, 1], [0.7, -1]] },
      { p: 3, m: 195, up: -4, gs: [11, 13], gb: [30, 330] },
      { p: 5, m: 431, b: [[0.52, -55, 0.09]], w: 27, gb: [60, 300], fb: [[0.5, 1]] },
      { p: 4, m: 303, up: 3, b: [[0.6, 22]], dune: [[0.87, 4, 20, 0]], gs: [9, 10], gb: [300] },
      { p: 5, m: 482, dip: [[0.55, 7, 46, 0]], b: [[0.25, 6], [0.75, -8]], w: 28, gb: [40, 320, 200], fb: [[0.3, -1], [0.7, 1]] }
    ]
  },
  lahinch: {
    id: 'lahinch', name: 'Lahinch', sub: 'County Clare, Irland', theme: 'links', seed: 23, wind: [4, 11], real: 'lahinch',
    info: 'Old Course von Lahinch an der Bucht von Liscannor. Bahnen, Grüns, Bunker, Küste und Ort nach Karten- und Höhendaten.',
    holes: [
      { n: 'MacKenzie', p: 4, m: 341, up: 9, b: [[0.5, 4]], w: 32, gt: [45, 3], gb: [45, 90] },
      { n: 'Village', p: 5, m: 478, up: -8, b: [[0.45, -12]], w: 34, fb: [[0.3, 1], [0.6, 1]], gb: [70, 110, 300] },
      { n: 'Cillstifiann', p: 4, m: 382, sea: 1, sd: 74, dune: [[0.2, 6, 26, -16]], gap: [0.64, 0.71], gb: [45] },
      { n: 'Klondyke', p: 5, m: 432, up: -3, w: 26, da: 1.6, dune: [[0.62, 11, 32, 0]], gap: [0.55, 0.69], gb: [] },
      { n: 'Dell', p: 3, m: 135, dune: [[0.7, 7.5, 24, 0], [1.2, 8, 28, 0]], gs: [15, 7.5], gb: [] },
      { n: 'Paradise', p: 4, m: 377, sea: 1, sd: 68, b: [[0.6, 10]], gap: [0.65, 0.75], dip: [[0.7, 6, 26, 0]], gb: [30, 330, 100] },
      { n: 'Blind Hookey', p: 4, m: 335, up: -7, sea: 1, sd: 80, gap: [0.74, 0.85], dip: [[0.8, 4, 22, 0]], gb: [0, 28, 332] },
      { n: 'Crater', p: 3, m: 143, up: 3, dune: [[1, 5, 15, -24], [1, 5, 15, 24]], gb: [20, 340] },
      { n: "Burke's Corner", p: 4, m: 358, b: [[0.5, -8]], gs: [9.5, 24], gt: [270, 3.5], gb: [80] },
      { n: 'Goats', p: 4, m: 388, da: 1.3, b: [[0.45, -16]], gb: [0, 30, 330] },
      { n: 'Liscannor', p: 3, m: 143, up: -8, gs: [10, 11], gb: [40, 320, 90, 270] },
      { n: 'Castle', p: 5, m: 470, sea: -1, sd: 62, b: [[0.5, -14]], fb: [[0.55, 1], [0.75, -1], [0.82, 1]], gb: [60, 300] },
      { n: 'Mine', p: 4, m: 244, up: 2, w: 30, gs: [8, 9], dune: [[0.9, 3, 9, -15], [0.93, 3, 9, 16]], gb: [30] },
      { n: 'Twins', p: 4, m: 412, da: 1.5, fb: [[0.5, 1], [0.6, 1]], dune: [[0.9, 3.5, 12, -11], [0.9, 3, 11, 12]], gb: [150] },
      { n: "Brud's Vision", p: 4, m: 401, w: 28, b: [[0.5, 9]], fb: [[0.52, -1], [0.6, -1]], gb: [40, 320] },
      { n: 'Old Tom', p: 3, m: 176, up: -4, gt: [90, 3], gb: [70, 110] },
      { n: 'Pons Asinorum', p: 4, m: 373, b: [[0.5, -6]], fb: [[0.55, 0], [0.6, 0]], gb: [50, 310] },
      { n: 'Shaw', p: 5, m: 460, up: 2, fb: [[0.35, -1], [0.55, -1], [0.75, -1]], gb: [50, 310] }
    ]
  },
  pitch: {
    id: 'pitch', name: 'Pitch & Putt', sub: 'Wiese am Teich', theme: 'park', seed: 37, wind: [0, 3.5], short: true,
    info: 'Neun kurze Bahnen zwischen 46 und 94 Metern. Nur Wedges, Chip und Putter.',
    holes: [
      { p: 3, m: 46, gb: [] },
      { p: 3, m: 58, gb: [70] },
      { p: 3, m: 72, pond: [[0.5, -9, 9, 12]], gb: [300] },
      { p: 3, m: 50, up: 2, gb: [0] },
      { p: 3, m: 81, gb: [50, 310] },
      { p: 3, m: 63, pond: [[0.86, 22, 7, 8.5]], gb: [250] },
      { p: 3, m: 88, up: -2, gb: [20, 200] },
      { p: 3, m: 54, up: -3, gb: [100, 260] },
      { p: 3, m: 94, pond: [[0.55, 0, 13, 10]], gb: [140, 220] }
    ]
  },
  range: {
    id: 'range', name: 'Driving Range', sub: 'Übungswiese', theme: 'park', seed: 51, wind: [0, 3],
    holes: [{ p: 3, m: 300, range: true, w: 120 }]
  }
};

function buildHole(course, idx, pinSeed) {
  if (course.real && typeof REALDATA !== 'undefined') return buildRealHole(course, idx, pinSeed);
  const def = course.holes[idx], th = THEMES[course.theme];
  const seed = (course.seed * 131 + idx * 977 + 5) | 0, rnd = mulberry32(seed);
  const L = def.m, par = def.p;

  // ---------- Spiellinie ----------
  const N = Math.max(10, Math.round(L / 4)), segL = L / N;
  const px = new Float32Array(N + 1), pz = new Float32Array(N + 1), ph = new Float32Array(N + 1);
  { let x = 0, z = 0;
    for (let i = 0; i < N; i++) {
      const f = (i + 0.5) / N; let a = 0;
      for (const bd of def.b || []) { const sp = bd[2] || 0.11; a += bd[1] * sstep(bd[0] - sp, bd[0] + sp, f); }
      ph[i] = a * DEG; px[i] = x; pz[i] = z; x += Math.sin(ph[i]) * segL; z -= Math.cos(ph[i]) * segL;
    }
    px[N] = x; pz[N] = z; ph[N] = ph[N - 1]; }
  function pathAt(s) {
    const f = s / segL, i = clamp(Math.floor(f), 0, N - 1), t = f - i, h = ph[i];
    return { x: px[i] + Math.sin(h) * segL * t, z: pz[i] - Math.cos(h) * segL * t, h };
  }
  const near = [0, 0];
  function nearest(x, z) {
    let best = 1e18, bs = 0, side = 1;
    for (let i = 0; i < N; i++) {
      const ax = px[i], az = pz[i], dx = px[i + 1] - ax, dz = pz[i + 1] - az;
      const t = clamp(((x - ax) * dx + (z - az) * dz) / (segL * segL), 0, 1);
      const qx = x - ax - dx * t, qz = z - az - dz * t, d = qx * qx + qz * qz;
      if (d < best) { best = d; bs = (i + t) * segL; side = (x - ax) * -dz + (z - az) * dx >= 0 ? 1 : -1; }
    }
    near[0] = Math.sqrt(best) * side; near[1] = bs; return near;
  }

  // ---------- Grün ----------
  const gx = px[N], gz = pz[N], ge = ph[N];
  const gdx = Math.sin(ge), gdz = -Math.cos(ge), grxv = Math.cos(ge), grzv = Math.sin(ge);
  const grx = def.range ? 0.001 : def.gs ? def.gs[0] : lerp(th.gr[0], th.gr[1], rnd());
  const grz = def.range ? 0.001 : def.gs ? def.gs[1] : lerp(th.gr[2], th.gr[3], rnd());
  const gp1 = rnd() * 6.28, gp2 = rnd() * 6.28, fringe = def.range ? 0 : 1 + 1.7 / Math.min(grx, grz), semiR = def.range ? 0 : fringe + 5 / Math.min(grx, grz);
  function greenRn(x, z) {
    const dx = x - gx, dz = z - gz;
    if (Math.abs(dx) + Math.abs(dz) > (grx + grz) * 4.5) return 9;
    const u = (dx * grxv + dz * grzv) / grx, v = (dx * gdx + dz * gdz) / grz, a = Math.atan2(v, u);
    return Math.hypot(u, v) / (1 + 0.1 * Math.sin(2 * a + gp1) + 0.07 * Math.sin(3 * a + gp2));
  }
  function blobRn(o, x, z) {
    const dx = x - o.x, dz = z - o.z;
    if (Math.abs(dx) + Math.abs(dz) > o.rm * 3.2) return 9;
    const u = (dx * o.c + dz * o.s) / o.rx, v = (-dx * o.s + dz * o.c) / o.rz, a = Math.atan2(v, u);
    return Math.hypot(u, v) / (1 + 0.13 * Math.sin(2 * a + o.p1) + 0.09 * Math.sin(3 * a + o.p2));
  }
  const mkBlob = (x, z, rx, rz, d) => { const r = rnd() * 3.14; return { x, z, rx, rz, rm: Math.max(rx, rz), c: Math.cos(r), s: Math.sin(r), p1: rnd() * 6.28, p2: rnd() * 6.28, d }; };

  // ---------- Fairway ----------
  const fwBase = def.range ? def.w / 2 : par === 3 ? grx * 0.85 : (def.w || th.fwW) / 2;
  const fs0 = def.range ? 5 : par === 3 ? L - grz - 24 : clamp(L * 0.2, 50, 90), fs1 = def.range ? L - 4 : L - grz * 0.5;
  function hwAt(s) {
    if (s <= fs0 || s >= fs1) return 0;
    let w = fwBase * (def.range ? 1 : 0.86 + 0.28 * vnoise(s / 50, 3.3, seed));
    w *= sstep(fs0, fs0 + 16, s);
    if (!def.range) w = lerp(w, Math.min(w, grx * 0.9), sstep(fs1 - 34, fs1 - 6, s));
    if (def.gap) w *= 1 - sstep(def.gap[0] * L - 5, def.gap[0] * L + 5, s) * (1 - sstep(def.gap[1] * L - 5, def.gap[1] * L + 5, s));
    return w < 1.5 ? 0 : w;
  }

  // ---------- Bunker, Geländeformen, Teiche ----------
  const bunkers = [];
  if (!def.range) {
    const angs = def.gb || [30 + rnd() * 40, 290 + rnd() * 40].concat(rnd() < 0.4 ? [160 + rnd() * 40] : []);
    for (const a of angs) {
      const br = lerp(th.bunkerR[0], th.bunkerR[1], rnd()), ar = a * DEG;
      const oR = Math.sin(ar) * (grx + br * 0.9 + 1.7), oF = Math.cos(ar) * (grz + br * 0.9 + 1.7);
      bunkers.push(mkBlob(gx + grxv * oR - gdx * oF, gz + grzv * oR - gdz * oF, br * (0.85 + 0.4 * rnd()), br * (0.8 + 0.3 * rnd()), th.bunkerD * (def.bd || 1) * (0.8 + 0.4 * rnd())));
    }
    for (const f of def.fb || []) {
      const p = pathAt(f[0] * L), br = lerp(th.bunkerR[0], th.bunkerR[1], rnd()), off = f[1] * (hwAt(f[0] * L) + br * 0.35);
      bunkers.push(mkBlob(p.x + Math.cos(p.h) * off, p.z + Math.sin(p.h) * off, br * (0.9 + 0.4 * rnd()), br * (0.8 + 0.3 * rnd()), th.bunkerD * (0.8 + 0.4 * rnd())));
    }
  }
  const feats = [];
  const addFeat = (f, sign) => {
    const s = f[0] * L, p = s <= L ? pathAt(s) : { x: gx + gdx * (s - L), z: gz + gdz * (s - L), h: ge };
    feats.push({ x: p.x + Math.cos(p.h) * (f[3] || 0), z: p.z + Math.sin(p.h) * (f[3] || 0), h: f[1] * sign, r2: f[2] * f[2] });
  };
  for (const f of def.dip || []) addFeat(f, -1);
  for (const f of def.dune || []) addFeat(f, 1);
  const up = def.up || 0, gd2 = gx * gx + gz * gz, seaY = Math.min(0, up) - th.seaDrop;
  const rvd = (def.rvd || fwBase + 24);
  const seaSide = def.sea || (course.theme === 'links' ? (rnd() < 0.5 ? -1 : 1) : 0), sd = def.sd || (def.sea ? 66 : 300 + rnd() * 160);
  const targets = [];
  if (def.range) for (const t of [[50, 0, 7], [100, -20, 8], [150, 16, 9], [200, -10, 10], [250, 8, 11]]) targets.push({ x: t[1], z: -t[0], r: t[2] });

  function rawH(x, z, sD, s) {
    const D = Math.abs(sD);
    let h = up * clamp((x * gx + z * gz) / gd2, -0.25, 1.25);
    h += th.roll * (fbm(x / 70 + 7.1, z / 70 - 3.3, seed, 3) - 0.5) * 2;
    const hw = def.range ? 60 : hwAt(s), away = sstep(hw + 5, hw + 48, D);
    if (away > 0) h += th.dune * (def.da || 1) * away * Math.pow(ridged(x / 58, z / 58, seed + 3, 3), 1.6);
    for (const f of feats) { const dx = x - f.x, dz = z - f.z, q = (dx * dx + dz * dz) / f.r2; if (q < 9) h += f.h * Math.exp(-q); }
    if (def.rv) h -= th.ravD * sstep(0, 36, sD * def.rv - rvd);
    if (D > 200) h += th.mount * sstep(200, 1100, D) * Math.pow(fbm(x / 600 + 1.7, z / 600, seed + 9, 4), 1.3);
    if (seaSide) h = lerp(h, seaY - 3, sstep(-16, 12, sD * seaSide - sd));
    return h;
  }
  const ponds = [];
  for (const p of def.pond || []) {
    const q = pathAt(p[0] * L), x = q.x + Math.cos(q.h) * p[1], z = q.z + Math.sin(q.h) * p[1], nn = nearest(x, z);
    const o = mkBlob(x, z, p[2], p[3], 1); o.y = rawH(x, z, nn[0], nn[1]) - 0.45; ponds.push(o);
  }
  const teeH = rawH(0, 0, 0, 0) + (def.teeUp || 0.3), teeR = 14 + (def.teeUp || 0) * 5;
  const greenH0 = rawH(gx, gz, 0, L) + 0.3;
  const tilt = def.gt || [rnd() * 360, 1.1 + rnd() * 1.5], ta = tilt[0] * DEG, slope = tilt[1] / 100, gu = def.gu || 1;
  const tdx = grxv * Math.sin(ta) - gdx * Math.cos(ta), tdz = grzv * Math.sin(ta) - gdz * Math.cos(ta);
  const greenH = (x, z) => greenH0 - slope * ((x - gx) * tdx + (z - gz) * tdz) +
    gu * (0.14 * (fbm(x / 13, z / 13, seed + 21, 2) - 0.5) * 2 + 0.05 * (fbm(x / 5, z / 5, seed + 22, 2) - 0.5) * 2);

  function fullH(x, z, sD, s) {
    let h = rawH(x, z, sD, s);
    const dt = Math.hypot(x, z);
    if (dt < teeR) h = lerp(h, teeH, 1 - sstep(7, teeR, dt));
    const rg = greenRn(x, z);
    if (rg < 2.15) h = lerp(h, greenH(x, z), 1 - sstep(1.05, 2.1, rg));
    for (const t of targets) { const d = Math.hypot(x - t.x, z - t.z); if (d < t.r * 2) h = lerp(h, 0.25, 1 - sstep(t.r, t.r * 2, d)); }
    const prot = sstep(0.98, 1.12, rg);
    for (const b of bunkers) {
      const rn = blobRn(b, x, z);
      if (rn < 1.7) h += prot * b.d * (0.18 * sstep(0.95, 1.15, rn) * (1 - sstep(1.15, 1.65, rn)) - (1 - sstep(0.3, 1, rn)));
    }
    for (const p of ponds) {
      const rn = blobRn(p, x, z);
      if (rn < 1.6) { let q = lerp(p.y + 0.15, h, sstep(1, 1.6, rn)); if (rn < 1) q = lerp(q, p.y - 1, 1 - sstep(0.5, 1, rn)); h = lerp(h, q, prot); }
    }
    return h;
  }

  // ---------- Raster ----------
  let minx = 1e9, maxx = -1e9, minz = 1e9, maxz = -1e9;
  for (let i = 0; i <= N; i++) { minx = Math.min(minx, px[i]); maxx = Math.max(maxx, px[i]); minz = Math.min(minz, pz[i]); maxz = Math.max(maxz, pz[i]); }
  const C = 24, M = def.range ? 78 : course.short ? 46 : 76, MF = course.short ? 44 : 66, MN = course.short ? 30 : 44;
  const x0 = Math.floor((minx - M) / C) * C, x1 = Math.ceil((maxx + M) / C) * C;
  const z0 = Math.floor((minz - MF) / C) * C, z1 = Math.ceil((maxz + MN) / C) * C;
  let cs = 1.5;
  if (((x1 - x0) / cs + 1) * ((z1 - z0) / cs + 1) > 100000) cs = 2;
  if (((x1 - x0) / cs + 1) * ((z1 - z0) / cs + 1) > 100000) cs = 3;
  const nx = Math.round((x1 - x0) / cs) + 1, nz = Math.round((z1 - z0) / cs) + 1;
  const Hg = new Float32Array(nx * nz), SD = new Float32Array(nx * nz), SP = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = x0 + i * cs, z = z0 + j * cs, k = j * nx + i, nn = nearest(x, z);
    SD[k] = nn[0]; SP[k] = nn[1]; Hg[k] = fullH(x, z, nn[0], nn[1]);
  }
  // Fernes Gelände (grobes Raster), am Rand nahtlos an das feine Raster angeschlossen
  const E = 34, ax0 = x0 - E * C, az0 = z0 - E * C, anx = Math.round((x1 - x0) / C) + 2 * E + 1, anz = Math.round((z1 - z0) / C) + 2 * E + 1;
  const AH = new Float32Array(anx * anz);
  for (let j = 0; j < anz; j++) for (let i = 0; i < anx; i++) { const x = ax0 + i * C, z = az0 + j * C, nn = nearest(x, z); AH[j * anx + i] = rawH(x, z, nn[0], nn[1]); }
  const coarse = (x, z) => {
    const fx = (x - ax0) / C, fz = (z - az0) / C, i = Math.min(Math.floor(fx), anx - 2), j = Math.min(Math.floor(fz), anz - 2), u = fx - i, v = fz - j, k = j * anx + i;
    return lerp(lerp(AH[k], AH[k + 1], u), lerp(AH[k + anx], AH[k + anx + 1], u), v);
  };
  const edgeN = Math.round(12 / cs);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const e = Math.min(i, j, nx - 1 - i, nz - 1 - j);
    if (e < edgeN) { const k = j * nx + i; Hg[k] = lerp(coarse(x0 + i * cs, z0 + j * cs), Hg[k], sstep(0, edgeN, e)); }
  }
  const GX = new Float32Array(nx * nz), GZ = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i, il = Math.max(i - 1, 0), ir = Math.min(i + 1, nx - 1), jl = Math.max(j - 1, 0), jr = Math.min(j + 1, nz - 1);
    GX[k] = (Hg[j * nx + ir] - Hg[j * nx + il]) / ((ir - il) * cs); GZ[k] = (Hg[jr * nx + i] - Hg[jl * nx + i]) / ((jr - jl) * cs);
  }
  function cell(x, z) {
    const fx = clamp((x - x0) / cs, 0, nx - 1.001), fz = clamp((z - z0) / cs, 0, nz - 1.001);
    cell.i = fx | 0; cell.j = fz | 0; cell.u = fx - cell.i; cell.v = fz - cell.j; return cell.j * nx + cell.i;
  }
  function heightAt(x, z) {
    const k = cell(x, z), u = cell.u, v = cell.v, h00 = Hg[k], h10 = Hg[k + 1], h01 = Hg[k + nx], h11 = Hg[k + nx + 1];
    return u + v <= 1 ? h00 + u * (h10 - h00) + v * (h01 - h00) : h11 + (1 - u) * (h01 - h11) + (1 - v) * (h10 - h11);
  }
  const bil = (A, k, u, v) => lerp(lerp(A[k], A[k + 1], u), lerp(A[k + nx], A[k + nx + 1], u), v);
  const g2 = [0, 0];
  function gradAt(x, z) { const k = cell(x, z); g2[0] = bil(GX, k, cell.u, cell.v); g2[1] = bil(GZ, k, cell.u, cell.v); return g2; }
  function lineAt(x, z) { const k = cell(x, z); near[0] = bil(SD, k, cell.u, cell.v); near[1] = bil(SP, k, cell.u, cell.v); return near; }

  function surfAt(x, z) {
    if (x < x0 + 1 || x > x1 - 1 || z < z0 + 1 || z > z1 - 1) return S.OUT;
    const rg = greenRn(x, z);
    if (rg < 1) return S.GREEN;
    for (let i = 0; i < bunkers.length; i++) if (blobRn(bunkers[i], x, z) < 1) return S.BUNKER;
    if (rg < fringe) return S.FRINGE;
    for (let i = 0; i < targets.length; i++) { const t = targets[i], d = Math.hypot(x - t.x, z - t.z); if (d < t.r) return S.GREEN; if (d < t.r + 1.5) return S.FRINGE; }
    for (let i = 0; i < ponds.length; i++) if (blobRn(ponds[i], x, z) < 0.97) return S.WATER;
    if (Math.abs(x) < 5 && z > -6.5 && z < 7) return S.TEE;
    const nn = lineAt(x, z), sD = nn[0], s = nn[1], D = Math.abs(sD);
    if (seaSide && sD * seaSide - sd > -13) return heightAt(x, z) < seaY + 0.03 ? S.WATER : S.BEACH;
    if (def.rv) { const u = sD * def.rv - rvd; if (u > 5) return S.OUT; if (u > -2) return S.DEEP; }
    const hw = hwAt(s);
    if (hw > 0 && D < hw) return S.FAIRWAY;
    if (rg < semiR) return S.SEMI;
    if (D < hw + 5) return S.SEMI;
    if (D < hw + 5 + th.roughW) return S.ROUGH;
    return S.DEEP;
  }
  // Stufenlose Abstände zu allen Rändern: Grundlage für weiche Übergänge beim Bemalen
  function mixAt(x, z, o) {
    o.rg = greenRn(x, z);
    let rb = 9; o.bm = 4;
    for (let i = 0; i < bunkers.length; i++) { const r = blobRn(bunkers[i], x, z); if (r < rb) { rb = r; o.bm = bunkers[i].rm; } }
    o.rb = rb;
    let rt = 9; o.tr = 8;
    for (let i = 0; i < targets.length; i++) { const t = targets[i], r = Math.hypot(x - t.x, z - t.z) / t.r; if (r < rt) { rt = r; o.tr = t.r; } }
    o.rt = rt;
    let rp = 9; o.pm = 8;
    for (let i = 0; i < ponds.length; i++) { const r = blobRn(ponds[i], x, z); if (r < rp) { rp = r; o.pm = ponds[i].rm; } }
    o.rp = rp;
    const nn = lineAt(x, z); o.sD = nn[0]; o.s = nn[1]; o.D = Math.abs(nn[0]); o.hw = hwAt(nn[1]);
    o.sea = seaSide ? nn[0] * seaSide - sd : -99; o.rav = def.rv ? nn[0] * def.rv - rvd : -99;
    o.tee = Math.max(Math.abs(x) - 5, Math.abs(z - 0.25) - 6.75);
    return o;
  }
  function groundY(x, z) {
    const h = heightAt(x, z);
    if (seaSide && h < seaY) return seaY;
    for (let i = 0; i < ponds.length; i++) if (h < ponds[i].y && blobRn(ponds[i], x, z) < 1) return ponds[i].y;
    return h;
  }

  // ---------- Fahne ----------
  let hole = null;
  if (!def.range) {
    const pr = mulberry32(seed * 7 + (pinSeed || 0) * 131 + 1), a = pr() * 6.28, r = 0.15 + 0.4 * pr();
    hole = { x: gx + grxv * Math.cos(a) * grx * r + gdx * Math.sin(a) * grz * r, z: gz + grzv * Math.cos(a) * grx * r + gdz * Math.sin(a) * grz * r };
    hole.y = heightAt(hole.x, hole.z);
  }

  // ---------- Bäume, Büsche, Felsen ----------
  const trees = [], decos = [];
  const mix = { canary: [['pine', 0.5], ['palm', 0.24], ['leaf', 0.26]], links: [], park: [['leaf', 0.62], ['pine', 0.2], ['birch', 0.18]] }[course.theme];
  const dims = { pine: [2.3, 4.2, 11.5], palm: [2.5, 5.5, 8.6], leaf: [3.3, 2.4, 8.2], birch: [2.2, 2.6, 9] };
  const area = (x1 - x0) * (z1 - z0), tries = Math.round(area / 1000 * (course.theme === 'links' ? 4.5 : def.range ? 7 : course.short ? 9 : 5.5));
  for (let k = 0; k < tries; k++) {
    const x = x0 + 4 + rnd() * (x1 - x0 - 8), z = z0 + 4 + rnd() * (z1 - z0 - 8), r1 = rnd(), r2 = rnd(), r3 = rnd();
    if (def.range && Math.abs(x) < 64 && z < 20) continue;
    const s = surfAt(x, z);
    if (s !== S.DEEP && !(s === S.ROUGH && r1 < 0.2)) continue;
    if (Math.hypot(x, z + 6) < 16) continue;
    const g = gradAt(x, z), steep = Math.hypot(g[0], g[1]), y = heightAt(x, z);
    if (seaSide && y < seaY + 1.5) continue;
    if (mix.length && r2 < 0.5 && steep < 0.55) {
      let acc = 0, type = mix[0][0]; for (const m of mix) { acc += m[1]; if (r3 < acc) { type = m[0]; break; } }
      const sc = 0.8 + 0.5 * hash2(k, 5, seed), d = dims[type];
      trees.push({ type, x, z, y, s: sc, rot: r3 * 40, r: d[0] * sc, h0: d[1] * sc, h1: d[2] * sc });
    } else {
      const type = r3 < (course.theme === 'canary' ? 0.42 : 0.2) ? 'rock' : 'bush';
      decos.push({ type, x, z, y, s: 0.6 + 0.9 * hash2(k, 9, seed), rot: r3 * 40 });
    }
  }

  return {
    kind: def.range ? 'range' : 'golf', course, idx, def, par, L, th, seed, theme: course.theme, name: def.n || '',
    x0, x1, z0, z1, cs, nx, nz, H: Hg, apron: { x0: ax0, z0: az0, nx: anx, nz: anz, C, H: AH },
    seaY: seaSide ? seaY : null, seaSide, sd, ponds, targets, bunkers, trees, decos, hole, tee: { x: 0, z: 0, h: 0 },
    green: { x: gx, z: gz, rx: grx, rz: grz, h: ge }, fringe,
    heightAt, groundY, gradAt, surfAt, hwAt, pathAt, greenRn, lineAt, mixAt, semiR, grMin: Math.min(grx, grz), roughW: th.roughW, seaLevel: seaY,
    blobRn, nearestS: (x, z) => lineAt(x, z)[1]
  };
}

// ===================================================================
// minigolf.js : 18 Minigolfbahnen und ihr Weltmodell
// Bahnkoordinaten in Metern: x quer, Spielrichtung minus z, Abschlag bei (0,0).
// out = Umriss, boxes = [cx, cz, Breite, Tiefe, Drehung in Grad], pegs = [x, z, Radius],
// prof = Höhenprofil entlang der Bahn [[Strecke, Höhe], ...], hills = [x, z, Radius, Höhe],
// cone = [x, z, Radius, Kuppe, Höhe], tilt = [Quergefälle, von, bis]
// ===================================================================
// Mittellinien: gerade Stücke und Bögen, daraus entsteht der Umriss mit runden Wänden
const mLine = (x0, z0, x1, z1) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.25)), p = []; for (let i = 0; i <= n; i++) p.push([lerp(x0, x1, i / n), lerp(z0, z1, i / n)]); return p; };
const mArc = (cx, cz, r, a0, a1, n) => { const p = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); p.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]); } return p; };
const mJoin = (...parts) => { const p = []; for (const q of parts) for (const v of q) { const l = p[p.length - 1]; if (!l || Math.hypot(l[0] - v[0], l[1] - v[1]) > 1e-6) p.push(v); } return p; };
// Umriss aus Mittellinie und halber Breite, das Bahnende ist ein Halbkreis
function laneFrom(center, hw) {
  const n = center.length, right = [], left = [];
  for (let i = 0; i < n; i++) {
    const a = center[Math.max(i - 1, 0)], b = center[Math.min(i + 1, n - 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / l, tz = (b[1] - a[1]) / l;
    right.push([center[i][0] - tz * hw, center[i][1] + tx * hw]); left.push([center[i][0] + tz * hw, center[i][1] - tx * hw]);
  }
  const e = center[n - 1], p = center[n - 2], l = Math.hypot(e[0] - p[0], e[1] - p[1]), tx = (e[0] - p[0]) / l, tz = (e[1] - p[1]) / l, cap = [];
  for (let i = 1; i < 24; i++) { const f = i / 24 * Math.PI, c = Math.cos(f), s = Math.sin(f); cap.push([e[0] + hw * (c * -tz + s * tx), e[1] + hw * (c * tx + s * tz)]); }
  return right.concat(cap, left.reverse());
}
const straight = (hw, len) => laneFrom(mLine(0, 0.6, 0, -(len - hw)), hw);
// Bahn, die in einen runden Kessel mündet
function bulbOut(hw, cz, R) {
  const dz = Math.sqrt(R * R - hw * hw), a = Math.atan2(dz, hw);
  return [[hw, 0.6]].concat(mLine(hw, 0.6, hw, cz + dz).slice(1, -1), mArc(0, cz, R, a, a - (2 * Math.PI - (Math.PI - 2 * a)), 60), mLine(-hw, cz + dz, -hw, 0.6).slice(1));
}
const sCurve = mJoin(mLine(0, 0.6, 0, -2), Array.from({ length: 17 }, (_, i) => [2 * sstep(0, 1, i / 16), -2 - 3.6 * i / 16]), mLine(2, -5.6, 2, -7.65));
const MINI = {
  id: 'mini', name: 'Minigolf', sub: 'Garten mit 18 Bahnen',
  info: 'Achtzehn Bahnen mit Banden, Hügeln, Windmühle und Pendel. Höchstens sechs Schläge je Bahn.',
  lanes: [
    { n: 'Zum Einspielen', par: 2, out: straight(0.65, 6.6), hole: [0, -5.7] },
    { n: 'Der Stein', par: 2, out: straight(0.65, 7.6), pegs: [[0, -3.6, 0.25]], hole: [0, -6.7] },
    { n: 'Linkskurve', par: 2, out: laneFrom(mJoin(mLine(0, 0.6, 0, -4.25), mArc(-1.1, -4.25, 1.1, 0, -Math.PI / 2, 14), mLine(-1.1, -5.35, -3, -5.35)), 0.65), hole: [-2.8, -5.35] },
    { n: 'Kleiner Hügel', par: 2, out: straight(0.65, 8.2), prof: [[3.1, 0], [4, 0.17], [4.9, 0]], hole: [0, -7.2] },
    { n: 'Slalom', par: 3, out: straight(0.65, 9.2), boxes: [[-0.3, -2.6, 0.7, 0.12, 0], [0.3, -4.6, 0.7, 0.12, 0], [-0.3, -6.6, 0.7, 0.12, 0]], hole: [0, -8.3] },
    { n: 'Hochplateau', par: 3, out: straight(0.65, 8.6), prof: [[3, 0], [4.7, 0.3]], hole: [0, -7.5] },
    { n: 'Vulkan', par: 3, out: bulbOut(0.65, -6.3, 1.5), cone: [0, -6.3, 1.15, 0.2, 0.26], hole: [0, -6.3] },
    { n: 'S-Kurve', par: 3, out: laneFrom(sCurve, 0.65), hole: [2, -7.4] },
    { n: 'Windmühle', par: 3, out: straight(0.65, 9.2), boxes: [[-0.41, -4.6, 0.47, 0.34, 0], [0.41, -4.6, 0.47, 0.34, 0]], gate: [-0.175, -4.6, 0.175, -4.6, 2.6, 0.55], mill: [0, -4.6], hole: [0, -8.2] },
    { n: 'Schräglage', par: 2, out: straight(0.8, 8.2), tilt: [0.07, 1.6, 6.4], hole: [-0.35, -7.3] },
    { n: 'Flipper', par: 3, out: straight(1.1, 8.4), pegs: [[0, -3, 0.13], [-0.55, -3.9, 0.13], [0.55, -3.9, 0.13], [0, -4.8, 0.13], [-0.55, -5.7, 0.13], [0.55, -5.7, 0.13]], hole: [0, -7.4] },
    { n: 'Kehre', par: 3, out: laneFrom(mJoin(mLine(0, 0.6, 0, -5.4), mArc(0.9, -5.4, 0.9, Math.PI, 2 * Math.PI, 22), mLine(1.8, -5.4, 1.8, -2.1)), 0.6), hole: [1.8, -2.4] },
    { n: 'Wellenbahn', par: 3, out: straight(0.65, 9.2), prof: [[2.4, 0], [3.1, 0.11], [3.8, 0], [4.5, 0.11], [5.2, 0], [5.9, 0.11], [6.6, 0]], hole: [0, -8.2] },
    { n: 'Nadelöhr', par: 2, out: straight(0.65, 8.2), boxes: [[-0.42, -3.5, 0.12, 1.5, 17], [0.42, -3.5, 0.12, 1.5, -17]], hole: [0, -7.2] },
    { n: 'Pendel', par: 3, out: straight(0.65, 9.2), swing: [0, -4.4, 0.42, 2.8, 0.13], boxes: [[-0.3, -6.6, 0.7, 0.12, 0]], hole: [0.25, -8.2] },
    { n: 'Kessel', par: 2, out: bulbOut(0.65, -6.3, 1.5), prof: [[3.4, 0], [4.1, 0.13], [4.8, 0]], hills: [[0, -6.3, 0.95, -0.2]], hole: [0, -6.3] },
    { n: 'Zickzack', par: 3, out: straight(1.3, 9.8), pegs: [[-1.3, -2.7, 0.98], [1.3, -5.3, 0.98], [-1.3, -7.6, 0.7]], hole: [0.6, -9] },
    { n: 'Großes Finale', par: 4, out: straight(0.75, 12.2), prof: [[2.4, 0], [3.8, 0.24], [6.4, 0.24], [7.6, 0]], pegs: [[-0.3, -4.7, 0.12], [0.3, -5.6, 0.12]], boxes: [[-0.46, -9.2, 0.58, 0.34, 0], [0.46, -9.2, 0.58, 0.34, 0]], gate: [-0.17, -9.2, 0.17, -9.2, 2.4, 0.55], mill: [0, -9.2], hole: [0, -11.3] }
  ]
};

function boxCorners(b) {
  const a = (b[4] || 0) * DEG, c = Math.cos(a), s = Math.sin(a), hw = b[2] / 2, hd = b[3] / 2;
  return [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].map(p => [b[0] + p[0] * c - p[1] * s, b[1] + p[0] * s + p[1] * c]);
}
function inPoly(poly, x, z) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
  }
  return inside;
}

function buildLane(idx) {
  const d = MINI.lanes[idx], out = d.out, walls = [];
  for (let i = 0; i < out.length; i++) { const a = out[i], b = out[(i + 1) % out.length]; walls.push([a[0], a[1], b[0], b[1]]); }
  for (const bx of d.boxes || []) { const c = boxCorners(bx); for (let i = 0; i < 4; i++) walls.push([c[i][0], c[i][1], c[(i + 1) % 4][0], c[(i + 1) % 4][1]]); }
  const movers = [];
  if (d.gate) { const g = d.gate; movers.push({ type: 'gate', g, at: t => (((t / g[4]) % 1) < g[5] ? null : [g[0], g[1], g[2], g[3]]) }); }
  if (d.swing) { const s = d.swing, w = 2 * Math.PI / s[3]; movers.push({ type: 'swing', s, at: t => [s[0] + s[2] * Math.sin(w * t), s[1], s[4], s[2] * w * Math.cos(w * t)] }); }
  function profAt(f) {
    const p = d.prof; if (!p) return 0;
    if (f <= p[0][0]) return p[0][1];
    for (let i = 1; i < p.length; i++) if (f <= p[i][0]) return lerp(p[i - 1][1], p[i][1], sstep(p[i - 1][0], p[i][0], f));
    return p[p.length - 1][1];
  }
  function heightAt(x, z) {
    const f = -z; let h = profAt(f);
    if (d.hills) for (const q of d.hills) { const dx = x - q[0], dz = z - q[1]; h += q[3] * Math.exp(-(dx * dx + dz * dz) / (q[2] * q[2])); }
    if (d.cone) { const c = d.cone, r = Math.hypot(x - c[0], z - c[1]); h += c[4] * sstep(0, 1, clamp((c[2] - r) / (c[2] - c[3]), 0, 1)); }
    if (d.tilt) h += d.tilt[0] * x * sstep(d.tilt[1], d.tilt[1] + 0.9, f) * (1 - sstep(d.tilt[2] - 0.9, d.tilt[2], f));
    return h;
  }
  const g2 = [0, 0], e = 0.015;
  function gradAt(x, z) { g2[0] = (heightAt(x + e, z) - heightAt(x - e, z)) / (2 * e); g2[1] = (heightAt(x, z + e) - heightAt(x, z - e)) / (2 * e); return g2; }
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (const p of out) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); }
  // Standhöhe für die Schuhe des Golfers: Filz, Bande, Pflaster oder Rasen
  function golferY(x, z) {
    const inn = inPoly(out, x, z); let m = 1e9, ex = x, ez = z; for (let i = 0; i < out.length; i++) { const a = out[i], b = out[(i + 1) % out.length], ux = b[0] - a[0], uz = b[1] - a[1], t = clamp(((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz || 1), 0, 1), px = a[0] + ux * t, pz = a[1] + uz * t, q = Math.hypot(px - x, pz - z); if (q < m) { m = q; ex = px; ez = pz; } }
    const base = inn ? heightAt(x, z) : lerp(-0.023, -0.06, sstep(0.4, 0.5, m)), rim = heightAt(ex, ez) + 0.12, k = inn ? 1 - sstep(0.07, 0.12, m) : 1 - sstep(0.16, 0.21, m); return lerp(base, rim, k);
  }
  const hole = { x: d.hole[0], z: d.hole[1] }; hole.y = heightAt(hole.x, hole.z);
  return {
    kind: 'mini', idx, def: d, par: d.par, name: d.n, L: Math.hypot(hole.x, hole.z), theme: 'mini',
    out, walls, pegs: d.pegs || null, movers: movers.length ? movers : null, boxes: d.boxes || [],
    x0, x1, z0, z1, hole, tee: { x: 0, z: 0, h: 0 },
    golferY, heightAt, gradAt, surfAt: (x, z) => (inPoly(out, x, z) ? S.FELT : S.OUT)
  };
}

// ===================================================================
// assets.js : lädt Himmelsfotos, Bodenscans, Pflanzenaufnahmen und Modelle (Poly Haven, ambientCG, CC0)
// ===================================================================
const A3 = {
  base: 'assets/', idx: null, buf: null, img: {}, tex: {}, geo: {}, ready: false,
  async image(n) { if (!A3.img[n]) A3.img[n] = fetch(A3.base + n + '.webp').then(r => { if (!r.ok) throw new Error(n + ' ' + r.status); return r.blob(); }).then(b => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })); return A3.img[n]; },
  // Einzelbild als Textur
  async load(n, o) {
    o = o || {}; const key = n + (o.lin ? '#l' : ''); if (A3.tex[key]) return A3.tex[key];
    const im = await A3.image(n), t = new THREE.Texture(im); delete A3.img[n]; t.flipY = false; t.premultiplyAlpha = false; t.colorSpace = o.lin ? THREE.NoColorSpace : THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = o.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.anisotropy = R.maxAniso; t.needsUpdate = true; return (A3.tex[key] = t);
  },
  get(n, lin) { return A3.tex[n + (lin ? '#l' : '')]; },
  // Acht Bodenschichten aus einem Sammelbild
  async layers(n, srgbOn) {
    const im = await A3.image(n), s = 1024, cv = document.createElement('canvas'); cv.width = 4 * s; cv.height = 2 * s; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); delete A3.img[n];
    const d = new Uint8Array(s * s * 4 * 8); for (let i = 0; i < 8; i++) d.set(g.getImageData((i % 4) * s, (i >> 2) * s, s, s).data, i * s * s * 4);
    const t = new THREE.DataArrayTexture(d, s, s, 8); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = R.maxAniso; t.needsUpdate = true; return t;
  },
  model(n) { // Teile eines Modells als Geometrien mit Werkstoffname
    if (A3.geo[n]) return A3.geo[n]; const B = A3.buf;
    return (A3.geo[n] = A3.idx.mdl[n].map(m => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(B, m.p, m.nv * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(B, m.n, m.nv * 3), 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(B, m.u, m.nv * 2), 2)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(B, m.i, m.ni), 1)); g.computeBoundingSphere(); return { g, mat: m.mat }; }));
  },
  async start(progress) {
    const jobs = [], tot = () => progress && progress(done / Math.max(1, jobs.length)); let done = 0; const J = p => jobs.push(p.then(v => { done++; tot(); return v; }));
    A3.idx = await (await fetch(A3.base + 'index.json')).json();
    J(fetch(A3.base + 'models.bin').then(r => r.arrayBuffer()).then(b => { A3.buf = b; }));
    J(A3.layers('ground_d').then(t => { A3.gd = t; })); J(A3.layers('ground_n').then(t => { A3.gn = t; }));
    for (const n of ['sky_a', 'sky_b']) J(A3.load(n, { lin: 1 }));
    for (const n of ['grass_a', 'grass_b', 'grass_c', 'fl_empo', 'fl_cel', 'fl_gaz']) J(A3.load(n));
    for (const n of ['rock_m', 'boulder_a', 'boulder_b', 'm_tiles', 'm_slate', 'm_plaster']) { J(A3.load(n)); J(A3.load(n + '_n', { lin: 1 }).catch(() => null)); }
    await Promise.all(jobs); A3.ready = true;
  },
  // Materialien und Möbel des Minigolfgartens, erst beim ersten Minigolfspiel
  mini() { return A3._mini || (A3._mini = Promise.all(['gnome', 'planter', 'lamp', 'table_bottom', 'table_top', 'm_stone', 'm_paving', 'm_planks', 'm_wood', 'm_brick', 'm_beam', 'm_felt'].flatMap(n => [A3.load(n), A3.load(n + '_n', { lin: 1 }).catch(() => null)])).catch(e => { A3._mini = null; throw e; })); },
  // Speicher freigeben: Pflanzen, die die neue Landschaft nicht braucht
  trim(names) { const s = R.q.big ? '_a' : '_a2', keep = new Set(names.flatMap(n => [n + s, n + '_b#l'])); for (const k in A3.tex) if (/_(a|a2|b#l)$/.test(k) && A3.idx.imp[k.replace(/_(a|a2|b#l)$/, '')] && !keep.has(k)) { const t = A3.tex[k]; if (t.image && t.image.close) t.image.close(); t.dispose(); delete A3.tex[k]; } },
  // Pflanzenaufnahmen erst laden, wenn eine Landschaft sie braucht
  async plants(names) { const s = R.q.big ? '_a' : '_a2'; await Promise.all(names.flatMap(n => [A3.load(n + s, { clamp: 1 }), A3.load(n + '_b', { lin: 1, clamp: 1 })])); }
};
// Werkstoff aus Fotos
function photoMat(n, o) { o = Object.assign({ rough: 0.9, rep: 1, env: 0.7 }, o || {}); const c = t => { if (!t || o.rep === 1) return t; const k = t.clone(); k.repeat.set(o.rep, o.rep); k.needsUpdate = true; return k; }; return new THREE.MeshStandardMaterial({ map: c(A3.get(n)), normalMap: c(A3.get(n + '_n', 1)), roughness: o.rough, metalness: o.metal || 0, envMapIntensity: o.env, color: o.color === undefined ? 0xffffff : o.color, side: o.side || THREE.FrontSide }); }

// ===================================================================
// render-core.js : Renderer, Licht, Himmel, Bodenmaterial, Wasser, Kamera
// ===================================================================
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const srgb = c => new THREE.Color().setRGB(c[0] / 255, c[1] / 255, c[2] / 255, THREE.SRGBColorSpace);

// Farben je Landschaft (sRGB). c = Bodenfarben, bare = Anteil nackter Erde im Umland
const PAL = {
  canary: { top: 0x2c6cbd, hor: 0xc6dbec, ground: 0x6c684e, fogN: 420, fogF: 4600, sunAz: 138, sunEl: 48, sunCol: 0xffefd8, sunI: 4.6, hemiI: 0.12, sky: 'sky_a', skyU: 0.595, skyG: 1, env: 0.95, cover: 0.6, haze: 0.9, cloud: 0xffffff, sway: 0.011, bare: 1,
    c: { green: [82, 118, 52], fringe: [78, 112, 48], fairway: [88, 117, 46], tee: [86, 116, 47], semi: [88, 108, 46], rough: [106, 108, 52], deep: [124, 112, 68], deep2: [92, 88, 58], soil: [112, 90, 66], sand: [206, 188, 150], rock: [80, 70, 62], beach: [222, 206, 166], wet: [150, 134, 104] },
    tuftC: [[255, 232, 160], [214, 222, 140]], flowerK: 'fl_gaz', tuft: [[158, 152, 88], [112, 136, 66]], tuftN: 9000, flowers: [[238, 208, 72], [242, 240, 232]], flowerN: 500, far: [[126, 118, 84], [96, 106, 70], [100, 88, 78]], rockCol: [62, 54, 50], sea: 0x1a4d63 },
  links: { top: 0x4a80b6, hor: 0xd0dde6, ground: 0x78805e, fogN: 240, fogF: 2800, sunAz: 215, sunEl: 27, sunCol: 0xffe6c4, sunI: 4.2, hemiI: 0.14, sky: 'sky_b', skyU: 0.638, skyG: 0.92, env: 1.15, expo: 1.2, cover: 0.46, haze: 1.2, cloud: 0xf3f5f7, sway: 0.02, bare: 0.12,
    c: { green: [90, 122, 60], fringe: [88, 118, 56], fairway: [102, 122, 58], tee: [100, 120, 58], semi: [112, 122, 60], rough: [128, 128, 74], deep: [156, 150, 96], deep2: [116, 128, 74], soil: [150, 134, 100], sand: [214, 198, 156], rock: [120, 118, 110], beach: [220, 206, 170], wet: [146, 134, 110] },
    tuftC: [[255, 238, 176], [220, 226, 150]], flowerK: 'fl_empo', tuft: [[194, 182, 118], [150, 158, 96]], tuftN: 15000, flowers: [[236, 214, 90], [226, 150, 176]], flowerN: 350, far: [[152, 152, 102], [114, 138, 86], [122, 118, 106]], rockCol: [132, 130, 122], sea: 0x1f4a55 },
  park: { top: 0x3879c8, hor: 0xcae0ee, ground: 0x66805a, fogN: 320, fogF: 3200, sunAz: 158, sunEl: 48, sunCol: 0xfff0d8, sunI: 4.4, hemiI: 0.12, sky: 'sky_a', skyU: 0.595, skyG: 1, env: 1, cover: 0.6, haze: 1, cloud: 0xffffff, sway: 0.012, bare: 0.08,
    c: { green: [82, 116, 52], fringe: [78, 110, 48], fairway: [88, 112, 48], tee: [88, 112, 48], semi: [84, 104, 46], rough: [78, 104, 40], deep: [88, 104, 42], deep2: [94, 110, 46], soil: [120, 104, 78], sand: [232, 218, 180], rock: [120, 116, 106], beach: [226, 212, 172], wet: [92, 96, 72] },
    tuftC: [[222, 236, 150], [190, 222, 130]], flowerK: 'fl_cel', tuft: [[128, 158, 80], [96, 140, 66]], tuftN: 6000, flowers: [[242, 240, 232], [238, 208, 72]], flowerN: 600, far: [[98, 134, 68], [80, 118, 62], [112, 112, 98]], rockCol: [128, 124, 116], sea: 0x24505a }
};
PAL.mini = PAL.park;

const R = {
  renderer: null, scene: null, camera: null, world: null, root: null, handles: null, q: null, time: 0, uTime: { value: 0 }, uSway: { value: 0.012 }, uCloudK: { value: 0.25 }, post: null,
  cam: { pos: V3(0, 5, 10), tgt: V3(0, 0, 0), gpos: V3(0, 5, 10), gtgt: V3(0, 0, 0), kp: 3, kt: 6 },
  balls: [], cache: {}, mapCanvas: null
};
const QUALITY = {
  hoch: { pr: 1.8, shadow: 4096, tuft: 1, res: 0.25, trees: 1, post: 1, ao: 1, big: 1, blades: 1 },
  mittel: { pr: 1.35, shadow: 2048, tuft: 0.5, res: 0.35, trees: 1, post: 1, blades: 0.45 },
  niedrig: { pr: 1, shadow: 1024, tuft: 0.2, res: 0.6, trees: 0.6, blades: 0 }
};

// Kachelbares Werterauschen für Texturen
function perNoise(x, z, n, f, seed) {
  const fx = x / n * f, fz = z / n * f, ix = Math.floor(fx), iz = Math.floor(fz), u = fx - ix, v = fz - iz, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
  const h = (a, b) => hash2(((a % f) + f) % f, ((b % f) + f) % f, seed);
  return lerp(lerp(h(ix, iz), h(ix + 1, iz), su), lerp(h(ix, iz + 1), h(ix + 1, iz + 1), su), sv);
}
// Höhenbild (Helligkeit einer Zeichenfläche) in eine Normalenkarte wandeln
function normalFromCanvas(cv, strength) {
  const n = cv.width, m = cv.height, src = cv.getContext('2d').getImageData(0, 0, n, m).data, out = document.createElement('canvas'); out.width = n; out.height = m;
  const ctx = out.getContext('2d'), img = ctx.createImageData(n, m), d = img.data, H = (x, y) => src[((((y % m) + m) % m) * n + (((x % n) + n) % n)) * 4 + 1] / 255;
  for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) {
    const k = (y * n + x) * 4, dx = (H(x + 1, y) - H(x - 1, y)) * strength, dy = (H(x, y + 1) - H(x, y - 1)) * strength, l = Math.hypot(dx, dy, 1);
    d[k] = (-dx / l * 0.5 + 0.5) * 255; d[k + 1] = (-dy / l * 0.5 + 0.5) * 255; d[k + 2] = (1 / l * 0.5 + 0.5) * 255; d[k + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(out); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}

R.init = function (canvas, quality) {
  const r = R.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 0.95;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  R.scene = new THREE.Scene();
  R.camera = new THREE.PerspectiveCamera(50, 1, 0.3, 20000);
  R.maxAniso = Math.min(8, r.capabilities.getMaxAnisotropy());
  R.hemi = new THREE.HemisphereLight(0xffffff, 0x888866, 0.3); R.scene.add(R.hemi);
  R.sun = new THREE.DirectionalLight(0xffffff, 3); R.scene.add(R.sun, R.sun.target);
  R.sunDir = V3(0.4, 0.7, 0.4).normalize();
  // Himmel: Foto einer echten Himmelskugel mit vollem Helligkeitsumfang, darüber die Sonnenscheibe
  THREE.ShaderChunk.fog_fragment = `#ifdef USE_FOG
    float fogFactor = (1.0 - exp(-max(vFogDepth - fogNear, 0.0) / fogFar * 1.1)) * 0.88; vec3 fogC = fogColor;
    #if defined( TONE_MAPPING )
      fogC = toneMapping(fogC);
    #endif
    gl_FragColor.rgb = mix(gl_FragColor.rgb, linearToOutputTexel(vec4(fogC, 1.0)).rgb, fogFactor);
  #endif`;
  R.skyU = { uSky: { value: null }, uOff: { value: 0 }, uGain: { value: 1 }, uGround: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uSunCol: { value: new THREE.Color() }, uSunDir: { value: V3(0, 1, 0) } };
  const skyMat = new THREE.ShaderMaterial({
    uniforms: R.skyU, side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
    vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D uSky; uniform float uOff, uGain; uniform vec3 uGround, uHor, uSunCol, uSunDir; varying vec3 vDir;
      void main(){
        vec3 d = normalize(vDir); float u = atan(d.z, d.x)*0.15915494 + 0.5 + uOff, v = acos(clamp(d.y, -1.0, 1.0))/3.14159265;
        vec3 t = texture2D(uSky, vec2(u, min(v, 0.499)/0.51953)).rgb; vec3 col = t*t*4.0*uGain;
        col = mix(col, uHor, exp(-max(d.y, 0.0)*26.0)*0.55); float sd = max(dot(d, uSunDir), 0.0); col += uSunCol*(pow(sd, 2600.0)*14.0 + pow(sd, 60.0)*0.12);
        if (d.y < 0.0) col = mix(uHor, uGround, smoothstep(0.0, 0.16, -d.y));
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  R.sky = new THREE.Mesh(new THREE.SphereGeometry(3000, 32, 16), skyMat); R.sky.renderOrder = -10; R.sky.frustumCulled = false; R.scene.add(R.sky);
  // Himmel als Lichtquelle: Umgebungslicht und Spiegelungen kommen aus demselben Himmel
  R.pmrem = new THREE.PMREMGenerator(r); R.envScene = new THREE.Scene(); R.envScene.add(new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), skyMat));
  R.makeDetail();
  // Bälle mit Dellen
  const dc = document.createElement('canvas'); dc.width = 256; dc.height = 128; const dx = dc.getContext('2d'); dx.fillStyle = '#fff'; dx.fillRect(0, 0, 256, 128);
  for (let j = 0; j < 12; j++) for (let i = 0; i < 24; i++) { const x = (i + (j % 2) * 0.5) * 256 / 24, y = (j + 0.5) * 128 / 12, g = dx.createRadialGradient(x, y, 0, x, y, 4.6); g.addColorStop(0, '#666'); g.addColorStop(0.8, '#ccc'); g.addColorStop(1, '#fff'); dx.fillStyle = g; for (const ox of [0, 256, -256]) { dx.beginPath(); dx.arc(x + ox, y, 4.6, 0, 7); dx.fill(); } }
  const dimple = normalFromCanvas(dc, 2.2), bg = new THREE.SphereGeometry(BALL_R, 32, 20);
  for (const c of [0xffffff, 0xffd84a, 0xff8a4c]) {
    const m = new THREE.Mesh(bg, new THREE.MeshStandardMaterial({ color: c, roughness: 0.3, normalMap: dimple, normalScale: new THREE.Vector2(0.7, 0.7), envMapIntensity: 0.9 }));
    m.castShadow = true; m.visible = false; R.scene.add(m); R.balls.push(m);
  }
  R.trailN = 0; R.trailPos = new Float32Array(600 * 3); R.uRes = { value: new THREE.Vector2(1, 1) };
  R.trail = ribbon(600, 5, 0xffffff, 0.8); R.arc = ribbon(260, 4, 0xffe9a0, 0.62, 26); R.gline = ribbon(260, 3.6, 0xffffff, 0.75); R.scene.add(R.trail, R.arc, R.gline);
  Club.init(); Spray.init();
  R.ring = new THREE.Mesh(new THREE.RingGeometry(0.72, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide }));
  R.ring.visible = false; R.scene.add(R.ring);
  try { R.initPost(); } catch (e) { R.post = null; }
  R.setQuality(quality || 'hoch');
};

// Nachbearbeitung: Bild mit vollem Helligkeitsumfang, Umgebungsschatten in Ecken und unter Büschen,
// weicher Schein heller Stellen, leichte Randabdunklung
R.initPost = function () {
  const r = R.renderer, gl = r.getContext();
  if (!r.capabilities.isWebGL2 || !gl.getExtension('EXT_color_buffer_float')) return;
  const mk = o => new THREE.WebGLRenderTarget(4, 4, Object.assign({ type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }, o));
  const vs = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', mat = (u, fs) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: fs, depthTest: false, depthWrite: false });
  const dt = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType); dt.format = THREE.DepthFormat; dt.minFilter = dt.magFilter = THREE.NearestFilter;
  const P = { a: mk({ depthBuffer: true, samples: 4, depthTexture: dt }), b: mk({}), c: mk({}), o: mk({ type: THREE.UnsignedByteType }), o2: mk({ type: THREE.UnsignedByteType }), cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), scene: new THREE.Scene(), quad: new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), size: new THREE.Vector2() };
  P.quad.frustumCulled = false; P.scene.add(P.quad);
  P.bright = mat({ t: { value: null } }, 'uniform sampler2D t; varying vec2 vUv; void main(){ vec3 c = min(texture2D(t, vUv).rgb, vec3(6.0)); float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); gl_FragColor = vec4(c * smoothstep(0.9, 2.2, l), 1.0); }');
  P.blur = mat({ t: { value: null }, d: { value: new THREE.Vector2() } }, 'uniform sampler2D t; uniform vec2 d; varying vec2 vUv; void main(){ vec3 c = texture2D(t, vUv).rgb * 0.227; c += (texture2D(t, vUv + d * 1.385).rgb + texture2D(t, vUv - d * 1.385).rgb) * 0.316; c += (texture2D(t, vUv + d * 3.231).rgb + texture2D(t, vUv - d * 3.231).rgb) * 0.0703; gl_FragColor = vec4(c, 1.0); }');
  const nf = { near: { value: 0.3 }, far: { value: 20000 } }; P.nf = nf;
  P.ao = mat(Object.assign({ t: { value: dt }, pj: { value: new THREE.Vector2() }, px: { value: new THREE.Vector2() }, rad: { value: 1 } }, nf), `uniform sampler2D t; uniform vec2 pj, px; uniform float near, far, rad; varying vec2 vUv;
    float lz(vec2 u){ float z = texture2D(t, u).x*2.0 - 1.0; return 2.0*near*far/(far + near - z*(far - near)); }
    vec3 vp(vec2 u){ float z = lz(u); return vec3((u*2.0 - 1.0)/pj*z, -z); }
    vec2 sn(vec2 u){ return (floor(u/px) + 0.5)*px; }
    void main(){ vec2 c = sn(vUv + px*0.25); vec3 p = vp(c); if (-p.z > 260.0) { gl_FragColor = vec4(1.0); return; }
      vec3 r1 = vp(c + vec2(px.x, 0.0)) - p, l1 = p - vp(c - vec2(px.x, 0.0)), u1 = vp(c + vec2(0.0, px.y)) - p, d1 = p - vp(c - vec2(0.0, px.y));
      vec3 dx = abs(r1.z) < abs(l1.z) ? r1 : l1, dy = abs(u1.z) < abs(d1.z) ? u1 : d1, n = normalize(cross(dx, dy));
      float R0 = rad*(1.0 + -p.z*0.035), sr = clamp(R0*pj.y/-p.z*0.5, px.y*3.0, 0.16), ph = fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))))*6.283, s = 0.0;
      for (int i = 0; i < 14; i++){ float f = (float(i) + 0.5)/14.0, a = ph + float(i)*2.39996; vec2 su = sn(c + vec2(cos(a)*pj.x/pj.y, sin(a))*sr*f); if (su.x < 0.0 || su.y < 0.0 || su.x > 1.0 || su.y > 1.0) continue; vec3 q = vp(su) - p; float d2 = dot(q, q); s += max(dot(q, n) - 0.0022*-p.z - 0.018*rad, 0.0)/sqrt(d2 + 1e-5)*max(0.0, 1.0 - d2/(R0*R0)); }
      gl_FragColor = vec4(vec3(clamp(1.0 - s/14.0*1.8, 0.25, 1.0)), 1.0); }`);
  P.aob = mat({ t: { value: null }, d: { value: new THREE.Vector2() } }, 'uniform sampler2D t; uniform vec2 d; varying vec2 vUv; void main(){ float s = 0.0; for (int i = -2; i <= 2; i++) s += texture2D(t, vUv + d*float(i)).r; gl_FragColor = vec4(vec3(s*0.2), 1.0); }');
  P.final = mat({ t: { value: null }, b: { value: null }, o: { value: null }, aoK: { value: 0 }, uTime: R.uTime }, `uniform sampler2D t, b, o; uniform float uTime, aoK; varying vec2 vUv;
    void main(){ vec3 c = texture2D(t, vUv).rgb; float ao = mix(1.0, texture2D(o, vUv).r, aoK), lm = dot(c, vec3(0.3333)); c *= mix(ao, 1.0, smoothstep(0.7, 2.0, lm)); c += texture2D(b, vUv).rgb * 0.22;
      vec2 q = vUv - 0.5; c *= 1.0 - dot(q, q) * 0.3;
      gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      float l = dot(gl_FragColor.rgb, vec3(0.299, 0.587, 0.114)); gl_FragColor.rgb = mix(vec3(l), gl_FragColor.rgb, 1.08);
      gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy + fract(uTime) * 61.0, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 220.0; }`);
  R.post = P;
};
R.drawPost = function () {
  const r = R.renderer, P = R.post, s = r.getDrawingBufferSize(P.size), ao = !!R.q.ao;
  if (P.a.width !== s.x || P.a.height !== s.y) { P.a.setSize(s.x, s.y); const w = Math.max(2, s.x >> 2), h = Math.max(2, s.y >> 2); P.b.setSize(w, h); P.c.setSize(w, h); P.o.setSize(s.x >> 1, s.y >> 1); P.o2.setSize(s.x >> 1, s.y >> 1); }
  const pass = (m, tex, to) => { P.quad.material = m; if (tex) m.uniforms.t.value = tex; r.setRenderTarget(to); r.render(P.scene, P.cam); };
  r.setRenderTarget(P.a); r.render(R.scene, R.camera);
  if (ao) {
    const e = R.camera.projectionMatrix.elements; P.nf.near.value = R.camera.near; P.nf.far.value = R.camera.far; P.ao.uniforms.pj.value.set(e[0], e[5]); P.ao.uniforms.px.value.set(1 / s.x, 1 / s.y); P.ao.uniforms.rad.value = R.world && R.world.kind === 'mini' ? 0.22 : 0.8;
    pass(P.ao, null, P.o); P.aob.uniforms.d.value.set(2 / s.x, 0); pass(P.aob, P.o.texture, P.o2); P.aob.uniforms.d.value.set(0, 2 / s.y); pass(P.aob, P.o2.texture, P.o);
  }
  pass(P.bright, P.a.texture, P.b);
  for (const k of [1, 2.2]) { P.blur.uniforms.d.value.set(k / P.b.width, 0); pass(P.blur, P.b.texture, P.c); P.blur.uniforms.d.value.set(0, k / P.b.height); pass(P.blur, P.c.texture, P.b); }
  P.final.uniforms.b.value = P.b.texture; P.final.uniforms.o.value = P.o.texture; P.final.uniforms.aoK.value = ao ? 0.85 : 0; pass(P.final, P.a.texture, null);
};
R.setQuality = function (name) {
  R.q = QUALITY[name] || QUALITY.hoch; R.qName = name;
  R.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, R.q.pr) * (R.dyn || 1));
  R.renderer.shadowMap.enabled = R.q.shadow > 0;
  R.sun.castShadow = R.q.shadow > 0;
  if (R.q.shadow) { R.sun.shadow.mapSize.set(R.q.shadow, R.q.shadow); if (R.sun.shadow.map) { R.sun.shadow.map.dispose(); R.sun.shadow.map = null; } }
  R.resize();
};
R.resize = function () {
  const c = R.renderer.domElement, w = c.clientWidth || window.innerWidth, h = c.clientHeight || window.innerHeight;
  R.renderer.setSize(w, h, false); if (R.uRes) R.uRes.value.set(w, h); R.camera.aspect = w / h;
  R.camera.fov = w < h ? 62 : 50; R.camera.updateProjectionMatrix();
};

// Feinstruktur für den Boden: Grün = Halme (viele kurze Striche), Rot = mittlere Flecken, Blau = große Flecken
R.makeDetail = function () {
  const n = 512, cv = document.createElement('canvas'); cv.width = cv.height = n;
  const ctx = cv.getContext('2d'), rnd = mulberry32(99); ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, n, n); ctx.lineCap = 'round';
  for (let i = 0; i < 30000; i++) {
    const x = rnd() * n, y = rnd() * n, a = rnd() * 6.283, l = 4 + rnd() * 9, v = (60 + rnd() * 160) | 0, edge = x < 16 || y < 16 || x > n - 16 || y > n - 16;
    ctx.strokeStyle = `rgba(${v},${v},${v},0.55)`; ctx.lineWidth = 0.9 + rnd() * 0.9;
    for (const ox of edge ? [0, n, -n] : [0]) for (const oy of edge ? [0, n, -n] : [0]) { ctx.beginPath(); ctx.moveTo(x + ox, y + oy); ctx.lineTo(x + ox + Math.cos(a) * l, y + oy + Math.sin(a) * l); ctx.stroke(); }
  }
  const img = ctx.getImageData(0, 0, n, n), d = img.data;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = (y * n + x) * 4; d[k + 1] = d[k]; d[k] = (0.6 * perNoise(x, y, n, 8, 3) + 0.4 * perNoise(x, y, n, 16, 4)) * 255; d[k + 2] = (0.6 * perNoise(x, y, n, 4, 5) + 0.4 * perNoise(x, y, n, 8, 6)) * 255; d[k + 3] = 255; }
  ctx.putImageData(img, 0, 0);
  R.detailN = normalFromCanvas(cv, 3);
  R.detail = new THREE.CanvasTexture(cv); R.detail.wrapS = R.detail.wrapT = THREE.RepeatWrapping; R.detail.anisotropy = 8;
};
// Bodenmaterial aus Fotos: acht Schichten (Grün, Fairway, Rough, hohes Gras, Sand, Fels, Erde, Strand). Der Farbton kommt
// aus der gemalten Platzkarte, Struktur und Normalen aus den Fotos. baked: Deckkraft der Karte trägt die Art des Bodens
R.groundMat = function (opts, baked, cls) {
  const m = new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.95, metalness: 0, envMapIntensity: 0.8 }, opts));
  m.onBeforeCompile = sh => {
    sh.uniforms.detailMap = { value: R.detail }; sh.uniforms.gD = { value: A3.gd }; sh.uniforms.gN = { value: A3.gn }; sh.uniforms.uTime = R.uTime; sh.uniforms.uCloudK = R.uCloudK; sh.uniforms.uEdge = { value: m.userData.edge || new THREE.Vector2() }; sh.uniforms.uScrub = { value: m.userData.scrub || 0 };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp, vWn;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = (modelMatrix * vec4(position, 1.0)).xyz; vWn = normalize(mat3(modelMatrix) * normal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D detailMap; uniform highp sampler2DArray gD, gN; uniform float uTime, uCloudK, uScrub; uniform vec2 uEdge; varying vec3 vWp, vWn; float gCls = 1.0, gGrass = 1.0; vec3 gNm = vec3(0.0, 0.0, 1.0); vec2 gUv;
      float gSc(float l){ return l < 0.5 ? 1.15 : l < 1.5 ? 0.62 : l < 2.5 ? 0.42 : l < 3.5 ? 0.33 : l < 4.5 ? 0.5 : l < 5.5 ? 0.16 : l < 6.5 ? 0.36 : 0.3; }
      vec3 gCol(float l, vec2 u, vec2 dx, vec2 dy){ float s = gSc(l); vec3 a = textureGrad(gD, vec3(u*s, l), dx*s, dy*s).rgb; float s2 = s*0.27; vec2 u2 = vec2(u.y, -u.x)*s2 + 0.37; vec3 b = textureGrad(gD, vec3(u2, l), vec2(dx.y, -dx.x)*s2, vec2(dy.y, -dy.x)*s2).rgb; return pow(a*2.0, vec3(2.0))*mix(vec3(1.0), pow(b*2.0, vec3(1.6)), 0.55); }
      vec3 gNor(float l, vec2 u, vec2 dx, vec2 dy){ float s = gSc(l); vec3 a = textureGrad(gN, vec3(u*s, l), dx*s, dy*s).xyz*2.0 - 1.0; a.y = -a.y; return a; }`)
      .replace('#include <map_fragment>', (baked ? 'vec2 eJ = (texture2D(detailMap, vWp.xz * 1.9).gr + texture2D(detailMap, vWp.zx * 0.73 + 0.4).rg - 1.0) * uEdge; vec4 sampledDiffuseColor = texture2D(map, vMapUv + eJ); diffuseColor *= sampledDiffuseColor;' : '#include <map_fragment>') + '\n' + (baked ? 'gCls = sampledDiffuseColor.a; diffuseColor.a = 1.0;' : 'gCls = ' + (cls === undefined ? 1 : cls).toFixed(3) + ';') + `
        gGrass = smoothstep(0.3, 0.42, gCls); vec3 wn = normalize(vWn); gUv = vWp.xz; float steep = 0.0;
        if (abs(wn.y) < 0.74) { steep = 1.0; gUv = abs(wn.x) > abs(wn.z) ? vWp.zy : vWp.xy; }
        vec2 dx = dFdx(vWp.xz), dy = dFdy(vWp.xz); if (steep > 0.5) { dx = vec2(length(dFdx(vWp)), 0.0); dy = vec2(0.0, length(dFdy(vWp))); }
        float la, lb, f;
        if (gCls < 0.07) { la = lb = 5.0; f = 0.0; } else if (gCls < 0.125) { la = 5.0; lb = 6.0; f = smoothstep(0.07, 0.1, gCls); } else if (gCls < 0.165) { la = 6.0; lb = 7.0; f = smoothstep(0.135, 0.16, gCls); } else if (gCls < 0.24) { la = 7.0; lb = 4.0; f = smoothstep(0.17, 0.2, gCls); }
        else if (gCls < 0.53) { la = 4.0; lb = 0.0; f = smoothstep(0.26, 0.36, gCls); } else if (gCls < 0.75) { la = 0.0; lb = 1.0; f = smoothstep(0.54, 0.64, gCls); } else if (gCls < 0.9) { la = 1.0; lb = 2.0; f = smoothstep(0.76, 0.84, gCls); } else { la = 2.0; lb = 3.0; f = smoothstep(0.93, 1.0, gCls); }
        float dMid = texture2D(detailMap, vWp.xz * 0.19 + 0.37).r, dMac = texture2D(detailMap, vWp.xz * 0.021 + 0.11).b;
        vec3 tA = gCol(la, gUv, dx, dy), tB = gCol(lb, gUv, dx, dy); gNm = normalize(mix(gNor(la, gUv, dx, dy), gNor(lb, gUv, dx, dy), f));
        float dk = gCls > 0.095 && gCls < 0.12 ? 0.3 : gCls > 0.12 && gCls < 0.14 ? 0.6 : 0.92;
        diffuseColor.rgb *= mix(vec3(1.0), mix(tA, tB, f), dk) * (1.0 + (dMid - 0.5) * 0.2 + (dMac - 0.5) * 0.24);
        if (uScrub > 0.0) { // Buschwerk ferner Hänge
          float s1 = texture2D(detailMap, vWp.xz * 0.043).r, s2 = texture2D(detailMap, vWp.zx * 0.0093 + 0.3).r, s3 = texture2D(detailMap, vWp.xz * 0.0021 + 0.6).b, k = smoothstep(0.55, 0.72, s1*0.7 + s2*0.45 + (s3 - 0.5)*0.5 - 0.06)*0.75*(1.0 - smoothstep(1.12, 1.3, diffuseColor.g/max(diffuseColor.r, 0.004))); diffuseColor.rgb = mix(diffuseColor.rgb*(0.86 + 0.3*s2), vec3(0.052, 0.07, 0.03)*(0.8 + 0.6*s1), k*uScrub*exp(-length(vViewPosition)/2600.0)); }
        float cloudS = texture2D(detailMap, (vWp.xz + uTime * vec2(2.6, 1.1)) * 0.0019).b * 0.62 + texture2D(detailMap, (vWp.xz + uTime * vec2(1.7, 2.3)) * 0.0051 + 0.43).b * 0.38;
        diffuseColor.rgb *= 1.0 - uCloudK * smoothstep(0.5, 0.64, cloudS);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        float nk = gCls < 0.24 ? 1.1 : mix(0.45, 0.95, smoothstep(0.5, 0.9, gCls)); vec3 nW = steep > 0.5 ? (abs(wn.x) > abs(wn.z) ? vec3(0.0, gNm.y, gNm.x) : vec3(gNm.x, gNm.y, 0.0)) : vec3(gNm.x, 0.0, gNm.y);
        normal = normalize(normal + (viewMatrix * vec4(nW * nk, 0.0)).xyz);
        float fr = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 4.0);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.18 + vec3(0.01, 0.014, 0.003), fr * gGrass * 0.6);`);
  };
  return m;
};

// ---------- Geometrie-Helfer ----------
function geoMerge(parts) {
  let n = 0; const gs = [];
  for (const p of parts) { const g = p.g.index ? p.g.toNonIndexed() : p.g.clone(); if (p.m) g.applyMatrix4(p.m); n += g.attributes.position.count; gs.push(g); }
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3); let o = 0;
  parts.forEach((p, pi) => {
    const g = gs[pi], P = g.attributes.position.array, Nn = g.attributes.normal.array, cnt = g.attributes.position.count;
    for (let i = 0; i < cnt; i++) {
      const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], c = typeof p.c === 'function' ? p.c(x, y, z) : p.c;
      pos[o * 3] = x; pos[o * 3 + 1] = y; pos[o * 3 + 2] = z; nor[o * 3] = Nn[i * 3]; nor[o * 3 + 1] = Nn[i * 3 + 1]; nor[o * 3 + 2] = Nn[i * 3 + 2];
      col[o * 3] = c.r; col[o * 3 + 1] = c.g; col[o * 3 + 2] = c.b; o++;
    }
    g.dispose();
  });
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return out;
}
const TRS = (x, y, z, sx, sy, sz, ry) => new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), ry || 0), V3(sx, sy === undefined ? sx : sy, sz === undefined ? sx : sz));
function blob(amp, seed, detail) { // unregelmäßige Kugel für Felsen und Kerne
  const g = new THREE.IcosahedronGeometry(1, detail === undefined ? 1 : detail), P = g.attributes.position.array;
  for (let i = 0; i < P.length; i += 3) { const k = 1 + amp * (fbm(P[i] * 1.6 + seed, P[i + 2] * 1.6 + P[i + 1] * 1.3, seed | 0, 2) - 0.5) * 2; P[i] *= k; P[i + 1] *= k; P[i + 2] *= k; }
  return g;
}
function instanced(geo, mat, items, mk, shadow) {
  const m = new THREE.InstancedMesh(geo, mat, items.length), M = new THREE.Matrix4();
  items.forEach((it, i) => { mk(it, M, i, m); m.setMatrixAt(i, M); });
  m.castShadow = !!shadow; m.receiveShadow = false; m.frustumCulled = false; return m;
}
R.waterMat = function (color) {
  if (!R.cache.wn) {
    const n = 256, cv = document.createElement('canvas'); cv.width = cv.height = n; const ctx = cv.getContext('2d'), img = ctx.createImageData(n, n), d = img.data;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = (y * n + x) * 4, v = (0.5 * perNoise(x, y, n, 4, 44) + 0.3 * perNoise(x, y, n, 8, 48) + 0.2 * perNoise(x, y, n, 16, 56)) * 255; d[k] = d[k + 1] = d[k + 2] = v; d[k + 3] = 255; }
    ctx.putImageData(img, 0, 0); R.cache.wn = normalFromCanvas(cv, 6);
  }
  const t = R.cache.wn.clone(); t.needsUpdate = true;
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.16, metalness: 0, normalMap: t, transparent: true, opacity: 0.96, envMapIntensity: 0.62 });
  m.onBeforeCompile = sh => { sh.uniforms.uTime = R.uTime; // Wellen aus vier Größen, die in verschiedene Richtungen laufen, dadurch keine sichtbare Wiederholung
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTime; varying vec3 vWp;').replace('#include <normal_fragment_maps>', `vec2 w = vWp.xz; float wd = length(vViewPosition);
      vec2 n = (texture2D(normalMap, w*0.31 + uTime*vec2(0.031, 0.017)).xy - 0.5)*exp(-wd/60.0) + (texture2D(normalMap, w.yx*0.083 + uTime*vec2(-0.012, 0.016)).xy - 0.5)*exp(-wd/260.0) + (texture2D(normalMap, w*mat2(0.8, 0.6, -0.6, 0.8)*0.021 + uTime*vec2(0.004, 0.005)).xy - 0.5)*0.9*exp(-wd/1400.0) + (texture2D(normalMap, w*mat2(0.6, -0.8, 0.8, 0.6)*0.0037 + uTime*0.0011).xy - 0.5)*0.5;
      normal = normalize(normal + (viewMatrix*vec4(n.x*0.75, 0.0, n.y*0.75, 0.0)).xyz); float wf = texture2D(normalMap, w*0.0011 + 0.2).x; diffuseColor.rgb *= 0.75 + 0.6*wf;`); };
  return m;
};

function makeFlag(x, y, z, hgt, color, own) {
  const g = new THREE.Group(); g.position.set(x, y, z);
  const pm = new THREE.MeshStandardMaterial({ color: 0xf2f0e8, roughness: 0.4 }), pg = new THREE.CylinderGeometry(0.012, 0.012, hgt, 10);
  const pole = new THREE.Mesh(pg, pm); pole.position.y = hgt / 2; pole.castShadow = true; g.add(pole);
  const fg = new THREE.PlaneGeometry(hgt * 0.27, hgt * 0.19, 10, 4); fg.translate(hgt * 0.135, 0, 0);
  const fm = new THREE.MeshStandardMaterial({ color, roughness: 0.8, side: THREE.DoubleSide }), fl = new THREE.Mesh(fg, fm); fl.position.y = hgt * 0.9; fl.castShadow = true; g.add(fl);
  // Loch: dunkler Verlauf täuscht Tiefe vor, heller Rand als Becherkante
  const cc = document.createElement('canvas'); cc.width = cc.height = 64; const cx = cc.getContext('2d'), gr = cx.createRadialGradient(36, 28, 2, 32, 32, 32);
  gr.addColorStop(0, '#050605'); gr.addColorStop(0.7, '#101410'); gr.addColorStop(0.86, '#2a2f2a'); gr.addColorStop(0.9, '#e9e9e2'); gr.addColorStop(1, '#bdbdb4'); cx.fillStyle = gr; cx.beginPath(); cx.arc(32, 32, 32, 0, 7); cx.fill();
  const ct = new THREE.CanvasTexture(cc); ct.colorSpace = THREE.SRGBColorSpace;
  const cg = new THREE.CircleGeometry(HOLE_R * 1.22, 28).rotateX(-Math.PI / 2), cm = new THREE.MeshBasicMaterial({ map: ct, transparent: true });
  const cup = new THREE.Mesh(cg, cm); cup.position.y = 0.006; g.add(cup);
  own.push(pm, pg, fg, fm, cg, cm, ct);
  const base = fg.attributes.position.array.slice(), P = fg.attributes.position.array;
  return { g, fl, anim: (t, wind) => {
    const k = wind ? clamp(wind.speed / 8, 0.15, 1.2) : 0.3;
    for (let i = 0; i < P.length; i += 3) { const u = base[i] / (hgt * 0.27); P[i + 2] = Math.sin(t * (3 + 5 * k) - u * 5) * 0.05 * hgt * u * (0.4 + k); P[i + 1] = base[i + 1] - u * u * 0.05 * hgt * (1.2 - k); }
    fg.attributes.position.needsUpdate = true; fg.computeVertexNormals(); if (wind) fl.rotation.y = Math.PI / 2 - wind.dir;
  } };
}

// ---------- Welt laden ----------
// Farbe des Horizonts in Spielrichtung, aus dem Himmelsfoto gemessen. Der Dunst nimmt genau diesen Ton an.
R.horizon = function (pal, tex) {
  if (pal.horC) return pal.horC; const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(tex.image, 0, 0, 64, 64);
  const d = g.getImageData(0, 56, 64, 5).data, off = Math.round((pal.skyU + 0.5) * 64), o = new THREE.Color(0, 0, 0); let n = 0;
  for (let y = 0; y < 5; y++) for (let i = -12; i <= 12; i++) { const k = (y * 64 + ((off + i + 128) % 64)) * 4, f = q => { const t = q / 255; return t * t * 4; }; o.r += f(d[k]); o.g += f(d[k + 1]); o.b += f(d[k + 2]); n++; }
  o.multiplyScalar(pal.skyG / n); return (pal.horC = o);
};
R.load = function (W) {
  if (R.root) { R.scene.remove(R.root); R.root.traverse(o => { if (o.isInstancedMesh) o.dispose(); }); for (const x of R.handles.own) x.dispose && x.dispose(); }
  const pal = PAL[W.theme];
  // Himmel und Licht zuerst, damit die Umgebung für alle Materialien bereitsteht
  const sk = A3.get(pal.sky, 1), hor = R.horizon(pal, sk);
  R.scene.fog = new THREE.Fog(0xffffff, pal.fogN, pal.fogF * (W.real ? 2 : 1)); R.scene.fog.color.copy(hor);
  R.hemi.color.copy(hor); R.hemi.groundColor.set(pal.ground); R.hemi.intensity = pal.hemiI;
  R.renderer.toneMappingExposure = 0.95 * (pal.expo || 1);
  R.sun.color.set(pal.sunCol); R.sun.intensity = pal.sunI;
  const az = pal.sunAz * DEG, el = pal.sunEl * DEG; R.sunDir.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
  const u = R.skyU; u.uSky.value = sk; u.uGain.value = pal.skyG; u.uOff.value = pal.skyU - (Math.atan2(R.sunDir.z, R.sunDir.x) / (2 * Math.PI) + 0.5); u.uHor.value.copy(hor); u.uSunCol.value.set(pal.sunCol); u.uGround.value.set(pal.ground).multiplyScalar(0.9); u.uSunDir.value.copy(R.sunDir);
  Veg.U.uSun.value.copy(R.sunDir); Veg.U.uSunC.value.set(pal.sunCol).multiplyScalar(pal.sunI / Math.PI); Veg.U.uAmb.value.copy(hor).lerp(new THREE.Color(0.3, 0.42, 0.62), 0.6).multiplyScalar(0.85 * pal.env);
  R.uSway.value = pal.sway; R.uCloudK.value = W.kind === 'mini' ? 0 : 0.3;
  if (R.envRT) R.envRT.dispose();
  R.envRT = R.pmrem.fromScene(R.envScene, 0, 1, 500); R.scene.environment = R.envRT.texture;
  const h = R.handles = W.kind === 'mini' ? buildMiniScene(W) : buildGolfScene(W);
  R.world = W; R.root = h.grp; R.scene.add(h.grp); R.mapCanvas = h.canvas;
  const sc = R.sun.shadow.camera, ext = W.kind === 'mini' ? 11 : 72;
  sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 10; sc.far = 700; sc.updateProjectionMatrix();
  R.sun.shadow.bias = -0.0004; R.sun.shadow.normalBias = W.kind === 'mini' ? 0.008 : 0.05;
  R.clearAim(); R.trailReset(); A3.trim(Veg.names(W.theme));
};

R.trailReset = function () { R.trailN = 0; R.trail.geometry.setDrawRange(0, 0); };
R.trailAdd = function (x, y, z) { if (R.trailN >= 600) return; const k = R.trailN * 3; R.trailPos[k] = x; R.trailPos[k + 1] = y; R.trailPos[k + 2] = z; R.trailN++; R.trail.setPts(R.trailPos, R.trailN); };
R.clearAim = function () { R.arc.geometry.setDrawRange(0, 0); R.gline.geometry.setDrawRange(0, 0); R.ring.visible = false; };
// arc: flaches Array x,y,z der Flugbahn oder null. ground: Punkte der Bodenlinie. land: Landepunkt oder null
R.showAim = function (arc, ground, land) {
  R.arc.setPts(arc || [], arc ? undefined : 0); R.gline.setPts(ground || [], ground ? undefined : 0);
  R.ring.visible = !!land; if (land) R.ring.position.set(land.x, land.y + 0.06, land.z);
};
const _v = V3(0, 0, 0), _far = V3(1e6, 0, 1e6);
R.uCam = { value: V3(0, 0, 0) }; R.uFwd = { value: V3(0, 0, -1) }; R.uBall = { value: V3(1e6, 0, 1e6) };
R.toScreen = function (x, y, z) {
  _v.set(x, y, z).project(R.camera); const c = R.renderer.domElement;
  return { x: (_v.x + 1) / 2 * c.clientWidth, y: (1 - _v.y) / 2 * c.clientHeight, vis: _v.z < 1 && _v.z > -1 };
};
R.camSnap = function () { R.cam.pos.copy(R.cam.gpos); R.cam.tgt.copy(R.cam.gtgt); };

R.frame = function (dt, wind) {
  R.time += dt; const t = R.time, c = R.cam, W = R.world; R.uTime.value = t;
  c.pos.lerp(c.gpos, 1 - Math.exp(-c.kp * dt)); c.tgt.lerp(c.gtgt, 1 - Math.exp(-c.kt * dt));
  if (W) { const gy = (W.groundY ? W.groundY(c.pos.x, c.pos.z) : W.heightAt(c.pos.x, c.pos.z)) + (W.kind === 'mini' ? 0.25 : 0.7); if (c.pos.y < gy) c.pos.y = gy; }
  R.camera.position.copy(c.pos); R.camera.lookAt(c.tgt);
  R.sky.position.copy(c.pos); Spray.tick(dt); if (R.shake > 0) { R.shake = Math.max(0, R.shake - dt * 3.2); const q = R.shake * R.shake * 0.012; R.camera.rotation.x += Math.sin(t * 71) * q; R.camera.rotation.z += Math.sin(t * 53) * q; }
  // Schatten folgen dem Blickziel, auf Texel gerastert gegen Flimmern
  const fx = Math.round(c.tgt.x / 2) * 2, fz = Math.round(c.tgt.z / 2) * 2, fy = c.tgt.y;
  R.sun.target.position.set(fx, fy, fz); R.sun.position.set(fx + R.sunDir.x * 320, fy + R.sunDir.y * 320, fz + R.sunDir.z * 320);
  R.uCam.value.copy(c.pos); R.uFwd.value.subVectors(c.tgt, c.pos).setY(0).normalize(); R.uBall.value.copy(R.ballAt || _far);
  if (R.handles) for (const a of R.handles.anim) a(t, wind);
  // Ball und Landering bleiben aus der Ferne sichtbar
  for (const b of R.balls) if (b.visible) { const d = b.position.distanceTo(c.pos); b.scale.setScalar(W && W.kind === 'mini' ? Math.max(1, d / 60) : Math.max(1.25, d / 9)); }
  if (R.ring.visible) R.ring.scale.setScalar(Math.max(1, R.ring.position.distanceTo(c.pos) / 45));
  if (R.post && R.q.post && !R.postOff) { try { R.drawPost(); } catch (e) { R.postOff = true; R.renderer.setRenderTarget(null); } } else R.renderer.render(R.scene, R.camera);
};

// ===================================================================
// render-club.js : sichtbarer Schläger, der der Handbewegung folgt, breite Ziellinien, Gras- und Sandspritzer
// ===================================================================
// Linie mit fester Breite in Bildpunkten. Farbe läuft an den Enden weich aus.
function ribbon(maxN, width, color, opacity, dash) {
  const g = new THREE.BufferGeometry(), P = new Float32Array(maxN * 6), Q = new Float32Array(maxN * 6), S_ = new Float32Array(maxN * 4), ix = [];
  for (let i = 0; i < maxN; i++) { S_[i * 4] = -1; S_[i * 4 + 2] = 1; if (i < maxN - 1) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); }
  const ap = new THREE.BufferAttribute(P, 3), aq = new THREE.BufferAttribute(Q, 3), as = new THREE.BufferAttribute(S_, 2); g.setAttribute('position', ap); g.setAttribute('nxt', aq); g.setAttribute('sd', as); g.setIndex(ix); g.setDrawRange(0, 0);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uC: { value: new THREE.Color(color) }, uO: { value: opacity }, uWp: { value: width }, uRes: R.uRes, uDash: { value: dash || 0 }, uTime: R.uTime },
    vertexShader: 'attribute vec3 nxt; attribute vec2 sd; uniform float uWp; uniform vec2 uRes; varying vec2 vS; void main(){ vec4 a = projectionMatrix*modelViewMatrix*vec4(position, 1.0), b = projectionMatrix*modelViewMatrix*vec4(nxt, 1.0); vec2 d = (b.xy/max(b.w, 0.01) - a.xy/max(a.w, 0.01))*uRes; d = length(d) > 1e-5 ? normalize(d) : vec2(0.0, 1.0); gl_Position = a; gl_Position.xy += vec2(-d.y, d.x)*sd.x*uWp/uRes*a.w*step(0.0, a.w); vS = sd; }',
    fragmentShader: 'uniform vec3 uC; uniform float uO, uDash, uTime; varying vec2 vS; void main(){ float a = uO*(1.0 - smoothstep(0.55, 1.0, abs(vS.x)))*smoothstep(0.0, 0.05, vS.y)*(1.0 - smoothstep(0.9, 1.0, vS.y)*0.6); if (uDash > 0.0) a *= smoothstep(0.35, 0.45, abs(fract(vS.y*uDash - uTime*0.7) - 0.5)*2.0); gl_FragColor = vec4(uC*1.6, a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 4;
  mesh.setPts = (pts, n) => { n = Math.min(n === undefined ? pts.length / 3 : n, maxN); for (let i = 0; i < n; i++) { const k = i * 3, a = i < n - 1 ? i : Math.max(i - 1, 0), b = Math.min(a + 1, n - 1); for (const o of [0, 3]) { const j = i * 6 + o; P[j] = pts[k]; P[j + 1] = pts[k + 1]; P[j + 2] = pts[k + 2]; Q[j] = pts[k] + pts[b * 3] - pts[a * 3]; Q[j + 1] = pts[k + 1] + pts[b * 3 + 1] - pts[a * 3 + 1]; Q[j + 2] = pts[k + 2] + pts[b * 3 + 2] - pts[a * 3 + 2]; } S_[i * 4 + 1] = S_[i * 4 + 3] = n > 1 ? i / (n - 1) : 0; }
    ap.needsUpdate = aq.needsUpdate = as.needsUpdate = true; g.setDrawRange(0, Math.max(0, n - 1) * 6); };
  return mesh;
}
const Club = { grp: null, id: '', th: 0, vis: false, follow: 0 };
Club.build = function (c) {
  if (Club.id === c.id) return; Club.id = c.id; const old = Club.head; if (old) { Club.grp.remove(old); old.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
  const h = Club.head = new THREE.Group(), M = Club.mats, add = (g, m, x, y, z) => { const e = new THREE.Mesh(g, m); e.position.set(x || 0, y || 0, z || 0); e.castShadow = true; h.add(e); return e; };
  // Kopf: Ursprung am Boden in der Mitte der Schlagfläche, Schlagrichtung minus z, Schaft kommt von links oben (minus x)
  if (c.putter) { const s = new THREE.Shape(); s.moveTo(-0.055, 0); s.lineTo(0.055, 0); s.lineTo(0.055, 0.018); s.quadraticCurveTo(0.05, 0.075, 0, 0.08); s.quadraticCurveTo(-0.05, 0.075, -0.055, 0.018); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 0.022, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 3, curveSegments: 20 }).rotateX(Math.PI / 2).translate(0, 0.026, 0); add(g, M.dark); add(new THREE.BoxGeometry(0.004, 0.002, 0.07), M.white, 0, 0.0295, 0.036); add(new THREE.BoxGeometry(0.1, 0.02, 0.003), M.steel, 0, 0.015, -0.002); Club.hosel = V3(-0.03, 0.028, 0.02); Club.len = 0.86; }
  else if (c.long >= 1) { const k = c.id === 'DR' ? 1 : c.id === 'W3' ? 0.8 : c.id === 'W5' ? 0.74 : 0.62, g = new THREE.SphereGeometry(1, 40, 24), P = g.attributes.position; for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (z < -0.55) z = -0.55 - (z + 0.55) * 0.12; if (y < -0.45) y = -0.45 + (y + 0.45) * 0.2; P.setXYZ(i, x * 0.062 * k, y * 0.036 * (0.6 + 0.4 * k) + 0.022, z * 0.055 * k + 0.031 * k); } g.computeVertexNormals(); add(g, M.crown); const f = new THREE.CircleGeometry(1, 32); f.scale(0.046 * k, 0.021, 1); f.rotateY(Math.PI); add(f, M.steel, 0, 0.026, -0.0008); Club.hosel = V3(-0.048 * k, 0.045, 0.012); Club.len = c.id === 'DR' ? 1.12 : 1.06; }
  else { const lo = c.launch * 1.25 * DEG, s = new THREE.Shape(); s.moveTo(-0.036, 0.004); s.quadraticCurveTo(0.0, -0.003, 0.03, 0.002); s.quadraticCurveTo(0.044, 0.008, 0.044, 0.03); s.quadraticCurveTo(0.042, 0.052, 0.028, 0.054); s.lineTo(-0.034, 0.03); s.quadraticCurveTo(-0.042, 0.02, -0.036, 0.004); const g = new THREE.ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: true, bevelSize: 0.0025, bevelThickness: 0.0025, bevelSegments: 3, curveSegments: 16 }); const e = add(g, M.steel); e.rotation.x = lo; for (let q = 0; q < 6; q++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.046, 0.0012), M.dark); l.position.set(0.004, 0.01 + q * 0.006, -0.0028); l.rotation.y = Math.PI; e.add(l); } add(new THREE.CylinderGeometry(0.0068, 0.0075, 0.05, 14), M.steel, -0.043, 0.036, 0.008).rotation.z = 0.42; Club.hosel = V3(-0.05, 0.05, 0.008); Club.len = c.launch > 24 ? 0.9 : 0.97; }
  Club.grp.add(h);
};
Club.init = function () {
  Club.grp = new THREE.Group(); Club.grp.visible = false; R.scene.add(Club.grp);
  Club.mats = { steel: new THREE.MeshStandardMaterial({ color: 0xdadde0, metalness: 1, roughness: 0.22, envMapIntensity: 1.1 }), crown: new THREE.MeshPhysicalMaterial({ color: 0x14171c, roughness: 0.3, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.06 }), dark: new THREE.MeshStandardMaterial({ color: 0x24272a, metalness: 0.7, roughness: 0.4 }), white: new THREE.MeshStandardMaterial({ color: 0xf4f4f0, roughness: 0.5 }), grip: new THREE.MeshStandardMaterial({ color: 0x1b1b1b, roughness: 0.95 }) };
  Club.shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0072, 0.0052, 1, 14), Club.mats.steel); Club.grip = new THREE.Mesh(new THREE.CylinderGeometry(0.0135, 0.0098, 0.27, 16), Club.mats.grip); Club.shaft.castShadow = Club.grip.castShadow = true; Club.grp.add(Club.shaft, Club.grip);
  // Schweif des Schlägerkopfs
  Club.N = 18; const g = new THREE.BufferGeometry(), ix = []; Club.fp = new Float32Array(Club.N * 6); const fa = new Float32Array(Club.N * 2); for (let i = 0; i < Club.N; i++) { fa[i * 2] = i / (Club.N - 1); fa[i * 2 + 1] = 0; if (i < Club.N - 1) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); }
  g.setAttribute('position', new THREE.BufferAttribute(Club.fp, 3)); g.setAttribute('fa', new THREE.BufferAttribute(fa, 1)); g.setIndex(ix); Club.fanO = { value: 0 };
  Club.fan = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { o: Club.fanO }, vertexShader: 'attribute float fa; varying float v; void main(){ v = fa; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.0); }', fragmentShader: 'uniform float o; varying float v; void main(){ gl_FragColor = vec4(vec3(1.0), v*v*o); }' })); Club.fan.frustumCulled = false; Club.fan.visible = false; R.scene.add(Club.fan);
  Club._q = new THREE.Quaternion(); Club._x = V3(1, 0, 0);
};
// Schläger setzen: Teile in Ansprechlage (Schaft a0, Schlagfläche zum Ziel), danach mit den Händen des Golfers gedreht
Club.set = function (b, aim, P, dt, w, quiet) {
  const f = V3(Math.sin(aim), 0, -Math.cos(aim)), yaw = Club._q.setFromAxisAngle(V3(0, 1, 0), -aim), hd = V3(b.x, b.y - BALL_R, b.z).addScaledVector(f, -BALL_R * 1.75), L = Club.len, up = V3(0, 1, 0), ho = Club.hosel.clone().applyQuaternion(yaw), butt0 = ho.clone().addScaledVector(P.a0, -L);
  Club.shaft.scale.set(1, L, 1); Club.shaft.position.copy(P.a0).multiplyScalar(L / 2); Club.shaft.quaternion.setFromUnitVectors(up, P.a0.clone().negate()); Club.grip.quaternion.copy(Club.shaft.quaternion); Club.grip.position.copy(P.a0).multiplyScalar(0.133); Club.head.position.copy(butt0).negate(); Club.head.quaternion.copy(yaw);
  const M = (a, n) => { const x = a.clone().normalize(), z = V3().crossVectors(x, n).normalize(), y = V3().crossVectors(z, x); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); }, q = M(P.a, P.n).multiply(M(P.a0, f).invert());
  Club.grp.position.copy(P.butt); Club.grp.quaternion.copy(q); Club.trail(P.a.clone().multiplyScalar(L).add(P.butt), P.a.clone().multiplyScalar(L * 0.8).add(P.butt), w, quiet, dt);
};
Club.trail = function (hw, mw, w, quiet, dt) {
  const F = Club.fp, n = Club.N; if (!Club.fan.visible) for (let i = 0; i < n; i++) { F.set([hw.x, hw.y, hw.z, mw.x, mw.y, mw.z], i * 6); } else { F.copyWithin(0, 6); F.set([hw.x, hw.y, hw.z, mw.x, mw.y, mw.z], (n - 1) * 6); }
  Club.fan.geometry.attributes.position.needsUpdate = true; Club.fan.visible = true; Club.fanO.value += ((w && !quiet ? 0.3 : 0) - Club.fanO.value) * Math.min(1, dt * 14);
};
// th: 0 am Ball, minus = Ausholen (1 = voll). fol: Sekunden seit dem Treffer oder -1
Club.place = function (b, aim, c, th, show, dt, fol, pow, o) {
  Club.grp.visible = show; if (!show) { Club.fan.visible = false; Club.last = null; return; } Club.build(c);
  const w = Club.last === null || Club.last === undefined ? 0 : Math.abs(th - Club.last) / Math.max(dt, 0.001); Club.last = th;
  const P = o && Golfer.st.rig ? Golfer.pose(b, aim, c, th, fol === undefined ? -1 : fol, pow || 0, dt, o) : null; if (P) { Club.set(b, aim, P, dt, fol >= 0 ? fol < 0.4 : w > 2.2, c.putter); return; }
  // ohne Figur (noch nicht geladen): Griffpunkt links vom Ball, der Schläger dreht sich in seiner Schwungebene
  const f = V3(Math.sin(aim), 0, -Math.cos(aim)), rt = V3(Math.cos(aim), 0, Math.sin(aim)), hd = V3(b.x, b.y - BALL_R, b.z).addScaledVector(f, -BALL_R * 1.75), yaw = new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), -aim);
  const ho = Club.hosel.clone().applyQuaternion(yaw).add(hd), L = Club.len, lie = c.putter ? 1.24 : 1.0, a0 = V3(0, -Math.sin(lie), 0).addScaledVector(rt, Math.cos(lie)), arm = c.putter ? 0.45 : 0.62, hands = ho.clone().addScaledVector(a0, -L), piv = hands.clone().addScaledVector(a0, -arm), N = V3().crossVectors(a0, f).normalize(), a1 = th * (c.putter ? 0.42 : 1.45), a2 = c.putter ? 0 : Math.sign(th) * Math.pow(Math.min(Math.abs(th), 1.2), 1.15) * 1.35, q1 = new THREE.Quaternion().setFromAxisAngle(N, a1), q2 = new THREE.Quaternion().setFromAxisAngle(N, a1 + a2);
  Club.set(b, aim, { a0, a: a0.clone().applyQuaternion(q2), n: f.clone().applyQuaternion(q2), butt: hands.clone().sub(piv).applyQuaternion(q1).add(piv) }, dt, w > 2.2, c.putter);
};
// Gras-, Erd- oder Sandspritzer beim Treffen
const Spray = { n: 110, p: [], mesh: null };
Spray.init = function () { const g = new THREE.PlaneGeometry(1, 1), m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }); Spray.mesh = new THREE.InstancedMesh(g, m, Spray.n); Spray.mesh.frustumCulled = false; Spray.mesh.visible = false; for (let i = 0; i < Spray.n; i++) { Spray.p.push({ t: 9 }); Spray.mesh.setColorAt(i, new THREE.Color(1, 1, 1)); } R.scene.add(Spray.mesh); };
Spray.burst = function (x, y, z, aim, surf, power) {
  const sand = surf === S.BUNKER || surf === S.BEACH, n = sand ? Spray.n : Math.round(Spray.n * clamp(power, 0.25, 1) * 0.7), pal = R.handles.pal.c, cg = srgb(surf === S.FAIRWAY || surf === S.TEE ? pal.fairway : pal.rough), cs = srgb(sand ? pal.sand : pal.soil), c = new THREE.Color();
  for (let i = 0; i < Spray.n; i++) { const q = Spray.p[i]; if (i >= n) { q.t = 9; continue; } const a = aim + (Math.random() - 0.5) * 1.1, s = (1.2 + Math.random() * 3.6) * (0.5 + power * 0.6); q.t = 0; q.x = x; q.y = y; q.z = z; q.vx = Math.sin(a) * s; q.vz = -Math.cos(a) * s; q.vy = (1 + Math.random() * 2.8) * (0.5 + power * 0.6); q.s = sand ? 0.006 + Math.random() * 0.01 : 0.008 + Math.random() * 0.02; q.l = sand ? 1 : 2.4; q.r = Math.random() * 6; Spray.mesh.setColorAt(i, c.copy(sand ? cs : Math.random() < 0.72 ? cg : cs).multiplyScalar(0.8 + Math.random() * 0.5)); }
  Spray.mesh.instanceColor.needsUpdate = true; Spray.mesh.visible = true;
};
Spray.tick = function (dt) { if (!Spray.mesh.visible) return; let live = 0; const M = new THREE.Matrix4(), e = new THREE.Euler(), Q = new THREE.Quaternion(), P = V3(), Sc = V3(); Spray.p.forEach((q, i) => { q.t += dt; const on = q.t < 1.3; if (on) { live++; q.vy -= 9.8 * dt; const d = Math.exp(-1.6 * dt); q.vx *= d; q.vz *= d; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; } const s = on ? q.s * (1 - Math.max(0, q.t - 0.9) / 0.4) : 0; M.compose(P.set(q.x || 0, q.y || -99, q.z || 0), Q.setFromEuler(e.set(q.r + q.t * 9, q.r * 2 + q.t * 7, 0)), Sc.set(s, s * (q.l || 1), s)); Spray.mesh.setMatrixAt(i, M); }); Spray.mesh.instanceMatrix.needsUpdate = true; if (!live) Spray.mesh.visible = false; };

// ===================================================================
// golfer.js : der Golfer am Ball. Körper aus einer echten Schwungaufnahme (CMU Motion Capture, Proband 64), Figuren aus der
// Microsoft Rocketbox Avatar Library (MIT). Hände und Füße werden nachgerechnet: beide Hände bleiben am Griff, der
// Schlägerkopf trifft genau den Ball, die Schuhe stehen auf dem Gelände.
// Eigenes Maß der Figur: x zum Ziel, y nach oben, z zum Ball. Ursprung zwischen den Füßen.
// ===================================================================
const Golfer = (() => {
  const V = (x, y, z) => new THREE.Vector3(x || 0, y || 0, z || 0), Qn = () => new THREE.Quaternion(), M4 = () => new THREE.Matrix4();
  const LIST = [{ id: 'g1', opa: true, cap: 0x23405f }, { id: 'g2', opa: true, cap: 0xf3f1ec, pony: [0, 1.625, -0.165] }, { id: 'g3', opa: false, cap: 0xe9e2d0 }];
  const SW = { d: null }, rigs = {}, busy = {};
  const TORSO = ['Pelvis', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'L_Clavicle', 'R_Clavicle'];
  const X = V(1, 0, 0), Y = V(0, 1, 0);
  const GRIP = { L: { s: 0.062, al: 0.66, tw: -0.16, r: 0.021 }, R: { s: 0.138, al: 0.78, tw: 0.12, r: 0.021 } }, REF = 0.1;
  // Achsenkreuz aus Richtung und Hilfsrichtung
  const m0 = M4(), va = V(), vb = V(), vc = V();
  function frame(d, h, out) { va.copy(d).normalize(); vc.crossVectors(va, h).normalize(); vb.crossVectors(vc, va); return out.setFromRotationMatrix(m0.makeBasis(va, vb, vc)); }

  class Rig {
    constructor(id, H, geo, mats) {
      const g = this.grp = new THREE.Group(); this.id = id; this.B = {}; const bones = [], inv = [];
      for (const b of H.b) { const e = new THREE.Bone(); e.name = b.n; e.position.fromArray(b.x); e.quaternion.fromArray(b.q); g.add(e); const o = { e, x: V(...b.x), q: new THREE.Quaternion(...b.q), i: bones.length, d: Qn(), p: V() }; this.B[b.n] = o; bones.push(e); inv.push(M4().compose(o.x, o.q, V(1, 1, 1)).invert()); }
      this.H = H; this.mesh = new THREE.SkinnedMesh(geo, mats); this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.bind(new THREE.Skeleton(bones, inv), M4()); g.add(this.mesh);
      const B = this.B, L = (a, b) => B[a].x.distanceTo(B[b].x);
      this.leg = [L('L_Thigh', 'L_Calf'), L('L_Calf', 'L_Foot')]; this.arm = [L('L_UpperArm', 'L_Forearm'), L('L_Forearm', 'L_Hand')]; this.lg = this.leg[0] + this.leg[1]; this.al = this.arm[0] + this.arm[1];
      this.lim = {}; for (const s of ['L', 'R']) { this.lim[s + 'a'] = this.bindLimb(s + '_UpperArm', s + '_Forearm', s + '_Hand'); this.lim[s + 'l'] = this.bindLimb(s + '_Thigh', s + '_Calf', s + '_Foot'); }
      this.hand = { L: this.bindHand('L'), R: this.bindHand('R') }; this.cap = new THREE.Group(); g.add(this.cap); g.visible = false;
    }
    bindLimb(a, b, c) { const B = this.B, p = B[a].x, q = B[b].x, r = B[c].x, l = V().subVectors(r, p).normalize(), m = V().subVectors(q, p), v = m.clone().addScaledVector(l, -m.dot(l)); if (v.length() < 0.002) v.set(0, 0, a.includes('Thigh') ? 1 : -1); v.normalize(); const n = V().crossVectors(l, v); return { a, b, c, qa: frame(V().subVectors(q, p), n, Qn()).clone().invert(), qb: frame(V().subVectors(r, q), n, Qn()).clone().invert(), fd: V().subVectors(r, q).normalize() }; }
    // Hand: Achsenkreuz aus Fingerrichtung und Handfläche, dazu die Finger um den Griff geschlossen
    bindHand(s) {
      const B = this.B, w = B[s + '_Hand'].x, k = n => B[s + '_Finger' + n], mid = V().add(k(1).x).add(k(2).x).add(k(3).x).add(k(4).x).multiplyScalar(0.25), f = V().subVectors(k(2).x, w).normalize(), ac = V().subVectors(k(4).x, k(1).x).normalize(), palm = V().crossVectors(f, ac).multiplyScalar(s === 'L' ? -1 : 1).normalize();
      const q = frame(f, palm, Qn()).clone(), r = { inv: q.clone().invert(), c: V().subVectors(mid, w), palm, f, fin: [] }, ax = V().crossVectors(f, palm).normalize();
      const bend = s === 'L' ? [1.1, 1.4, 0.8] : [1.05, 1.35, 0.8];
      for (let n = 1; n <= 4; n++) { const J = ['' + n, n + '1', n + '2'].map(k), acc = Qn(), P = J[0].x.clone(); J.forEach((o, i) => { if (i) P.add(V().subVectors(o.x, J[i - 1].x).applyQuaternion(acc)); acc.premultiply(Qn().setFromAxisAngle(ax, bend[i] * (n === 1 && i ? 0.85 : 1))); r.fin.push({ o, x: P.clone().sub(w), d: acc.clone() }); }); }
      // Daumen liegt oben auf dem Schaft und zeigt nach unten
      const G = GRIP[s], ah = f.clone().multiplyScalar(Math.cos(G.al)).addScaledVector(V().crossVectors(f, palm).multiplyScalar(s === 'L' ? -1 : 1), -Math.sin(G.al) * 0.35).normalize(), T = ['0', '01', '02'].map(k), P = T[0].x.clone(), seg = [V().subVectors(T[1].x, T[0].x), V().subVectors(T[2].x, T[1].x)], goal = [[0.75, 0.62], [1, 0.3], [1, 0.1]]; let acc = Qn();
      T.forEach((o, i) => { if (i) P.add(seg[i - 1].clone().applyQuaternion(acc)); acc = Qn().setFromUnitVectors(seg[Math.min(i, 1)].clone().normalize(), ah.clone().multiplyScalar(goal[i][0]).addScaledVector(palm, goal[i][1]).normalize()); r.fin.push({ o, x: P.clone().sub(w), d: acc.clone() }); });
      return r;
    }
    set(n, p, d) { const o = this.B[n]; o.p.copy(p); o.d.copy(d); o.e.position.copy(p); o.e.quaternion.copy(d).multiply(o.q); }
    child(par, n, d, out) { const a = this.B[par], b = this.B[n]; return out.subVectors(b.x, a.x).applyQuaternion(d || a.d).add(a.p); }
    // Zwei Knochen auf ein Ziel strecken, pol zeigt zum Knie oder Ellbogen
    limb(L, p0, tgt, pol, l1, l2) {
      const d = L._d || (L._d = V()), v = L._v || (L._v = V()), k = L._k || (L._k = V()), n = L._n || (L._n = V()), t = L._t || (L._t = V()); d.subVectors(tgt, p0); let D = d.length(); d.divideScalar(D || 1); D = clamp(D, 0.12, (l1 + l2) * 0.999); v.copy(pol).addScaledVector(d, -pol.dot(d)); if (v.lengthSq() < 1e-6) v.set(0, 0, 1); v.normalize();
      const c = (l1 * l1 + D * D - l2 * l2) / (2 * D), s = Math.sqrt(Math.max(0, l1 * l1 - c * c)); k.copy(p0).addScaledVector(d, c).addScaledVector(v, s); t.copy(p0).addScaledVector(d, D); n.crossVectors(d, v);
      const qa = L._qa || (L._qa = Qn()), qb = L._qb || (L._qb = Qn()); frame(va.subVectors(k, p0).clone(), n, qa).multiply(L.qa); frame(va.subVectors(t, k).clone(), n, qb).multiply(L.qb); this.set(L.a, p0, qa); this.set(L.b, k, qb); return t;
    }
  }

  // Schlüsselbild mischen: Zahlenreihe, Drehungen danach wieder auf Länge 1
  const NQ = 12, rowLen = 78;
  function lerpRow(A, B, k, out) { for (let i = 0; i < 3; i++) out[i] = A[i] + (B[i] - A[i]) * k; for (let q = 0; q < NQ; q++) { const o = 3 + q * 4; let d = 0, l = 0; for (let j = 0; j < 4; j++) d += A[o + j] * B[o + j]; const s = d < 0 ? -1 : 1; for (let j = 0; j < 4; j++) { out[o + j] = A[o + j] + (B[o + j] * s - A[o + j]) * k; } for (let j = 0; j < 4; j++) l += out[o + j] * out[o + j]; l = 1 / Math.sqrt(l); for (let j = 0; j < 4; j++) out[o + j] *= l; } for (let i = 51; i < rowLen; i++) out[i] = A[i] + (B[i] - A[i]) * k; return out; }
  const at = (K, i, out) => { i = clamp(i, 0, K.length - 1); const a = Math.floor(i), b = Math.min(a + 1, K.length - 1); return lerpRow(K[a], K[b], i - a, out); };
  const rA = new Float64Array(rowLen), rB = new Float64Array(rowLen), rC = new Float64Array(rowLen);
  const hip = V(), q0 = Qn(), q1 = Qn(), q2 = Qn(), pol = V(), tg = V(), sc = V(), sL = V(), sR = V(), wm = V(), g = V(), a = V(), n = V(), a0 = V(), e = V(), Hl = V(), dd = V(), gg = V(), qc = Qn(), wL = V(), wR = V(), up = V();

  // Griff: Lage beider Hände im Maß des Schlägers. Achsen: a Schaft zum Kopf, n Schlagfläche zum Ziel, e = n x a

  function clubQ(a, n, out) { return frame(a, n, out); } // x = a, y = n, z = a x n = -e
  function gripPose(rig, s) {
    const h = rig.hand[s], G = GRIP[s]; if (h.rel) return h; const ax = X, nn = Y, ee = V(0, 0, -1); // im Schlägermaß
    const F = ax.clone().multiplyScalar(Math.cos(G.al)).addScaledVector(ee, Math.sin(G.al)), P = nn.clone().multiplyScalar(s === 'L' ? -1 : 1).applyAxisAngle(ax, G.tw); P.addScaledVector(F, -P.dot(F)).normalize();
    const q = frame(F, P, Qn()).clone().multiply(h.inv), c = h.c.clone().addScaledVector(h.f, -0.004).addScaledVector(h.palm, G.r).applyQuaternion(q); h.rel = q; h.w = V(G.s - REF, 0, 0).sub(c); return h;
  }

  const st = { rig: null, beta: 0, th: 0, fol: -1, pow: 0, t: 0, look: 0, lookT: 4, step: 0, aim: 0, gaze: 0, root: V(), yaw: Qn(), out: { a: V(), n: V(), butt: V() } };

  function torso(rig, r, twist, axis) {
    const B = rig.B, lg = rig.lg, ankY = B.L_Foot.x.y; hip.set(r[0] * lg, r[1] * lg + ankY, r[2] * lg);
    const Q = i => q0.set(r[3 + i * 4], r[4 + i * 4], r[5 + i * 4], r[6 + i * 4]); const base = B.Pelvis.x;
    rig.set('Pelvis', hip, Q(0));
    const tw = (f, q) => { if (twist) q.premultiply(q1.setFromAxisAngle(axis, twist * f)); return q; };
    rig.child('Pelvis', 'Spine', null, tg); rig.set('Spine', tg, Q(1)); rig.child('Spine', 'Spine1', null, tg); rig.set('Spine1', tg, tw(0.25, Q(2))); rig.child('Spine1', 'Spine2', null, tg); rig.set('Spine2', tg, tw(0.55, Q(3)));
    rig.child('Spine2', 'Neck', null, tg); rig.set('Neck', tg, Q(4)); rig.child('Neck', 'Head', null, tg); rig.set('Head', tg, Q(5));
    for (const [s, i] of [['L', 6], ['R', 7]]) { const c = B[s + '_Clavicle'], nk = B.Neck; tg.subVectors(c.x, nk.x).applyQuaternion(B.Spine2.d).add(nk.p); rig.set(s + '_Clavicle', tg, tw(0.6, Q(i))); }
    rig.child('L_Clavicle', 'L_UpperArm', null, sL); rig.child('R_Clavicle', 'R_UpperArm', null, sR); sc.addVectors(sL, sR).multiplyScalar(0.5);
  }
  // Mittelpunkt zwischen den Handgelenken im Schlägermaß
  function wristMid(rig) { if (!rig.wm) rig.wm = V().add(gripPose(rig, 'L').w).add(gripPose(rig, 'R').w).multiplyScalar(0.5); return rig.wm; }

  // Stand am Ball ausrechnen: Schaftneigung, Abstand, Fußhöhen
  function stance(rig, clip, hosel, len, c, gy) {
    const r = clip.k[0], Lr = len - REF; torso(rig, r, 0, X); const y0 = c.gy, w0 = V(r[69], r[70], r[71]).multiplyScalar(rig.al).add(sc); let sn = 0.88;
    for (let i = 0; i < 4; i++) { a0.set(0, -sn, Math.sqrt(1 - sn * sn)); clubQ(a0, X, qc); gg.copy(wristMid(rig)).applyQuaternion(qc); g.copy(w0).sub(gg); sn = clamp((g.y + y0 - hosel.y) / Lr, 0.7, 0.975); }
    a0.set(0, -sn, Math.sqrt(1 - sn * sn)); g.copy(w0).sub(gg); return { a0: a0.clone(), x: hosel.x - g.x, z: hosel.z - Lr * Math.sqrt(1 - sn * sn) - g.z, dy: hosel.y + Lr * sn - g.y - y0, Lr };
  }

  const API = {
    // Kamera fährt am Golfer vorbei: aus der Nähe ausblenden
    near(cam) { const r = st.rig; if (r && r.grp.visible) { const p = r.grp.position, d = Math.hypot(cam.x - p.x, cam.z - p.z); if (d < 1.15 && cam.y - p.y < 2.6) { r.grp.visible = false; return true; } } return false; },
    LIST, get on() { return !!st.rig && st.rig.grp.visible; }, st,
    async load(id) {
      if (rigs[id]) return rigs[id]; if (busy[id]) return busy[id];
      return (busy[id] = (async () => {
        const inf = LIST.find(x => x.id === id), J = u => fetch(A3.base + u), T = (k, o) => A3.load(id + '_' + k, Object.assign({ clamp: 1 }, o));
        const [H, bin, sw, b, nn, h, hn, o] = await Promise.all([J(id + '.json').then(r => r.json()), J(id + '.bin').then(r => r.arrayBuffer()), SW.d || J('swing.json').then(r => r.json()), T('b'), T('n', { lin: 1 }), T('h'), T('hn', { lin: 1 }), inf.opa ? T('o') : null]); SW.d = sw;
        if (inf.pony) H.b.push({ n: 'Pony', p: H.b.findIndex(q => q.n === 'Head'), x: inf.pony, q: [0, 0, 0, 1] }); const geo = unpack(H, bin, inf.pony), cap = capShape(H, geo), mk = (map, nm, x) => { const m = new THREE.MeshStandardMaterial(Object.assign({ map, normalMap: nm, normalScale: new THREE.Vector2(0.9, -0.9), roughness: 0.82, metalness: 0, envMapIntensity: 0.75 }, x)); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float glv; varying float vGlv;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlv = glv;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlv;').replace('#include <map_fragment>', '#include <map_fragment>\nfloat hg = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62 + hg*0.75), smoothstep(0.35, 0.65, vGlv));'); }; return m; };
        const rig = new Rig(id, H, geo, [mk(b, nn), mk(h, hn, { roughness: 0.62 }), mk(o, null, { alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.6 })]); capMesh(rig, cap, inf.cap); R.scene.add(rig.grp); return (rigs[id] = rig);
      })().catch(er => { delete busy[id]; throw er; }));
    },
    hide() { for (const k in rigs) rigs[k].grp.visible = false; st.rig = null; },
    has: id => !!rigs[id],
    use(id) { const r = rigs[id]; if (!r) { this.load(id).catch(() => { /* ohne Figur weiterspielen */ }); if (st.rig) st.rig.grp.visible = false; st.rig = null; return null; } if (st.rig !== r) { for (const k in rigs) rigs[k].grp.visible = false; st.rig = r; } r.grp.visible = true; return r; },
    // b Ball, aim Zielrichtung, c Schläger, th Schwung (minus = ausgeholt), fol Zeit seit dem Treffer oder -1, pow Stärke
    pose(b, aim, c, th, fol, pow, dt, o) {
      const rig = st.rig, D = SW.d; if (!rig) return null; const putt = !!c.putter, clip = putt ? D.putt : D.full, B = rig.B; st.t += dt;
      const f = V(Math.sin(aim), 0, -Math.cos(aim)), z = V(Math.cos(aim), 0, Math.sin(aim)), hs = Club.hosel, len = Club.len, by = b.y - BALL_R, gy = (u, w) => o.gy(b.x + f.x * u + z.x * w, b.z + f.z * u + z.z * w);
      // Schaftansatz am Ball im Maß des Standes (x Ziel, z weg vom Golfer), Ball im Ursprung
      Hl.set(-BALL_R * 1.75 - hs.z, by + hs.y, hs.x);
      const key = rig.id + c.id + (putt ? 'p' : 'f'); if (st.key !== key || !st.s || Math.abs(st.kx - b.x) + Math.abs(st.kz - b.z) + Math.abs(st.ky - b.y) > 0.004 || Math.abs(st.ka - aim) > 0.0004) {
        const zz = st.s && st.key === key ? st.s.z : -0.8, fy = [gy(0.2, zz), gy(-0.2, zz)], m = Math.min(fy[0], fy[1]) * 0.55 + Math.max(fy[0], fy[1]) * 0.45; st.s = stance(rig, clip, Hl, len, { gy: m }); st.s.y = m; st.s.fy = [gy(st.s.x + clip.ank[0][0] * rig.lg, st.s.z), gy(st.s.x + clip.ank[1][0] * rig.lg, st.s.z)]; if (st.key === key) st.step = Math.min(1, st.step + Math.abs(wrap(aim - (st.ka === undefined ? aim : st.ka))) * 6); st.key = key; st.kx = b.x; st.kz = b.z; st.ky = b.y; st.ka = aim;
      }
      const S_ = st.s; Hl.x -= S_.x; Hl.y -= S_.y; Hl.z -= S_.z; // ab hier im Maß der Figur
      // ---- Schlüsselbild wählen ----
      const u = clamp(-th, 0, 1), v = dt > 0 ? (th - st.th) / dt : 0; st.th = th; let w = 0, rock = 0, row = rA;
      if (putt) { at(clip.k, 0, rA); rock = th; w = 0; } else if (fol >= 0) {
        const F = clip, tm = Math.pow(clamp(fol * (1.15 + 0.5 * pow) / F.tf, 0, 1), 1 / 1.35), lim = clamp(0.24 + pow * 0.84, 0.3, 1), s = tm < lim * 0.6 ? tm : lim * (0.6 + 0.4 * (1 - Math.exp(-(tm / lim - 0.6) / 0.4))); at(F.k, F.nb + F.nd + s * (F.nf - 1), rA); w = 1 - smooth(0, 0.09, fol); st.beta = 1;
      } else {
        const m = Math.abs(v) > 0.05 ? Math.sign(v) : 0; if (u < 0.004 && fol < 0 && Math.abs(v) < 0.4) st.beta = Math.max(0, st.beta - dt * 5); else if (m > 0) st.beta = Math.min(1, st.beta + Math.max(dt * 5, Math.abs(v) * dt * 7)); else if (m < 0) st.beta = Math.max(0, st.beta - Math.max(dt * 4, Math.abs(v) * dt * 5));
        at(clip.k, u * (clip.nb - 1), rA); if (st.beta > 0) { at(clip.k, clip.nb + (1 - u) * (clip.nd - 1), rB); lerpRow(rA, rB, smooth(0, 1, st.beta), rC); row = rC; } w = 1 - smooth(0, 0.42, u);
      }
      const r = row, br = Math.sin(st.t * 1.7) * 0.006, idle = fol < 0 && u < 0.02 ? 1 : 0;
      // Achse des Puttpendels: senkrecht auf der Schlägerebene, durch die Schultermitte
      e.crossVectors(S_.a0, X).normalize(); torso(rig, r, putt ? rock * 0.34 : 0, e);
      if (idle) { rig.B.Spine2.d.premultiply(q1.setFromAxisAngle(X, br)); }
      // ---- Schläger und Griff ----
      if (putt) { const ph = rock * 0.36; a.copy(S_.a0); n.copy(X); clubQ(a, n, qc); g.set(r[69], r[70], r[71]).multiplyScalar(rig.al).add(sc).sub(gg.copy(wristMid(rig)).applyQuaternion(qc)); g.y += S_.dy; dd.copy(Hl).sub(g).normalize(); a.copy(dd); g.copy(Hl).addScaledVector(a, -S_.Lr); n.copy(X).addScaledVector(a, -a.x).normalize(); q2.setFromAxisAngle(e, ph); g.sub(sc).applyQuaternion(q2).add(sc); a.applyQuaternion(q2); n.applyQuaternion(q2); }
      else {
        a.set(r[72], r[73], r[74]).normalize(); n.set(r[75], r[76], r[77]); n.addScaledVector(a, -n.dot(a)).normalize(); const reach = V(r[69], r[70], r[71]).multiplyScalar(rig.al).add(sc); clubQ(a, n, qc); g.copy(reach).sub(gg.copy(wristMid(rig)).applyQuaternion(qc)); g.y += S_.dy * w;
        if (w > 0) { // am Ball: Kopf genau hinter den Ball
          dd.copy(Hl).sub(g).normalize(); const a1 = a.clone().lerp(dd, w).normalize(); q2.setFromUnitVectors(a, a1); a.copy(a1); n.applyQuaternion(q2); const nx = V(1, 0, 0).addScaledVector(a, -a.x).normalize(); n.lerp(nx, w * w).addScaledVector(a, -n.dot(a)).normalize(); gg.copy(Hl).addScaledVector(a, -S_.Lr); const k = 1 - smooth(0, fol >= 0 ? 0.075 : 0.3, fol >= 0 ? fol : u); g.lerp(gg, k); }
        // Kopf nicht in den Boden
        const hy = g.y + a.y * S_.Lr + S_.y, fl = by + hs.y - 0.004; if (hy < fl && w < 1) g.y += Math.min(0.12, fl - hy);
      }
      clubQ(a, n, qc);
      // Reichweite: Griff notfalls etwas zum Körper holen
      for (let i = 0; i < 2; i++) { wL.copy(gripPose(rig, 'L').w).applyQuaternion(qc).add(g); wR.copy(gripPose(rig, 'R').w).applyQuaternion(qc).add(g); const mx = rig.al * 0.995; let ex = 0; dd.set(0, 0, 0); for (const [p, s] of [[wL, sL], [wR, sR]]) { const d = p.distanceTo(s); if (d > mx) { dd.addScaledVector(V().subVectors(s, p).normalize(), d - mx); ex++; } } if (!ex) break; g.addScaledVector(dd, 1 / ex * (fol < 0 && u < 0.02 ? 0 : 1)); }
      // ---- Arme ----
      for (const [s, w_, so, k] of [['L', wL, sL, 63], ['R', wR, sR, 66]]) {
        pol.set(r[k], r[k + 1], r[k + 2]).multiplyScalar(0.8); pol.x += s === 'L' ? 0.25 : -0.25; pol.y -= 0.22; pol.z -= 0.2; const h = gripPose(rig, s), L = rig.lim[s + 'a'], t = rig.limb(L, so, w_, pol, rig.arm[0], rig.arm[1]);
        q0.copy(qc).multiply(h.rel); // Unterarm dreht mit der Hand mit
        q1.copy(L._qb).invert().multiply(q0); const fd = L.fd, dt_ = q1.x * fd.x + q1.y * fd.y + q1.z * fd.z; q2.set(fd.x * dt_, fd.y * dt_, fd.z * dt_, q1.w).normalize(); if (q2.w < 0) q2.set(-q2.x, -q2.y, -q2.z, -q2.w); q2.slerp(q1.identity(), 0.45); L._qb.multiply(q2); rig.set(L.b, L._k, L._qb);
        rig.set(s + '_Hand', t, q0); for (const j of h.fin) { j.o.e.position.copy(j.x).applyQuaternion(q0).add(t); j.o.e.quaternion.copy(q0).multiply(j.d).multiply(j.o.q); }
      }
      // ---- Beine und Füße ----
      st.step = Math.max(0, st.step - dt * 2.2); const stp = Math.sin(st.t * 13) * Math.min(1, st.step * 3) * 0.028;
      for (const [s, i] of [['L', 0], ['R', 1]]) {
        const foot = B[s + '_Foot'], toe = B[s + '_Toe0'], k = 51 + i * 3, qi = 3 + (8 + i) * 4; q0.set(r[qi], r[qi + 1], r[qi + 2], r[qi + 3]); if (!i) { vc.set(0, 0, 1).applyQuaternion(q0); q2.setFromAxisAngle(Y, Math.atan2(vc.x, vc.z)); q0.copy(q2.slerp(q0, 0.12)); } const fl = (idle ? 1 : 0) * Math.max(0, i ? stp : -stp), dy = S_.fy[i] - S_.y;
        const r0 = clip.k[0], qf = q1.set(r0[qi], r0[qi + 1], r0[qi + 2], r0[qi + 3]); tg.subVectors(toe.x, foot.x).applyQuaternion(qf); // Fußspitze beim Ansprechen
        const tx = clip.ank[i][0] * rig.lg + tg.x + r[k] * rig.lg, tz = clip.ank[i][1] * rig.lg + tg.z + r[k + 2] * rig.lg, ty = toe.x.y + dy + (i ? Math.max(0, r[k + 1] * rig.lg * 0.6 - 0.004) : 0) + fl; tg.subVectors(foot.x, toe.x).applyQuaternion(q0); tg.x += tx; tg.y += ty; tg.z += tz; if (tg.y < foot.x.y * 0.8 + dy) tg.y = foot.x.y * 0.8 + dy;
        const th_ = B[s + '_Thigh']; vc.subVectors(th_.x, B.Pelvis.x).applyQuaternion(B.Pelvis.d).add(B.Pelvis.p); const p0 = vc.clone(); pol.set(r[57 + i * 3], r[58 + i * 3], r[59 + i * 3]); pol.z += 0.25; const an = tg.clone(); q2.copy(q0); rig.limb(rig.lim[s + 'l'], p0, an, pol, rig.leg[0], rig.leg[1]); rig.set(s + '_Foot', an, q2); rig.child(s + '_Foot', s + '_Toe0', null, tg); const ql = q0.copy(q2); if (r[k + 1] * 0 + tg.y - dy > 0.004 || q2.angleTo(q1) > 0.12) ql.slerp(q1, 0.75); rig.set(s + '_Toe0', tg, ql);
      }
      // ---- Blick ----
      head(rig, o, f, z, fol, idle, dt, S_, b);
      if (B.Pony) { // Pferdeschwanz hängt nach unten und schwingt etwas nach
        const pn = st.pony || (st.pony = { v: V(0, -1, 0), id: '' }); vb.set(0, -1, 0).applyQuaternion(B.Head.d); vb.lerp(va.set(0, -1, 0), 0.8).normalize(); if (pn.id !== rig.id || !dt) { pn.id = rig.id; pn.v.copy(vb); } else pn.v.lerp(vb, 1 - Math.exp(-dt * 7)).normalize(); vc.set(0, -1, 0).applyQuaternion(B.Head.d); q1.setFromUnitVectors(vc, pn.v).multiply(B.Head.d); rig.child('Head', 'Pony', null, tg); rig.set('Pony', tg, q1);
      }
      // ---- Kappe ----
      rig.cap.position.copy(B.Head.p); rig.cap.quaternion.copy(B.Head.d);
      const G = rig.grp; G.position.set(b.x + f.x * S_.x + z.x * S_.z, S_.y, b.z + f.z * S_.x + z.z * S_.z); G.quaternion.setFromAxisAngle(Y, Math.PI / 2 - aim); G.updateMatrixWorld(true);
      const out = st.out; out.a.copy(a).applyQuaternion(G.quaternion); out.n.copy(n).applyQuaternion(G.quaternion); out.butt.copy(g).addScaledVector(a, -REF).applyQuaternion(G.quaternion).add(G.position); out.a0 = S_.a0.clone().applyQuaternion(G.quaternion); return out;
    }
  };
  // Kopf: beim Zielen ab und zu zur Fahne schauen, nach dem Treffer dem Ball hinterher
  function head(rig, o, f, z, fol, idle, dt, S_, b) {
    let want = 0; dd.set(1, 0, 0); if (fol >= 0 && o.eye) { want = smooth(0.18, 0.75, fol); const p = o.eye; tg.set(p.x - b.x, 0, p.z - b.z); dd.set(tg.dot(f) - S_.x, p.y - S_.y - 1.6, tg.dot(z) - S_.z).normalize(); }
    else if (idle) { st.lookT -= dt; if (st.lookT < 0) { st.look = st.look ? 0 : 1; st.lookT = st.look ? 1.5 + Math.random() : 4 + Math.random() * 4; } want = st.look; dd.set(0.93, 0.02, 0.36).normalize(); } else { st.look = 0; st.lookT = 3; }
    st.gaze += (want - st.gaze) * Math.min(1, dt * (idle ? 3.2 : 6)); if (st.gaze < 0.01) return; const B = rig.B, H = B.Head, N = B.Neck; vb.set(0, 0, 1).applyQuaternion(H.d); q1.setFromUnitVectors(vb, dd); const an = 2 * Math.acos(clamp(Math.abs(q1.w), 0, 1)), mx = 1.25; q2.identity().slerp(q1, st.gaze * Math.min(1, mx / Math.max(an, 0.001)));
    q0.identity().slerp(q2, 0.45).multiply(N.d); rig.set('Neck', N.p.clone(), q0); rig.child('Neck', 'Head', null, tg); q0.copy(q2).multiply(H.d); rig.set('Head', tg, q0);
  }
  const wrap = x => Math.atan2(Math.sin(x), Math.cos(x)), smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

  function unpack(H, bin, pony) {
    const c = H.c, u = new Uint16Array(bin, 0, c * 4), P = new Float32Array(c * 3), nr = new Int8Array(bin, c * 8, c * 4), uvq = new Uint16Array(bin, c * 12, c * 2), U = new Float32Array(c * 2), si = new Uint8Array(bin, c * 16, c * 4), sw = new Uint8Array(bin, c * 20, c * 4), N3 = new Float32Array(c * 3), gl = new Float32Array(c), ni = H.i[0] + H.i[1] + H.i[2];
    const hand = new Set(); H.b.forEach((b, i) => { if (/^L_(Hand|Finger)/.test(b.n)) hand.add(i); });
    for (let i = 0; i < c; i++) { for (let k = 0; k < 3; k++) { P[i * 3 + k] = H.bb[k][0] + u[i * 4 + k] / 65535 * (H.bb[k][1] - H.bb[k][0]); N3[i * 3 + k] = nr[i * 4 + k] / 127; } U[i * 2] = H.ub[0][0] + uvq[i * 2] / 65535 * (H.ub[0][1] - H.ub[0][0]); U[i * 2 + 1] = 1 - (H.ub[1][0] + uvq[i * 2 + 1] / 65535 * (H.ub[1][1] - H.ub[1][0])); let w = 0; for (let k = 0; k < 4; k++) if (hand.has(si[i * 4 + k])) w += sw[i * 4 + k]; gl[i] = w / 255; }
    if (pony) { const hi = H.b.findIndex(b => b.n === 'Head'), pi = H.b.length - 1; for (let i = 0; i < c; i++) { const k = smooth(0.158, 0.19, -P[i * 3 + 2]); if (k <= 0 || P[i * 3 + 1] < 1.38) continue; let w = 0; for (let j = 0; j < 4; j++) if (si[i * 4 + j] === hi) w += sw[i * 4 + j]; if (w < 200) continue; const a = Math.round(255 * k); si.set([pi, hi, 0, 0], i * 4); sw.set([a, 255 - a, 0, 0], i * 4); } }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.BufferAttribute(N3, 3)); G.setAttribute('uv', new THREE.BufferAttribute(U, 2)); G.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); G.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true)); G.setAttribute('glv', new THREE.BufferAttribute(gl, 1)); G.setIndex(new THREE.BufferAttribute(new Uint16Array(bin, c * 24, ni), 1)); let o = 0; H.i.forEach((k, m) => { if (k) G.addGroup(o, k, m); o += k; }); return G;
  }
  // Kappe: Größe aus dem Kopf messen, Haare unter dem Stoff einziehen
  function capShape(H, G) {
    const P = G.attributes.position, si = G.attributes.skinIndex, sw = G.attributes.skinWeight, hi = H.b.findIndex(b => b.n === 'Head'), hb = H.b[hi].x, on = []; for (let i = 0; i < P.count; i++) { let w = 0; for (let k = 0; k < 4; k++) if (si.getComponent(i, k) === hi) w += sw.getComponent(i, k); if (w > 0.6) on.push(i); }
    let top = -9; for (const i of on) top = Math.max(top, P.getY(i)); const y0 = top - 0.09, x0 = [9, -9], z0 = [9, -9]; for (const i of on) { const y = P.getY(i); if (y < y0 - 0.012 || y > y0 + 0.03 || Math.abs(P.getX(i)) > 0.11) continue; x0[0] = Math.min(x0[0], P.getX(i)); x0[1] = Math.max(x0[1], P.getX(i)); z0[0] = Math.min(z0[0], P.getZ(i)); z0[1] = Math.max(z0[1], P.getZ(i)); }
    const C = { y: y0, z: (z0[0] + z0[1]) / 2, rx: Math.min((x0[1] - x0[0]) / 2, 0.084) + 0.004, rz: Math.min((z0[1] - z0[0]) / 2, 0.104) + 0.005, ry: 0.091, tilt: 0.16, hb };
    // Haare und Schädel oberhalb des Kappenrands unter die Kappe drücken
    const cs = Math.cos(C.tilt), sn = Math.sin(C.tilt); for (const i of on) { const x = P.getX(i), y = P.getY(i) - C.y, z = P.getZ(i) - C.z, yy = y * cs - z * sn, zz = y * sn + z * cs; if (yy < -0.012) continue; const ky = Math.max(yy, 0) / (C.ry - 0.006), r = Math.sqrt((x / (C.rx - 0.006)) ** 2 + ky * ky + (zz / (C.rz - 0.006)) ** 2); if (r > 1) { const s = 1 / r, q = clamp((yy + 0.012) / 0.012, 0, 1), k = 1 + (s - 1) * q, yn = yy > 0 ? yy * k : yy, zn = zz * k; P.setXYZ(i, x * k, C.y + yn * cs + zn * sn, C.z - yn * sn + zn * cs); } }
    return C;
  }
  function capMesh(rig, C, col) {
    const m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.88, envMapIntensity: 0.7, side: THREE.DoubleSide }), G = new THREE.Group(); G.position.set(0 - C.hb[0], C.y - C.hb[1], C.z - C.hb[2]); G.rotation.x = -C.tilt;
    const d = new THREE.SphereGeometry(1, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2), p = d.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const an = Math.atan2(x, z), seam = 1 - 0.012 * Math.pow(Math.abs(Math.cos(an * 3)), 24) * Math.min(1, (1 - y) * 3); y = Math.pow(y, 0.94); p.setXYZ(i, x * C.rx * seam, y * C.ry, z * C.rz * seam); } d.computeVertexNormals(); const dome = new THREE.Mesh(d, m); G.add(dome);
    // Schirm: gewölbt, vorne rund
    const nu = 28, nv = 8, bp = [], bi = []; for (const lay of [0, 1]) for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = (i / nu - 0.5) * 2, an = u * 1.12, v = j / nv, ox = Math.sin(an) * C.rx * 1.0, oz = Math.cos(an) * C.rz, L = 0.072 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.6)), 0.6), x = ox * (1 + 0.06 * v), z = oz + L * v; bp.push(x, 0.004 - 0.026 * v - 0.012 * v * v - 0.02 * Math.pow(Math.abs(x) / 0.08, 2) * (0.35 + 0.65 * v) + (lay ? -0.0035 : 0), z); }
    const st_ = (nu + 1) * (nv + 1); for (const lay of [0, 1]) for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = lay * st_ + j * (nu + 1) + i, r = q + nu + 1; if (lay) bi.push(q, q + 1, r, q + 1, r + 1, r); else bi.push(q, r, q + 1, q + 1, r, r + 1); } for (let i = 0; i < nu; i++) { const q = nv * (nu + 1) + i, r = q + st_; bi.push(q, r, q + 1, q + 1, r, r + 1); }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)); bg.setIndex(bi); bg.computeVertexNormals(); const mb = m.clone(); mb.color.multiplyScalar(0.8); const brim = new THREE.Mesh(bg, mb); G.add(brim); const kn = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 14, 8).scale(1, 0.55, 1), m); kn.position.y = C.ry; G.add(kn);
    for (const q of [dome, brim, kn]) q.castShadow = q.receiveShadow = true; rig.cap.add(G);
  }
  return API;
})();

// ===================================================================
// render-veg.js : Pflanzen. Bäume und Sträucher sind Aufnahmen hoch aufgelöster Scans aus 16 Richtungen.
// Zu jedem Bildpunkt ist gespeichert, aus welchen Richtungen Licht ankommt, daher stimmen Licht und Schatten live.
// ===================================================================
const Veg = {};
const KITS = {
  canary: { pine: [['pine_a', 1.3], ['pine_b', 1.45]], palm: [['palm_a', 1.05], ['palm_b', 1.25]], leaf: [['island_tree_01', 0.95], ['tree_small_02', 0.95], ['jacaranda_tree', 1.1]], bush: [['bush_a', 1], ['bush_b', 0.9], ['bush_c', 1.25], ['bush_d', 0.6]] },
  links: { pine: [], palm: [], leaf: [], bush: [['bush_d', 0.8], ['bush_c', 0.9]] },
  park: { pine: [['fir_a', 1.35], ['pine_a', 1.2]], palm: [['palm_b', 1.2]], leaf: [['jacaranda_tree', 1.15], ['tree_small_02', 1], ['island_tree_01', 0.95]], birch: [['tree_small_02', 1.05]], bush: [['bush_a', 0.95], ['bush_b', 0.95], ['bush_c', 1.05]] }
};
const TREEH = { pine: 11.5, palm: 8.6, leaf: 8.2, birch: 8, bush: 1.3 };
const TINT = { pine_a: [1.5, 2.5, 1.0], pine_b: [1.6, 2.6, 1.05], fir_a: [0.72, 0.92, 0.7], palm_a: [1.1, 1.05, 0.95], palm_b: [1.1, 1.05, 0.95], island_tree_01: [0.95, 1, 0.8], tree_small_02: [0.95, 0.95, 0.85], jacaranda_tree: [1.05, 1.15, 0.85], bush_a: [0.85, 0.9, 0.8], bush_b: [0.85, 0.9, 0.8], bush_c: [1, 1.05, 0.85], bush_d: [0.95, 1.2, 0.8] };
const TINTP = { bush_a: [0.62, 1.12, 0.42], bush_b: [0.62, 1.08, 0.42], bush_c: [0.75, 1.25, 0.5], jacaranda_tree: [0.95, 1.12, 0.75], island_tree_01: [0.8, 0.98, 0.6], tree_small_02: [0.75, 0.95, 0.6] };
Veg.names = theme => { const k = KITS[theme === 'mini' ? 'park' : theme], s = new Set(); for (const t in k) for (const e of k[t]) s.add(e[0]); return [...s]; };
Veg.U = { uSun: { value: V3(0, 1, 0) }, uSunC: { value: new THREE.Color() }, uAmb: { value: new THREE.Color() }, uTime: null, uSway: null };
const impVS = `
  attribute vec4 iPos; attribute vec4 iTint; uniform vec4 uDim; uniform float uTime, uSway; varying vec2 vC; varying vec3 vPick, vSunT; varying vec4 vTint; varying float vUp;
  #include <common>
  #include <fog_pars_vertex>
  void main(){
    float s = abs(iPos.w), rot = iTint.w, S = uDim.x*s; vec3 C = iPos.xyz + vec3(0.0, (uDim.y + uDim.z*0.5)*s, 0.0);
    #ifdef SHADOWP
    vec3 V = normalize(vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]));
    #else
    vec3 V = normalize(cameraPosition - C);
    #endif
    float el = clamp(asin(clamp(V.y, -1.0, 1.0)), 0.0, 1.25), az = atan(V.x, V.z), row = step(0.4, el), e0 = mix(0.105, 0.733, row);
    vec3 F = vec3(sin(az)*cos(el), sin(el), cos(az)*cos(el)), Ri = vec3(cos(az), 0.0, -sin(az)), Up = cross(F, Ri);
    float vs = clamp(cos(el)/cos(e0), 0.55, 1.25); vec2 q = position.xy; vUp = uv.y;
    vec3 p = C + Ri*q.x*S + Up*q.y*S*vs; p.x += uSway*s*uDim.z*0.35*uv.y*uv.y*(sin(uTime*1.1 + C.x*0.7) + 0.5*sin(uTime*2.3 + C.z)); p.z += uSway*s*uDim.z*0.2*uv.y*uv.y*cos(uTime*0.9 + C.z*0.7);
    float a = mod((az - rot)/6.2831853*8.0 + 16.0, 8.0); vPick = vec3(floor(a), smoothstep(0.3, 0.7, fract(a)), row); vC = uv; vTint = vec4(iTint.rgb, 1.0);
    float c = cos(-rot), sn = sin(-rot); vSunT = vec3(uSunW.x*c + uSunW.z*sn, uSunW.y, -uSunW.x*sn + uSunW.z*c);
    vec4 mvPosition = viewMatrix*vec4(p, 1.0); gl_Position = projectionMatrix*mvPosition;
    #include <fog_vertex>
  }`.replace('uniform vec4 uDim;', 'uniform vec4 uDim; uniform vec3 uSunW;');
const impPick = `
  float ign(vec2 p){ return fract(52.9829189*fract(dot(p, vec2(0.06711056, 0.00583715)))); }
  vec2 cellUv(float pick){ float v = mod(floor(vPick.x + 0.5) + pick, 8.0) + floor(vPick.z + 0.5)*8.0; vec2 c = vec2(mod(v, 4.0), floor(v/4.0)); return (c + clamp(vec2(vC.x, 1.0 - vC.y), 0.004, 0.996))/4.0; }`;
const impFS = `
  uniform sampler2D tA, tB; uniform vec3 uSunC, uAmb, uTintK; varying vec2 vC; varying vec3 vPick, vSunT; varying vec4 vTint; varying float vUp;
  #include <common>
  #include <fog_pars_fragment>
  ${impPick}
  void main(){
    float pf = smoothstep(0.25, 0.75, vPick.y); vec2 q = vC/4.0, dx = dFdx(q), dy = dFdy(q), uv = cellUv(0.0), uw = cellUv(1.0), sy = vec2(1.0, -1.0);
    vec4 c1 = textureGrad(tA, uv, dx*sy, dy*sy), c2 = textureGrad(tA, uw, dx*sy, dy*sy); float w1 = (1.0 - pf)*(c1.a + 0.002), w2 = pf*(c2.a + 0.002), wk = w2/(w1 + w2); vec4 c = vec4(mix(c1.rgb, c2.rgb, wk), max(c1.a*min(1.0, (1.0 - pf)*2.0), c2.a*min(1.0, pf*2.0)));
    float px = max(length(dx), length(dy))*uRes, lod = max(0.0, log2(px)); float a = c.a*(1.0 + lod*0.22);
    a = clamp((a - 0.42)/max(fwidth(a), 0.12) + 0.5, 0.0, 1.0); if (a < 0.06) discard;
    vec2 hb = vec2(0.5, 1.0), o2 = vec2(0.5, 0.0); vec3 d = mix(textureGrad(tB, uv*hb, dx*hb*sy, dy*hb*sy).rgb, textureGrad(tB, uw*hb, dx*hb*sy, dy*hb*sy).rgb, wk)*2.0 - 1.0; float c0 = mix(textureGrad(tB, uv*hb + o2, dx*hb*sy, dy*hb*sy).r, textureGrad(tB, uw*hb + o2, dx*hb*sy, dy*hb*sy).r, wk)/1.6;
    vec3 alb = c.rgb; float g = smoothstep(-0.004, 0.02, alb.g - alb.r*0.82); alb *= mix(vec3(1.0), uTintK, g)*vTint.rgb;
    float sun = clamp((c0 + dot(d, vSunT))*1.45 - 0.1, 0.0, 1.0), amb = clamp(c0*2.3 + d.y*0.4, 0.0, 1.0);
    vec3 col = alb*(uSunC*sun + uAmb*(0.18 + amb));
    gl_FragColor = vec4(col, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }`.replace('uniform sampler2D tA, tB;', 'uniform sampler2D tA, tB; uniform float uRes;');
const impQuad = () => { const g = new THREE.InstancedBufferGeometry(), b = new THREE.PlaneGeometry(1, 1); g.index = b.index; g.attributes.position = b.attributes.position; g.attributes.uv = b.attributes.uv; g.attributes.normal = b.attributes.normal; return g; };
Veg.imp = function (grp, name, items, tintK) { // items: x,y,z,s (Maßstab), rot, tint
  if (!items.length) return; const m = A3.idx.imp[name], g = impQuad(), P = new Float32Array(items.length * 4), T = new Float32Array(items.length * 4);
  items.forEach((t, i) => { P.set([t.x, t.y, t.z, t.s], i * 4); const k = t.tint || [1, 1, 1]; T.set([k[0], k[1], k[2], t.rot || 0], i * 4); });
  g.setAttribute('iPos', new THREE.InstancedBufferAttribute(P, 4)); g.setAttribute('iTint', new THREE.InstancedBufferAttribute(T, 4)); g.instanceCount = items.length;
  const tA = A3.get(name + (R.q.big ? '_a' : '_a2')) || A3.get(name + '_a2') || A3.get(name + '_a'), tB = A3.get(name + '_b', 1), dim = new THREE.Vector4(m.S, m.y0, m.H, 0);
  const uni = Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog), { tA: { value: tA }, tB: { value: tB }, uRes: { value: tA.image.width }, uDim: { value: dim }, uTime: R.uTime, uSway: R.uSway, uSunW: Veg.U.uSun, uSunC: Veg.U.uSunC, uAmb: Veg.U.uAmb, uTintK: { value: V3(...(tintK || TINT[name] || [1, 1, 1])) } });
  const mat = new THREE.ShaderMaterial({ uniforms: uni, vertexShader: impVS, fragmentShader: impFS, fog: true, side: THREE.DoubleSide }); mat.alphaToCoverage = true;
  const dep = new THREE.ShaderMaterial({ defines: { SHADOWP: 1, DEPTH_PACKING: 3201 }, uniforms: uni, vertexShader: impVS.replace('#include <fog_pars_vertex>', '').replace('#include <fog_vertex>', ''), side: THREE.DoubleSide,
    fragmentShader: `uniform sampler2D tA; varying vec2 vC; varying vec3 vPick; ${impPick}\n#include <common>\n#include <packing>\nvoid main(){ float a = texture2D(tA, cellUv(step(0.5, vPick.y))).a; if (a < 0.4) discard; gl_FragColor = packDepthToRGBA(gl_FragCoord.z); }` });
  const mesh = new THREE.Mesh(g, mat); mesh.customDepthMaterial = dep; mesh.castShadow = true; mesh.frustumCulled = false; grp.add(mesh); Veg.own.push(g, mat, dep); return mesh;
};
Veg.own = [];
function vegSpread(grp, items, theme, seed, kind) {
  const kit = KITS[theme === 'mini' ? 'park' : theme], by = {};
  items.forEach((t, i) => { const L = kit[t.type] && kit[t.type].length ? kit[t.type] : kit[kind]; if (!L || !L.length) return; const e = L[Math.floor(hash2(i, 5, seed) * L.length * 0.9999)], m = A3.idx.imp[e[0]], h = TREEH[t.type] || TREEH[kind];
    const v = 0.88 + 0.24 * hash2(i, 8, seed); (by[e[0]] = by[e[0]] || []).push({ x: t.x, y: t.y - 0.04, z: t.z, s: h * t.s * e[1] / m.H, rot: (t.rot || 0) % 6.283, tint: [v * (0.95 + 0.1 * hash2(i, 9, seed)), v, v * (0.92 + 0.1 * hash2(i, 10, seed))] }); });
  const pk = theme === 'mini' || theme === 'park'; for (const n in by) Veg.imp(grp, n, by[n], pk ? TINTP[n] : null);
}
Veg.addTrees = (grp, items, theme, seed) => vegSpread(grp, items, theme, seed, 'leaf');
// Modelle vielfach setzen
Veg.many = function (grp, name, mat, items, shadow, rec) { if (!items.length) return; for (const p of A3.model(name)) { const m = instanced(p.g, typeof mat === 'function' ? mat(p.mat) : mat, items, (t, M, i, mm) => { M.compose(V3(t.x, t.y, t.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(t.tx || 0, t.rot || 0, t.tz || 0)), V3(t.s, t.s * (t.sy || 1), t.s)); if (t.c) mm.setColorAt(i, t.c); }, shadow); m.receiveShadow = rec !== false; grp.add(m); } };
const rockMats = {};
Veg.rockMat = n => rockMats[n] || (rockMats[n] = photoMat(n, { rough: 0.92, env: 0.6 }));
Veg.addBushes = function (grp, items, theme, pal, seed) {
  const b = [], r = {}; items.forEach((t, i) => { if (t.type === 'rock') { const k = hash2(i, 3, seed), n = k < 0.72 ? 'rock_m' + Math.floor(k / 0.72 * 4.99) : k < 0.86 ? 'boulder_a' : 'boulder_b'; (r[n] = r[n] || []).push({ x: t.x, y: t.y - 0.12 * t.s, z: t.z, s: t.s * (n[0] === 'r' ? 0.85 : 0.38), rot: t.rot, c: srgb(theme === 'canary' ? [255, 236, 220] : [240, 238, 230]) }); } else b.push(Object.assign({}, t, { type: 'bush' })); });
  vegSpread(grp, b, theme, seed + 3, 'bush'); for (const n in r) Veg.many(grp, n, Veg.rockMat(n[0] === 'r' ? 'rock_m' : n), r[n], true);
};
// Gescannte Grasbüschel und Blumen als echte Geometrie
const plantMats = {};
Veg.plantMat = function (n) {
  if (plantMats[n]) return plantMats[n]; const m = plantMats[n] = new THREE.MeshStandardMaterial({ map: A3.get(n), alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.85, envMapIntensity: 0.75 });
  m.onBeforeCompile = sh => { sh.uniforms.uTime = R.uTime; sh.uniforms.uSway = R.uSway; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime, uSway;')
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal = normalize(mix(objectNormal, vec3(0.0, 1.0, 0.0), 0.75));')
      .replace('#include <project_vertex>', 'vec4 mvPosition = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nmvPosition = instanceMatrix * mvPosition;\n#endif\nfloat wk = max(position.y, 0.0); mvPosition.x += uSway * 9.0 * wk * (sin(uTime * 2.1 + mvPosition.x * 0.8 + mvPosition.z * 0.5) + 0.6); mvPosition = modelViewMatrix * mvPosition;\ngl_Position = projectionMatrix * mvPosition;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); };
  return m;
};

// ===================================================================
// render-grass.js : echte Grashalme. Drei Ringe um die Kamera, die mitwandern. Höhe, Art und Farbe jedes
// Büschels liest die Grafikkarte aus Gelände und Platzkarte, daher passt das Gras immer zum Boden darunter.
// ===================================================================
function bladeClump(n, seed, spread) {
  const rnd = mulberry32(seed), p = [], q = [], ix = [];
  for (let b = 0; b < n; b++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * spread, ang = rnd() * 6.283, hf = 0.55 + rnd() * 0.6, o = p.length / 3;
    for (const v of [[-1, 0], [1, 0], [-0.8, 0.5], [0.8, 0.5], [0, 1]]) { p.push(v[0], v[1], 0.25 + rnd() * 0); q.push(Math.cos(a) * r, Math.sin(a) * r, ang, hf); }
    ix.push(o, o + 1, o + 2, o + 2, o + 1, o + 3, o + 2, o + 3, o + 4); }
  return { p: new Float32Array(p), q: new Float32Array(q), ix };
}
function addBlades(grp, own, o) {
  const qk = R.q.blades; if (!qk) return; const W = o.W, mini = !!o.mini;
  const ht = new THREE.DataTexture(o.H instanceof Float32Array ? o.H : new Float32Array(o.H), o.nx, o.nz, THREE.RedFormat, THREE.FloatType); ht.needsUpdate = true; own.push(ht);
  const rings = mini ? [{ L: 7, n: 34000, b: 6, sp: 0.05, w: 0.0016, h: 1, near: 0 }, { L: 26, n: 36000, b: 6, sp: 0.1, w: 0.0038, h: 1, near: 2.6 }]
    : [{ L: 13, n: 30000, b: 6, sp: 0.05, w: 0.0026, h: 1, near: 0 }, { L: 44, n: 46000, b: 6, sp: 0.13, w: 0.0075, h: 1.02, near: 5 }, { L: 150, n: 46000, b: 6, sp: 0.36, w: 0.024, h: 1.1, near: 17 }];
  rings.forEach((rg, ri) => {
    const c = bladeClump(rg.b, 11 + ri, rg.sp), g = new THREE.InstancedBufferGeometry(), n = Math.round(rg.n * qk), rnd = mulberry32(50 + ri), io = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { io[i * 4] = rnd() * rg.L; io[i * 4 + 1] = rnd() * rg.L; io[i * 4 + 2] = rnd(); io[i * 4 + 3] = rnd(); }
    g.setAttribute('position', new THREE.BufferAttribute(c.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(c.p.length).fill(0.5), 3)); g.setAttribute('aB', new THREE.BufferAttribute(c.q, 4)); g.setAttribute('iO', new THREE.InstancedBufferAttribute(io, 4)); g.setIndex(c.ix); g.instanceCount = n;
    const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, { uH: { value: ht }, uMap: { value: o.map }, uBox: { value: new THREE.Vector4(o.x0, o.z0, o.x1, o.z1) }, uCs: { value: o.cs }, uL: { value: rg.L }, uW: { value: rg.w }, uHk: { value: rg.h }, uNear: { value: rg.near }, uCam: R.uCam, uFwd: R.uFwd, uBall: R.uBall, uTime: R.uTime, uSway: R.uSway, uTall: { value: mini ? 0.12 : o.pal === PAL.links ? 0.24 : o.pal === PAL.canary ? 0.13 : 0.14 }, uDry: { value: mini ? 0.05 : o.pal === PAL.links ? 0.75 : o.pal === PAL.canary ? 0.55 : 0.15 } });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
        attribute vec4 aB, iO; uniform highp sampler2D uH; uniform sampler2D uMap; uniform vec4 uBox; uniform float uCs, uL, uW, uHk, uNear, uTime, uSway, uDry, uTall; uniform vec3 uCam, uFwd, uBall; centroid varying vec3 vGc; vec3 gP;`)
        .replace('#include <beginnormal_vertex>', `vec3 objectNormal; {
          vec2 ctr = uCam.xz + uFwd.xz*uL*0.4, c = iO.xy + floor((ctr - iO.xy)/uL + 0.5)*uL; vec2 e = abs(c - ctr)/(uL*0.5); float dc = distance(c, uCam.xz);
          float fade = (1.0 - smoothstep(0.72, 0.99, max(e.x, e.y)))*smoothstep(uNear*0.7, uNear*1.15 + 0.001, dc + 0.0011);
          vec2 hu = (c - uBox.xy)/uCs, h0 = floor(hu), hf = hu - h0; ivec2 k = ivec2(h0), sz = textureSize(uH, 0) - 2; bool inn = k.x >= 0 && k.y >= 0 && k.x <= sz.x && k.y <= sz.y; gP = vec3(0.0, -1e4, 0.0); objectNormal = vec3(0.0, 1.0, 0.0); vGc = vec3(0.0);
          if (inn && fade > 0.01) {
            float a = texelFetch(uH, k, 0).r, b = texelFetch(uH, k + ivec2(1, 0), 0).r, d = texelFetch(uH, k + ivec2(0, 1), 0).r, f = texelFetch(uH, k + ivec2(1, 1), 0).r;
            vec3 N = normalize(vec3(-(mix(b, f, hf.y) - mix(a, d, hf.y))/uCs, 1.0, -(mix(d, f, hf.x) - mix(a, b, hf.x))/uCs));
            vec4 mc = textureLod(uMap, (c - uBox.xy)/(uBox.zw - uBox.xy), 0.0); float q = mc.a;
            float hb = q < 0.36 ? 0.0 : q < 0.52 ? 0.007 : q < 0.63 ? 0.012 : mix(0.02, 0.05, smoothstep(0.68, 0.84, q)) + 0.055*smoothstep(0.86, 0.93, q) + uTall*smoothstep(0.945, 1.0, q)*(0.55 + 0.9*iO.w);
            hb *= uHk*aB.w*(0.75 + 0.5*iO.z)*fade; if (uNear > 3.0) hb *= mix(1.0 - smoothstep(6.0, 13.0, dc), 1.0, smoothstep(0.7, 0.86, q)); if (uNear > 10.0) hb *= smoothstep(0.86, 0.93, q);
            float bd = distance(c, uBall.xz); hb = min(hb, mix(0.012, 1.0, smoothstep(0.06, 0.5, bd)));
            if (hb > 0.003) {
              vec2 r = c + aB.xy*(0.7 + 0.6*iO.z); float an = aB.z + iO.z*6.283, t = position.y; vec2 dir = vec2(cos(an), sin(an)), sd = vec2(-dir.y, dir.x);
              float y = mix(mix(a, b, hf.x), mix(d, f, hf.x), hf.y) - dot(N.xz/N.y, r - c), w = uW*(0.7 + 0.6*iO.w)*min(1.0, hb/uW*0.25 + 0.3)*(1.0 + dc*0.012);
              float ln = (0.25 + 0.5*fract(iO.w*7.13 + aB.w*3.7))*hb, wv = uSway*18.0*hb*(sin(uTime*1.7 + c.x*0.35 + c.y*0.22) + 0.5*sin(uTime*3.9 + c.x*1.3) + 0.8);
              gP = vec3(r.x, y - 0.004, r.y); gP.xz += sd*position.x*w + dir*ln*t*t + vec2(0.8, 0.6)*wv*t*t; gP.y += hb*t*(1.0 - 0.16*t);
              objectNormal = normalize(N*1.6 + vec3(dir.x, 0.0, dir.y)*0.45*(fract(aB.w*17.0) - 0.3)); float dry = uDry*smoothstep(0.93, 1.0, q)*step(0.45, fract(iO.w*5.7 + aB.w*11.0));
              vec3 bc = mc.rgb*(0.8 + 0.45*fract(iO.z*9.1 + aB.w*5.3)); bc = mix(bc, vec3(dot(bc, vec3(0.4, 0.5, 0.1)))*vec3(1.4, 1.28, 0.84), dry); vGc = bc*mix(0.5, 1.4, pow(t, 0.7));
            } } }`)
        .replace('#include <begin_vertex>', 'vec3 transformed = gP;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\ncentroid varying vec3 vGc;').replace('#include <color_fragment>', 'diffuseColor.rgb = max(vGc, vec3(0.004));').replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
    };
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.receiveShadow = true; grp.add(mesh); own.push(g, m);
  });
}

// ===================================================================
// render-world.js : Golfbahn und Range. Gelände mit weichen Übergängen, Meer, Teiche, Bewuchs
// ===================================================================
// Bemalung: Farbe je Bildpunkt aus stufenlosen Abständen zu allen Rändern. Die Deckkraft trägt die
// Art des Bodens für das Material (1 = hohes Gras, 0.66 Fairway, 0.46 Grün, 0.1 Sand, 0.06 Fels).
function paintTerrain(W, pal, res) {
  const wm = W.x1 - W.x0, hm = W.z1 - W.z0; let ppm = 1 / res; if (Math.max(wm, hm) * ppm > 2048) ppm = 2048 / Math.max(wm, hm);
  const cw = Math.round(wm * ppm), ch = Math.round(hm * ppm), d = new Uint8Array(cw * ch * 4), C = pal.c, seed = W.seed, o = {};
  const gm = W.grMin || 10, eg = 0.32 / gm, es = 0.9 / gm, rW = W.roughW, bare = pal.bare, golf = W.kind === 'golf';
  const gh = Math.cos(W.green.h + 0.6), gs = Math.sin(W.green.h + 0.6), tri = t => Math.abs(((t % 2) + 2) % 2 - 1);
  const cmap = W.real ? courseMap(W.real, pal) : null, mc = [0, 0, 0];
  for (let py = 0; py < ch; py++) {
    const z = W.z0 + (py + 0.5) / ch * hm;
    for (let px = 0; px < cw; px++) {
      const x = W.x0 + (px + 0.5) / cw * wm, k = (py * cw + px) * 4; W.mixAt(x, z, o);
      // Umland: tiefes Rough, dunklere Flecken, nackte Erde
      const p1 = sstep(0.4, 0.7, fbm(x / 23 + 9, z / 23, seed + 60, 3)), p2 = sstep(0.55, 0.82, fbm(x / 9, z / 9 + 4, seed + 62, 2)) * 0.45 * bare, nb = fbm(x / 6, z / 6, seed + 63, 2) - 0.5;
      let r = lerp(C.deep[0], C.deep2[0], p1), g = lerp(C.deep[1], C.deep2[1], p1), b = lerp(C.deep[2], C.deep2[2], p1), a = 1 - 0.1 * p1 * bare - sstep(0.24, 0.42, p2) * 0.84, w;
      if (cmap) { const q = W.toCourse(x, z); cmap.at(q[0], q[1], mc); const k2 = 0.9 + 0.2 * p1; r = mc[0] * k2; g = mc[1] * k2; b = mc[2] * k2; a = 1 - 0.05 * p1 * bare - sstep(0.24, 0.42, p2) * 0.84; }
      r += (C.soil[0] - r) * p2 * (cmap ? 0.6 : 1); g += (C.soil[1] - g) * p2 * (cmap ? 0.6 : 1); b += (C.soil[2] - b) * p2 * (cmap ? 0.6 : 1);
      // Rough mit unruhigem Rand
      w = 1 - sstep(-2.5, 2.5, o.D - (o.hw + 5 + rW) + nb * 6);
      if (w > 0) { const q = sstep(0.5, 0.85, fbm(x / 7, z / 7, seed + 61, 2)) * 0.4; r += (lerp(C.rough[0], C.deep[0], q) - r) * w; g += (lerp(C.rough[1], C.deep[1], q) - g) * w; b += (lerp(C.rough[2], C.deep[2], q) - b) * w; a += (0.93 - a) * w; }
      // Semirough entlang des Fairways und als Kragen ums Grün
      w = 1 - sstep(-0.8, 0.8, o.D - (o.hw + 5) + nb * 1.6); if (W.semiR) w = Math.max(w, 1 - sstep(W.semiR - es, W.semiR + es, o.rg));
      if (w > 0) { r += (C.semi[0] - r) * w; g += (C.semi[1] - g) * w; b += (C.semi[2] - b) * w; a += (0.85 - a) * w; }
      // Fairway mit weichen Mähstreifen
      if (o.hw > 0) { w = 1 - sstep(-0.35, 0.35, o.D - o.hw); if (w > 0) { const q = lerp(0.955, 1.05, sstep(0.44, 0.56, tri(o.sD / 5.5))); r += (C.fairway[0] * q - r) * w; g += (C.fairway[1] * q - g) * w; b += (C.fairway[2] * q - b) * w; a += (0.66 - a) * w; } }
      if (golf && o.tee < 0.4) { w = 1 - sstep(-0.3, 0.3, o.tee); const q = lerp(0.96, 1.04, sstep(0.44, 0.56, tri(x / 1.3))); r += (C.tee[0] * q - r) * w; g += (C.tee[1] * q - g) * w; b += (C.tee[2] * q - b) * w; a += (0.6 - a) * w; }
      // Wege und Straßen der echten Plätze
      if (o.pth < 2.2) { w = 1 - sstep(0.9, 1.7, o.pth + nb * 0.5); r += (172 - r) * w; g += (164 - g) * w; b += (146 - b) * w; a += (0.13 - a) * w; }
      if (o.rd < 5) { w = 1 - sstep(2.6, 3.4, o.rd); r += (96 - r) * w; g += (96 - g) * w; b += (98 - b) * w; a += (0.11 - a) * w; }
      // Zielgrüns der Range mit weißem Ring
      if (o.rt < 1.6) { const et = 0.3 / o.tr; w = 1 - sstep(1 - et, 1 + et, o.rt); r += (C.green[0] - r) * w; g += (C.green[1] - g) * w; b += (C.green[2] - b) * w; a += (0.46 - a) * w; w = 1 - sstep(0.2 / o.tr, 0.45 / o.tr, Math.abs(o.rt - 1 - 1.5 / o.tr)); r += (242 - r) * w; g += (242 - g) * w; b += (238 - b) * w; }
      // Vorgrün und Grün
      if (W.fringe && o.rg < W.fringe + 0.2) {
        w = 1 - sstep(W.fringe - eg, W.fringe + eg, o.rg); r += (C.fringe[0] - r) * w; g += (C.fringe[1] - g) * w; b += (C.fringe[2] - b) * w; a += (0.58 - a) * w;
        w = 1 - sstep(1 - eg, 1 + eg, o.rg); if (w > 0) { const q = lerp(0.972, 1.034, sstep(0.42, 0.58, tri((x * gh + z * gs) / 1.5))); r += (C.green[0] * q - r) * w; g += (C.green[1] * q - g) * w; b += (C.green[2] * q - b) * w; a += (0.46 - a) * w; }
      }
      // Bunker: dunklere Graskante, Sand mit Harkspuren, zum Rand hin schattiger
      if (o.rb < 1.25) {
        const eb = 0.3 / o.bm, lip = sstep(1, 1.03, o.rb) * (1 - sstep(1.05, 1.16, o.rb)) * 0.24; r *= 1 - lip; g *= 1 - lip; b *= 1 - lip;
        w = 1 - sstep(1 - eb, 1 + eb, o.rb); if (w > 0) { const q = (1 - 0.15 * sstep(0.72, 1, o.rb)) * (1 + 0.03 * Math.sin(o.rb * o.bm * 9)); r += (C.sand[0] * q - r) * w; g += (C.sand[1] * q - g) * w; b += (C.sand[2] * q - b) * w; a += (0.21 - a) * w; }
      }
      if (o.rp < 1.3) { w = (1 - sstep(0.98, 1.22, o.rp)) * 0.75; r += (C.wet[0] - r) * w; g += (C.wet[1] - g) * w; b += (C.wet[2] - b) * w; a += (0.4 - a) * w; }
      // Barranco: Fels und Geröll
      if (o.rav > -6) { w = sstep(-4, 7, o.rav + nb * 8); const q = fbm(x / 5, z / 5, seed + 66, 2); r += (lerp(C.rock[0], C.soil[0], q) - r) * w; g += (lerp(C.rock[1], C.soil[1], q) - g) * w; b += (lerp(C.rock[2], C.soil[2], q) - b) * w; a += (0.06 - a) * w; }
      // Küste: Strand, nasser Sand, Schaumkante, flaches Wasser
      if (o.sea > -17) {
        const wb = sstep(-15.5, -11.5, o.sea + nb * 3);
        if (wb > 0) {
          const h = W.heightAt(x, z) - W.seaLevel; r += (C.beach[0] - r) * wb; g += (C.beach[1] - g) * wb; b += (C.beach[2] - b) * wb; a += (0.16 - a) * wb;
          w = (1 - sstep(0.1, 1, h)) * wb * 0.8; r += (C.wet[0] - r) * w; g += (C.wet[1] - g) * w; b += (C.wet[2] - b) * w;
          w = (1 - sstep(0.02, 0.3, Math.abs(h - 0.1))) * wb * 0.85; r += (246 - r) * w; g += (248 - g) * w; b += (244 - b) * w;
          if (h < 0) { w = sstep(0, -1.6, h); r += (58 - r) * w; g += (92 - g) * w; b += (98 - b) * w; }
        }
      }
      const f = 0.9 + 0.2 * fbm(x / 11, z / 11, seed + 50, 2);
      d[k] = Math.min(255, r * f); d[k + 1] = Math.min(255, g * f); d[k + 2] = Math.min(255, b * f); d[k + 3] = clamp(a, 0, 1) * 255;
    }
  }
  // dunklerer Boden unter Kronen und Sträuchern
  for (const t of W.trees.concat(W.decos)) { const rad = (t.type === 'bush' ? 0.9 : t.type === 'rock' ? 0.8 : 2.6) * t.s, r0 = rad * ppm, cx0 = (t.x - W.x0) * ppm, cy0 = (t.z - W.z0) * ppm; for (let y = Math.max(0, cy0 - r0 | 0); y < Math.min(ch, cy0 + r0); y++) for (let x = Math.max(0, cx0 - r0 | 0); x < Math.min(cw, cx0 + r0); x++) { const q = 1 - 0.42 * (1 - sstep(0.1, 1, Math.hypot(x - cx0, y - cy0) / r0)), k = (y * cw + x) * 4; d[k] *= q; d[k + 1] *= q; d[k + 2] *= q; } }
  const tex = new THREE.DataTexture(d, cw, ch, THREE.RGBAFormat); tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.anisotropy = R.maxAniso; tex.needsUpdate = true;
  // dieselbe Bemalung als Karte für die Übersicht
  const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const ctx = cv.getContext('2d'), img = ctx.createImageData(cw, ch); img.data.set(d);
  for (let i = 3; i < img.data.length; i += 4) img.data[i] = 255; ctx.putImageData(img, 0, 0);
  return { tex, canvas: cv };
}

function buildGolfScene(W) {
  const pal = PAL[W.theme], grp = new THREE.Group(), own = [], anim = [], rnd = mulberry32(W.seed + 77);
  const pt = paintTerrain(W, pal, R.q.res); own.push(pt.tex);
  const { nx, nz, cs, x0, z0, H } = W, n = nx * nz, pos = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; pos[k * 3] = x0 + i * cs; pos[k * 3 + 1] = H[k]; pos[k * 3 + 2] = z0 + j * cs; uv[k * 2] = i / (nx - 1); uv[k * 2 + 1] = j / (nz - 1); }
  const idx = new Uint32Array((nx - 1) * (nz - 1) * 6); let o = 0;
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + nx, c = a + 1, e = b + 1; idx[o++] = a; idx[o++] = b; idx[o++] = c; idx[o++] = c; idx[o++] = b; idx[o++] = e; }
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); tg.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); tg.setIndex(new THREE.BufferAttribute(idx, 1)); tg.computeVertexNormals();
  const tm = R.groundMat({ map: pt.tex }, true); tm.userData.edge = new THREE.Vector2(0.5 / (W.x1 - W.x0), 0.5 / (W.z1 - W.z0)); const terrain = new THREE.Mesh(tg, tm); terrain.receiveShadow = true; grp.add(terrain); own.push(tg, tm);

  // Fernes Gelände, nahe am Platz im Ton des tiefen Roughs
  const A = W.apron, apH = (x, z) => { const fx = clamp((x - A.x0) / A.C, 0, A.nx - 1.001), fz = clamp((z - A.z0) / A.C, 0, A.nz - 1.001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * A.nx + i; return lerp(lerp(A.H[k], A.H[k + 1], u), lerp(A.H[k + A.nx], A.H[k + A.nx + 1], u), v); };
  { const an = A.nx * A.nz, ap = new Float32Array(an * 3), ac = new Float32Array(an * 3), ai = [], au = W.real ? new Float32Array(an * 2) : null, cm = W.real ? courseMap(W.real, pal) : null;
    const c0 = srgb(pal.far[0]), c1 = srgb(pal.far[1]), c2 = srgb(pal.far[2]), sand = srgb(pal.c.beach), t = new THREE.Color(), tn = new THREE.Color(), dA = srgb(pal.c.deep), dB = srgb(pal.c.deep2);
    for (let j = 0; j < A.nz; j++) for (let i = 0; i < A.nx; i++) {
      const k = j * A.nx + i, x = A.x0 + i * A.C, z = A.z0 + j * A.C, h = A.H[k];
      ap[k * 3] = x; ap[k * 3 + 1] = h; ap[k * 3 + 2] = z;
      t.copy(c0).lerp(c1, fbm(x / 260, z / 260, 71, 3)).lerp(c2, sstep(50, 170, h) * 0.7).multiplyScalar(0.8 + 0.35 * hash2(i, j, 4));
      const ex = Math.max(W.x0 - x, x - W.x1, 0), ez = Math.max(W.z0 - z, z - W.z1, 0), nearK = 1 - sstep(60, 420, Math.hypot(ex, ez));
      if (nearK > 0) t.lerp(tn.copy(dA).lerp(dB, sstep(0.4, 0.7, fbm(x / 23 + 9, z / 23, W.seed + 60, 3))).multiplyScalar(0.96), nearK);
      if (W.seaY !== null && h < W.seaY + 1.2) t.copy(sand);
      if (au) { const q = W.toCourse(x, z); au[k * 2] = (q[0] + RMAP.size / 2) / RMAP.size; au[k * 2 + 1] = (q[1] + RMAP.size / 2) / RMAP.size; const sl = k % A.nx > 0 && k >= A.nx ? Math.hypot(h - A.H[k - 1], h - A.H[k - A.nx]) / A.C : 0; t.setScalar(1.02 - 0.12 * hash2(i, j, 4)).lerp(tn.setRGB(0.5, 0.46, 0.42), sstep(0.55, 1.0, sl) * 0.6); }
      ac[k * 3] = t.r; ac[k * 3 + 1] = t.g; ac[k * 3 + 2] = t.b;
    }
    for (let j = 0; j < A.nz - 1; j++) for (let i = 0; i < A.nx - 1; i++) {
      const x = A.x0 + i * A.C, z = A.z0 + j * A.C;
      if (x >= W.x0 - 0.1 && x + A.C <= W.x1 + 0.1 && z >= W.z0 - 0.1 && z + A.C <= W.z1 + 0.1) continue;
      const a = j * A.nx + i, b = a + A.nx, c = a + 1, e = b + 1; ai.push(a, b, c, c, b, e);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(ap, 3)); g.setAttribute('color', new THREE.BufferAttribute(ac, 3)); if (au) g.setAttribute('uv', new THREE.BufferAttribute(au, 2)); g.setIndex(ai); g.computeVertexNormals();
    const m = R.groundMat(cm ? { vertexColors: true, map: cm.tex } : { vertexColors: true }, false, 0.96); m.userData.scrub = W.theme === 'canary' ? 0.75 : 0.2; const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = !!cm; grp.add(mesh); own.push(g, m); }

  // Meer und Teiche: spiegeln den Himmel, kleine Wellen wandern
  if (W.seaY !== null) {
    const sz = W.seaSize || 7000, m = R.waterMat(pal.sea); m.normalMap.repeat.set(sz / 41, sz / 41); own.push(m, m.normalMap);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(sz, sz).rotateX(-Math.PI / 2), m); sea.position.set((W.x0 + W.x1) / 2, W.seaY, (W.z0 + W.z1) / 2); grp.add(sea); own.push(sea.geometry);
    anim.push(t => { m.normalMap.offset.set(t * 0.0035, t * 0.0023); });
  }
  for (const p of W.ponds) {
    const pts = [0, 0, 0], ix = [], N = 48;
    for (let i = 0; i < N; i++) { const a = i / N * 6.283, r = 1 + 0.13 * Math.sin(2 * a + p.p1) + 0.09 * Math.sin(3 * a + p.p2), u = Math.cos(a) * r * p.rx, v = Math.sin(a) * r * p.rz; pts.push(u * p.c - v * p.s, 0, u * p.s + v * p.c); ix.push(0, 1 + (i + 1) % N, 1 + i); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.setIndex(ix); g.computeVertexNormals();
    const uvs = []; for (let i = 0; i < pts.length; i += 3) uvs.push(pts[i] / 9, pts[i + 2] / 9); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    const m = R.waterMat(pal.sea), mesh = new THREE.Mesh(g, m); mesh.position.set(p.x, p.y, p.z); grp.add(mesh); own.push(g, m, m.normalMap);
    anim.push(t => { m.normalMap.offset.set(t * 0.01, t * 0.007); });
  }

  // Bäume am Platz und als Kulisse im Umland, Büsche, Felsen
  const trees = W.trees.filter((t, i) => R.q.trees >= 1 || hash2(i, 1, 2) < R.q.trees).slice();
  const mix = { canary: [['pine', 0.55], ['palm', 0.2], ['leaf', 0.25]], links: [], park: [['leaf', 0.6], ['pine', 0.22], ['birch', 0.18]] }[W.theme];
  if (W.real) { for (const t of realBackdropTrees(W, apH, rnd, Math.round(420 * R.q.trees))) trees.push(t); }
  else if (mix.length) for (let k = 0, made = 0; k < 700 && made < 110 * R.q.trees; k++) {
    const x = W.x0 - 240 + rnd() * (W.x1 - W.x0 + 480), z = W.z0 - 240 + rnd() * (W.z1 - W.z0 + 480), r3 = rnd();
    if (x > W.x0 - 4 && x < W.x1 + 4 && z > W.z0 - 4 && z < W.z1 + 4) continue;
    const y = apH(x, z); if (W.seaY !== null && y < W.seaY + 2) continue;
    let acc = 0, type = mix[0][0]; for (const q of mix) { acc += q[1]; if (r3 < acc) { type = q[0]; break; } }
    trees.push({ type, x, z, y, s: 0.9 + 0.7 * rnd(), rot: rnd() * 40 }); made++;
  }
  Veg.addTrees(grp, trees, W.theme, W.seed);
  Veg.addBushes(grp, W.real ? W.decos.concat(realBackdropBushes(W, apH, rnd, Math.round((W.real.meta.trees ? 620 : 160) * R.q.trees))) : W.decos, W.theme, pal, W.seed);

  // Halme rund um die Kamera, dazu gescannte Büschel und Blumen im Rough
  addBlades(grp, own, { W, map: pt.tex, x0: W.x0, z0: W.z0, x1: W.x1, z1: W.z1, H, nx, nz, cs, pal });
  { const items = [], fl = [], k0 = clamp(W.L / 300, 0.35, 1.3), want = Math.round((W.theme === 'links' ? 5200 : W.theme === 'canary' ? 3000 : 1800) * R.q.tuft * k0), wantF = Math.round(pal.flowerN * 0.6 * R.q.tuft * k0);
    let guard = (want + wantF) * 6;
    while ((items.length < want || fl.length < wantF) && guard-- > 0) {
      const s = -18 + rnd() * (W.L + 44), side = rnd() < 0.5 ? -1 : 1, hw = W.real ? -2 : W.hwAt(clamp(s, 0, W.L)), off = side * (hw + 2 + Math.pow(rnd(), 1.4) * 48);
      const p = s < 0 ? { x: 0, z: -s, h: 0 } : s > W.L ? { x: W.green.x + Math.sin(W.green.h) * (s - W.L), z: W.green.z - Math.cos(W.green.h) * (s - W.L), h: W.green.h } : W.pathAt(s);
      const x = p.x + Math.cos(p.h) * off, z = p.z + Math.sin(p.h) * off, sf = W.surfAt(x, z);
      if (x * x + z * z < 120 || (sf !== S.ROUGH && sf !== S.DEEP)) continue; const y = W.heightAt(x, z);
      if (fl.length < wantF && rnd() < 0.12) { const n = 2 + rnd() * 4 | 0; for (let q = 0; q < n; q++) { const fx = x + (rnd() - 0.5) * 2, fz = z + (rnd() - 0.5) * 2; fl.push({ x: fx, z: fz, y: W.heightAt(fx, fz) - 0.02, s: 1.1 + rnd() * 0.8, rot: rnd() * 6.28, k: (rnd() * 2.99) | 0 }); } }
      else if (items.length < want && fbm(x / 9, z / 9, W.seed + 5, 2) > 0.42) items.push({ x, z, y: y - 0.02, s: sf === S.DEEP ? 0.8 + rnd() * 0.8 : 0.45 + rnd() * 0.3, rot: rnd() * 6.28, k: (rnd() * 2.99) | 0, g: rnd() });
    }
    const tA = srgb(pal.tuftC[0]), tB = srgb(pal.tuftC[1]), kind = pal.flowerK; for (const it of items) it.c = tA.clone().lerp(tB, it.g).multiplyScalar(0.85 + 0.3 * hash2(it.x * 9, it.z * 9, 3));
    for (let k = 0; k < 3; k++) { Veg.many(grp, 'grass_c' + k, Veg.plantMat('grass_c'), items.filter(i => i.k === k), false); Veg.many(grp, kind + Math.min(k, kind === 'fl_cel' || kind === 'fl_gaz' ? 1 : 2), Veg.plantMat(kind), fl.filter(i => i.k === k), false); } }

  if (W.real) addRealScenery(W, grp, own, anim, pal, apH);
  // Fahne, Loch, Abschlagmarken
  const flag = W.hole ? makeFlag(W.hole.x, W.hole.y, W.hole.z, 2.2, 0xffd23f, own) : null;
  if (flag) { grp.add(flag.g); anim.push(flag.anim); }
  if (W.kind === 'golf') {
    const tmk = new THREE.MeshStandardMaterial({ color: W.theme === 'links' ? 0xf5f5f0 : 0xf2c230, roughness: 0.35 }), tgm = new THREE.SphereGeometry(0.11, 20, 14); own.push(tmk, tgm);
    for (const sx of [-3, 3]) { const m = new THREE.Mesh(tgm, tmk); m.position.set(sx, W.heightAt(sx, 0.4) + 0.1, 0.4); m.castShadow = true; grp.add(m); }
  }
  // Zielfahnen und Entfernungstafeln der Range
  for (const t of W.targets) { const f = makeFlag(t.x, W.heightAt(t.x, t.z), t.z, 2.2, 0xff6a3d, own); grp.add(f.g); anim.push(f.anim); }
  if (W.kind === 'range') for (let dist = 50; dist <= 250; dist += 50) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
    x.fillStyle = '#12382c'; x.fillRect(0, 0, 256, 128); x.strokeStyle = '#f6c445'; x.lineWidth = 8; x.strokeRect(4, 4, 248, 120);
    x.fillStyle = '#f4f1e6'; x.font = 'bold 86px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(dist + ' m', 128, 68);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const mat = new THREE.MeshBasicMaterial({ map: tx }), geo = new THREE.PlaneGeometry(7, 3.5);
    for (const sx of [-50, 50]) { const m = new THREE.Mesh(geo, mat); m.position.set(sx, W.heightAt(sx, -dist) + 2.6, -dist); grp.add(m); }
    own.push(tx, mat, geo);
  }

  // Gefällepfeile auf dem Grün
  let slopes = null;
  if (W.hole) {
    const items = [], G_ = W.green, R_ = Math.max(G_.rx, G_.rz) * 1.25, step = 1.3;
    for (let z = G_.z - R_; z <= G_.z + R_; z += step) for (let x = G_.x - R_; x <= G_.x + R_; x += step) {
      if (W.greenRn(x, z) > 1.02) continue;
      const g = W.gradAt(x, z), sl = Math.hypot(g[0], g[1]); if (sl < 0.004) continue;
      items.push({ x, z, y: W.heightAt(x, z), a: Math.atan2(-g[0], g[1]), sl });
    }
    const sh = new THREE.Shape(); sh.moveTo(0, 0.5); sh.lineTo(0.2, -0.3); sh.lineTo(0, -0.14); sh.lineTo(-0.2, -0.3); sh.closePath();
    const ag = new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2), am = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.7, depthWrite: false, toneMapped: false }); own.push(ag, am);
    const col = new THREE.Color(), cSun = new THREE.Color(0xf6c445), cClay = new THREE.Color(0xe0623f);
    slopes = instanced(ag, am, items, (it, M, i, m) => {
      const k = clamp(it.sl / 0.05, 0.3, 1) * 0.8;
      M.compose(V3(it.x, it.y + 0.03, it.z), new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), -it.a), V3(k, 1, k));
      const q = clamp(it.sl / 0.045, 0, 1); m.setColorAt(i, q < 0.5 ? col.setRGB(1, 1, 1).lerp(cSun, q * 2) : col.copy(cSun).lerp(cClay, q * 2 - 1));
    });
    slopes.visible = false; slopes.renderOrder = 3; grp.add(slopes);
  }
  return { grp, own, anim, canvas: pt.canvas, slopes, pal };
}

// ===================================================================
// render-real.js : Umgebung der echten Plätze. Landkarte als Bodenbild für das Umland,
// Häuser, Teiche, ferne Berge und Küste aus den Höhendaten
// ===================================================================
const RMAP = { size: 3072, px: 2048 };
// Landkarte des ganzen Platzes samt Umgebung, einmal je Platz gezeichnet (Norden oben)
function courseMap(C, pal) {
  if (C.cmap) return C.cmap;
  const { size, px } = RMAP, half = size / 2, s = px / size, cv = document.createElement('canvas'); cv.width = cv.height = px;
  const g = cv.getContext('2d', { willReadFrequently: true }), X = e => (e + half) * s, Y = n => (half - n) * s, col = (c, k) => `rgb(${Math.round(c[0] * (k || 1))},${Math.round(c[1] * (k || 1))},${Math.round(c[2] * (k || 1))})`;
  const P = pal.c, links = C.id === 'lahinch', rnd = mulberry32(C.seed + 400);
  const trace = (p, close) => { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(X(q[0]), Y(q[1])) : g.moveTo(X(q[0]), Y(q[1])))); if (close) g.closePath(); };
  const fill = (p, c) => { trace(p, true); g.fillStyle = c; g.fill(); };
  const line = (p, w, c) => { trace(p, false); g.strokeStyle = c; g.lineWidth = w * s; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };
  const base = links ? [118, 138, 84] : P.deep;
  g.fillStyle = col(base); g.fillRect(0, 0, px, px);
  // Flickenteppich des Umlands: Weiden und Felder in Irland, trockene Hänge und Buschwerk auf Gran Canaria
  const tones = links ? [[104, 134, 76], [128, 146, 88], [98, 124, 72], [142, 150, 96], [112, 128, 80]] : [P.deep, P.deep2, P.soil, pal.far[0], pal.far[1], [112, 104, 74]];
  for (let k = 0; k < (links ? 520 : 1500); k++) {
    const x = rnd() * px, y = rnd() * px, r = (links ? 30 + rnd() * 70 : 8 + rnd() * 46), t = tones[(rnd() * tones.length) | 0];
    g.globalAlpha = links ? 0.5 + rnd() * 0.4 : 0.1 + rnd() * 0.16; g.fillStyle = col(t, 0.94 + rnd() * 0.14);
    if (links) { g.save(); g.translate(x, y); g.rotate(rnd() * 3.14); g.fillRect(-r, -r * (0.4 + rnd() * 0.5), r * 2, r * (0.8 + rnd())); g.restore(); } else { g.beginPath(); g.ellipse(x, y, r, r * (0.5 + rnd() * 0.6), rnd() * 3.14, 0, 7); g.fill(); }
  }
  if (!links) { g.globalAlpha = 0.5; for (let k = 0; k < 9000; k++) { g.fillStyle = col(rnd() < 0.5 ? [70, 84, 52] : [92, 96, 60]); g.beginPath(); g.arc(rnd() * px, rnd() * px, 0.8 + rnd() * 2.2, 0, 7); g.fill(); } }
  g.globalAlpha = 1;
  // Platzgelände im Ton des Roughs, darauf alles Gepflegte
  for (const k of C.bound.concat(C.bound2)) fill(k, col(links ? P.deep : P.rough, 0.98));
  g.globalAlpha = 0.55; for (const k of C.bound.concat(C.bound2)) { trace(k, true); g.save(); g.clip(); for (let i = 0; i < 900; i++) { const q = k[(rnd() * k.length) | 0], x = X(q[0] + (rnd() - 0.5) * 900), y = Y(q[1] + (rnd() - 0.5) * 900); g.fillStyle = col(rnd() < 0.5 ? P.deep2 : P.rough, 0.92 + rnd() * 0.16); g.beginPath(); g.ellipse(x, y, 6 + rnd() * 22, 4 + rnd() * 12, rnd() * 3.14, 0, 7); g.fill(); } g.restore(); } g.globalAlpha = 1;
  for (const w of C.woods) { g.globalAlpha = 0.45; fill(w, 'rgb(74,92,56)'); g.globalAlpha = 1; trace(w, true); g.save(); g.clip(); g.globalAlpha = 0.75; for (let i = 0; i < 900; i++) { const q = w[(rnd() * w.length) | 0]; g.fillStyle = col([48 + rnd() * 30, 70 + rnd() * 30, 40 + rnd() * 16]); g.beginPath(); g.arc(X(q[0] + (rnd() - 0.5) * 320), Y(q[1] + (rnd() - 0.5) * 320), 1.6 + rnd() * 2.6, 0, 7); g.fill(); } g.restore(); g.globalAlpha = 1; }
  for (const v of C.vines) { fill(v, 'rgb(126,108,78)'); trace(v, true); g.save(); g.clip(); g.strokeStyle = 'rgb(88,110,58)'; g.lineWidth = 1.1; const a = rnd() * 3.14, dx = Math.cos(a), dy = Math.sin(a), c = polyCen(v); for (let o = -260; o <= 260; o += 3) { g.beginPath(); g.moveTo(X(c[0]) - dy * o - dx * 400, Y(c[1]) + dx * o - dy * 400); g.lineTo(X(c[0]) - dy * o + dx * 400, Y(c[1]) + dx * o + dy * 400); g.stroke(); } g.restore(); }
  for (const c of C.cliffs) { g.globalAlpha = 0.5; line(c, 9, col(P.rock, 1.15)); g.globalAlpha = 1; }
  for (const b of C.beach) fill(b, col(P.beach));
  for (const r of C.rivers) { line(r, 26, col(P.wet)); line(r, 16, 'rgb(72,104,112)'); }
  for (const w of C.water) fill(w, 'rgb(64,98,108)');
  for (const r of C.range) fill(r, col(P.fairway, 0.97));
  for (const f of C.bgFair) fill(f, col(P.fairway, 0.96));
  for (const f of C.fairways) { trace(f, true); g.strokeStyle = col(P.semi); g.lineWidth = 9 * s; g.stroke(); fill(f, col(P.fairway)); }
  for (const p of C.bgGreen) { g.fillStyle = col(P.green); g.beginPath(); g.arc(X(p[0]), Y(p[1]), 10 * s, 0, 7); g.fill(); }
  for (const t of C.tees) { g.fillStyle = col(P.tee); g.fillRect(X(t[0]) - 3.5 * s, Y(t[1]) - 3.5 * s, 7 * s, 7 * s); }
  for (const p of C.greens) { trace(p, true); g.strokeStyle = col(P.fringe); g.lineWidth = 4 * s; g.stroke(); fill(p, col(P.green)); }
  for (const b of C.bunkers) fill(b, col(P.sand));
  for (const p of C.paths) line(p, 2.6, links ? 'rgb(176,168,140)' : 'rgb(168,160,146)');
  // Ort: heller Grund um die Häuser, Straßen, dunkle Grundrisse
  for (const b of C.builds) { g.save(); g.translate(X(b.e), Y(b.n)); g.rotate(-b.a * DEG); g.fillStyle = links ? 'rgba(150,150,138,0.55)' : 'rgba(150,138,116,0.5)'; g.fillRect(-(b.l / 2 + 5) * s, -(b.w / 2 + 5) * s, (b.l + 10) * s, (b.w + 10) * s); g.restore(); }
  for (const r of C.roads) { const w = r.c === 1 ? 8 : r.c === 2 ? 6.5 : 5.5; line(r.pts, w + 1.6, 'rgb(150,146,132)'); line(r.pts, w, 'rgb(92,92,94)'); }
  for (const b of C.builds.concat(C.club ? [C.club] : [])) { g.save(); g.translate(X(b.e), Y(b.n)); g.rotate(-b.a * DEG); g.fillStyle = 'rgb(84,80,76)'; g.fillRect(-b.l / 2 * s, -b.w / 2 * s, b.l * s, b.w * s); g.restore(); }
  // einfarbiger Rand, damit das Bild außerhalb nicht in Streifen ausläuft
  g.strokeStyle = col(base); g.lineWidth = 10; g.strokeRect(0, 0, px, px);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = R.maxAniso; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter;
  const data = g.getImageData(0, 0, px, px).data;
  // Farbe der Karte an einer Stelle des Platzes, weich zwischen den Bildpunkten
  const at = (e, n, o) => {
    const fx = clamp((e + half) * s - 0.5, 0, px - 1.001), fy = clamp((half - n) * s - 0.5, 0, px - 1.001), i = fx | 0, j = fy | 0, u = fx - i, v = fy - j, k = (j * px + i) * 4, k2 = k + px * 4;
    for (let c = 0; c < 3; c++) o[c] = lerp(lerp(data[k + c], data[k + 4 + c], u), lerp(data[k2 + c], data[k2 + 4 + c], u), v);
    return o;
  };
  return (C.cmap = { tex, canvas: cv, at });
}

// Fassadenbild: ein Feld ist 3 m breit und 3 m hoch, mit Fenster, Rahmen, Sims und Putz vom Foto
function facadeTex(links) {
  const key = links ? 'facL' : 'facC'; if (R.cache[key]) return R.cache[key]; const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'), rnd = mulberry32(5);
  x.drawImage(A3.get('m_plaster').image, 0, 0, 512, 512); x.drawImage(A3.get('m_plaster').image, 512, 0, 512, 512); x.globalCompositeOperation = 'lighten'; x.fillStyle = 'rgb(214,214,214)'; x.fillRect(0, 0, 1024, 512); x.globalCompositeOperation = 'source-over';
  for (const [ox, door] of [[0, false], [512, true]]) {
    const wx = ox + (links ? 156 : 172), ww = links ? 200 : 168, wy = links ? 150 : 140, wh = door ? 372 : links ? 210 : 220, top = wy;
    x.fillStyle = 'rgba(60,56,50,.35)'; x.fillRect(wx - 12, top - 12, ww + 24, wh + 30); x.fillStyle = links ? '#f4f3ee' : '#5d4330'; x.fillRect(wx - 8, top - 8, ww + 16, wh + 16);
    const g = x.createLinearGradient(wx, top, wx + ww, top + wh); g.addColorStop(0, '#5d7689'); g.addColorStop(0.45, '#2d3b45'); g.addColorStop(0.55, '#40525f'); g.addColorStop(1, '#1d262c');
    if (door) { x.fillStyle = links ? ['#5b2424', '#24405b'][rnd() * 2 | 0] : '#6b4a30'; x.fillRect(wx + 8, top + 8, ww - 16, wh); x.fillStyle = 'rgba(0,0,0,.25)'; for (const q of [30, 190]) x.fillRect(wx + 34, top + q, ww - 68, 120); x.fillStyle = '#d8c48a'; x.fillRect(wx + ww - 34, top + 190, 10, 10); }
    else { x.fillStyle = g; x.fillRect(wx + 8, top + 8, ww - 16, wh - 16); x.fillStyle = 'rgba(240,236,224,.5)'; x.fillRect(wx + 8, top + 8, ww * 0.16, wh - 16); x.fillRect(wx + ww - 8 - ww * 0.16, top + 8, ww * 0.16, wh - 16); x.fillStyle = links ? '#f4f3ee' : '#5d4330'; x.fillRect(wx + ww / 2 - 5, top, 10, wh); x.fillRect(wx, top + wh * 0.4, ww, 9);
      if (!links) { x.fillStyle = '#4e6a4c'; for (const sx of [wx - 62, wx + ww + 10]) { x.fillRect(sx, top - 6, 52, wh + 12); x.fillStyle = 'rgba(0,0,0,.22)'; for (let q = 0; q < 14; q++) x.fillRect(sx + 5, top + 4 + q * 15, 42, 5); x.fillStyle = '#4e6a4c'; } } }
    x.fillStyle = '#cfcac0'; if (!door) { x.fillRect(wx - 20, top + wh + 6, ww + 40, 14); x.fillStyle = 'rgba(40,36,30,.35)'; x.fillRect(wx - 16, top + wh + 20, ww + 32, 10); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = R.maxAniso; return (R.cache[key] = t);
}
// Häuser: Wände mit Fassadenbild, überstehende Ziegel- oder Schieferdächer, Schornsteine, Giebel
function buildHouses(W, hAt) {
  const links = W.theme === 'links', rnd = mulberry32(W.real.seed + 90), wl = { p: [], n: [], u: [], c: [] }, rf = { p: [], n: [], u: [], c: [] };
  const walls = links ? [[250, 248, 240], [226, 224, 214], [240, 228, 200], [214, 222, 226], [238, 222, 206]] : [[252, 248, 238], [244, 226, 188], [236, 206, 168], [250, 240, 224], [226, 188, 150]], roofC = links ? [[150, 154, 164], [128, 130, 138], [170, 160, 150]] : [[196, 186, 176], [178, 172, 164], [214, 198, 184]];
  const quad = (o, a, b, c, d, n, uv, col) => { const P = [a, b, c, a, c, d], U = [uv[0], uv[1], uv[2], uv[0], uv[2], uv[3]]; for (let i = 0; i < 6; i++) { o.p.push(...P[i]); o.n.push(...n); o.u.push(...U[i]); o.c.push(col.r, col.g, col.b); } };
  const tri = (o, a, b, c, n, uv, col) => { [a, b, c].forEach((q, i) => { o.p.push(...q); o.n.push(...n); o.u.push(...uv[i]); o.c.push(col.r, col.g, col.b); }); };
  const cl = W.builds.find(b => b.club);
  for (const b of W.builds) {
    if (cl && b !== cl && Math.hypot(b.x - cl.x, b.z - cl.z) < cl.l * 0.55) continue;
    const fl = b.club ? 2 : rnd() < (links ? 0.55 : 0.35) ? 2 : 1, h = fl * 2.8 + 0.2, L = Math.max(5, b.l) / 2, w = Math.max(4, b.w) / 2, c = Math.cos(b.a), s = Math.sin(b.a); let y = 1e9; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]]) y = Math.min(y, hAt(b.x + i * L * c + j * w * s, b.z - i * L * s + j * w * c)); y = Math.max(y, hAt(b.x, b.z) - 1.4);
    const T = (x, yy, z) => [b.x + x * c + z * s, y + yy, b.z - x * s + z * c], D = (x, yy, z) => { const l = Math.hypot(x, yy, z); return [(x * c + z * s) / l, yy / l, (-x * s + z * c) / l]; };
    const wc = srgb(walls[(rnd() * walls.length) | 0]), rc = srgb(roofC[(rnd() * roofC.length) | 0]).multiplyScalar(0.85 + rnd() * 0.3), flat = !links && !b.club && rnd() < 0.5, base = -2.5;
    for (const [x0, z0, x1, z1, nx, nz] of [[-L, w, L, w, 0, 1], [L, -w, -L, -w, 0, -1], [L, w, L, -w, 1, 0], [-L, -w, -L, w, -1, 0]]) {
      const len = Math.hypot(x1 - x0, z1 - z0), N = Math.max(1, Math.round(len / 3.1)), front = nz === 1, dr = front ? (rnd() * N) | 0 : -1, n = D(nx, 0, nz);
      for (let k = 0; k < N; k++) { const a = k / N, e = (k + 1) / N, xa = lerp(x0, x1, a), za = lerp(z0, z1, a), xb = lerp(x0, x1, e), zb = lerp(z0, z1, e); for (let f = 0; f < fl; f++) { const dd = f === 0 && k === dr ? 0.5 : 0; quad(wl, T(xa, f * 2.8, za), T(xb, f * 2.8, zb), T(xb, f * 2.8 + 2.8, zb), T(xa, f * 2.8 + 2.8, za), n, [[dd, 0.0], [dd + 0.5, 0.0], [dd + 0.5, 1], [dd, 1]].map(q => [q[0], 1 - q[1]]), wc); } }
      const plain = [[0.01, 0.02], [0.05, 0.02], [0.05, 0.1], [0.01, 0.1]], sc = wc.clone().multiplyScalar(0.62); quad(wl, T(x0, base, z0), T(x1, base, z1), T(x1, 0, z1), T(x0, 0, z0), n, plain, sc); quad(wl, T(x0, h - 0.2, z0), T(x1, h - 0.2, z1), T(x1, h + (flat ? 0.6 : 0), z1), T(x0, h + (flat ? 0.6 : 0), z0), n, plain, wc);
    }
    const pl = [[0.01, 0.02], [0.05, 0.02], [0.05, 0.1], [0.01, 0.1]];
    if (flat) { quad(wl, T(-L, h + 0.35, w), T(L, h + 0.35, w), T(L, h + 0.35, -w), T(-L, h + 0.35, -w), [0, 1, 0], pl, wc.clone().multiplyScalar(0.8)); }
    else { const rh = Math.min(w * (links ? 0.9 : 0.5), 4), ov = 0.45, ez = w + ov, ey = h - ov * rh / w, lx = L + 0.35, sl = Math.hypot(rh, w);
      for (const q of [1, -1]) { const n = D(0, w, q * rh), A = T(-lx * q, ey, ez * q), B = T(lx * q, ey, ez * q), C_ = T(lx * q, h + rh, 0), E = T(-lx * q, h + rh, 0); quad(rf, A, B, C_, E, n, [[0, 0], [lx * 2 / 2.4, 0], [lx * 2 / 2.4, (sl + ov) / 2.4], [0, (sl + ov) / 2.4]], rc); const dn = n.map(v => -v); quad(rf, B, A, E, C_, dn, [[0, 0], [1, 0], [1, 1], [0, 1]], rc.clone().multiplyScalar(0.5)); tri(wl, T(L * q, h, w * q), T(L * q, h, -w * q), T(L * q, h + rh, 0), D(q, 0, 0), [[0.01, 0.02], [0.05, 0.02], [0.03, 0.1]], wc); }
      if (links || rnd() < 0.3) { const chx = L * (rnd() < 0.5 ? 0.82 : -0.82), t = 0.42, y1 = h + rh + 0.9, y0 = h + rh * 0.4, bc = srgb(links ? [190, 180, 168] : [240, 230, 214]); for (const [x0, z0, x1, z1, nx, nz] of [[-t, t, t, t, 0, 1], [t, -t, -t, -t, 0, -1], [t, t, t, -t, 1, 0], [-t, -t, -t, t, -1, 0]]) quad(wl, T(chx + x0, y0, z0), T(chx + x1, y0, z1), T(chx + x1, y1, z1), T(chx + x0, y1, z0), D(nx, 0, nz), pl, bc); quad(wl, T(chx - t, y1, t), T(chx + t, y1, t), T(chx + t, y1, -t), T(chx - t, y1, -t), [0, 1, 0], pl, bc.clone().multiplyScalar(0.3)); } }
  }
  if (!wl.p.length) return null; const mk = o => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(o.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(o.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(o.c, 3)); return g; };
  return { walls: mk(wl), roofs: rf.p.length ? mk(rf) : null, links };
}

// Alles, was nur die echten Plätze haben
function addRealScenery(W, grp, own, anim, pal, apH) {
  const C = W.real, hAt = (x, z) => (x > W.x0 + 2 && x < W.x1 - 2 && z > W.z0 + 2 && z < W.z1 - 2 ? W.heightAt(x, z) : apH(x, z));
  const hg = buildHouses(W, hAt);
  if (hg) { const wm = new THREE.MeshStandardMaterial({ map: facadeTex(hg.links), vertexColors: true, roughness: 0.85, envMapIntensity: 0.8 }), rm = photoMat(hg.links ? 'm_slate' : 'm_tiles', { rough: 0.8 }); rm.vertexColors = true; for (const [g, m] of [[hg.walls, wm], [hg.roofs, rm]]) { if (!g) continue; const e = new THREE.Mesh(g, m); e.castShadow = e.receiveShadow = true; grp.add(e); own.push(g, m); } }
  // Teiche auf dem Platz
  for (const p of W.polyPonds) {
    const sh = new THREE.Shape(); p.pts.forEach((q, i) => (i ? sh.lineTo(q[0], -q[1]) : sh.moveTo(q[0], -q[1])));
    const g = new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 9, uv.getY(i) / 9);
    const m = R.waterMat(pal.sea), mesh = new THREE.Mesh(g, m); mesh.position.y = p.y; grp.add(mesh); own.push(g, m, m.normalMap); anim.push(t => { m.normalMap.offset.set(t * 0.01, t * 0.007); });
  }
  // Ferne: Ringe, die genau am Rand des Umlands beginnen und nach außen gröber werden (keine Lücken, keine Überschneidung)
  { const A = W.apron, per = [], push = (i, j) => per.push([A.x0 + i * A.C, A.z0 + j * A.C, A.H[j * A.nx + i]]);
    for (let i = 0; i < A.nx - 1; i++) push(i, 0); for (let j = 0; j < A.nz - 1; j++) push(A.nx - 1, j); for (let i = A.nx - 1; i > 0; i--) push(i, A.nz - 1); for (let j = A.nz - 1; j > 0; j--) push(0, j);
    const M = per.length, cx = A.x0 + (A.nx - 1) * A.C / 2, cz = A.z0 + (A.nz - 1) * A.C / 2, rings = [1]; while (rings[rings.length - 1] < 5.4) rings.push(rings[rings.length - 1] * 1.075);
    const n = M * rings.length, pos = new Float32Array(n * 3), colr = new Float32Array(n * 3), ix = [], cm = courseMap(C, pal), mc = [0, 0, 0], t = new THREE.Color(), tm = new THREE.Color(), c0 = srgb(pal.far[0]), c1 = srgb(pal.far[1]), c2 = srgb(pal.far[2]);
    rings.forEach((f, r) => { for (let i = 0; i < M; i++) {
      const p = per[i], x = cx + (p[0] - cx) * f, z = cz + (p[1] - cz) * f, k = r * M + i, h = r ? W.baseH(x, z) : p[2], q = W.toCourse(x, z);
      pos[k * 3] = x; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z; cm.at(q[0], q[1], mc); tm.copy(srgb(mc));
      t.copy(c0).lerp(c1, fbm(q[0] / 500, q[1] / 500, 71, 3)).lerp(c2, sstep(120, 900, h + W.teeElev) * 0.7).multiplyScalar(0.86 + 0.24 * hash2(i, r, 9)); tm.lerp(t, sstep(0, 5, r)); colr[k * 3] = tm.r; colr[k * 3 + 1] = tm.g; colr[k * 3 + 2] = tm.b;
      if (r) { const a = (r - 1) * M + i, b = (r - 1) * M + (i + 1) % M, c = k, e = r * M + (i + 1) % M; ix.push(a, b, c, b, e, c); }
    } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(colr, 3)); g.setIndex(ix); g.computeVertexNormals();
    if (g.attributes.normal.array[1] < 0) { for (let i = 0; i < ix.length; i += 3) { const v = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = v; } g.setIndex(ix); g.computeVertexNormals(); }
    const m = R.groundMat({ vertexColors: true }, false, 0.97); m.userData.scrub = W.theme === 'canary' ? 0.8 : 0.35; const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; grp.add(mesh); own.push(g, m); }
}

// Bäume im Umland der echten Plätze: dicht in Wäldern, sonst locker, nie auf Bahnen oder Häusern
function realBackdropTrees(W, apH, rnd, limit) {
  const C = W.real, out = [], mix = [['pine', 0.5], ['palm', 0.22], ['leaf', 0.28]];
  if (!C.meta.trees) return out;
  const pick = r => { let acc = 0; for (const q of mix) { acc += q[1]; if (r < acc) return q[0]; } return 'pine'; };
  const ok = (x, z) => { if (x > W.x0 - 4 && x < W.x1 + 4 && z > W.z0 - 4 && z < W.z1 + 4) return false; const p = W.toCourse(x, z); if (C.calm(p[0], p[1]) < 9) return false; for (const b of W.builds) if (Math.abs(b.x - x) + Math.abs(b.z - z) < b.l + 6) return false; return true; };
  for (let k = 0; k < 2600 && out.length < limit; k++) {
    const x = W.x0 - 330 + rnd() * (W.x1 - W.x0 + 660), z = W.z0 - 330 + rnd() * (W.z1 - W.z0 + 660); if (!ok(x, z)) continue;
    const p = W.toCourse(x, z), inWood = C.woods.some(w => C.pip(w, p[0], p[1])), inCourse = C.bound.some(w => C.pip(w, p[0], p[1]));
    if (!inWood && !inCourse && rnd() > 0.16) continue;
    out.push({ type: pick(rnd()), x, z, y: apH(x, z), s: 0.9 + 0.7 * rnd(), rot: rnd() * 40 });
  }
  return out;
}
// Buschwerk und Felsen im Umland
function realBackdropBushes(W, apH, rnd, limit) {
  const C = W.real, out = [];
  for (let k = 0; k < limit * 4 && out.length < limit; k++) {
    const x = W.x0 - 420 + rnd() * (W.x1 - W.x0 + 840), z = W.z0 - 420 + rnd() * (W.z1 - W.z0 + 840);
    if (x > W.x0 - 3 && x < W.x1 + 3 && z > W.z0 - 3 && z < W.z1 + 3) continue;
    const p = W.toCourse(x, z); if (C.calm(p[0], p[1]) < 8) continue; const y = apH(x, z); if (y < W.seaY + 2.5) continue;
    let hit = false; for (const b of W.builds) if (Math.abs(b.x - x) + Math.abs(b.z - z) < b.l + 4) { hit = true; break; } if (hit) continue;
    out.push({ type: rnd() < (C.meta.trees ? 0.3 : 0.1) ? 'rock' : 'bush', x, z, y, s: 0.7 + 1.3 * rnd(), rot: rnd() * 40 });
  }
  return out;
}

// ===================================================================
// render-mini.js : Minigolfbahn. Runde Banden aus einem Guss, Filz, runde Hindernisse, Garten
// ===================================================================
// Umriss fein unterteilen und für jeden Punkt die Richtung nach außen bestimmen
function outlineInfo(out, step) {
  let area = 0; for (let i = 0; i < out.length; i++) { const a = out[i], b = out[(i + 1) % out.length]; area += a[0] * b[1] - b[0] * a[1]; }
  const sgn = area > 0 ? 1 : -1, pts = [];
  for (let i = 0; i < out.length; i++) { const a = out[i], b = out[(i + 1) % out.length], m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let k = 0; k < m; k++) pts.push([lerp(a[0], b[0], k / m), lerp(a[1], b[1], k / m)]); }
  const N = pts.length, nrm = [];
  for (let i = 0; i < N; i++) { const p = pts[(i - 1 + N) % N], q = pts[(i + 1) % N]; let tx = q[0] - p[0], tz = q[1] - p[1]; const l = Math.hypot(tx, tz) || 1; nrm.push([tz / l * sgn, -tx / l * sgn]); }
  return { pts, nrm, N };
}
// Quader mit runden Ecken und gefaster Oberkante (Breite, Tiefe, Höhe)
function roundBox(w, d, h) {
  const b = 0.012, hw = Math.max(w / 2 - b, 0.01), hd = Math.max(d / 2 - b, 0.01), r = Math.min(0.035, hw, hd) * 0.95, s = new THREE.Shape();
  s.moveTo(-hw + r, -hd); s.lineTo(hw - r, -hd); s.quadraticCurveTo(hw, -hd, hw, -hd + r); s.lineTo(hw, hd - r); s.quadraticCurveTo(hw, hd, hw - r, hd); s.lineTo(-hw + r, hd); s.quadraticCurveTo(-hw, hd, -hw, hd - r); s.lineTo(-hw, -hd + r); s.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
  return new THREE.ExtrudeGeometry(s, { depth: h - b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 8 }).rotateX(-Math.PI / 2);
}
const lathe = (pts, seg) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg || 32);

// Gemalte Karte des Gartens: Rasen mit Mähstreifen, Kiesweg, Beete. Deckkraft = Art des Bodens wie auf dem Platz
function gardenMap(W, info, G, pal, beds) {
  const n = R.q.big ? 1536 : 1024, d = new Uint8Array(n * n * 4), C = pal.c, seed = 40 + W.idx, sz = G.x1 - G.x0, dl = (x, z) => { let m = 1e9; for (let i = 0; i < info.N; i += 2) { const q = info.pts[i], a = q[0] - x, b = q[1] - z, l = a * a + b * b; if (l < m) m = l; } return Math.sqrt(m); };
  const lowN = 128, low = new Float32Array(lowN * lowN); for (let j = 0; j < lowN; j++) for (let i = 0; i < lowN; i++) low[j * lowN + i] = dl(G.x0 + (i + 0.5) / lowN * sz, G.z0 + (j + 0.5) / lowN * sz);
  const at = (x, z) => { const fx = clamp((x - G.x0) / sz * lowN - 0.5, 0, lowN - 1.01), fz = clamp((z - G.z0) / sz * lowN - 0.5, 0, lowN - 1.01), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * lowN + i; return lerp(lerp(low[k], low[k + 1], u), lerp(low[k + lowN], low[k + lowN + 1], u), v); };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = G.x0 + (i + 0.5) / n * sz, z = G.z0 + (j + 0.5) / n * sz, k = (j * n + i) * 4, nb = fbm(x * 1.3, z * 1.3, seed, 2) - 0.5, D = at(x, z), far = Math.hypot(x - G.cx, z - G.cz);
    const st = lerp(0.94, 1.05, sstep(0.42, 0.58, Math.abs((((x + z * 0.35) / 0.9) % 2 + 2) % 2 - 1))); let r = C.fairway[0] * st, g = C.fairway[1] * st, b = C.fairway[2] * st, a = 0.78, w;
    w = sstep(G.rad + 5, G.rad + 9, far + nb * 5); r += (C.rough[0] - r) * w; g += (C.rough[1] - g) * w; b += (C.rough[2] - b) * w; a += (0.98 - a) * w;
    // Kiesweg rund um die Bahn
    w = 1 - sstep(0.42, 0.5, Math.abs(D - 1.75) + nb * 0.12); r += (176 - r) * w; g += (160 - g) * w; b += (134 - b) * w; a += (0.13 - a) * w;
    for (const q of beds) { const e = Math.hypot(x - q.x, z - q.z) / q.r + nb * 0.25; if (e < 1.2) { w = 1 - sstep(0.94, 1.02, e); r += (86 - r) * w; g += (66 - g) * w; b += (46 - b) * w; a += (0.13 - a) * w; } }
    const f = 0.92 + 0.16 * fbm(x / 2.5, z / 2.5, seed + 2, 2); d[k] = r * f; d[k + 1] = g * f; d[k + 2] = b * f; d[k + 3] = a * 255;
  }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = R.maxAniso; t.needsUpdate = true; return t;
}
function buildMiniScene(W) {
  const pal = PAL.mini, grp = new THREE.Group(), own = [], anim = [], d = W.def, rnd = mulberry32(900 + W.idx);
  const add = (geo, mat, x, y, z, shadow) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = shadow !== false; m.receiveShadow = true; grp.add(m); own.push(geo); return m; };
  const PM = (n, o) => { const m = photoMat(n, o); own.push(m); return m; };
  const style = [['m_stone', 1.1, 0xd8d0c2], ['m_beam', 0.9, 0xc9a884], ['m_brick', 1.1, 0xd8c8bc]][W.idx % 3];
  const wall = PM(style[0], { rep: style[1], rough: 0.85, color: style[2] }), stone = PM('m_stone', { rep: 1.2, rough: 0.9 }), paving = PM('m_paving', { rep: 0.8, rough: 0.85 }), wood = PM('m_beam', { rep: 1.6, rough: 0.75 }), planks = PM('m_wood', { rep: 1.3, rough: 0.8 }), plaster = PM('m_plaster', { rep: 1, rough: 0.92 }), slate = PM('m_slate', { rep: 3, rough: 0.75 });
  const paintRed = new THREE.MeshPhysicalMaterial({ color: 0xb8331f, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.25 }), paintWhite = new THREE.MeshPhysicalMaterial({ color: 0xf2efe6, roughness: 0.4, clearcoat: 0.5, clearcoatRoughness: 0.3 }), metal = new THREE.MeshStandardMaterial({ color: 0x3a4440, roughness: 0.38, metalness: 0.85 }), dark = new THREE.MeshStandardMaterial({ color: 0x1c1a17, roughness: 0.6 }), soil = R.groundMat({ color: 0x5a4636 }, false, 0.13);
  own.push(paintRed, paintWhite, metal, dark, soil);
  const cx = (W.x0 + W.x1) / 2, cz = (W.z0 + W.z1) / 2, rad = Math.max(W.x1 - W.x0, W.z1 - W.z0) / 2 + 2.5, info = outlineInfo(W.out, 0.1);
  const clear = (x, z, m) => { for (let i = 0; i < info.N; i += 3) { const q = info.pts[i]; if (Math.hypot(q[0] - x, q[1] - z) < m) return false; } return !inPoly(W.out, x, z); };
  // Beete an Stellen mit Abstand zur Bahn
  const beds = []; for (let k = 0; k < 60 && beds.length < 9; k++) { const a = rnd() * 6.283, r = rad * 0.45 + rnd() * rad * 0.9, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, br = 0.75 + rnd() * 0.75; if (z > 0.4 && Math.abs(x) < 2.6) continue; if (clear(x, z, br + 2.35) && beds.every(q => Math.hypot(q.x - x, q.z - z) > q.r + br + 0.7)) beds.push({ x, z, r: br }); }
  // Rasen mit sanften Hügeln am Rand
  const half = rad + 26, N1 = 141, cs1 = half * 2 / (N1 - 1), gH = new Float32Array(N1 * N1), gy = (x, z) => { const f = sstep(rad + 5, rad + 24, Math.hypot(x - cx, z - cz)); return -0.06 + f * (0.4 + 3 * fbm(x / 13 + 3, z / 13, 77 + W.idx, 3)); };
  const Gd = { x0: cx - half, z0: cz - half, x1: cx + half, z1: cz + half, cx, cz, rad };
  { const pos = new Float32Array(N1 * N1 * 3), uv = new Float32Array(N1 * N1 * 2), ix = []; for (let j = 0; j < N1; j++) for (let i = 0; i < N1; i++) { const k = j * N1 + i, x = Gd.x0 + i * cs1, z = Gd.z0 + j * cs1; gH[k] = gy(x, z); pos[k * 3] = x; pos[k * 3 + 1] = gH[k]; pos[k * 3 + 2] = z; uv[k * 2] = i / (N1 - 1); uv[k * 2 + 1] = j / (N1 - 1); if (i < N1 - 1 && j < N1 - 1) ix.push(k, k + N1, k + 1, k + 1, k + N1, k + N1 + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
    const map = gardenMap(W, info, Gd, pal, beds), lm = R.groundMat({ map }, true); lm.userData.edge = new THREE.Vector2(0.06 / (half * 2), 0.06 / (half * 2)); own.push(map, lm); add(g, lm, 0, 0, 0, false);
    const fm = R.groundMat({ color: 0x7f9a58 }, false, 0.95), fg = new THREE.RingGeometry(half * 0.98, 900, 64, 1).rotateX(-Math.PI / 2); own.push(fm); add(fg, fm, cx, -0.5, cz, false);
    addBlades(grp, own, { W, mini: true, map, x0: Gd.x0, z0: Gd.z0, x1: Gd.x1, z1: Gd.z1, H: gH, nx: N1, nz: N1, cs: cs1, pal }); }
  // Pflaster unter und neben der Bahn
  { const sh = new THREE.Shape(); info.pts.forEach((p, i) => { const x = p[0] + info.nrm[i][0] * 0.42, z = p[1] + info.nrm[i][1] * 0.42; i ? sh.lineTo(x, -z) : sh.moveTo(x, -z); }); add(new THREE.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2 }).rotateX(-Math.PI / 2), paving, 0, -0.095, 0, false); }

  // Bahnfläche aus Filz
  const cs = 0.05, nx = Math.ceil((W.x1 - W.x0 + 0.3) / cs) + 1, nz = Math.ceil((W.z1 - W.z0 + 0.3) / cs) + 1, ox = W.x0 - 0.15, oz = W.z0 - 0.15;
  const pos = new Float32Array(nx * nz * 3), uv = new Float32Array(nx * nz * 2), ins = new Uint8Array(nx * nz), idx = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i, x = ox + i * cs, z = oz + j * cs; pos[k * 3] = x; pos[k * 3 + 1] = W.heightAt(x, z); pos[k * 3 + 2] = z; uv[k * 2] = x * 1.7; uv[k * 2 + 1] = z * 1.7; ins[k] = inPoly(W.out, x, z) ? 1 : 0; }
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + nx, c = a + 1, e = b + 1; if (ins[a] || ins[b] || ins[c] || ins[e]) idx.push(a, b, c, c, b, e); }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); lg.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); lg.setIndex(idx); lg.computeVertexNormals();
  const felt = new THREE.MeshPhysicalMaterial({ map: feltTex(), normalMap: A3.get('m_felt_n', 1), normalScale: new THREE.Vector2(0.8, 0.8), roughness: 1, envMapIntensity: 0.6, sheen: 0.35, sheenRoughness: 0.7, sheenColor: new THREE.Color(0x5f8f50) }); own.push(felt); add(lg, felt, 0, 0, 0, false);

  // Bande: ein durchgehendes Profil entlang des Umrisses mit runder Oberkante und Fotomaterial
  { const prof = [[0, -0.3], [0, 0.098], [0.004, 0.109], [0.014, 0.117], [0.03, 0.12], [0.06, 0.12], [0.076, 0.117], [0.086, 0.109], [0.09, 0.098], [0.09, -0.3]], N = info.N, wp = [], wn = [], wu = [], wi = [], len = [0], pl = [0], nn = [];
    for (let i = 0; i < N; i++) { const a = info.pts[i], b = info.pts[(i + 1) % N]; len.push(len[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
    for (let f = 1; f < prof.length; f++) pl.push(pl[f - 1] + Math.hypot(prof[f][0] - prof[f - 1][0], prof[f][1] - prof[f - 1][1]));
    for (let f = 0; f < prof.length; f++) { const a = prof[Math.max(f - 1, 0)], b = prof[Math.min(f + 1, prof.length - 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); nn.push([-(b[1] - a[1]) / l, (b[0] - a[0]) / l]); }
    nn[1] = [-0.95, 0.3]; nn[8] = [0.95, 0.3]; const M = prof.length;
    for (let i = 0; i <= N; i++) { const p = info.pts[i % N], n = info.nrm[i % N], y0 = W.heightAt(p[0], p[1]); for (let f = 0; f < M; f++) { const q = prof[f]; wp.push(p[0] + n[0] * q[0], y0 + q[1], p[1] + n[1] * q[0]); wn.push(n[0] * nn[f][0], nn[f][1], n[1] * nn[f][0]); wu.push(len[i], pl[f]); } }
    for (let i = 0; i < N; i++) for (let f = 0; f < M - 1; f++) { const v = i * M + f; wi.push(v, v + 1, v + M, v + 1, v + M + 1, v + M); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(wn, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(wu, 2)); g.setIndex(wi); wall.side = THREE.DoubleSide; wall.shadowSide = THREE.DoubleSide;
    { const P = k => V3(wp[k * 3], wp[k * 3 + 1], wp[k * 3 + 2]), k = 4, a = P(k), b = P(k + 1), c = P(k + M); if (b.sub(a).cross(c.sub(a)).y < 0) for (let q = 0; q < wi.length; q += 3) { const t = wi[q]; wi[q] = wi[q + 1]; wi[q + 1] = t; } g.setIndex(wi); }
    add(g, wall, 0, 0, 0); }

  // Hindernisse
  const mill = d.mill, bushAt = [], flowerAt = [];
  for (const b of W.boxes) { const h = mill ? 0.36 : 0.17, m = add(roundBox(b[2], b[3], h + 0.2), mill ? stone : planks, b[0], W.heightAt(b[0], b[1]) - 0.2, b[1]); m.rotation.y = -(b[4] || 0) * DEG; if (!mill) { const c = add(roundBox(b[2] + 0.012, b[3] + 0.012, 0.022), paintRed, b[0], W.heightAt(b[0], b[1]) + h - 0.012, b[1]); c.rotation.y = m.rotation.y; } }
  for (const p of W.pegs || []) {
    const y = W.heightAt(p[0], p[1]), r = p[2];
    if (r > 0.5) { // Pflanzkübel aus Stein mit Strauch und Blumen
      const g = lathe([[r, -0.2], [r, 0.3], [r + 0.012, 0.31], [r + 0.014, 0.36], [r, 0.38], [r - 0.09, 0.38], [r - 0.1, 0.36], [r - 0.11, 0.3]], 72), U = g.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, U.getX(i) * 6.283 * r, g.attributes.position.getY(i) + (U.getY(i) > 0.6 ? U.getY(i) * 0.2 : 0));
      add(g, stone, p[0], y, p[1]); add(new THREE.CircleGeometry(r - 0.1, 48).rotateX(-Math.PI / 2), soil, p[0], y + 0.33, p[1], false);
      for (const q of [[0, 0, 0.85], [0.45, 0.3, 0.5], [-0.4, -0.35, 0.5], [-0.2, 0.5, 0.42]]) bushAt.push({ type: 'bush', x: p[0] + q[0] * r, z: p[1] + q[1] * r, y: y + 0.3, s: r * q[2], rot: rnd() * 6 });
      for (let q = 0; q < 16; q++) { const a = q / 16 * 6.283 + rnd() * 0.2, rr = r * (0.66 + rnd() * 0.14); flowerAt.push({ x: p[0] + Math.cos(a) * rr, z: p[1] + Math.sin(a) * rr, y: y + 0.32, s: 0.8 + rnd() * 0.4, rot: rnd() * 6, k: q % 2 ? 0 : 2 }); }
    } else if (r > 0.18) { const m0 = A3.model('rock_m3')[0], bs = new THREE.Box3().setFromBufferAttribute(m0.g.attributes.position), sx = r * 2.05 / (bs.max.x - bs.min.x), sz = r * 2.05 / (bs.max.z - bs.min.z), m = new THREE.Mesh(m0.g, Veg.rockMat('rock_m')); m.position.set(p[0], y - 0.05, p[1]); m.scale.set(sx, (sx + sz) / 2 * 1.1, sz); m.castShadow = m.receiveShadow = true; grp.add(m); }
    else { add(lathe([[r, -0.15], [r, 0.12], [r * 0.985, 0.128]], 40), planks, p[0], y, p[1]); add(lathe([[r * 0.985, 0.126], [r * 1.01, 0.132], [r * 1.01, 0.15], [r * 0.9, 0.172], [r * 0.55, 0.186], [0.001, 0.19]], 40), paintRed, p[0], y, p[1]); add(lathe([[r * 1.004, 0.06], [r * 1.012, 0.064], [r * 1.012, 0.086], [r * 1.004, 0.09]], 40), paintWhite, p[0], y, p[1]); }
  }
  if (mill) { // Windmühle: gemauerter Sockel mit Tor, verputzter Turm, Schieferhaube, Holzflügel mit Segeltuch
    const g = d.gate, y0 = W.heightAt(mill[0], mill[1]), tw = new THREE.Group(); tw.position.set(mill[0], y0, mill[1]); grp.add(tw);
    const part = (geo, mat, x, y, z, par) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; (par || tw).add(m); own.push(geo); return m; };
    const scaleUv = (geo, u, v) => { const U = geo.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, U.getX(i) * u, U.getY(i) * v); return geo; };
    part(roundBox(1.4, 0.44, 0.05), stone, 0, 0.36, 0); part(scaleUv(lathe([[0.5, 0.41], [0.485, 0.5], [0.47, 0.51]], 48), 2.6, 0.2), stone, 0, 0, 0).scale.z = 0.68;
    part(scaleUv(lathe([[0.47, 0.5], [0.45, 0.66], [0.38, 1.16], [0.345, 1.44]], 56), 2.4, 1), plaster, 0, 0, 0).scale.z = 0.66;
    part(scaleUv(lathe([[0.42, 1.425], [0.425, 1.44], [0.33, 1.58], [0.2, 1.74], [0.08, 1.86], [0.001, 1.9]], 56), 1, 0.33), slate, 0, 0, 0).scale.z = 0.72;
    part(new THREE.SphereGeometry(0.03, 20, 14), metal, 0, 1.915, 0); part(new THREE.CylinderGeometry(0.006, 0.006, 0.16, 8), metal, 0, 1.98, 0);
    for (const q of [[0, 1.2, 0.24, 0.11, 0.17]]) { part(roundBox(q[3] + 0.04, 0.03, q[4] + 0.04), wood, q[0], q[1] - q[4] / 2 - 0.02, q[2]); part(new THREE.PlaneGeometry(q[3], q[4]), dark, q[0], q[1], q[2] + 0.03); part(new THREE.BoxGeometry(0.008, q[4], 0.008), wood, q[0], q[1], q[2] + 0.032); part(new THREE.BoxGeometry(q[3], 0.008, 0.008), wood, q[0], q[1], q[2] + 0.032); }
    const rotor = new THREE.Group(); rotor.position.set(0, 0.74, 0.36); tw.add(rotor); part(new THREE.CylinderGeometry(0.045, 0.045, 0.18, 24).rotateX(Math.PI / 2), wood, 0, 0, -0.05, rotor); part(new THREE.SphereGeometry(0.04, 20, 14), metal, 0, 0, 0.045, rotor);
    const cloth = new THREE.MeshStandardMaterial({ color: 0xeee6d2, roughness: 0.95, side: THREE.DoubleSide }); own.push(cloth);
    for (let k = 0; k < 4; k++) {
      const sail = new THREE.Group(); sail.rotation.z = k * Math.PI / 2; rotor.add(sail); part(new THREE.BoxGeometry(0.026, 0.64, 0.02), wood, 0, -0.32, 0, sail); part(new THREE.BoxGeometry(0.014, 0.46, 0.012), wood, 0.15, -0.4, 0, sail);
      for (let q = 0; q < 8; q++) part(new THREE.BoxGeometry(0.16, 0.01, 0.01), wood, 0.075, -0.18 - q * 0.063, 0, sail);
      const cg = new THREE.PlaneGeometry(0.14, 0.44, 6, 10), P = cg.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, -0.016 * Math.cos(P.getX(i) / 0.14 * Math.PI) * Math.cos(P.getY(i) / 0.44 * Math.PI)); cg.computeVertexNormals(); part(cg, cloth, 0.08, -0.4, -0.008, sail);
    }
    anim.push(tm => { rotor.rotation.z = ((tm / g[4]) - (g[5] + 1) / 2) * Math.PI / 2; });
  }
  if (d.swing) { // Pendel: glänzende Kugel an einem Bügel aus Rundrohr
    const s = d.swing, y0 = W.heightAt(s[0], s[1]), w = 2 * Math.PI / s[3], top = 1.18;
    const ball = add(new THREE.SphereGeometry(s[4], 48, 32), paintRed, 0, 0, 0), rod = add(new THREE.CylinderGeometry(0.008, 0.008, 1, 12), metal, 0, 0, 0);
    add(new THREE.CylinderGeometry(0.028, 0.028, 1.84, 24).rotateZ(Math.PI / 2), metal, s[0], y0 + top, s[1]);
    for (const sx of [-0.9, 0.9]) { add(new THREE.CylinderGeometry(0.028, 0.034, top + 0.25, 24), metal, s[0] + sx, y0 + top / 2 - 0.125, s[1]); add(new THREE.SphereGeometry(0.034, 24, 16), metal, s[0] + sx, y0 + top, s[1]); }
    anim.push(tm => { const x = s[0] + s[2] * Math.sin(w * tm), dy = top - s[4] * 2, len = Math.hypot(x - s[0], dy); ball.position.set(x, y0 + s[4], s[1]); rod.position.set((x + s[0]) / 2, y0 + s[4] * 2 + dy / 2, s[1]); rod.scale.y = len; rod.rotation.z = Math.atan2(x - s[0], dy); });
  }
  const flag = makeFlag(W.hole.x, W.hole.y, W.hole.z, 0.7, 0xffd23f, own); grp.add(flag.g); anim.push(flag.anim);
  const ringM = new THREE.MeshBasicMaterial({ color: 0xe8e8e0 }); own.push(ringM); add(new THREE.RingGeometry(0.06, 0.072, 48).rotateX(-Math.PI / 2), ringM, 0, W.heightAt(0, 0) + 0.004, 0, false);
  // Holztafel mit der Nummer der Bahn
  { const c = document.createElement('canvas'); c.width = 256; c.height = 192; const x = c.getContext('2d'); x.drawImage(A3.get('m_planks').image, 0, 0, 512, 384, 0, 0, 256, 192); x.fillStyle = 'rgba(20,14,8,.28)'; x.fillRect(0, 0, 256, 192); x.fillStyle = '#f6efdc'; x.textAlign = 'center'; x.font = "700 104px Besley, Georgia, serif"; x.fillText(String(W.idx + 1), 128, 112); x.font = "500 30px Besley, Georgia, serif"; x.fillText('Par ' + W.par, 128, 160);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }); own.push(t, m); const sx = W.x0 - 0.62, z = -0.9, g = new THREE.Group(); g.position.set(sx, -0.06, z); g.rotation.y = 0.32; grp.add(g);
    const pg = new THREE.BoxGeometry(0.05, 0.72, 0.05), bg = new THREE.BoxGeometry(0.44, 0.33, 0.035); own.push(pg, bg); for (const q of [-0.17, 0.17]) { const e = new THREE.Mesh(pg, wood); e.position.set(q, 0.36, -0.03); e.castShadow = true; g.add(e); } const b = new THREE.Mesh(bg, [wood, wood, wood, wood, m, wood]); b.position.set(0, 0.56, 0.01); b.castShadow = true; b.rotation.x = -0.08; g.add(b); }

  // Garten: Bäume, Hecke, Beete mit Stauden, Möbel, Laternen, Findlinge, Gartenzwerg
  const trees = [], decos = bushAt.slice(), fl = flowerAt;
  for (let k = 0; k < 34; k++) { const a = k / 34 * 6.283 + rnd() * 0.2, r = rad + 7.5 + rnd() * 17, t = rnd(), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; trees.push({ type: t < 0.22 ? 'birch' : t < 0.42 ? 'pine' : 'leaf', x, z, y: gy(x, z), s: 0.75 + rnd() * 0.5, rot: rnd() * 6 }); }
  for (let k = 0; k < 130; k++) { const a = k / 130 * 6.283, r = rad + 4.6 + rnd() * 1.6, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; decos.push({ type: 'bush', x, z, y: gy(x, z) - 0.05, s: 0.8 + rnd() * 0.75, rot: rnd() * 6 }); }
  for (const q of beds) { const n = 3 + (q.r * 3 | 0); for (let k = 0; k < n; k++) { const a = k / n * 6.283 + rnd(), r = q.r * (0.15 + 0.4 * rnd()); decos.push({ type: 'bush', x: q.x + Math.cos(a) * r, z: q.z + Math.sin(a) * r, y: -0.07, s: 0.32 + rnd() * 0.34, rot: rnd() * 6 }); }
    const m = q.r * q.r * 26 | 0; for (let k = 0; k < m; k++) { const a = rnd() * 6.283, r = q.r * Math.sqrt(0.2 + 0.75 * rnd()) * 0.95; fl.push({ x: q.x + Math.cos(a) * r, z: q.z + Math.sin(a) * r, y: -0.06, s: 0.8 + rnd() * 0.6, rot: rnd() * 6, k: beds.indexOf(q) % 3 }); }
    const e = Math.ceil(q.r * 6.283 / 0.3); for (let k = 0; k < e; k++) { const a = k / e * 6.283; decos.push({ type: 'rock', x: q.x + Math.cos(a) * q.r, z: q.z + Math.sin(a) * q.r, y: -0.05, s: 0.16 + rnd() * 0.07, rot: rnd() * 6 }); } }
  for (let k = 0; k < 420; k++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * (rad + 9), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; if (clear(x, z, 2.5)) fl.push({ x, z, y: gy(x, z), s: 0.7 + rnd() * 0.4, rot: rnd() * 6, k: 1 }); }
  const pots = []; for (const sx of [-1, 1]) { const q = { x: (sx < 0 ? W.x0 : W.x1) + sx * 0.66, z: 0.3 }; if (!clear(q.x, q.z, 0.35)) continue; pots.push(q); for (let k = 0; k < 14; k++) fl.push({ x: q.x + (rnd() - 0.5) * 0.2, z: q.z + (rnd() - 0.5) * 0.62, y: 0.12 + rnd() * 0.03, s: 1.2 + rnd() * 0.5, rot: rnd() * 6, k: sx < 0 ? 0 : 2 }); for (let k = -1; k < 2; k++) decos.push({ type: 'bush', x: q.x, z: q.z + k * 0.2, y: 0.1, s: 0.24, rot: rnd() * 6 }); }
  Veg.addTrees(grp, trees, 'park', 900 + W.idx); Veg.addBushes(grp, decos, 'mini', pal, 900 + W.idx);
  const kinds = [['fl_empo0', 'fl_empo'], ['fl_cel0', 'fl_cel'], ['fl_empo1', 'fl_empo']], tone = [[255, 176, 200], [255, 226, 110], [255, 255, 250], [214, 180, 255], [255, 190, 130]]; fl.forEach((f, i) => { f.c = f.k === 1 ? srgb([255, 250, 225]) : srgb(tone[(Math.floor(f.x * 0.7 + 50) + Math.floor(f.z * 0.7 + 50) + f.k) % 5]); }); for (let k = 0; k < 3; k++) Veg.many(grp, kinds[k][0], Veg.plantMat(kinds[k][1]), fl.filter(i => i.k === k), true);
  // Möbel auf freien Plätzen neben dem Weg
  const spots = []; for (let k = 0; k < 400 && spots.length < 7; k++) { const a = rnd() * 6.283, r = rad * (0.35 + rnd()), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; if (z > -0.5 && Math.abs(x) < 3.2) continue; if (clear(x, z, 3.1) && beds.every(q => Math.hypot(q.x - x, q.z - z) > q.r + 1.3) && spots.every(q => Math.hypot(q.x - x, q.z - z) > 3)) spots.push({ x, z }); }
  const place = (n, mat, q, s, rot) => { for (const p of A3.model(n)) { const m = new THREE.Mesh(p.g, mat(p.mat)); m.position.set(q.x, gy(q.x, q.z), q.z); m.rotation.y = rot; m.scale.setScalar(s); m.castShadow = m.receiveShadow = true; grp.add(m); } };
  const tb = photoCache('table_bottom'), tt = photoCache('table_top'), lp = photoCache('lamp'), gn = photoCache('gnome', 0.6), pb = photoCache('planter');
  const glow = new THREE.MeshStandardMaterial({ color: 0xfff4dc, emissive: 0xffe2a8, emissiveIntensity: 0.6, roughness: 0.2, transparent: true, opacity: 0.75 }); own.push(glow);
  spots.forEach((q, i) => { if (i < 2) place('table', n => (/bottom/.test(n) ? tb : tt), q, 1, rnd() * 6.28); else if (i < 5) place('lamp', n => (/glass|bulb/.test(n) ? glow : lp), q, 0.62, rnd() * 6.28); else place('gnome', () => gn, q, 1.15, Math.atan2(cx - q.x, cz - q.z)); });
  for (const q of pots) place('planter', () => pb, q, 0.55, Math.PI / 2);
  return { grp, own, anim, canvas: null, slopes: null, pal };
}
const photoC = {}; const photoCache = (n, r) => photoC[n] || (photoC[n] = photoMat(n, { rough: r || 0.85 }));
// Filz: Teppichfoto in Spielfeldgrün umgefärbt
function feltTex() {
  if (R.cache.felt3) return R.cache.felt3; const im = A3.get('m_felt').image, c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, 1024, 1024); const q = x.getImageData(0, 0, 1024, 1024), d = q.data; let m = 0; for (let i = 0; i < d.length; i += 4) m += d[i] + d[i + 1] + d[i + 2]; m /= d.length / 4;
  for (let i = 0; i < d.length; i += 4) { const k = Math.pow((d[i] + d[i + 1] + d[i + 2]) / m, 1.15); d[i] = 50 * k; d[i + 1] = 98 * k; d[i + 2] = 46 * k; } x.putImageData(q, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = R.maxAniso; return (R.cache.felt3 = t);
}

// ===================================================================
// audio.js : Klang komplett aus dem Synthesizer des Browsers (keine Dateien)
// Ruhige, sich langsam wandelnde Musik, Vogelstimmen, Wind, Brandung, Schlaggeräusche
// ===================================================================
const Snd = { ctx: null, music: true, nature: true, theme: 'park', windSpeed: 3, next: { chord: 0, pluck: 0, bird: 0 }, step: 0, timer: null };

Snd.init = function () {
  if (Snd.ctx) { if (Snd.ctx.state === 'suspended') Snd.ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  const c = Snd.ctx = new AC(), g = v => { const n = c.createGain(); n.gain.value = v; return n; };
  Snd.master = g(0.9); Snd.master.connect(c.destination);
  const len = Math.floor(c.sampleRate * 2.8), ir = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.8); }
  Snd.rev = c.createConvolver(); Snd.rev.buffer = ir; const rg = g(0.55); Snd.rev.connect(rg); rg.connect(Snd.master);
  Snd.musicG = g(Snd.music ? 0.5 : 0); Snd.musicG.connect(Snd.master); Snd.musicG.connect(Snd.rev);
  Snd.natG = g(Snd.nature ? 0.6 : 0); Snd.natG.connect(Snd.master);
  Snd.birdG = g(0.5); Snd.birdG.connect(Snd.natG); const bs = g(0.35); Snd.birdG.connect(bs); bs.connect(Snd.rev);
  Snd.sfxG = g(0.8); Snd.sfxG.connect(Snd.master);
  const nl = c.sampleRate * 2; Snd.noise = c.createBuffer(1, nl, c.sampleRate); const nd = Snd.noise.getChannelData(0); let last = 0;
  for (let i = 0; i < nl; i++) { const w = Math.random() * 2 - 1; last = (last + 0.04 * w) / 1.04; nd[i] = w * 0.5 + last * 6; }
  // Dauerrauschen für Wind und Brandung
  const mk = (type, f, q) => { const s = c.createBufferSource(); s.buffer = Snd.noise; s.loop = true; const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const gn = g(0); s.connect(fl); fl.connect(gn); gn.connect(Snd.natG); s.start(); return gn; };
  Snd.windG = mk('bandpass', 420, 0.5); Snd.seaG = mk('lowpass', 520, 0.3);
  Snd.next.chord = Snd.next.pluck = c.currentTime + 0.3; Snd.next.bird = c.currentTime + 1.5; Snd.next.amb = c.currentTime;
  Snd.timer = setInterval(Snd.tick, 250);
};
Snd.setMusic = on => { Snd.music = on; if (Snd.ctx) Snd.musicG.gain.setTargetAtTime(on ? 0.5 : 0, Snd.ctx.currentTime, 0.4); };
Snd.setNature = on => { Snd.nature = on; if (Snd.ctx) Snd.natG.gain.setTargetAtTime(on ? 0.6 : 0, Snd.ctx.currentTime, 0.4); };
Snd.setScene = (theme, wind) => { Snd.theme = theme; Snd.windSpeed = wind || 0; };

const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
const CHORDS = [[50, 57, 62, 66, 69], [47, 54, 59, 62, 66], [43, 50, 55, 59, 64], [45, 52, 57, 61, 64], [50, 57, 61, 66, 69], [43, 50, 57, 59, 62]];
const SCALE = [62, 64, 66, 69, 71, 74, 76, 78, 81];

Snd.tick = function () {
  const c = Snd.ctx; if (!c || c.state !== 'running') return; const now = c.currentTime, rnd = Math.random;
  // Flächenklang: alle 12 Sekunden ein neuer Akkord, weich überblendet
  if (Snd.music && now + 0.6 > Snd.next.chord) {
    const t = Snd.next.chord, ch = CHORDS[Snd.step++ % CHORDS.length];
    ch.forEach((m, i) => {
      for (const det of [-5, 6]) {
        const o = c.createOscillator(), gn = c.createGain(), f = c.createBiquadFilter();
        o.type = i < 2 ? 'sine' : 'triangle'; o.frequency.value = mtof(m); o.detune.value = det; f.type = 'lowpass'; f.frequency.value = 850;
        gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(0.045 / (1 + i * 0.25), t + 4); gn.gain.setValueAtTime(0.045 / (1 + i * 0.25), t + 10); gn.gain.linearRampToValueAtTime(0, t + 16);
        o.connect(f); f.connect(gn); gn.connect(Snd.musicG); o.start(t); o.stop(t + 16.2);
      }
    });
    Snd.next.chord = t + 12; Snd.walk = Snd.walk === undefined ? 4 : Snd.walk;
  }
  // Einzelne gezupfte Töne aus einer Fünftonleiter
  if (Snd.music && now + 0.6 > Snd.next.pluck) {
    const t = Snd.next.pluck;
    if (rnd() < 0.72) {
      Snd.walk = clamp((Snd.walk || 4) + Math.round((rnd() - 0.5) * 4), 0, SCALE.length - 1);
      const f = mtof(SCALE[Snd.walk]), gn = c.createGain(); gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(0.11, t + 0.012); gn.gain.exponentialRampToValueAtTime(0.0008, t + 2.4);
      for (const h of [[1, 1], [2, 0.22], [3, 0.06]]) { const o = c.createOscillator(), hg = c.createGain(); o.frequency.value = f * h[0]; hg.gain.value = h[1]; o.connect(hg); hg.connect(gn); o.start(t); o.stop(t + 2.5); }
      gn.connect(Snd.musicG);
    }
    Snd.next.pluck = t + 0.8 * (1 + Math.floor(rnd() * 4));
  }
  // Wind und Brandung atmen langsam
  if (now + 0.3 > Snd.next.amb) {
    const w = clamp(Snd.windSpeed / 10, 0.08, 1);
    Snd.windG.gain.linearRampToValueAtTime(0.05 * w * (0.5 + rnd()), now + 2.5);
    Snd.seaG.gain.linearRampToValueAtTime(Snd.theme === 'links' ? 0.1 + 0.16 * rnd() : 0, now + 2.5 + rnd() * 2);
    Snd.next.amb = now + 3 + rnd() * 2;
  }
  // Vogelstimmen
  if (Snd.nature && now + 0.3 > Snd.next.bird) {
    const t = Snd.next.bird, pan = rnd() * 2 - 1, vol = 0.25 + 0.6 * rnd();
    const kinds = Snd.theme === 'links' ? ['lark', 'lark', 'chirp', 'gull'] : Snd.theme === 'canary' ? ['trill', 'trill', 'chirp', 'whistle', 'two'] : ['whistle', 'chirp', 'two', 'whistle', 'trill'];
    Snd.bird(kinds[Math.floor(rnd() * kinds.length)], t, pan, vol);
    Snd.next.bird = t + (Snd.theme === 'links' ? 2.5 : 1.2) + rnd() * 4.5;
  }
};
// Ein Ton eines Vogelrufs: Sinus mit Tonhöhenbogen
Snd.note = function (t, f0, f1, dur, vol, pan, type) {
  const c = Snd.ctx, o = c.createOscillator(), gn = c.createGain(); o.type = type || 'sine';
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(vol * 0.1, t + Math.min(0.015, dur * 0.3)); gn.gain.linearRampToValueAtTime(0, t + dur);
  let out = gn; if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; gn.connect(p); out = p; }
  o.connect(gn); out.connect(Snd.birdG); o.start(t); o.stop(t + dur + 0.02);
};
Snd.bird = function (kind, t, pan, vol) {
  const r = Math.random;
  if (kind === 'chirp') { const n = 3 + Math.floor(r() * 4), f = 2600 + r() * 900; for (let i = 0; i < n; i++) Snd.note(t + i * 0.12, f, f * 1.5, 0.06, vol, pan); }
  else if (kind === 'trill') { const n = 14 + Math.floor(r() * 16), f = 3000 + r() * 1200; for (let i = 0; i < n; i++) Snd.note(t + i * 0.062, f * (1 + 0.1 * Math.sin(i * 0.5)) * (i % 2 ? 1.12 : 1), f * (i % 2 ? 1 : 1.1), 0.045, vol * 0.8, pan); }
  else if (kind === 'two') { const n = 3 + Math.floor(r() * 3), f = 3900 + r() * 500; for (let i = 0; i < n; i++) { Snd.note(t + i * 0.3, f, f * 0.98, 0.11, vol, pan); Snd.note(t + i * 0.3 + 0.14, f * 0.78, f * 0.77, 0.12, vol, pan); } }
  else if (kind === 'whistle') { const tones = [1900, 2250, 2520, 2830, 3180], n = 3 + Math.floor(r() * 4); let tt = t, prev = tones[Math.floor(r() * 5)]; for (let i = 0; i < n; i++) { const f = tones[Math.floor(r() * 5)], d = 0.16 + r() * 0.16; Snd.note(tt, prev, f, d, vol * 0.9, pan); prev = f; tt += d + 0.03; } }
  else if (kind === 'lark') { const n = 26 + Math.floor(r() * 24); for (let i = 0; i < n; i++) { const f = 2600 + r() * 2600; Snd.note(t + i * 0.085, f, f * (0.85 + r() * 0.4), 0.07, vol * 0.55, pan); } }
  else if (kind === 'gull') { for (let i = 0; i < 3; i++) { Snd.note(t + i * 0.55, 880, 1250, 0.16, vol * 0.35, pan, 'sawtooth'); Snd.note(t + i * 0.55 + 0.16, 1250, 760, 0.3, vol * 0.35, pan, 'sawtooth'); } }
};
// Rauschstoß für Schläge, Sand, Wasser
Snd.burst = function (t, dur, type, f, q, vol) {
  const c = Snd.ctx, s = c.createBufferSource(), fl = c.createBiquadFilter(), gn = c.createGain(); s.buffer = Snd.noise; fl.type = type; fl.frequency.value = f; fl.Q.value = q;
  gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(0.0008, t + dur); s.connect(fl); fl.connect(gn); gn.connect(Snd.sfxG); s.start(t, Math.random()); s.stop(t + dur + 0.02);
};
Snd.tone = function (t, f0, f1, dur, vol, type) {
  const c = Snd.ctx, o = c.createOscillator(), gn = c.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(gn); gn.connect(Snd.sfxG); o.start(t); o.stop(t + dur + 0.02);
};
Snd.fx = function (name, k) {
  const c = Snd.ctx; if (!c || c.state !== 'running') return; const t = c.currentTime; k = k === undefined ? 1 : k;
  if (name === 'driver') { Snd.burst(t, 0.07, 'highpass', 2500, 0.7, 0.7); Snd.tone(t, 3100, 2900, 0.12, 0.25, 'triangle'); Snd.tone(t, 4700, 4500, 0.08, 0.12); }
  else if (name === 'iron') { Snd.burst(t, 0.06, 'bandpass', 3200, 0.8, 0.8); Snd.tone(t, 1500, 900, 0.05, 0.3, 'triangle'); }
  else if (name === 'putt') { Snd.tone(t, 1250, 700, 0.045, 0.3 * (0.4 + k), 'triangle'); Snd.burst(t, 0.03, 'bandpass', 1800, 1, 0.2); }
  else if (name === 'land') { Snd.tone(t, 130, 60, 0.12, 0.5 * k); Snd.burst(t, 0.06, 'lowpass', 700, 0.5, 0.35 * k); }
  else if (name === 'sand') Snd.burst(t, 0.22, 'bandpass', 1400, 0.4, 0.5 * (0.4 + k));
  else if (name === 'splash') { Snd.burst(t, 0.5, 'bandpass', 900, 0.6, 0.7); Snd.burst(t + 0.08, 0.6, 'highpass', 2500, 0.4, 0.3); }
  else if (name === 'tree') { Snd.burst(t, 0.18, 'highpass', 1800, 0.4, 0.4); Snd.tone(t, 320, 180, 0.07, 0.3, 'triangle'); }
  else if (name === 'wall') Snd.tone(t, 520, 300, 0.06, 0.35 * (0.3 + k), 'triangle');
  else if (name === 'lip') Snd.tone(t, 900, 700, 0.04, 0.2, 'triangle');
  else if (name === 'cup') { for (let i = 0; i < 4; i++) Snd.tone(t + i * 0.07, 760 - i * 60, 500, 0.06, 0.32 - i * 0.05, 'triangle'); Snd.tone(t + 0.3, 260, 190, 0.12, 0.25); }
  else if (name === 'good') { [74, 78, 81].forEach((m, i) => Snd.tone(t + 0.35 + i * 0.14, mtof(m), mtof(m), 0.7, 0.12)); }
  else if (name === 'whoosh') { if (k > 0.25) { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = Snd.noise; f.type = 'bandpass'; f.Q.value = 1.4; f.frequency.setValueAtTime(350, t); f.frequency.exponentialRampToValueAtTime(1500 + 900 * k, t + 0.2); g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(0.32 * k, t + 0.16); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.4); s.connect(f); f.connect(g); g.connect(Snd.sfxG); s.start(t); s.stop(t + 0.45); } }
  else if (name === 'click') Snd.tone(t, 900, 600, 0.03, 0.12, 'triangle');
};

// Online zu zweit (oder mehr): Ein Gerät ist Gastgeber und bekommt einen kurzen Raumcode, die anderen treten mit dem Code oder einem Link bei.
// Es gibt zwei Wege: direkt von Gerät zu Gerät (WebRTC, PeerJS hilft beim Finden) und über einen Vermittler (WebSocket).
// Klappt der direkte Weg nicht, zum Beispiel im selben WLAN oder im Mobilfunk, läuft das Spiel über den Vermittler.
// Bricht ein Weg weg, geht es auf dem anderen weiter. Wichtige Nachrichten sind nummeriert und werden bei Bedarf wiederholt.
var Leitung = (function () {
  'use strict';
  var ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', VERS = 2, API = 'https://igecofpxbnskbpwpmuxd.supabase.co/functions/v1/game-access';
  var LIVE = { z: 1, zz: 1, uhr: 1 };   // Lage der Autos und Uhrzeit. Hier zählt nur das Neueste, nichts wird wiederholt.
  var handlers = { msg: [], join: [], leave: [], status: [], lost: [], back: [] };
  var sess = 0, role = '', code = '', game = 'spiel', max = 1, me = '', links = [], peer = null, rl = null, relayKey = null, lock = null;
  function now() { return performance.now(); }
  function fire(k, a, b) { handlers[k].slice().forEach(function (f) { try { f(a, b); } catch (e) { console.error(e); } }); }
  function status(s, info) { fire('status', s, info); }
  function rnd(n) { var s = ''; for (var i = 0; i < n; i++) s += ABC[Math.floor(Math.random() * ABC.length)]; return s; }
  function clean(c) { return String(c || '').replace(/[^a-z0-9]/gi, '').toUpperCase(); }
  function pid(c) { return 'inspiroware-' + game + '-' + c; }
  function cfg() {
    var c = { debug: 0, config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:global.stun.twilio.com:3478' }] } };
    try { var q = new URLSearchParams(location.search).get('peer'); if (q) { var p = q.split(':'); c.host = p[0]; c.port = +(p[1] || 9000); c.path = '/'; c.secure = false; } } catch (e) { }
    if (window.NET_CFG) for (var k in window.NET_CFG) if (k !== 'relay') c[k] = window.NET_CFG[k];
    return c;
  }

  // Neue Browser fragen vor Verbindungen im eigenen WLAN erst um Erlaubnis. Damit kein Fenster aufgeht, lassen wir diese Adressen dann weg.
  var lan = '';
  try {
    navigator.permissions.query({ name: 'local-network' }).catch(function () { return navigator.permissions.query({ name: 'local-network-access' }); })
      .then(function (p) { lan = p.state; p.onchange = function () { lan = p.state; }; }).catch(function () { });
    var PC = window.RTCPeerConnection, add = PC && PC.prototype.addIceCandidate;
    if (add) PC.prototype.addIceCandidate = function (c) { return (lan === 'prompt' || lan === 'denied') && isLan(c && c.candidate) ? Promise.resolve() : add.apply(this, arguments); };
  } catch (e) { }
  function isLan(s) { var a = String(s || '').split(' ')[4] || ''; return /\.local$|^10\.|^127\.|^192\.168\.|^169\.254\.|^172\.(1[6-9]|2\d|3[01])\.|^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|^f[cd]|^fe80|^::1$/i.test(a); }

  // ---------- Vermittler: ein Kanal pro Raum, verbindet sich von selbst neu ----------
  function relayCfg() {
    if (window.NET_CFG && window.NET_CFG.relay) return Promise.resolve(window.NET_CFG.relay);
    if (relayKey) return Promise.resolve(relayKey);
    return fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"action":"relay"}' }).then(function (r) { return r.json(); }).then(function (j) { if (!j || !j.ok) throw new Error('relay'); relayKey = { url: j.url, key: j.key }; return relayKey; });
  }
  function relay(topic, onMsg, onUp) {
    var ws = null, up = false, dead = false, busy = false, tries = 0, n = 1, jr = '', heard = true, to = 0, last = 0;
    function raw(t, ev, pl, ref) { ws.send(JSON.stringify({ topic: t, event: ev, payload: pl, ref: ref, join_ref: jr })); }
    function open() {
      if (dead || busy || ws) return; busy = true; clearTimeout(to);
      relayCfg().then(function (c) {
        busy = false; if (dead) return;
        var w = ws = new WebSocket(c.url.replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(c.key) + '&vsn=1.0.0');
        setTimeout(function () { if (w === ws && !up) { relayKey = null; drop(w); } }, 8000);
        w.onopen = function () { if (w !== ws) return; jr = String(++n); raw(topic, 'phx_join', { config: { broadcast: { ack: false, self: false }, presence: { enabled: false }, postgres_changes: [] } }, jr); };
        w.onmessage = function (e) {
          if (w !== ws) return; heard = true; last = now(); var m; try { m = JSON.parse(e.data); } catch (x) { return; }
          if (m.event === 'broadcast') { if (m.topic === topic && m.payload) onMsg(m.payload.payload); }
          else if (m.event === 'phx_reply' && m.ref === jr) { if (m.payload && m.payload.status === 'ok') { up = true; tries = 0; onUp(); } else { relayKey = null; drop(w); } }
          else if ((m.event === 'phx_error' || m.event === 'phx_close') && m.topic === topic) drop(w);
        };
        w.onclose = w.onerror = function () { drop(w); };
      }).catch(function () { busy = false; retry(); });
    }
    function drop(w) { if (w !== ws) return; ws = null; up = false; if (w) { w.onopen = w.onclose = w.onerror = w.onmessage = null; try { w.close(); } catch (e) { } } retry(); }
    function retry() { if (dead) return; clearTimeout(to); to = setTimeout(open, Math.min(6000, 300 * Math.pow(2, tries++))); }
    function beat() { if (up) try { raw('phoenix', 'heartbeat', {}, String(++n)); } catch (e) { drop(ws); } }
    var hb = setInterval(function () { if (!up) return; if (!heard) { drop(ws); return; } heard = false; beat(); }, 20000);
    open();
    return {
      up: function () { return up; },
      send: function (p) { if (!up) return false; try { raw(topic, 'broadcast', { type: 'broadcast', event: 'm', payload: p }, null); return true; } catch (e) { drop(ws); return false; } },
      // Nach einer Pause (App gewechselt, Bildschirm aus): prüfen, ob die Leitung noch lebt, sonst sofort neu verbinden
      kick: function () { tries = 0; if (!ws) { open(); return; } if (!up) return; var w = ws, t = now(); beat(); setTimeout(function () { if (w === ws && last < t) { tries = 0; drop(w); } }, 2500); },
      close: function () { dead = true; clearInterval(hb); clearTimeout(to); var w = ws; ws = null; up = false; if (w) { w.onclose = w.onerror = w.onmessage = null; try { w.close(); } catch (e) { } } }
    };
  }

  // ---------- Verbindung zu einem Mitspieler, egal auf welchem Weg ----------
  function mk(id, v2) { return { id: id, v2: !!v2, dc: null, dcBad: false, dcSeen: 0, open: true, seen: now(), rtt: 0, lost: false, nOut: 0, out: [], outT: 0, nIn: 0, hold: {}, ackT: 0, pingT: 0 }; }
  function find(id) { return links.filter(function (L) { return L.id === id; })[0] || null; }
  function direct(L) { return !!(L.dc && L.dc.open && !L.dcBad); }
  function tx(L, m) {
    if (direct(L)) try { L.dc.send(m); return true; } catch (e) { }
    if (L.v2 && rl && rl.up()) return rl.send({ to: L.id, from: me, d: m });
    if (L.dc && L.dc.open) try { L.dc.send(m); return true; } catch (e) { }
    return false;
  }
  function post(L, d) {
    if (LIVE[d.t]) { tx(L, d); return; }
    var m = Object.assign({}, d, { __n: ++L.nOut }); L.out.push(m); if (!L.v2 && L.out.length > 300) L.out.shift(); L.outT = now(); tx(L, m);
  }
  function flush(L) { L.outT = now(); L.out.slice(0, 40).forEach(function (m) { tx(L, m); }); }
  function attach(L, c) {
    L.dc = c; L.dcBad = false; L.dcSeen = L.seen = now();
    c.on('data', function (d) { if (L.open) recv(L, d, true); });
    c.on('close', function () { if (L.dc !== c || !L.open) return; L.dc = null; if (L.v2 && rl) { ping(L); flush(L); } else drop(L); });
    c.on('error', function () { });
    c.send({ __v: VERS }); if (L.out.length) flush(L);
  }
  function ping(L) { L.pingT = now(); tx(L, { __ping: 1, t: now() }); }
  function recv(L, m, viaDirect) {
    if (!m) return; var t = now(); L.seen = t;
    if (viaDirect) { L.dcSeen = t; L.dcBad = false; } else if (L.dc && t - L.dcSeen > 3000) L.dcBad = true;
    if (L.lost) { L.lost = false; fire('back', L); flush(L); }
    if (m.__v) { L.v2 = true; return; }
    if (m.__ping) { if (m.t) tx(L, { __pong: m.t }); return; }
    if (m.__pong) { L.rtt = t - m.__pong; return; }
    if (m.__bye) { drop(L); return; }
    if (m.__ack !== undefined) { L.v2 = true; L.out = L.out.filter(function (x) { return x.__n > m.__ack; }); return; }
    if (!m.__n) { fire('msg', m, L); return; }
    L.v2 = true;
    if (m.__n > L.nIn) L.hold[m.__n] = m;
    if (!L.ackT) L.ackT = setTimeout(function () { L.ackT = 0; if (L.open) tx(L, { __ack: L.nIn }); }, 200);
    while (L.open && L.hold[L.nIn + 1]) { var x = L.hold[++L.nIn]; delete L.hold[L.nIn]; delete x.__n; fire('msg', x, L); }
  }
  function drop(L) { if (!L.open) return; L.open = false; var i = links.indexOf(L); if (i >= 0) links.splice(i, 1); clearTimeout(L.ackT); if (L.dc) try { L.dc.close(); } catch (e) { } fire('leave', L); }

  // Einmal pro Sekunde: Lebenszeichen, Wiederholungen, Wechsel des Weges
  var lastTick = now();
  setInterval(function () {
    var t = now(), gap = t - lastTick; lastTick = t; if (!role) return;
    if (gap > 4000) { links.forEach(function (L) { L.seen += gap; L.dcSeen += gap; }); wake(); }   // das Gerät hat geschlafen
    links.slice().forEach(function (L) {
      if (direct(L) && L.v2 && rl && rl.up() && t - L.dcSeen > 4500) { L.dcBad = true; ping(L); flush(L); }
      if (t - L.pingT > (direct(L) || game === 'ligasol' ? 1900 : 2900)) ping(L);
      if (L.v2 && L.out.length && t - L.outT > 1500) flush(L);
      if (!L.lost && t - L.seen > (game === 'ligasol' ? 4000 : 8000)) { L.lost = true; fire('lost', L); }
      if (!L.peer && t - L.seen > (game === 'ligasol' ? 30000 : 90000)) { bye(L); drop(L); }
    });
  }, 1000);
  function wake() {
    if (!role) return; if (rl) rl.kick(); if (role === 'host' && peer && peer.disconnected && !peer.destroyed) try { peer.reconnect(); } catch (e) { }
    links.forEach(ping); keepOn();
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) wake(); });
  window.addEventListener('online', wake); window.addEventListener('pageshow', function (e) { if (e.persisted) wake(); });
  window.addEventListener('pagehide', function () { links.forEach(bye); });
  function bye(L) { if (L.dc && L.dc.open) try { L.dc.send({ __bye: 1 }); } catch (e) { } if (L.v2 && rl) rl.send({ to: L.id, from: me, d: { __bye: 1 } }); }
  // Bildschirm anlassen, solange man wartet oder spielt
  function keepOn() { try { if (role && !lock && !document.hidden && navigator.wakeLock) { lock = 1; navigator.wakeLock.request('screen').then(function (l) { if (!role) { l.release(); lock = null; return; } lock = l; l.addEventListener('release', function () { if (lock === l) lock = null; }); }, function () { lock = null; }); } } catch (e) { lock = null; } }

  // ---------- Gastgeber: Raum anlegen. cb(code), sobald der Raum erreichbar ist, fail() wenn gar nichts geht ----------
  function host(g, cb, mx, fail, fixed) {   // fixed: einen früheren Raumcode wieder öffnen (Liga fortsetzen)
    leave(); game = g; role = 'host'; me = 'h'; max = mx || 1; code = clean(fixed) || rnd(5); var s = sess, told = false; status('connecting'); keepOn();
    function ready() { if (told || s !== sess) return; told = true; status('waiting', code); if (cb) cb(code); }
    function enter(id, v2) {   // neuer Mitspieler oder ein bekannter auf einem zweiten Weg
      var L = find(id); if (L) return L; if (links.length >= max) return null;
      L = mk(id, v2); links.push(L); return L;
    }
    rl = relay('realtime:iw-' + g + '-' + code, function (m) {
      if (s !== sess || !m || m.to !== 'h' || !m.from) return;
      if (m.k === 'join') { var had = find(m.from), L = enter(m.from, true); rl.send({ to: m.from, from: 'h', k: L ? 'ok' : 'full' }); if (L) { L.v2 = true; L.seen = now(); if (!had) fire('join', L); } return; }
      var K = find(m.from); if (K) recv(K, m.d, false); else if (m.d && !m.d.__bye) rl.send({ to: m.from, from: 'h', d: { __bye: 1 } });
    }, ready);
    (function open() {
      if (s !== sess || typeof Peer === 'undefined') return; var p = peer = new Peer(pid(code), cfg());
      p.on('open', ready);
      p.on('connection', function (c) {
        c.on('open', function () {
          if (s !== sess) { c.close(); return; }
          var md = c.metadata || {}, id = md.g || 'p' + c.connectionId, had = find(id), L = enter(id, md.v >= 2);
          if (!L) { c.send({ t: 'full' }); setTimeout(function () { c.close(); }, 300); return; }
          attach(L, c); if (!had) fire('join', L);
        });
      });
      p.on('error', function (e) {
        if (s !== sess || p !== peer) return;
        if (e.type === 'unavailable-id' && !told && !fixed) { host(g, cb, mx, fail); return; }
        if (p.destroyed) setTimeout(function () { if (p === peer) open(); }, 5000);
      });
      p.on('disconnected', function () { setTimeout(function () { if (s === sess && p === peer && p.disconnected && !p.destroyed) try { p.reconnect(); } catch (x) { } }, 2500); });
    })();
    setTimeout(function () { if (s !== sess || told) return; leave(); status('error', 'network'); if (fail) fail('network'); }, 15000);
  }
  // ---------- Mitspieler: einem Raum beitreten. cb(ok, grund) ----------
  function join(g, c, cb) {
    leave(); game = g; role = 'guest'; code = clean(c); me = 'g' + rnd(8); keepOn();
    var s = sess, t0 = now(), done = false, noDirect = false, seenHost = false, net = false; status('connecting');
    function fin(ok, why) { if (done || s !== sess) return; done = true; clearInterval(iv); if (ok) status('connected', code); else { leave(); status('error', why); } if (cb) cb(ok, why); }
    function link() { var L = find('h'); if (!L) { L = mk('h', false); links.push(L); } return L; }
    rl = relay('realtime:iw-' + g + '-' + code, function (m) {
      if (s !== sess || !m || m.to !== me) return; net = true;
      if (m.from && m.from !== 'h') { var P = find(m.from); if (P && P.peer) recv(P, m.d, false); return; }   // ein Mitspieler, nicht der Gastgeber
      if (m.k === 'ok') { if (done && !find('h')) return; var L = link(); L.v2 = true; L.seen = now(); fin(true); return; }
      if (m.k === 'full') { fin(false, 'full'); return; }
      var H = find('h'); if (H) recv(H, m.d, false);
    }, function () { net = true; });
    function dial() {
      if (s !== sess || done || !peer || peer.destroyed || peer.disconnected) return;
      var cn = peer.connect(pid(code), { reliable: true, serialization: 'json', metadata: { v: VERS, g: me } }), gone = false; if (!cn) return;
      cn.on('open', function () { if (s !== sess || (done && !find('h'))) { cn.close(); return; } attach(link(), cn); fin(true); });
      cn.on('error', function () { });
      setTimeout(function () { if (!noDirect) seenHost = true; }, 8000);
    }
    if (typeof Peer !== 'undefined') {
      peer = new Peer(cfg());
      peer.on('open', function () { net = true; dial(); });
      peer.on('error', function () { noDirect = true; if (s === sess && !done) setTimeout(dial, 2000); });
    } else noDirect = true;
    // Der direkte Weg bekommt etwas Vorsprung, danach klopft der Gast auch beim Vermittler an
    var iv = setInterval(function () {
      if (s !== sess) { clearInterval(iv); return; } var t = now() - t0;
      if (t > 2500 || noDirect) rl.send({ to: 'h', from: me, k: 'join' });
      if (t > (seenHost ? 22000 : 13000)) fin(false, !net ? 'network' : seenHost ? 'timeout' : 'notfound');
    }, 600);
  }
  function send(d, only) { (only ? [only] : links.filter(function (L) { return !L.peer; })).forEach(function (L) { if (L.open) post(L, d); }); }
  // Liga: Mitspieler im selben Raum schicken sich Spieldaten über den Vermittler direkt, ohne Umweg über den Gastgeber.
  // Beide Seiten legen die Leitung an, sobald der Gastgeber den Mitspieler meldet. Sie endet erst, wenn er sie abmeldet.
  function mate(id) { var L = find(id); if (!L && role === 'guest' && id && id !== me && id !== 'h') { L = mk(id, true); L.peer = true; links.push(L); } return L || null; }
  function unmate(id) { var L = find(id); if (!L || !L.peer) return; L.open = false; clearTimeout(L.ackT); links.splice(links.indexOf(L), 1); }
  function leave() {
    sess++; var p = peer, r = rl, ls = links; ls.forEach(bye); ls.forEach(function (L) { L.open = false; clearTimeout(L.ackT); }); links = []; peer = null; rl = null; role = ''; code = '';
    setTimeout(function () { ls.forEach(function (L) { if (L.dc) try { L.dc.close(); } catch (e) { } }); if (p) try { p.destroy(); } catch (e) { } if (r) r.close(); }, ls.length ? 250 : 0);
    if (lock && lock.release) try { lock.release(); } catch (e) { } lock = null;
  }
  function link(c) { var u = location.href.split('#')[0].split('?')[0]; if (!/^https?:/.test(u) && WEB[game]) u = 'https://spiele.inspiroware.com/play/' + WEB[game] + '/'; var q = new URLSearchParams(location.search), p = q.get('peer'); return u + '?join=' + (c || code) + (p ? '&peer=' + p : ''); }
  var WEB = { ligasol: 'liga-sol', inselbaron: 'inselbaron', schach: 'schach', kurven: 'kurvenjaeger', golf: 'golf-sol' };   // aus den Apps geht der Link auf die Browser-Version
  function joinParam() { try { return new URLSearchParams(location.search).get('join'); } catch (e) { return null; } }
  function share(c, title) {
    var url = link(c);
    if (navigator.share) { navigator.share({ title: title || 'Spiel mit mir', url: url }).catch(function () { }); return 'share'; }
    try { navigator.clipboard.writeText(url); return 'copied'; } catch (e) { return 'none'; }
  }
  function on(k, f) { handlers[k].push(f); }
  function off(k) { handlers[k] = []; }
  return { host: host, join: join, send: send, leave: leave, on: on, off: off, link: link, share: share, joinParam: joinParam, clean: clean, mate: mate, unmate: unmate, modeOf: function (L) { return direct(L) ? 'direct' : 'relay'; },
    get role() { return role; }, get code() { return code; }, get count() { return links.filter(function (L) { return !L.peer; }).length; }, get rtt() { return links[0] && links[0].rtt || 0; }, get mode() { return !links[0] ? '' : direct(links[0]) ? 'direct' : 'relay'; }, conns: function () { return links.slice(); } };
})();


// ===================================================================
// net.js : Online-Runde. Wer den Raum öffnet, bekommt einen Code, die anderen geben ihn ein. Die Verbindung selbst macht
// leitung.js: direkt von Gerät zu Gerät, sonst über den Vermittler. Jeder verschickt nur seinen eigenen, vollständigen
// Stand (Bahn, Schläge, Balllage, letzter Schlag), der Gastgeber reicht ihn an den Dritten weiter. Nichts wird gespeichert.
// ===================================================================
const Net = (() => {
  const newId = () => Math.random().toString(36).slice(2, 10), GAME = 'golf';
  const ss = { get(k) { try { return sessionStorage.getItem('golfsol.' + k); } catch (e) { return null; } }, set(k, v) { try { v === null ? sessionStorage.removeItem('golfsol.' + k) : sessionStorage.setItem('golfsol.' + k, v); } catch (e) { /* ohne Speicher weiter */ } } };
  let cid = ss.get('cid'); if (!cid) { cid = newId(); ss.set('cid', cid); }
  let state = 'idle', msg = '', code = '', host = false, peers = [], gen = 0, tries = 0, dirty = false, was = false;
  const mine = { v: 2, c: cid, q: Date.now() }, subs = [], seen = new Map(), left = new Set();
  const fire = () => { for (const f of subs) { try { f(); } catch (e) { /* Anzeige darf den Abgleich nicht stören */ } } };
  const clean = p => p && typeof p === 'object' && typeof p.c === 'string' && p.c.length < 20 && isFinite(p.q) && JSON.stringify(p).length < 6000;
  const go = (s, m) => { state = s; msg = m || ''; fire(); };
  function refresh() { const now = Date.now(); let ch = false; for (const [k, v] of seen) if (now - v.t > 14000) { seen.delete(k); ch = true; } peers = [{ me: true, p: mine }].concat([...seen.values()].slice(0, 7).map(v => ({ me: false, p: v.p }))); return ch; }
  const post = kind => { dirty = false; if (state === 'ok') { mine.q = Math.max(Date.now(), mine.q + 1); Leitung.send({ t: kind, p: mine }); } };
  // Stand eines Mitspielers. "s" kommt sicher an, "z" ist das regelmäßige Lebenszeichen. Älteres überschreibt nie Neueres.
  Leitung.on('msg', (d, L) => {
    if (d.t === 'full') { stop(Lg('Der Raum ist schon voll.')); return; }
    if ((d.t !== 's' && d.t !== 'z') || !clean(d.p) || d.p.c === cid) return; const p = d.p, old = seen.get(p.c); if (!old && seen.size > 6) return;
    if (host) { L.cid = p.c; for (const o of Leitung.conns()) if (o !== L) Leitung.send({ t: d.t, p }, o); }
    if (old && old.p.q > p.q) { old.t = Date.now(); return; }
    seen.set(p.c, { p, t: Date.now() }); refresh(); if (d.t === 's' || !old) fire();
  });
  Leitung.on('join', L => { if (!host) return; Leitung.send({ t: 's', p: mine }, L); for (const v of seen.values()) Leitung.send({ t: 's', p: v.p }, L); });
  Leitung.on('leave', L => { if (host) { if (L.cid && !Leitung.conns().some(o => o.cid === L.cid)) { seen.delete(L.cid); refresh(); fire(); } } else if (code && state === 'ok') again(Lg('Verbindung zum Gastgeber unterbrochen, neuer Versuch läuft.')); });
  function stop(m) { gen++; Leitung.leave(); code = ''; host = false; seen.clear(); peers = []; ss.set('room', null); go(m ? 'err' : 'idle', m); }
  function again(m) { const g = gen; if (++tries > 6) { stop(Lg('Der Gastgeber ist nicht mehr erreichbar.')); return; } msg = m; fire(); setTimeout(() => { if (g === gen && code) connect(); }, 2500); }
  function connect() {
    const g = ++gen; if (state !== 'ok') go('wait', host ? Lg('Raum wird geöffnet.') : Lg('Raum {0} wird gesucht.', code));
    if (host) Leitung.host(GAME, c => { if (g !== gen) return; code = c; ss.set('room', JSON.stringify({ code, host, inv: Leitung.clean(new URLSearchParams(location.search).get('raum')) })); refresh(); go('ok'); post('s'); }, 5, () => { if (g === gen) stop(Lg('Keine Verbindung. Bitte die Internetverbindung prüfen.')); }, code || undefined);
    else Leitung.join(GAME, code, (ok, why) => { if (g !== gen) return;
      if (ok) { tries = 0; was = true; ss.set('room', JSON.stringify({ code, host })); refresh(); go('ok'); post('s'); return; }
      if (was && why !== 'full') { again(Lg('Verbindung zum Gastgeber unterbrochen, neuer Versuch läuft.')); return; }
      stop(why === 'full' ? Lg('Der Raum ist schon voll.') : why === 'network' ? Lg('Keine Verbindung. Bitte die Internetverbindung prüfen.') : why === 'timeout' ? Lg('Der Gastgeber wurde gefunden, aber die Verbindung klappt nicht. Bitte noch einmal versuchen.') : Lg('Raum nicht gefunden. Stimmt der Code, und hat der Gastgeber das Spiel offen?')); });
  }
  function start(c, isHost) { code = c; host = isHost; tries = 0; was = false; seen.clear(); state = 'wait'; connect(); }
  function create() { start('', true); }
  function join(c) { c = Leitung.clean(c); if (c.length !== 5) { go('err', Lg('Der Code hat fünf Zeichen.')); return; } start(c, false); }
  // nach einem Neuladen in denselben Raum zurück
  function init() { if (state !== 'idle' || code) return; const q = new URLSearchParams(location.search), inv = q.get('raum') || q.get('join'); let r = null; try { r = JSON.parse(ss.get('room') || 'null'); } catch (e) { /* egal */ } const iv = Leitung.clean(inv); if (r && r.code && (!iv || iv === r.code || (r.host && iv === r.inv))) { start(r.code, !!r.host); was = !r.host; } else if (iv) join(iv); }
  function set(patch) { for (const k in patch) { if (patch[k] === null) delete mine[k]; else mine[k] = patch[k]; } const i = peers.findIndex(q => q.me); if (i >= 0) peers[i] = { me: true, p: mine }; if (!dirty) { dirty = true; Promise.resolve().then(() => post('s')); } }
  setInterval(() => { if (state === 'ok') { post('z'); if (refresh()) fire(); } }, 3000);
  return { cid, init, create, join, leave: () => stop(''), set, left, get state() { return state; }, get msg() { return msg; }, get code() { return code; }, get host() { return host; }, get mine() { return mine; }, get weg() { return Leitung.conns().map(Leitung.modeOf).join(','); }, peers: () => peers, onChange: f => subs.push(f), newId };
})();

// ===================================================================
// swing.js : Schwung von Hand. Am Ball oder im Schwungfeld anfassen, nach unten ziehen = ausholen,
// dann nach oben durchziehen = schlagen. Weg nach hinten = Stärke, gerader Weg = gerader Ball, Tempo = sauberer Treffer.
// ===================================================================
const DRAGZ = { leicht: 8, normal: 5, profi: 3.2 }; // so viele Grad darf der Durchschwung abweichen
const drag3 = () => cfg.swing !== 'bogen';
// Weg für volle Stärke: höchstens so lang, wie unter dem Startpunkt noch Platz bis zum Fensterrand ist
const swFit = y => clamp(Math.min(window.innerHeight * 0.36, (window.innerHeight - y - 6) / 1.16), 84, 330);
const swSpan = () => (G && G.sw ? G.sw.span : 200);
const Sw = {
  // Neigung der Ziellinie im Bild (Grad, rechts positiv), wenn direkt am Ball geschwungen wird
  lean() { const b = cur().ball, d = 3, p = R.toScreen(b.x, b.y, b.z), q = R.toScreen(b.x + Math.sin(G.aim) * d, b.y, b.z - Math.cos(G.aim) * d); return p.vis && q.vis && p.y - q.y > 8 ? clamp(Math.atan2(q.x - p.x, p.y - q.y) / DEG, -14, 14) : 0; },
  start(e, atBall) {
    if (!G) return false; if (G.phase === 'intro') { introEnd(); return false; } if (G.phase !== 'aim') return false;
    if (G.view === 'top') { G.view = 'aim'; $('b-view').textContent = Lg('Übersicht'); }
    G.sw = { lean: atBall ? Sw.lean() : 0, span: swFit(e.clientY), x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, p: 0, max: 0, xMax: e.clientX, tMax: e.timeStamp, lock: false, h: [[e.clientX, e.clientY, e.timeStamp]], tick: 0 };
    G.phase = 'swing'; $('hud').classList.add('swinging'); hint(); Sw.draw(); return true;
  },
  move(e) {
    const s = G && G.sw; if (!s || G.phase !== 'swing') return; const list = e.getCoalescedEvents ? e.getCoalescedEvents() : []; for (const q of list.length ? list : [e]) { Sw.pt(q.clientX, q.clientY, q.timeStamp); if (!G || G.phase !== 'swing') return; } Sw.draw();
  },
  pt(x, y, t) {
    const s = G.sw, span = swSpan(), d = (y - s.y0) / span; let pv = s.h[s.h.length - 1]; if (!s.lock && t - pv[2] > 50) { pv = [pv[0], pv[1], t - 14]; s.h.push(pv); s.tMax = t - 14; } // Pause am höchsten Punkt: der Durchschwung beginnt erst jetzt
    s.x = x; s.y = y; s.h.push([x, y, t]); if (s.h.length > 90) s.h.shift();
    let i = s.h.length - 1; while (i > 0 && t - s.h[i][2] < 45) i--; const q = s.h[i], v = (q[1] - y) / Math.max(1, t - q[2]) / span * 1000; // Vorwärtstempo in Schwunglängen je Sekunde
    if (!s.lock) {
      if (d >= s.max) { s.max = d; s.xMax = x; s.tMax = t; }
      else if (s.max - d > Math.min(0.03, s.max * 0.4) && s.max > 0.03 && (v > 1.1 || (s.max - d) / Math.max(1, t - s.tMax) * 1000 > 1.1)) { s.lock = true; s.p = clamp(s.max, 0.03, U_MAX); s.xTop = s.xMax; s.yTop = s.y0 + s.max * span; s.tTop = s.tMax; Snd.fx('whoosh', s.p); }
      else if (t - s.tMax > 130) { s.max = Math.max(d, 0); s.xMax = x; s.tMax = t - 60; } // langsam zurück = Stärke verringern
      if (!s.lock) { const op = s.p; s.p = clamp(d, 0, U_MAX); const mk = G.pinU; if (mk > 0.05 && (op - mk) * (s.p - mk) < 0) Snd.fx('click'); }
      return;
    }
    if (t - s.tTop > 1500) { s.lock = false; s.max = Math.max(d, 0); s.xMax = x; s.tMax = t; return; }
    if (d <= 0) { const k = (pv[1] - s.y0) / Math.max(1e-6, pv[1] - y); Sw.hit(lerp(pv[0], x, clamp(k, 0, 1)), lerp(pv[2], t, clamp(k, 0, 1))); }
  },
  end(e) {
    const s = G && G.sw; if (!s || G.phase !== 'swing') return;
    if (s.lock) { const d = (s.y - s.y0) / swSpan(); if (d < s.p * 0.6) { Sw.hit(s.x, e.timeStamp || performance.now()); return; } }
    Sw.cancel();
  },
  cancel() { if (!G || G.phase !== 'swing') return; G.phase = 'aim'; G.sw = null; $('hud').classList.remove('swinging'); updateAim(); hint(); Sw.draw(); },
  hit(x, t) {
    const s = G.sw, dx = x - s.xTop, dy = Math.max(s.yTop - s.y0, 80), raw = Math.atan2(dx, dy) / DEG, ln = s.lean || 0, deg = raw - clamp(raw, Math.min(0, ln), Math.max(0, ln)), z = DRAGZ[cfg.diff] || 5, a = Math.abs(deg), sg = deg >= 0 ? 1 : -1, ms = Math.max(1, t - s.tTop);
    let e = a <= z ? deg / z * 0.22 : sg * (0.22 + 0.78 * Math.min((a - z) / (24 - z), 1)); let p = s.p, tempo = '', loss = 1; const slow = 420 + 200 * p;
    if (!G.club.putter && ms > slow) { loss = lerp(1, 0.82, clamp((ms - slow) / 500, 0, 1)); tempo = 'zu zögerlich'; } else if (!G.club.putter && ms < 45) { e = clamp(e * 1.25, -1, 1); tempo = 'sehr hastig'; }
    G.meter.p = p; G.last = { deg, tempo, p, e }; G.sw = null; $('hud').classList.remove('swinging'); Club.follow = 0.001; Club.fp0 = p; hit(e, a / z, { loss, deg, tempo }); Sw.draw();
  },
  // Schwungfeld zeichnen: Bahn nach unten, Marke für die Fahne, Punkt unter dem Finger, letzte Schlaglinie
  draw() {
    if (!G) return; const s = G.sw, on = G.phase === 'swing' && s, L = 92, y0 = 30, p = on ? s.p : 0, sc = L / swSpan(), px = on ? clamp((s.x - s.x0) * sc, -80, 80) : 0, py = on ? clamp((s.y - s.y0) * sc, -24, L * 1.14) : 0;
    $('pd-fill').setAttribute('height', Math.max(0, L * p)); $('pd-dot').setAttribute('cx', 100 + px); $('pd-dot').setAttribute('cy', y0 + py); $('pd-dot').style.opacity = on ? 1 : 0;
    const mk = $('pd-pin'); if (G.mode !== 'mini' && G.pinU > 0.02 && G.pinU <= U_MAX) { mk.style.display = ''; mk.setAttribute('transform', `translate(0 ${y0 + L * G.pinU})`); } else mk.style.display = 'none';
    const tr = $('pd-tr'), z = DRAGZ[cfg.diff] || 5; if (on) tr.setAttribute('d', s.h.map((q, i) => (i ? 'L' : 'M') + (100 + clamp((q[0] - s.x0) * sc, -90, 90)).toFixed(1) + ' ' + (y0 + clamp((q[1] - s.y0) * sc, -26, L * 1.14)).toFixed(1)).join('')); else if (G.last && G.phase !== 'aim') { const w = Math.tan(clamp(G.last.deg, -40, 40) * DEG); tr.setAttribute('d', `M${100 - w * L * G.last.p} ${y0 + L * G.last.p} L${100 + w * 24} ${y0 - 24}`); } else tr.setAttribute('d', '');
    const zw = Math.tan(z * DEG); $('pd-zone').setAttribute('d', `M100 ${y0 + L} L${100 - zw * (L + 26) - 3} ${y0 - 26} L${100 + zw * (L + 26) + 3} ${y0 - 26} Z`);
    let v = '', w = ''; if (on) { const c = G.club; v = c.putter && G.mode !== 'mini' ? fmt(p * G.puttMax, 1) + ' m' : fmt(p * 100 * (c.putter ? 1 : G.range)) + ' %'; if (!c.putter && G.carry) w = Lg('Flug {0} m', fmt(G.carry)); }
    $('pd-val').textContent = v; $('pd-sub').textContent = w;
  }
};
// Treffpunkt am Ball: seitlich = Kurve, hoch oder tief = flacher oder höher
function shape(pe) {
  const c = G.club, q = G.shape || { x: 0, y: 0 }; const l = clamp(c.launch * (1 + 0.32 * q.y) + 2.4 * q.y, 4, 58), sp = clubSpin(c, pe) * (1 + 0.38 * q.y);
  return { v: clubSpeed(c, pe) * (1 - 0.03 * Math.abs(q.x) - 0.03 * Math.max(0, q.y)), l, s: Math.max(900, sp), ti: q.x * 13 * DEG };
}
function shapeDraw() { const q = (G && G.shape) || { x: 0, y: 0 }; $('sh-dot').setAttribute('cx', q.x * 15); $('sh-dot').setAttribute('cy', q.y * 15); const t = []; if (q.y > 0.25) t.push(Lg('hoch')); if (q.y < -0.25) t.push(Lg('flach')); if (q.x > 0.2) t.push(Lg('Rechtskurve')); if (q.x < -0.2) t.push(Lg('Linkskurve ')); $('sh-txt').textContent = t.length ? t.join(', ') : Lg('gerade'); }
// Vorschau des Rollwegs: Gefälle und Banden werden mitgerechnet
function rollPath(v, tMax) { const b0 = cur().ball, b = newBall(), W = G.world, pts = [b0.x, b0.y + 0.012, b0.z], h = 1 / 240; b.x = b0.x; b.y = b0.y; b.z = b0.z; b.safe = { x: b.x, z: b.z }; launchPutt(b, G.aim, v); let n = 0; for (let t = 0; t < tMax; t += h) { stepBall(b, W, h, null, G.t + t); if (b.ev) b.ev.length = 0; if (++n % 9 === 0) pts.push(b.x, b.y + 0.012, b.z); if (b.mode !== 'roll' && b.mode !== 'fly') break; if (pts.length > 700) break; } pts.push(b.x, b.y + 0.012, b.z); return { pts, b }; }

// ===================================================================
// game.js : Spielablauf, Bedienung, Anzeigen, Menü
// ===================================================================
const $ = id => document.getElementById(id);
const DIFF = {
  leicht: { zone: 0.085, disp: 0.55, wind: 0.6, t: 1.6, help: 2 },
  normal: { zone: 0.06, disp: 1, wind: 1, t: 1.3, help: 1 },
  profi: { zone: 0.042, disp: 1.3, wind: 1.15, t: 1.1, help: 0 }
};
const COLORS = ['#ffffff', '#ffd84a', '#ff8a4c'];
const ALL = CLUBS.map(c => c.id);
const CLUBSETS = { course: ALL, pitch: ['PW', 'GW', 'SW', 'LW', 'CH', 'PT'], mini: ['PT'], range: ALL.filter(i => i !== 'PT') };
const RANGES = [[1, 'Voller Schwung'], [0.5, 'Halber Schwung'], [0.25, 'Kurzer Schwung']];
const MODE_INFO = {
  course: 'Zählspiel über die Bahnen des gewählten Platzes. Wer am weitesten von der Fahne liegt, schlägt zuerst.',
  range: 'Alle Schläger, beliebig viele Bälle. Nach jedem Schlag siehst du Flugweite, Gesamtweite, Abweichung und Höhe.',
  pitch: COURSES.pitch.info, mini: MINI.info
};
const fmt = (v, d) => v.toLocaleString(LOCALE[LANG], { maximumFractionDigits: d === undefined ? 0 : d, minimumFractionDigits: 0 });
const U_MIN = -0.128, U_MAX = 1.15;

let cfg = { mode: 'course', course: 'bandama', holes: '18', start: 1, n: 1, names: ['Spieler 1', 'Spieler 2', 'Spieler 3'], diff: 'normal', q: (window.innerWidth < 800 || 'ontouchstart' in window) ? 'mittel' : 'hoch', music: true, nature: true, swing: 'zug', fig: ['g1', 'g2', 'g3'] };
try { Object.assign(cfg, JSON.parse(localStorage.getItem('golfsol.cfg') || '{}')); } catch (e) { /* ohne Speicher weiter */ }
const saveCfg = () => { try { localStorage.setItem('golfsol.cfg', JSON.stringify(cfg)); } catch (e) { /* egal */ } };

let G = null;          // laufende Runde
let demo = null;       // Kamerafahrt hinter dem Menü
const fps = { t: 14, n: 0 };
let lastT = 0, acc = 0, mapT = 0, toastT = 0;
const D = () => DIFF[cfg.diff] || DIFF.normal;
const cur = () => G.players[G.active];

// ---------- Anzeige: Sonnenbogen ----------
const gaugeA = u => Math.PI - clamp(u, U_MIN, U_MAX) / U_MAX * Math.PI;
const gaugeXY = (u, r) => { const a = gaugeA(u); return [100 + (r || 84) * Math.cos(a), 96 - (r || 84) * Math.sin(a)]; };
const arcPath = (u0, u1) => { const a = gaugeXY(u0), b = gaugeXY(u1); return `M${a[0].toFixed(2)} ${a[1].toFixed(2)} A84 84 0 0 1 ${b[0].toFixed(2)} ${b[1].toFixed(2)}`; };
function gaugeStatic() {
  $('g-track').setAttribute('d', arcPath(U_MIN, U_MAX)); $('g-over').setAttribute('d', arcPath(1, U_MAX));
  const z = D().zone; $('g-zone').setAttribute('d', arcPath(-z, z));
  let t = ''; for (const u of [0.25, 0.5, 0.75, 1]) { const a = gaugeXY(u, 76), b = gaugeXY(u, 92); t += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`; }
  $('g-ticks').innerHTML = t;
}
function gaugeDraw() {
  const m = G.meter, s = gaugeXY(m.u); $('g-sun').setAttribute('cx', s[0]); $('g-sun').setAttribute('cy', s[1]);
  const pu = G.phase === 'power' ? m.u : m.p; $('g-fill').setAttribute('d', pu > 0.005 ? arcPath(0, pu) : '');
  const st = $('g-set'); if (G.phase === 'acc' || G.phase === 'fly' || G.phase === 'settle') { const p = gaugeXY(m.p); st.setAttribute('cx', p[0]); st.setAttribute('cy', p[1]); st.style.display = ''; } else st.style.display = 'none';
  const pin = $('g-pin');
  if (G.mode !== 'mini' && G.pinU > 0 && G.pinU <= U_MAX) { const a = gaugeXY(G.pinU, 72), b = gaugeXY(G.pinU, 96); pin.setAttribute('x1', a[0]); pin.setAttribute('y1', a[1]); pin.setAttribute('x2', b[0]); pin.setAttribute('y2', b[1]); pin.style.display = ''; } else pin.style.display = 'none';
  let v = '';
  if (G.phase === 'power' || G.phase === 'acc') { const p = G.phase === 'power' ? m.u : m.p; v = G.club.putter && G.mode !== 'mini' ? fmt(p * G.puttMax, 1) + ' m' : fmt(p * 100 * (G.club.putter ? 1 : G.range)) + ' %'; }
  $('g-val').textContent = v;
}

// ---------- Meldungen ----------
function toast(txt, sub, dur) { const t = $('toast'); t.innerHTML = ''; t.append(txt); if (sub) { const s = document.createElement('small'); s.textContent = sub; t.append(s); } t.classList.add('on'); toastT = dur || 2.6; }

// ---------- Runde starten ----------
function holeList() {
  const total = cfg.mode === 'course' ? 18 : cfg.mode === 'pitch' ? 9 : cfg.mode === 'mini' ? 18 : 1, st = clamp((cfg.start | 0) - 1, 0, total - 1);
  if (cfg.mode === 'range') return [0];
  const h = cfg.holes, all = Array.from({ length: total }, (_, i) => i);
  if (h === 'f9') return all.slice(0, Math.min(9, total));
  if (h === 'b9') return total > 9 ? all.slice(9) : all;
  if (h === '3') return [0, 1, 2].map(i => (st + i) % total);
  if (h === '1') return [st];
  return all.slice(st).concat(all.slice(0, st));
}
// jede Figur nur einmal am Platz, damit man die Spieler unterscheiden kann
function figList(w, n) { const ids = Golfer.LIST.map(f => f.id), out = []; for (let i = 0; i < n; i++) { let f = ids.includes(w[i]) ? w[i] : ids[i]; if (out.includes(f)) f = ids.find(x => !out.includes(x)); out.push(f); } return out; }
function startRound(resume, net) {
  Snd.init(); Snd.setMusic(cfg.music); Snd.setNature(cfg.nature);
  const n = net ? net.roster.length : cfg.mode === 'range' ? 1 : Math.max(1, cfg.n);
  G = { mode: cfg.mode, courseId: cfg.mode === 'course' ? cfg.course : cfg.mode, list: holeList(), hi: 0, seed: (Math.random() * 1e6) | 0, players: [], active: 0, phase: 'load', t: 0, aim: 0, range: 1, rangeI: 0,
    meter: { u: 0, p: 0, hold: false, tDown: 0 }, view: 'aim', club: clubById('PT'), clubs: CLUBSETS[cfg.mode].map(clubById), rnd: mulberry32((Math.random() * 1e9) | 0), shots: 0, tPhase: 0 };
  const figs = figList(net ? net.figs || [] : cfg.fig, n); figs.forEach(f => Golfer.load(f).catch(() => { /* ohne Figur weiterspielen */ })); Golfer.st.pid = -1;
  for (let i = 0; i < n; i++) G.players.push({ name: (net ? String(net.names[i] || '').slice(0, 14) : cfg.names[i] || '').trim() || Lg('Spieler {0}', i + 1), color: COLORS[i], fig: figs[i], scores: [], strokes: 0, holed: false, started: false, ball: newBall(), prev: null });
  if (net) { G.seed = net.seed; G.net = { g: net, me: net.roster.indexOf(Net.cid), k: 0, seen: [], busy: false, ls: null, replay: -1 }; }
  if (resume) { G.list = resume.list; G.hi = resume.hi; G.seed = resume.seed; G.players.forEach((p, i) => { if (resume.players[i]) { p.name = resume.players[i].name; p.scores = resume.players[i].scores.slice(0, G.hi); } }); }
  demo = null; $('menu').hidden = true; $('card').hidden = true; $('pause').hidden = true;
  R.setQuality(cfg.q); gaugeStatic();
  loadHole();
}
function loadHole() {
  G.phase = 'load'; $('hud').hidden = true; $('pin').hidden = true; $('shot').hidden = true;
  const idx = G.list[G.hi], label = G.mode === 'mini' ? Lg('Bahn {0}: {1}', idx + 1, Lg(MINI.lanes[idx].n)) : G.mode === 'range' ? Lg('Driving Range') : Lg('Loch {0}', idx + 1);
  $('load-txt').textContent = label; $('loading').hidden = false;
  const gRun = G; setTimeout(async () => {
    try { if (G.mode === 'mini') await A3.mini(); await A3.plants(Veg.names(G.mode === 'mini' ? 'mini' : COURSES[G.courseId].theme)); await Promise.all(G.players.map(p => Golfer.load(p.fig).catch(() => null))); } catch (e) { $('load-txt').textContent = Lg('Bilder konnten nicht geladen werden'); return; }
    if (G !== gRun) return;
    const W = G.world = G.mode === 'mini' ? buildLane(idx) : buildHole(COURSES[G.courseId], idx, G.seed);
    R.load(W);
    G.wind = null;
    if (G.mode !== 'mini') {
      const c = W.course, r = mulberry32(G.seed * 31 + idx * 7 + 3); let sp = lerp(c.wind[0], c.wind[1], r()) * D().wind, dir = r() * 6.283;
      if (W.def.head) { dir = W.green.h + Math.PI + (r() - 0.5) * 0.7; sp = Math.max(sp, c.wind[1] * 0.7 * D().wind); }
      G.wind = { speed: sp, dir, x: Math.sin(dir) * sp, z: -Math.cos(dir) * sp };
    }
    Snd.setScene(G.mode === 'mini' ? 'park' : W.theme, G.wind ? G.wind.speed : 1);
    G.players.forEach((p, i) => {
      p.strokes = 0; p.holed = false; p.started = false; const b = p.ball = newBall();
      b.x = G.mode === 'mini' ? 0 : (i - (G.players.length - 1) / 2) * 0.6; b.z = 0; b.y = W.heightAt(b.x, b.z) + BALL_R; b.safe = { x: b.x, z: b.z };
    });
    G.active = G.net ? G.net.me : 0; G.view = 'aim'; $('b-view').textContent = Lg('Übersicht');
    if (G.net) { G.net.busy = false; G.net.ls = null; G.net.replay = -1; netRestore(); netPublish(); }
    $('loading').hidden = true; $('hud').hidden = false;
    $('map').style.display = R.mapCanvas ? '' : 'none'; $('wind').style.display = G.wind ? '' : 'none'; $('b-card').style.display = G.mode === 'range' ? 'none' : '';
    hudHole(); if (G.net) netNext(true); else beginTurn(true);
    // Kurzer Überflug vom Grün zurück zum Abschlag
    if (W.hole && G.mode !== 'mini') {
      const h = W.hole; R.cam.pos.set(h.x + 22, h.y + 30, h.z + 34); R.cam.tgt.set(h.x, h.y, h.z);
      R.cam.kp = 0.95; R.cam.kt = 1.3; G.phase = 'intro'; G.tPhase = 0; hint();
    }
  }, 60);
}
function hudHole() {
  const W = G.world, idx = G.list[G.hi];
  if (G.mode === 'mini') { $('h-title').textContent = Lg('Bahn {0} von 18 · Par {1}', idx + 1, W.par); $('h-name').textContent = Lg(W.name); }
  else if (G.mode === 'range') { $('h-title').textContent = Lg('Driving Range'); $('h-name').textContent = Lg('Übungswiese'); }
  else { $('h-title').textContent = Lg('Loch {0} · Par {1} · {2} m', idx + 1, W.par, W.L); $('h-name').textContent = W.course.name + (W.name ? ' · ' + W.name : ''); }
  hudPlayers();
}
const parSoFar = p => p.scores.reduce((a, s, i) => a + (s === undefined ? 0 : s - parOf(G.list[i])), 0);
const parOf = idx => (G.mode === 'mini' ? MINI.lanes[idx].par : COURSES[G.courseId].holes[idx].p);
const rel = v => (v === 0 ? Lg('Par') : v > 0 ? '+' + v : String(v));
function hudPlayers() {
  const ul = $('players'); ul.innerHTML = '';
  if (G.mode === 'range') { const li = document.createElement('li'); li.className = 'on'; li.innerHTML = '<i style="background:#fff"></i><span></span><span></span><span class="tot"></span>'; li.children[1].textContent = Lg('Ball {0}', G.shots + 1); ul.append(li); return; }
  G.players.forEach((p, i) => {
    const li = document.createElement('li'); if (i === G.active && !p.holed) li.className = 'on';
    const dot = document.createElement('i'); dot.style.background = p.color;
    const nm = document.createElement('span'); nm.textContent = p.name;
    const st = document.createElement('span'); st.textContent = p.away ? Lg('nicht da') : p.other ? Lg('andere Bahn') : p.holed ? p.strokes + ' ✓' : p.strokes ? Lg('Schlag {0}', p.strokes + 1) : Lg('Abschlag  ');
    if (G.net && i === G.net.me) nm.textContent = Lg('{0} (du)', p.name);
    const tot = document.createElement('span'); tot.className = 'tot num'; tot.textContent = rel(parSoFar(p));
    li.append(dot, nm, st, tot); ul.append(li);
  });
}

// ---------- Zug vorbereiten ----------
function distToPin(b) { const h = G.world.hole; return h ? Math.hypot(h.x - b.x, h.z - b.z) : 0; }
function autoClub() {
  const b = cur().ball, W = G.world, s = W.surfAt(b.x, b.z), d = distToPin(b), set = G.clubs;
  if (G.mode === 'mini') return clubById('PT');
  if (G.mode === 'range') return G.club && !G.club.putter ? G.club : clubById('I7');
  if (s === S.GREEN || (s === S.FRINGE && d < 14)) return clubById('PT');
  const good = s === S.FAIRWAY || s === S.FRINGE || s === S.SEMI || s === S.TEE;
  if (d < 30 && good && s !== S.TEE) return clubById('CH');
  const air = set.filter(c => !c.putter && c.id !== 'CH' && (c.id !== 'DR' || s === S.TEE));
  for (let i = air.length - 1; i >= 0; i--) if (air[i].carry * liePen(s, air[i]) >= d * 0.97) return air[i];
  if (s === S.DEEP || s === S.BUNKER || s === S.BEACH) return air.find(c => c.long <= 0) || air[0];
  if (s === S.ROUGH) return air.find(c => c.long <= 1) || air[0];
  return air[0];
}
function setClub(c, keepAim) {
  G.club = c; G.range = 1; G.rangeI = 0;
  const b = cur().ball, d = distToPin(b);
  G.pinU = 0;
  if (c.putter && G.mode !== 'mini') { G.puttMax = Math.max(3, Math.ceil(clamp(d * 1.5 + 1.5, 3, 45) * 2) / 2); G.pinU = d / G.puttMax; }
  else if (!c.putter && G.world.hole) { // Schwungbereich so wählen, dass die Fahne gut im Bogen liegt
    const need = d / (c.carry * liePen(G.world.surfAt(b.x, b.z), c));
    if (need < 0.22) G.rangeI = 2; else if (need < 0.45) G.rangeI = 1; G.range = RANGES[G.rangeI][0];
  }
  pinMark();
  if (!keepAim) defaultAim();
  hudClub(); updateAim(); camAim();
}
// Marke im Bogen: so viel Schwung trägt den Ball bis zur Fahne
function pinMark() {
  const c = G.club, b = cur().ball, W = G.world;
  if (c.putter || !W.hole) return;
  G.pinU = D().help ? distToPin(b) / (c.carry * liePen(W.surfAt(b.x, b.z), c) * G.range) : 0;
}
function defaultAim() {
  const b = cur().ball, W = G.world, c = G.club;
  if (!W.hole) { G.aim = 0; return; }
  let tx = W.hole.x, tz = W.hole.z;
  if (!c.putter && W.kind === 'golf') {
    const reach = c.carry * liePen(W.surfAt(b.x, b.z), c), d = distToPin(b);
    if (d > reach + 18) { const q = W.pathAt(Math.min(W.nearestS(b.x, b.z) + reach + 6, W.L)); tx = q.x; tz = q.z; }
  }
  if (W.kind === 'mini' && Math.hypot(b.x, b.z) < 0.05) { G.aim = 0; return; }
  G.aim = Math.atan2(tx - b.x, -(tz - b.z));
}
function beginTurn(snap) {
  const p = cur(), b = p.ball; p.started = true; b.mode = 'rest';
  G.phase = 'aim'; G.meter.u = 0; G.meter.p = 0; G.view = 'aim'; G.tilt = 0; G.sw = null; G.last = null; G.shape = { x: 0, y: 0 }; Club.follow = 0; shapeDraw(); $('b-view').textContent = Lg('Übersicht');
  R.cam.kp = 4; R.cam.kt = 7; R.trailReset();
  setClub(autoClub());
  if (snap) R.camSnap();
  hudPlayers(); gaugeDraw(); hint(); Sw.draw();
  if (G.players.length > 1 && G.mode !== 'range') toast(G.net ? Lg('Du bist dran') : Lg('{0} ist dran', p.name), clubName(G.club), 1.6);
}
function hint() {
  $('hud-swing').classList.toggle('zug', drag3() && G.phase !== 'power' && G.phase !== 'acc');
  const h = $('swing-hint'), b = $('b-swing');
  b.classList.toggle('live', G.phase === 'power' || G.phase === 'acc'); b.disabled = G.phase === 'wait' || G.phase === 'pre' || G.phase === 'watch' || G.phase === 'wsettle';
  if (b.disabled) { h.textContent = Lg('{0} spielt, du schaust zu', cur().name); b.textContent = Lg('Warten'); return; }
  if (drag3() && (G.phase === 'aim' || G.phase === 'swing')) { h.textContent = G.phase === 'swing' ? (G.sw && G.sw.lock ? '' : Lg('Jetzt zügig nach oben durchziehen')) : Lg('Ball anfassen und nach unten ziehen, oder hier'); }
  else if (G.phase === 'aim') { h.textContent = Lg('Halten, loslassen, dann am linken Ende treffen'); b.textContent = Lg('Schwung'); }
  else if (G.phase === 'power') { h.textContent = G.meter.hold ? Lg('Loslassen legt die Stärke fest') : Lg('Drücken legt die Stärke fest'); b.textContent = Lg('Stärke'); }
  else if (G.phase === 'acc') { h.textContent = Lg('Jetzt im hellen Feld treffen'); b.textContent = Lg('Treffen'); }
  else { h.textContent = ''; b.textContent = Lg('Schwung'); }
}
function hudClub() {
  const c = G.club, b = cur().ball, s = G.world.surfAt(b.x, b.z);
  const nm = $('club-name'); nm.textContent = clubName(c);
  const sub = document.createElement('span'); sub.id = 'club-carry';
  sub.textContent = c.putter ? (G.mode === 'mini' ? Lg('Minigolf') : Lg('Bogen bis {0} m', fmt(G.puttMax, 1))) : Lg(liePen(s, c) < 0.99 ? 'Flug {0} m aus dieser Lage' : 'Flug {0} m', fmt(c.carry * liePen(s, c) * G.range));
  nm.append(sub);
  const one = G.clubs.length < 2; $('b-club-prev').disabled = one; $('b-club-next').disabled = one;
  const br = $('b-range'); br.style.display = c.putter ? 'none' : ''; br.textContent = Lg(RANGES[G.rangeI][1]); $('shape').style.display = c.putter ? 'none' : ''; Sw.draw();
}
function hudInfo() {
  const b = cur().ball, W = G.world, s = W.surfAt(b.x, b.z);
  if (W.hole) {
    const d = distToPin(b); $('i-label').textContent = Lg('Zur Fahne'); $('i-dist').textContent = fmt(d, d < 20 ? 1 : 0) + ' m';
    const dh = W.hole.y - (b.y - BALL_R); $('i-elev').textContent = Math.abs(dh) < 0.15 ? Lg('Eben') : Lg(dh > 0 ? '{0} m bergauf' : '{0} m bergab', fmt(Math.abs(dh), 1));
  } else { $('i-label').textContent = Lg('Flugweite'); $('i-dist').textContent = G.carry ? fmt(G.carry) + ' m' : ''; $('i-elev').textContent = ''; }
  $('i-lie').textContent = Lg('Lage: {0}', Lg(SURF[s].name === 'Abschlag' ? 'Abschlag ' : SURF[s].name));
}
// Zielhilfe: Flugbogen ohne Wind (bei Leicht mit Wind), Landering und Bodenlinie
function updateAim() {
  if (!G || G.phase !== 'aim' && G.phase !== 'intro' && G.phase !== 'swing') return;
  const b = cur().ball, W = G.world, c = G.club, dx = Math.sin(G.aim), dz = -Math.cos(G.aim), gy = (x, z) => (W.groundY ? W.groundY(x, z) : W.heightAt(x, z)), sw = G.phase === 'swing', pw = sw ? Math.max(G.sw.p, 0.03) : 1, help = D().help;
  if (c.putter) {
    const mini = G.mode === 'mini', pts = []; let land = null;
    const v = mini ? (sw ? pw : 0.42) * 6.3 : puttSpeed((sw ? pw : clamp(G.pinU, 0.05, 1)) * G.puttMax);
    if (help === 2 || (help === 1 && mini)) { const q = rollPath(v, help === 2 ? 9 : 1.5); for (const e of q.pts) pts.push(e); if (sw && help === 2) land = { x: q.b.x, y: q.b.y - BALL_R, z: q.b.z }; }
    else { const len = mini ? 2.4 : sw ? pw * G.puttMax : G.puttMax; for (let i = 0; i <= 40; i++) { const t = i / 40 * len, x = b.x + dx * t, z = b.z + dz * t; pts.push(x, gy(x, z) + 0.02, z); } if (sw && help) land = { x: b.x + dx * len, y: gy(b.x + dx * len, b.z + dz * len), z: b.z + dz * len }; }
    R.showAim(null, pts, land); G.carry = null;
  } else {
    const pe = pw * G.range * liePen(W.surfAt(b.x, b.z), c), arc = help ? [] : null, sh = shape(pe);
    const r = simFlight(W, b.x, b.y, b.z, G.aim, sh.v, sh.l, sh.s, sh.ti, help === 2 ? G.wind : null, arc), pts = [];
    if (help) for (let i = 0; i <= 60; i++) { const t = i / 60, x = lerp(b.x, r.x, t), z = lerp(b.z, r.z, t); pts.push(x, gy(x, z) + 0.06, z); }
    R.showAim(arc, pts, help ? { x: r.x, y: r.y - BALL_R, z: r.z } : null); G.carry = r.carry; G.landPt = r;
  }
  if (!sw) hudInfo(); mapT = Math.min(mapT, 0.1);
}

// ---------- Kamera ----------
const tall_ = () => R.camera.aspect < 0.9;
function camAim() { // etwas rechts versetzt, damit der Golfer das Ziel nicht verdeckt
  if (G.view === 'top') return camTop();
  const b = cur().ball, mini = G.mode === 'mini', put = G.club.putter && !mini;
  const back = mini ? 3.1 : put ? 3.6 : 4.05, hgt = mini ? 2.25 : put ? 1.95 : 1.8, side = tall_() ? 0.12 : mini ? 0.36 : put ? 0.32 : 0.2, ahead = mini ? 2.6 : put ? 6 : 30, tall = R.camera.aspect < 0.9, drop = (mini ? 0.45 : put ? 1.1 : 4.6) + (tall ? (mini ? 0.9 : put ? 2.4 : 6) : 0);
  const dx = Math.sin(G.aim), dz = -Math.cos(G.aim);
  R.cam.gpos.set(b.x - dx * back - dz * side, b.y + hgt, b.z - dz * back + dx * side); R.cam.gtgt.set(b.x + dx * ahead, b.y - drop + (G.tilt || 0) * ahead, b.z + dz * ahead);
}
function camTop() {
  const b = cur().ball, W = G.world;
  if (W.kind === 'mini') { const cx = (W.x0 + W.x1) / 2, cz = (W.z0 + W.z1) / 2, sz = Math.max(W.x1 - W.x0, (W.z1 - W.z0) * 0.62); R.cam.gpos.set(cx, sz * 1.5 + 4, cz + 2.5); R.cam.gtgt.set(cx, 0, cz); return; }
  const t = W.hole || { x: 0, z: -200 }, far = G.landPt && !G.club.putter && distToPin(b) > 60 ? G.landPt : t;
  const mx = (b.x + far.x) / 2, mz = (b.z + far.z) / 2, d = Math.max(30, Math.hypot(far.x - b.x, far.z - b.z)), dx = Math.sin(G.aim), dz = -Math.cos(G.aim);
  R.cam.gpos.set(mx - dx * (d * 0.45 + 10), b.y + d * 0.85 + 16, mz - dz * (d * 0.45 + 10)); R.cam.gtgt.set(mx, b.y, mz);
}
function camFollow() {
  const b = cur().ball, W = G.world, c = R.cam;
  c.gtgt.set(b.x, b.y, b.z); c.kt = G.tPhase < 0.95 ? 3.2 : 9;
  if (G.tPhase < (G.shotPutt ? 0.55 : 0.95) || G.view === 'top') return; // den Durchschwung noch zeigen
  if (b.mode === 'fly') {
    const sp = Math.hypot(b.vx, b.vz) || 1, hx = b.vx / sp, hz = b.vz / sp, agl = Math.max(0, b.y - W.heightAt(b.x, b.z));
    c.gpos.set(b.x - hx * (10 + agl * 0.45), b.y + 3 + agl * 0.1, b.z - hz * (10 + agl * 0.45)); c.kp = 1.15;
  } else if (G.shotPutt) {
    const dx = Math.sin(G.aim), dz = -Math.cos(G.aim), k = G.mode === 'mini' ? 2.6 : 3.6;
    c.gpos.set(b.x - dx * k, b.y + (G.mode === 'mini' ? 2 : 1.8), b.z - dz * k); c.kp = 1.6;
  } else {
    const sp = Math.hypot(b.vx, b.vz), dx = sp > 0.3 ? b.vx / sp : Math.sin(G.aim), dz = sp > 0.3 ? b.vz / sp : -Math.cos(G.aim);
    c.gpos.set(b.x - dx * 7, b.y + 2.8, b.z - dz * 7); c.kp = 1.8;
  }
}

// ---------- Schwung ----------
function swingDown() {
  if (!G) return; Snd.init();
  const now = performance.now();
  if (G.phase === 'intro') { introEnd(); return; }
  if (G.phase === 'aim') { G.phase = 'power'; G.meter.u = 0; G.meter.hold = true; G.meter.tDown = now; if (G.view === 'top') { G.view = 'aim'; $('b-view').textContent = Lg('Übersicht'); camAim(); } hint(); }
  else if (G.phase === 'power' && !G.meter.hold) { setPower(); }
  else if (G.phase === 'acc') { strike(G.meter.u); }
}
function introEnd() { R.cam.kp = 4; R.cam.kt = 7; if (G.net) netNext(false); else { G.phase = 'aim'; hint(); } }
function swingUp() {
  if (!G || G.phase !== 'power' || !G.meter.hold) return;
  if (performance.now() - G.meter.tDown < 190) { G.meter.hold = false; hint(); return; }
  setPower();
}
function setPower() { G.meter.p = clamp(G.meter.u, 0.03, U_MAX); G.phase = 'acc'; Snd.fx('click'); hint(); }
function strike(u) {
  if (G.net && G.active !== G.net.me) return;
  const df = D(); Club.follow = 0.001; Club.fp0 = G.meter.p;
  const z = df.zone, au = Math.abs(u), sg = u >= 0 ? 1 : -1;
  hit(au <= z ? (u / z) * 0.22 : sg * (0.22 + 0.78 * Math.min((au - z) / (0.128 - z), 1)), au / z, null); // positiv = zu früh = nach rechts
}
// Ball treffen. e: Abweichung von minus 1 (links) bis 1 (rechts), q: Anteil der erlaubten Abweichung, info: Angaben des Handschwungs
function hit(e, q, info) {
  if (G.net && G.active !== G.net.me) return;
  const p = cur(), b = p.ball, W = G.world, c = G.club, m = G.meter, df = D(), rnd = G.rnd, s = W.surfAt(b.x, b.z), sg = e >= 0 ? 1 : -1;
  let ls = null;
  const over = m.p > 1 ? 1.7 : 1, power = m.p;
  p.prev = { x: b.x, y: b.y, z: b.z }; p.strokes++; G.shots++; G.shotPutt = !!c.putter; G.shotFrom = { x: b.x, y: b.y, z: b.z, aim: G.aim };
  if (c.putter) {
    const v = G.mode === 'mini' ? power * 6.3 : puttSpeed(power * G.puttMax) * (1 + gauss(rnd) * 0.008 * df.disp);
    const ha = G.aim + (e * 1.7 + gauss(rnd) * 0.2) * DEG * df.disp; ls = { t: 'p', a: ha, v };
    launchPutt(b, ha, v); Snd.fx('putt', power);
  } else {
    const disp = c.disp * SURF[s].disp * df.disp * over, duff = Math.abs(e) > 0.92;
    let pe = power * G.range * liePen(s, c) * (1 + gauss(rnd) * 0.012 * df.disp) * (info ? info.loss : 1); if (duff) pe *= 0.55; const sh = shape(pe);
    const head = G.aim + (e * 3.1 + gauss(rnd) * 0.55) * disp * DEG, tilt = e * 11 * disp * DEG + sh.ti;
    ls = { t: 'f', a: head, v: sh.v, l: duff ? c.launch * 0.45 : sh.l, s: sh.s * (s === S.ROUGH || s === S.DEEP ? 0.6 : 1), ti: tilt, c: c.long >= 2 ? 1 : 0 };
    launchBall(b, head, ls.v, ls.l, ls.s, tilt);
    Snd.fx(c.long >= 2 ? 'driver' : 'iron'); if (s === S.BUNKER || s === S.BEACH) Snd.fx('sand', 0.6);
    Spray.burst(b.x, b.y - BALL_R, b.z, G.aim, s, s === S.TEE && c.long > 1 ? 0.2 : pe); R.shake = 0.5 + 0.5 * pe;
  }
  toast(q < 0.34 ? Lg('Sauber getroffen') : q <= 1 ? Lg('Guter Kontakt') : Math.abs(e) > 0.92 ? Lg('Verzogen') : info ? (sg > 0 ? Lg('Nach rechts durchgezogen') : Lg('Nach links durchgezogen')) : sg > 0 ? Lg('Etwas früh') : Lg('Etwas spät'), info && info.tempo ? Lg('Durchschwung ' + info.tempo) : q > 1 && !c.putter ? (sg > 0 ? Lg('Ball dreht nach rechts') : Lg('Ball dreht nach links')) : '', 1.4);
  G.phase = 'fly'; G.tPhase = 0; R.clearAim(); R.trailReset(); $('shot').hidden = true; hint(); hudPlayers();
  if (G.net) { const f = G.shotFrom; G.net.k++; G.net.busy = true; G.net.ls = Object.assign(ls, { cl: c.id, p: +(power * (c.putter ? 1 : swVis(c))).toFixed(2), k: G.net.k, f: [f.x, f.y, f.z] }); netPublish(); }
}

// ---------- Nach dem Schlag ----------
function scoreName(strokes, par) {
  if (strokes === 1) return Lg('Ass!');
  const d = strokes - par; return d <= -3 ? Lg('Albatros') : d === -2 ? Lg('Eagle') : d === -1 ? Lg('Birdie') : d === 0 ? Lg('Par') : d === 1 ? Lg('Bogey') : d === 2 ? Lg('Doppelbogey') : '+' + d;
}
function resolveShot() {
  const p = cur(), b = p.ball, W = G.world, maxS = G.mode === 'mini' ? 6 : W.par + 5;
  if (G.mode === 'range') {
    const f = G.shotFrom, dx = Math.sin(f.aim), dz = -Math.cos(f.aim), land = b.land || b, car = (land.x - f.x) * dx + (land.z - f.z) * dz, tot = (b.x - f.x) * dx + (b.z - f.z) * dz, side = (b.x - f.x) * -dz + (b.z - f.z) * dx;
    const sh = $('shot'); sh.innerHTML = '';
    for (const it of [[fmt(car) + ' m', Lg('Flug')], [fmt(tot) + ' m', Lg('Gesamt')], [Math.abs(side) < 0.5 ? fmt(Math.abs(side), 1) + ' m' : Lg(side > 0 ? '{0} m rechts' : '{0} m links', fmt(Math.abs(side), 1)), Lg('Abweichung')], [fmt(b.apex - f.y, 1) + ' m', Lg('Höhe')]]) { const d = document.createElement('div'), v = document.createElement('b'), l = document.createElement('span'); v.textContent = it[0]; l.textContent = it[1]; d.append(v, l); sh.append(d); }
    sh.hidden = false; const nb = p.ball = newBall(); nb.x = 0; nb.z = 0; nb.y = W.heightAt(0, 0) + BALL_R; p.strokes = 0; beginTurn(false); return;
  }
  if (b.mode === 'sunk') {
    p.holed = true; const nm = scoreName(p.strokes, W.par); toast(nm, Lg(p.strokes === 1 ? '{0}: {1} Schlag' : '{0}: {1} Schläge', p.name, p.strokes), 3); if (p.strokes <= W.par) Snd.fx('good');
  } else if (b.mode === 'water') {
    p.strokes++; let x = b.safe.x, z = b.safe.z; const dx = p.prev.x - x, dz = p.prev.z - z, dl = Math.hypot(dx, dz) || 1;
    x += dx / dl * 2; z += dz / dl * 2; const s = W.surfAt(x, z); if (s === S.WATER || s === S.OUT) { x = p.prev.x; z = p.prev.z; }
    b.x = x; b.z = z; b.y = W.heightAt(x, z) + BALL_R; b.mode = 'rest'; toast(Lg('Im Wasser'), Lg('Ein Strafschlag, der Ball wird am Ufer fallen gelassen'), 3);
  } else if (b.mode === 'out') {
    p.strokes++; b.x = p.prev.x; b.y = p.prev.y; b.z = p.prev.z; b.mode = 'rest'; toast(G.mode === 'mini' ? Lg('Von der Bahn') : Lg('Im Aus'), Lg('Ein Strafschlag, weiter von der alten Stelle'), 3);
  }
  if (!p.holed && p.strokes >= maxS) { p.holed = true; p.strokes = G.mode === 'mini' ? 7 : maxS; toast(Lg('Bahn beendet'), Lg('{0} notiert {1}', p.name, p.strokes), 3); }
  if (p.holed) p.scores[G.hi] = p.strokes;
  if (G.net) { G.net.busy = false; netPublish(); netSave(); netNext(false); return; }
  // Nächster Spieler
  const open = G.players.map((q, i) => i).filter(i => !G.players[i].holed);
  if (!open.length) { G.phase = 'done'; G.tPhase = 0; hudPlayers(); return; }
  let next;
  if (G.mode === 'mini') next = !p.holed ? G.active : open[0];
  else { const fresh = open.filter(i => !G.players[i].started); next = fresh.length ? fresh[0] : open.reduce((a, i) => (distToPin(G.players[i].ball) > distToPin(G.players[a].ball) ? i : a), open[0]); }
  G.active = next; beginTurn(false);
}

// ---------- Online: Abgleich mit den Mitspielern ----------
function netPeer(i) { const id = G.net.g.roster[i]; const q = Net.peers().find(q => !q.me && q.p.c === id && q.p.g && q.p.g.id === G.net.g.id); return q ? q.p : null; }
function netPublish() {
  const n = G.net, p = G.players[n.me], b = p.ball, at = n.busy && G.shotFrom ? G.shotFrom : b;
  Net.set({ g: n.g, on: 1, h: G.hi, s: p.strokes, d: p.holed ? 1 : 0, b: [+at.x.toFixed(2), +at.z.toFixed(2)], sc: G.list.map((_, i) => (p.scores[i] === undefined ? null : p.scores[i])), k: n.k, f: n.busy ? 1 : 0, ls: n.ls });
}
// Eigener Stand bleibt im Browser, damit man nach einem Neuladen wieder einsteigen kann
function netSave() { const n = G.net, p = G.players[n.me], b = p.ball; try { localStorage.setItem('golfsol.net', JSON.stringify({ id: n.g.id, hi: G.hi, sc: p.scores, s: p.strokes, d: p.holed, b: [b.x, b.z], k: n.k })); } catch (e) { /* ohne Speicher weiter */ } }
function netRestore() {
  const n = G.net; if (!n.saved || n.saved.hi !== G.hi) return; const sv = n.saved, p = G.players[n.me], b = p.ball; n.saved = null;
  p.strokes = sv.s | 0; p.holed = !!sv.d; p.started = p.strokes > 0; n.k = sv.k | 0; if (Array.isArray(sv.b) && p.strokes) { b.x = +sv.b[0] || 0; b.z = +sv.b[1] || 0; b.y = G.world.heightAt(b.x, b.z) + BALL_R; b.safe = { x: b.x, z: b.z }; }
}
// Stand der anderen übernehmen. Liefert die höchste Bahn, auf der schon jemand steht.
function netSync() {
  const n = G.net, W = G.world; let adv = -1;
  G.players.forEach((p, i) => {
    if (i === n.me) return;
    const st = netPeer(i); p.away = !st; if (!st) { p.busy = false; return; }
    const h = st.h | 0; if (h > G.hi) adv = Math.max(adv, h);
    if (Array.isArray(st.sc)) st.sc.forEach((v, j) => { if (typeof v === 'number' && j < G.list.length) p.scores[j] = v; });
    p.other = h !== G.hi; if (p.other) { p.busy = false; return; }
    const k = st.k | 0, ls = st.ls;
    if (k > (n.seen[i] || 0) && ls && ls.k === k && Array.isArray(ls.f)) { n.seen[i] = k; if (G.active === i && G.phase === 'wait') netReplay(i, ls); }
    if (n.replay === i) return;
    p.strokes = st.s | 0; p.holed = !!st.d; p.started = p.strokes > 0 || !!st.f; p.busy = !!st.f;
    const b = p.ball;
    if (!st.f && Array.isArray(st.b) && isFinite(st.b[0]) && isFinite(st.b[1]) && (Math.abs(b.x - st.b[0]) + Math.abs(b.z - st.b[1]) > 0.011 || b.mode !== 'rest')) { b.x = +st.b[0]; b.z = +st.b[1]; b.y = W.heightAt(b.x, b.z) + BALL_R; b.vx = b.vy = b.vz = 0; b.mode = 'rest'; }
  });
  return adv;
}
// Wer ist dran: wer gerade schlägt, sonst wer noch nicht abgeschlagen hat, sonst wer am weitesten von der Fahne liegt
function netTurn() {
  const n = G.net, here = G.players.map((p, i) => i).filter(i => i === n.me || (!G.players[i].away && !G.players[i].other));
  const busy = here.find(i => (i === n.me ? n.busy : G.players[i].busy)); if (busy !== undefined) return busy;
  const open = here.filter(i => !G.players[i].holed); if (!open.length) return -1;
  if (G.mode === 'mini') { const st = open.find(i => G.players[i].strokes > 0); return st !== undefined ? st : open[0]; }
  const fresh = open.filter(i => !G.players[i].strokes); if (fresh.length) return fresh[0];
  return open.reduce((a, i) => (distToPin(G.players[i].ball) > distToPin(G.players[a].ball) + 0.01 ? i : a), open[0]);
}
function netNext(snap) {
  const n = G.net; netSync(); const t = netTurn();
  if (t < 0) { G.phase = 'done'; G.tPhase = 0; R.clearAim(); hudPlayers(); hint(); return; }
  G.active = t;
  if (t === n.me) { beginTurn(snap); return; }
  const p = G.players[t], b = p.ball, W = G.world; G.phase = 'wait'; G.tPhase = 0; G.meter.u = 0; G.meter.p = 0; G.view = 'aim'; G.tilt = 0; $('b-view').textContent = Lg('Übersicht'); R.clearAim(); R.trailReset();
  G.club = clubById(G.mode === 'mini' || W.surfAt(b.x, b.z) === S.GREEN ? 'PT' : 'I7'); G.range = 1; G.rangeI = 0; G.pinU = 0; G.puttMax = 10;
  G.aim = W.hole && Math.hypot(W.hole.x - b.x, W.hole.z - b.z) > 0.3 ? Math.atan2(W.hole.x - b.x, -(W.hole.z - b.z)) : 0;
  R.cam.kp = 3; R.cam.kt = 5; camAim(); if (snap) R.camSnap(); hudPlayers(); hudInfo(); gaugeDraw(); hint();
  $('club-name').textContent = p.name; $('b-range').style.display = 'none';
  toast(Lg('{0} ist dran', p.name), Lg('Du schaust zu'), 1.8);
}
// Schlag eines Mitspielers nachfliegen lassen. Am Ende zählt der Stand, den er selbst meldet.
function netReplay(i, ls) {
  const p = G.players[i], b = p.ball, n = G.net; if (![ls.a, ls.v, ls.f[0], ls.f[1], ls.f[2]].every(isFinite)) return;
  b.x = ls.f[0]; b.y = ls.f[1]; b.z = ls.f[2]; p.started = true; n.replay = i; G.shotPutt = ls.t === 'p'; G.aim = ls.a; G.shotFrom = { x: b.x, y: b.y, z: b.z, aim: ls.a };
  G.club = clubById(ls.cl) || clubById(ls.t === 'p' ? 'PT' : ls.c ? 'DR' : 'I7'); G.range = 1; G.pre = { ls, p: clamp(isFinite(ls.p) ? +ls.p : 0.8, 0.05, 1) }; G.phase = 'pre'; G.tPhase = 0; R.clearAim(); R.trailReset(); hint();
}
function netLaunch() {
  const ls = G.pre.ls, b = cur().ball; Club.follow = 0.001; Club.fp0 = G.pre.p;
  if (ls.t === 'p') { launchPutt(b, ls.a, clamp(ls.v, 0, 40)); Snd.fx('putt', 0.6); } else { launchBall(b, ls.a, clamp(ls.v, 0, 120), clamp(+ls.l || 10, 0, 80), clamp(+ls.s || 0, 0, 14000), clamp(+ls.ti || 0, -1, 1)); Snd.fx(ls.c ? 'driver' : 'iron'); Spray.burst(b.x, b.y - BALL_R, b.z, ls.a, G.world.surfAt(b.x, b.z), 0.5); }
  G.phase = 'watch'; G.tPhase = 0; acc = 0; hint();
}
// Läuft in jedem Bild. true = neue Bahn wird geladen.
function netTick() {
  if (G.phase === 'load') return false;
  const adv = netSync();
  if (adv > G.hi && adv < G.list.length && (G.phase === 'done' || G.phase === 'wait')) { $('card').hidden = true; G.hi = adv; loadHole(); return true; }
  if (G.phase === 'wait') { const t = netTurn(); if (t !== G.active) netNext(false); else { const now = performance.now(); if (now - (G.net.hudAt || 0) > 800) { G.net.hudAt = now; hudPlayers(); } } }
  else if (G.phase === 'done' && netTurn() >= 0 && $('card').hidden) netNext(false);
  return false;
}
// ---------- Online: Warteraum im Menü ----------
const lobbyPeers = () => Net.peers().filter(q => q.p.on && !q.p.g).sort((a, b) => (a.p.t || 0) - (b.p.t || 0) || (a.p.c < b.p.c ? -1 : 1));
function lobbyDraw() {
  if (G || cfg.n !== 0 || cfg.mode === 'range') return;
  const st = $('on-status'), ul = $('on-list'); ul.innerHTML = '';
  const ok = Net.state === 'ok'; $('on-enter').hidden = !!Net.code; $('on-room').hidden = !Net.code; $('on-code').textContent = Net.code;
  if (ok) {
    const ps = lobbyPeers(), busy = Net.peers().filter(q => q.p.g && !q.me).length;
    st.textContent = ps.length < 2 ? (Net.host ? Lg('Raum ist offen. Gib deinen Mitspielern den Code oder den kopierten Link.') : Lg('Verbunden. Warte auf die anderen.')) : Lg('{0} Spieler bereit. Wer auf Runde starten drückt, legt Platz und Umfang fest.', ps.length) + (ps.length > 3 ? ' ' + Lg('Es spielen die ersten drei.') : '');
    ps.forEach((q, i) => { const li = document.createElement('li'), dot = document.createElement('i'); dot.style.background = COLORS[i] || '#888'; li.append(dot, q.me ? Lg('{0} (du)', String(q.p.n || Lg('Spieler ')).slice(0, 14)) : String(q.p.n || Lg('Spieler ')).slice(0, 14)); ul.append(li); });
    if (busy) { const li = document.createElement('li'); li.textContent = Lg('{0} weitere spielen gerade eine Runde', busy); ul.append(li); }
  } else st.textContent = Net.msg || Lg('Einer öffnet einen Raum und gibt den Code weiter, bis zu zwei andere treten damit bei.');
  $('b-start').disabled = !ok || lobbyPeers().length < 2;
}
function lobbyEnter() { Net.init(); Net.set({ on: 1, fg: cfg.fig[0], n: (cfg.names[0] || '').trim().slice(0, 14) || Lg('Spieler '), t: Net.mine.t || Date.now() }); lobbyDraw(); }
function lobbyLeave() { if (Net.state !== 'idle') Net.set({ on: null }); }
// Runde, zu der ich gehöre und die ich noch nicht verlassen habe: einsteigen
function lobbyJoin() {
  if (G || cfg.n !== 0 || Net.state !== 'ok') return;
  let best = null; for (const q of Net.peers()) { const g = q.p.g; if (!g || typeof g.id !== 'string' || !Array.isArray(g.roster) || !g.roster.includes(Net.cid) || Net.left.has(g.id) || !g.cfg) continue; if (!best || (g.t0 || 0) < (best.t0 || 0)) best = g; }
  if (best) netJoin(best);
}
function netJoin(g) {
  const c = g.cfg, mode = ['course', 'pitch', 'mini'].includes(c.mode) ? c.mode : 'course';
  cfg.mode = mode; if (mode === 'course' && COURSES[c.course] && c.course !== 'pitch' && c.course !== 'range') cfg.course = c.course; if (['18', 'f9', 'b9', '3', '1'].includes(c.holes)) cfg.holes = c.holes; cfg.start = clamp(c.start | 0, 1, 18); if (DIFF[c.diff]) cfg.diff = c.diff;
  const game = { id: g.id, t0: g.t0 | 0, cfg: { mode: cfg.mode, course: cfg.course, holes: cfg.holes, start: cfg.start, diff: cfg.diff }, seed: g.seed | 0, roster: g.roster.slice(0, 3).map(String), names: (g.names || []).slice(0, 3).map(v => String(v).slice(0, 14)), figs: (g.figs || []).slice(0, 3).map(String) };
  let saved = null; try { saved = JSON.parse(localStorage.getItem('golfsol.net') || 'null'); } catch (e) { /* egal */ }
  let hi = 0; for (const q of Net.peers()) if (q.p.g && q.p.g.id === g.id) hi = Math.max(hi, q.p.h | 0);
  const mine = saved && saved.id === g.id ? saved : null; if (mine) hi = Math.max(hi, mine.hi | 0);
  startRound(null, game);
  if (hi > 0 || mine) { G.hi = clamp(hi, 0, G.list.length - 1); if (mine) { G.players[G.net.me].scores = (mine.sc || []).map(v => (typeof v === 'number' ? v : undefined)); G.net.saved = mine; } }
}
function lobbyStart() {
  const ps = lobbyPeers().slice(0, 3); if (!ps.some(q => q.me)) return;
  netJoin({ id: Net.newId(), t0: Date.now(), cfg: { mode: cfg.mode === 'range' ? 'course' : cfg.mode, course: cfg.course, holes: cfg.holes, start: cfg.start, diff: cfg.diff }, seed: (Math.random() * 1e6) | 0, roster: ps.map(q => q.p.c), names: ps.map(q => String(q.p.n || Lg('Spieler ')).slice(0, 14)), figs: ps.map(q => String(q.p.fg || '')) });
}

// ---------- Scorekarte ----------
function showCard(final) {
  const mini = G.mode === 'mini', n = G.list.length, done = G.players[0].scores.filter(s => s !== undefined).length;
  const body = $('card-body'); body.innerHTML = '';
  const tb = document.createElement('table'); tb.className = 'sc';
  const row = (cells, cls) => { const tr = document.createElement('tr'); cells.forEach((c, i) => { const td = document.createElement(cls && i ? 'th' : i ? 'td' : 'th'); if (c && c.nodeType) td.append(c); else if (c && c.html) { td.textContent = c.t; if (c.cls) td.className = c.cls; } else td.textContent = c === undefined || c === null ? '' : c; tr.append(td); }); tb.append(tr); };
  const split = n === 18;
  const head = [mini ? Lg('Bahn ') : Lg('Loch')], pars = [Lg('Par')]; let pt = 0;
  G.list.forEach((h, i) => { head.push(h + 1); const pr = parOf(h); pars.push(pr); pt += pr; if (split && i === 8) { head.push({ html: 1, t: Lg('Hin'), cls: 'sum' }); pars.push({ html: 1, t: G.list.slice(0, 9).reduce((a, x) => a + parOf(x), 0), cls: 'sum' }); } });
  if (split) { head.push({ html: 1, t: Lg('Zurück'), cls: 'sum' }); pars.push({ html: 1, t: G.list.slice(9).reduce((a, x) => a + parOf(x), 0), cls: 'sum' }); }
  head.push({ html: 1, t: Lg('Summe'), cls: 'sum' }, { html: 1, t: Lg('zu Par'), cls: 'sum' }); pars.push({ html: 1, t: pt, cls: 'sum' }, { html: 1, t: '', cls: 'sum' });
  row(head, true); row(pars);
  G.players.forEach(p => {
    const nm = document.createElement('span'), dot = document.createElement('i'); dot.style.background = p.color; nm.append(dot, p.name);
    const cells = [nm]; let sum = 0, a = 0;
    G.list.forEach((h, i) => { const s = p.scores[i]; if (s !== undefined) { sum += s; a += s; } cells.push(s === undefined ? '' : { html: 1, t: s, cls: s < parOf(h) ? 'u' : s > parOf(h) ? 'o' : '' }); if (split && i === 8) { cells.push({ html: 1, t: a || '', cls: 'sum' }); a = 0; } });
    if (split) cells.push({ html: 1, t: a || '', cls: 'sum' });
    cells.push({ html: 1, t: sum || '', cls: 'sum' }, { html: 1, t: sum ? rel(parSoFar(p)) : '', cls: 'sum' }); row(cells);
  });
  body.append(tb);
  const place = mini ? Lg('Minigolf') : COURSES[G.courseId].name;
  $('card-sub').textContent = Lg(mini ? '{0} · {1} von {2} Bahnen' : '{0} · {1} von {2} Löchern', place, done, n);
  if (final) {
    const rank = G.players.slice().sort((x, y) => x.scores.reduce((s, v) => s + v, 0) - y.scores.reduce((s, v) => s + v, 0)), top = rank[0], tot = top.scores.reduce((s, v) => s + v, 0);
    const tie = rank.length > 1 && rank[1].scores.reduce((s, v) => s + v, 0) === tot;
    $('card-title').textContent = G.players.length === 1 ? Lg('Runde beendet: {0} Schläge ({1})', tot, rel(parSoFar(top))) : tie ? Lg('Unentschieden an der Spitze') : Lg('{0} gewinnt mit {1} Schlägen', top.name, tot);
    $('b-card-next').textContent = G.net ? Lg('Zurück zum Menü') : Lg('Neue Runde');
  } else { $('card-title').textContent = G.phase === 'done' ? Lg(mini ? 'Bahn {0} gespielt' : 'Loch {0} gespielt', G.list[G.hi] + 1) : Lg('Scorekarte'); $('b-card-next').textContent = G.phase === 'done' ? (mini ? Lg('Nächste Bahn') : Lg('Nächstes Loch')) : Lg('Weiterspielen'); }
  G.cardFinal = !!final; $('card').hidden = false;
}
function cardNext() {
  $('card').hidden = true;
  if (G.cardFinal) { if (G.net) toMenu(); else startRound(); return; }
  if (G.phase !== 'done') return;
  G.hi++; loadHole();
}
function toMenu() {
  if (G && G.net) { Net.left.add(G.net.g.id); Net.set({ g: null, h: null, s: null, d: null, b: null, sc: null, k: null, f: null, ls: null }); }
  G = null; $('hud').hidden = true; $('card').hidden = true; $('pause').hidden = true; $('pin').hidden = true; $('shot').hidden = true; $('menu').hidden = false;
  Golfer.hide(); Club.grp.visible = false; Club.fan.visible = false; R.clearAim(); R.trailReset(); for (const b of R.balls) b.visible = false; startDemo();
}

// ---------- Übersichtskarte ----------
function drawMap() {
  const cv = $('map'), src = R.mapCanvas; if (!src || !G) return;
  const W = G.world, wm = W.x1 - W.x0, hm = W.z1 - W.z0, hgt = 170, wid = Math.round(hgt * wm / hm);
  if (cv.width !== wid || cv.height !== hgt) { cv.width = wid; cv.height = hgt; }
  const ctx = cv.getContext('2d'), X = x => (x - W.x0) / wm * wid, Z = z => (z - W.z0) / hm * hgt;
  ctx.drawImage(src, 0, 0, wid, hgt);
  if (W.hole) { ctx.fillStyle = '#e0623f'; ctx.beginPath(); ctx.arc(X(W.hole.x), Z(W.hole.z), 3.2, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.stroke(); }
  if ((G.phase === 'aim' || G.phase === 'swing') && !G.club.putter && G.landPt) { const b = cur().ball; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.2; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(X(b.x), Z(b.z)); ctx.lineTo(X(G.landPt.x), Z(G.landPt.z)); ctx.stroke(); ctx.setLineDash([]); }
  G.players.forEach(p => { if (!p.started || p.holed) return; ctx.fillStyle = p.color; ctx.strokeStyle = '#0e2a21'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(X(p.ball.x), Z(p.ball.z), 3, 0, 7); ctx.fill(); ctx.stroke(); });
}

// ---------- Hauptschleife ----------
function frame(ts) {
  requestAnimationFrame(frame);
  const raw = ts - lastT, dt = Math.min(0.05, raw / 1000 || 0.016); lastT = ts;
  // Auflösung passt sich an, damit das Spiel auf jedem Gerät flüssig bleibt
  if (raw > 0 && raw < 250 && !navigator.webdriver && !document.hidden && (!G || G.phase !== 'load')) { fps.t += (raw - fps.t) * 0.04; if (++fps.n > 100) { const o = R.dyn || 1; let k = o; if (fps.t > 21) k = Math.max(0.5, o * 0.86); else if (fps.t < 12 && o < 1) k = Math.min(1, o * 1.07); if (k !== o) { R.dyn = k; R.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, R.q.pr) * k); R.resize(); } fps.n = 0; } }
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').classList.remove('on'); }
  if (demo) { demo.t += dt; const W = demo.W, a = demo.t * 0.06, h = W.hole, r = 30; R.cam.gpos.set(h.x + Math.sin(a) * r, h.y + 9 + Math.sin(a * 0.7) * 2, h.z + Math.cos(a) * r); R.cam.gtgt.set(h.x, h.y + 1, h.z); R.cam.kp = 2; R.cam.kt = 2; R.frame(dt, demo.wind); return; }
  if (!G || !G.world || G.phase === 'load') { if (R.world) R.frame(dt, null); return; }
  if (G.net && netTick()) return;
  const paused = !G.net && (!$('pause').hidden || !$('card').hidden);
  if (!paused) { const reps = window.GolfSol.fast || 1; for (let i = 0; i < reps && G && G.world && G.phase !== 'load'; i++) step(dt); if (!G || G.phase === 'load') return; }
  // Bälle zeichnen
  G.players.forEach((p, i) => { const m = R.balls[i], b = p.ball; m.visible = p.started && !p.away && !p.other && b.mode !== 'sunk' && b.mode !== 'water' && !(p.holed && G.phase !== 'fly' && G.phase !== 'watch'); if (m.visible) m.position.set(b.x, b.y, b.z); });
  for (let i = G.players.length; i < 3; i++) R.balls[i].visible = false;
  { const b = cur().ball; R.ballAt = R.ballAt || V3(0, 0, 0); R.ballAt.set(b.x, b.y, b.z); }
  // Fahnenmarke und Wind
  const W = G.world, pin = $('pin');
  if (W.hole && G.mode !== 'mini' && (G.phase === 'aim' || G.phase === 'swing' || G.phase === 'power' || G.phase === 'acc' || G.phase === 'wait')) {
    const d = distToPin(cur().ball), s = R.toScreen(W.hole.x, W.hole.y + 2.6, W.hole.z);
    if (d > 28 && s.vis) { pin.hidden = false; pin.style.left = s.x + 'px'; pin.style.top = (s.y - 14) + 'px'; pin.textContent = fmt(d) + ' m'; } else pin.hidden = true;
  } else pin.hidden = true;
  if (G.wind) { const ch = Math.atan2(R.cam.tgt.x - R.cam.pos.x, -(R.cam.tgt.z - R.cam.pos.z)); $('wind-arrow').setAttribute('transform', `rotate(${(G.wind.dir - ch) / DEG})`); $('wind-txt').textContent = fmt(G.wind.speed, 1) + ' m/s'; }
  mapT -= dt; if (mapT <= 0) { drawMap(); mapT = 0.3; }
  clubFrame(dt);
  R.frame(dt * (window.GolfSol.fast || 1), G.wind);
}
// Golfer und Schläger am Ball: folgt beim Handschwung der Bewegung, schwingt nach dem Treffer aus
const gfOpt = { gy: (x, z) => { const W = G.world; return W.golferY ? W.golferY(x, z) : W.groundY ? W.groundY(x, z) : W.heightAt(x, z); }, eye: null };
const figOf = i => { const p = G.players[i]; return p && p.fig || 'g1'; };
const swVis = c => (c.putter ? 1 : c.id === 'CH' ? 0.42 : G.range > 0.9 ? 1 : G.range > 0.4 ? 0.7 : 0.46); // so weit holt der Golfer sichtbar aus
function clubFrame(dt) {
  const ph = G.phase, mine = !G.net || G.active === G.net.me; let th = 0, fol = -1, b = cur().ball, aim = G.aim, pow = 0, show = ph === 'aim' || ph === 'swing' || ph === 'power' || ph === 'acc' || (ph === 'wait' && !cur().away && !cur().other) || ph === 'intro'; const vis = swVis(G.club);
  if (ph === 'swing' && G.sw) { const s = G.sw, d = (s.y - s.y0) / swSpan(); th = -clamp(d, -0.05, U_MAX); }
  else if (ph === 'power') th = -Math.max(0, G.meter.u); else if (ph === 'acc') th = -clamp(G.meter.u, -0.05, G.meter.p);
  else if (ph === 'pre') { show = true; b = G.shotFrom; aim = b.aim; th = -preSwing(G.tPhase) * G.pre.p; }
  else if (Club.follow > 0 && (ph === 'fly' || ph === 'settle' || ph === 'watch' || ph === 'wsettle') && G.shotFrom) { Club.follow += dt; const f = Club.follow; show = true; b = G.shotFrom; aim = b.aim; pow = clamp(Club.fp0 * vis, 0, 1); if (G.club.putter) { th = Club.fp0 * 0.8 * (1 - Math.exp(-f * 6)) * (1 - 0.55 * sstep(0.7, 1.6, f)); } fol = f; }
  if (ph === 'swing' || ph === 'power' || ph === 'acc' || ph === 'pre' || fol >= 0) Club.sm = th; else Club.sm = (Club.sm || 0) * Math.exp(-dt * 7);
  if (Golfer.st.pid !== G.active || !Golfer.st.rig) { Golfer.use(figOf(G.active)); Golfer.st.pid = G.active; }
  if (!show || G.mode !== 'mini' && ph === 'intro' && G.tPhase < 1) { if (Golfer.st.rig) Golfer.st.rig.grp.visible = false; } else if (Golfer.st.rig) Golfer.st.rig.grp.visible = true;
  gfOpt.eye = fol >= 0 ? cur().ball : null; Club.place(b, aim, G.club, G.club.putter ? Club.sm : Club.sm * (Club.sm < 0 ? vis : 1), show, dt, fol, pow, gfOpt);
  if (Golfer.near(R.cam.pos)) { Club.grp.visible = false; Club.fan.visible = false; }
}
// Bewegung für Schläge der Mitspieler: ausholen, kurz oben bleiben, durchschwingen. 1 = ganz oben
const PRE = { up: 0.8, top: 0.08, down: 0.24 }, PRE_T = PRE.up + PRE.top + PRE.down;
const preSwing = t => (t < PRE.up ? sstep(0, 1, t / PRE.up) : t < PRE.up + PRE.top ? 1 : Math.max(0, 1 - Math.pow((t - PRE.up - PRE.top) / PRE.down, 1.6)));
function step(dt) {
  G.t += dt; G.tPhase += dt; const m = G.meter;
  if (G.phase === 'intro') { camAim(); if (G.tPhase > 3.4) introEnd(); return; }
  if (G.phase === 'wait') { camAim(); return; }
  if (G.phase === 'wsettle') { if (G.tPhase > 1.1) { G.net.replay = -1; G.phase = 'wait'; G.tPhase = 0; } return; }
  if (G.phase === 'aim') { camAim(); if (R.handles && R.handles.slopes) R.handles.slopes.visible = !!G.club.putter; return; }
  if (G.phase === 'swing') { camAim(); updateAim(); Sw.draw(); return; }
  if (G.phase === 'power') { m.u += dt / D().t; if (m.u >= U_MAX) { G.phase = 'aim'; m.u = 0; m.p = 0; toast(Lg('Schwung abgebrochen'), Lg('Kein Schlag gezählt'), 1.6); hint(); } gaugeDraw(); camAim(); return; }
  if (G.phase === 'acc') { m.u -= dt * Math.max(m.p, 0.4) / (0.5 + 0.38 * m.p); gaugeDraw(); if (m.u <= U_MIN) strike(U_MIN); return; }
  if (G.phase === 'pre') { camAim(); if (G.tPhase >= PRE_T) netLaunch(); return; }
  if (G.phase === 'fly' || G.phase === 'watch') {
    const b = cur().ball, W = G.world, h = W.kind === 'mini' ? 1 / 480 : 1 / 240; acc += dt; let n = 0;
    while (acc >= h && n++ < 60) { stepBall(b, W, h, G.wind, G.t); acc -= h; if (b.mode !== 'fly' && b.mode !== 'roll') break; }
    for (const ev of b.ev) Snd.fx(ev[0], ev[1]); b.ev.length = 0;
    if (b.mode === 'fly' || b.mode === 'roll') { const s = W.surfAt(b.x, b.z); if (s !== S.WATER && s !== S.OUT) { b.safe.x = b.x; b.safe.z = b.z; } }
    if (b.mode === 'fly') R.trailAdd(b.x, b.y, b.z);
    camFollow(); gaugeDraw(); if (mapT <= 0.02) hudInfo();
    if (b.mode !== 'fly' && b.mode !== 'roll') { G.phase = G.phase === 'watch' ? 'wsettle' : 'settle'; G.tPhase = 0; acc = 0; if (b.mode === 'rest') hudInfo(); }
    return;
  }
  if (G.phase === 'settle') { if (G.tPhase > (cur().ball.mode === 'sunk' ? 1.7 : 1.0)) resolveShot(); return; }
  if (G.phase === 'done') { if (G.tPhase > 1.4 && $('card').hidden) showCard(G.hi >= G.list.length - 1); }
}

// ---------- Bedienung ----------
function nudgeAim(d) { if (!G || G.phase !== 'aim') return; G.aim += d; updateAim(); }
function stepClub(d) { if (!G || G.phase !== 'aim' || G.clubs.length < 2) return; const i = G.clubs.indexOf(G.club); setClub(G.clubs[(i + d + G.clubs.length) % G.clubs.length], true); gaugeDraw(); Snd.fx('click'); }
function toggleView() { if (!G || G.phase !== 'aim') return; G.view = G.view === 'top' ? 'aim' : 'top'; $('b-view').textContent = G.view === 'top' ? Lg('Ballsicht') : Lg('Übersicht'); R.cam.kp = 3; camAim(); }
function wireGame() {
  const cv = $('view'); let drag = null, sid = null;
  const nearBall = e => { const b = cur().ball, q = R.toScreen(b.x, b.y, b.z); return q.vis && Math.hypot(e.clientX - q.x, e.clientY - q.y) < 64; };
  cv.addEventListener('pointerdown', e => { if (G && G.phase === 'intro') { swingDown(); return; } cv.setPointerCapture(e.pointerId); if (G && G.phase === 'aim' && drag3() && G.view !== 'top' && nearBall(e)) { Snd.init(); if (Sw.start(e, true)) { sid = e.pointerId; return; } } if (sid === null) drag = { x: e.clientX, y: e.clientY }; });
  cv.addEventListener('pointermove', e => { if (e.pointerId === sid) { Sw.move(e); return; } cv.style.cursor = G && G.phase === 'aim' && drag3() && nearBall(e) ? 'grab' : ''; if (!drag || !G || G.phase !== 'aim') return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; G.aim += dx * (G.club.putter ? 0.0011 : 0.0024); G.tilt = clamp((G.tilt || 0) - dy * 0.0012, -0.16, 0.3); updateAim(); });
  const end = e => { drag = null; if (e.pointerId === sid) { sid = null; Sw.end(e); } }; cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', e => { drag = null; if (e.pointerId === sid) { sid = null; Sw.cancel(); } });
  const pad = $('pad'); let pid = null; pad.addEventListener('pointerdown', e => { e.preventDefault(); Snd.init(); if (Sw.start(e)) { pid = e.pointerId; pad.setPointerCapture(pid); } }); pad.addEventListener('pointermove', e => { if (e.pointerId === pid) Sw.move(e); }); pad.addEventListener('pointerup', e => { if (e.pointerId === pid) { pid = null; Sw.end(e); } }); pad.addEventListener('pointercancel', e => { if (e.pointerId === pid) { pid = null; Sw.cancel(); } });
  const shp = $('sh-ball'); let sd = false; const shSet = e => { if (!G || G.phase !== 'aim') return; const r = shp.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1; x *= 1.3; y *= 1.3; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } if (l < 0.16) x = y = 0; G.shape = { x, y }; shapeDraw(); hudClub(); updateAim(); };
  shp.addEventListener('pointerdown', e => { sd = true; shp.setPointerCapture(e.pointerId); shSet(e); }); shp.addEventListener('pointermove', e => { if (sd) shSet(e); }); shp.addEventListener('pointerup', () => { sd = false; }); shp.addEventListener('dblclick', () => { if (G && G.phase === 'aim') { G.shape = { x: 0, y: 0 }; shapeDraw(); updateAim(); } });
  for (const id of ['sel-swing', 'p-swing']) $(id).onchange = e => { cfg.swing = e.target.value; saveCfg(); $('sel-swing').value = $('p-swing').value = cfg.swing; if (G) { hint(); Sw.draw(); } };
  const sw = $('b-swing');
  sw.addEventListener('pointerdown', e => { e.preventDefault(); sw.setPointerCapture(e.pointerId); swingDown(); });
  sw.addEventListener('pointerup', e => { e.preventDefault(); swingUp(); });
  sw.addEventListener('pointercancel', swingUp);
  sw.addEventListener('keydown', e => { if (e.code === 'Space' || e.code === 'Enter') e.preventDefault(); });
  $('b-club-prev').onclick = () => stepClub(-1); $('b-club-next').onclick = () => stepClub(1);
  $('b-range').onclick = () => { if (!G || G.phase !== 'aim') return; G.rangeI = (G.rangeI + 1) % RANGES.length; G.range = RANGES[G.rangeI][0]; pinMark(); hudClub(); updateAim(); gaugeDraw(); };
  const hold = (el, d) => { let iv = null; const stop = () => { clearInterval(iv); iv = null; }; el.addEventListener('pointerdown', () => { const f = () => nudgeAim(d * (G && G.club.putter ? 0.15 : 0.5) * DEG); f(); iv = setInterval(f, 70); }); el.addEventListener('pointerup', stop); el.addEventListener('pointerleave', stop); el.addEventListener('pointercancel', stop); };
  hold($('b-left'), -1); hold($('b-right'), 1);
  $('b-view').onclick = toggleView;
  $('b-card').onclick = () => { if (G && G.mode !== 'range') showCard(false); };
  $('b-menu').onclick = () => { if (G) { $('p-music').checked = cfg.music; $('p-nature').checked = cfg.nature; $('p-swing').value = cfg.swing; $('pause').hidden = false; } };
  $('b-resume').onclick = () => { $('pause').hidden = true; };
  $('b-p-card').onclick = () => { $('pause').hidden = true; if (G.mode !== 'range') showCard(false); };
  $('b-p-menu').onclick = toMenu; $('b-card-menu').onclick = toMenu; $('b-card-next').onclick = cardNext;
  const snd = (id, key) => { $(id).onchange = e => { cfg[key] = e.target.checked; saveCfg(); Snd.init(); key === 'music' ? Snd.setMusic(cfg.music) : Snd.setNature(cfg.nature); $('chk-' + key).checked = cfg[key]; }; };
  snd('p-music', 'music'); snd('p-nature', 'nature');
  let spaceDown = false;
  window.addEventListener('keydown', e => {
    if (!G || e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
    if (e.code === 'Escape') { if (G.phase === 'swing') { Sw.cancel(); return; } $('pause').hidden = !$('pause').hidden; return; }
    if (!$('pause').hidden || !$('card').hidden) { if (e.code === 'Enter' && !$('card').hidden) cardNext(); return; }
    const fine = e.shiftKey ? 0.1 : G.club.putter ? 0.2 : 0.7;
    if (e.code === 'Space') { e.preventDefault(); if (!spaceDown) { spaceDown = true; swingDown(); } }
    else if (e.code === 'ArrowLeft') { e.preventDefault(); nudgeAim(-fine * DEG); }
    else if (e.code === 'ArrowRight') { e.preventDefault(); nudgeAim(fine * DEG); }
    else if (e.code === 'ArrowUp') { e.preventDefault(); stepClub(-1); }
    else if (e.code === 'ArrowDown') { e.preventDefault(); stepClub(1); }
    else if (e.code === 'KeyV') toggleView();
    else if (e.code === 'KeyC' && G.mode !== 'range') showCard(false);
  });
  window.addEventListener('keyup', e => { if (e.code === 'Space') { spaceDown = false; swingUp(); } });
  window.addEventListener('resize', () => R.resize());
}

// ---------- Menü ----------
// Vorgabenamen wandern mit der Sprache, eigene Namen bleiben
function setLang(l, keep) { Page.set(l, keep); cfg.names = cfg.names.map((n, i) => (!n || /^(Spieler|Player|Jugador) [123]$/.test(n) ? Lg('Spieler {0}', i + 1) : n)); if (Page.on) menuSync(); }
function menuSync() {
  document.querySelectorAll('.lg').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === LANG)); $('on-copy').textContent = Lg('Link kopieren');
  document.querySelectorAll('.fig').forEach(b => b.setAttribute('aria-pressed', cfg.fig[+b.dataset.p] === b.dataset.fig));
  document.querySelectorAll('.mode').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === cfg.mode));
  document.querySelectorAll('.course').forEach(b => b.setAttribute('aria-pressed', b.dataset.course === cfg.course));
  document.querySelectorAll('.pn').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === cfg.n));
  const on = cfg.n === 0 && cfg.mode !== 'range'; $('online').hidden = !on; $('b-start').textContent = on ? Lg('Runde starten') : Lg('Abschlag'); $('b-start').disabled = false; $('p1-label').textContent = on ? Lg('Dein Name') : Lg('Weißer Ball');
  if (on) lobbyEnter(); else lobbyLeave();
  $('mode-info').textContent = Lg(MODE_INFO[cfg.mode]) + (cfg.mode === 'course' ? ' ' + Lg(COURSES[cfg.course].info) : '');
  $('opt-course').hidden = cfg.mode !== 'course'; $('opt-holes').hidden = cfg.mode === 'range'; $('opt-players').hidden = cfg.mode === 'range';
  $('f2').hidden = cfg.n < 2; $('f3').hidden = cfg.n < 3;
  const total = cfg.mode === 'pitch' ? 9 : 18, ss = $('sel-start');
  if (ss.options.length !== total) { ss.innerHTML = ''; for (let i = 1; i <= total; i++) { const o = document.createElement('option'); o.value = i; o.textContent = i; ss.append(o); } }
  cfg.start = clamp(cfg.start | 0, 1, total); ss.value = cfg.start;
  const sh = $('sel-holes'); sh.querySelector('[value="b9"]').hidden = total < 18; if (total < 18 && cfg.holes === 'b9') cfg.holes = '18'; sh.value = cfg.holes;
  $('sel-diff').value = cfg.diff; $('sel-swing').value = $('p-swing').value = cfg.swing; $('sel-q').value = cfg.q; $('chk-music').checked = cfg.music; $('chk-nature').checked = cfg.nature;
  ['p1', 'p2', 'p3'].forEach((id, i) => { if (document.activeElement !== $(id)) $(id).value = cfg.names[i] || ''; });
}
function wireMenu() {
  const set = (k, v) => { cfg[k] = v; saveCfg(); menuSync(); };
  document.querySelectorAll('.lg').forEach(b => { b.onclick = () => setLang(b.dataset.lang, true); });
  document.querySelectorAll('.figs').forEach(el => { const p = +el.dataset.p; Golfer.LIST.forEach((f, i) => { const b = document.createElement('button'); b.className = 'fig'; b.type = 'button'; b.dataset.p = p; b.dataset.fig = f.id; b.style.backgroundImage = `url(${A3.base}${f.id}_p.webp)`; const de = ['Golfer im gestreiften Polo', 'Golferin in Pink', 'Golfer mit Rautenmuster'][i]; b.setAttribute('aria-label', de); Page.a.push([b, 'aria-label', de]); b.onclick = () => { const o = cfg.fig.indexOf(f.id); if (o >= 0 && o !== p) cfg.fig[o] = cfg.fig[p]; cfg.fig[p] = f.id; saveCfg(); if (cfg.n === 0) Net.set({ fg: cfg.fig[0] }); menuSync(); }; el.append(b); }); });
  document.querySelectorAll('.mode').forEach(b => { b.onclick = () => set('mode', b.dataset.mode); });
  document.querySelectorAll('.course').forEach(b => { b.onclick = () => { set('course', b.dataset.course); startDemo(); }; });
  document.querySelectorAll('.pn').forEach(b => { b.onclick = () => set('n', +b.dataset.n); });
  $('on-new').onclick = () => Net.create(); const jn = () => Net.join($('on-in').value); $('on-join').onclick = jn; $('on-in').onkeydown = e => { if (e.key === 'Enter') jn(); }; $('on-leave').onclick = () => Net.leave();
  $('on-copy').onclick = () => { const t = /^(127|localhost)/.test(location.hostname) ? Net.code : Leitung.link(Net.code).replace('?join=', '?raum='); try { navigator.clipboard.writeText(t).then(() => { $('on-copy').textContent = Lg('Kopiert'); setTimeout(() => { $('on-copy').textContent = Lg('Link kopieren'); }, 1500); }, () => {}); } catch (e) { /* ohne Zwischenablage */ } };
  Net.onChange(() => { if (!G) { lobbyDraw(); lobbyJoin(); } }); setInterval(() => { if (!G && cfg.n === 0) lobbyDraw(); }, 1500);
  $('sel-holes').onchange = e => set('holes', e.target.value); $('sel-start').onchange = e => set('start', +e.target.value);
  $('sel-diff').onchange = e => set('diff', e.target.value); $('sel-q').onchange = e => { set('q', e.target.value); R.setQuality(cfg.q); startDemo(); };
  $('chk-music').onchange = e => { set('music', e.target.checked); Snd.init(); Snd.setMusic(cfg.music); };
  $('chk-nature').onchange = e => { set('nature', e.target.checked); Snd.init(); Snd.setNature(cfg.nature); };
  ['p1', 'p2', 'p3'].forEach((id, i) => { $(id).oninput = e => { cfg.names[i] = e.target.value; saveCfg(); if (i === 0 && cfg.n === 0) Net.set({ n: e.target.value.trim().slice(0, 14) || Lg('Spieler ') }); }; });
  $('b-start').onclick = () => { if (cfg.n === 0 && cfg.mode !== 'range') lobbyStart(); else startRound(); };
}
// Ruhige Kamerafahrt um ein Grün als Hintergrund des Menüs
let demoN = 0;
async function startDemo() {
  const me = ++demoN; await A3.plants(Veg.names((COURSES[cfg.course] || COURSES.bandama).theme)); if (G || me !== demoN) return;
  const c = COURSES[cfg.course] || COURSES.bandama, idx = c.id === 'lahinch' ? 4 : 2, W = buildHole(c, idx, 3);
  W.trees = W.trees.filter(t => Math.hypot(t.x - W.hole.x, t.z - W.hole.z) > 44);
  R.load(W); const sp = (c.wind[0] + c.wind[1]) / 2, dir = 1.1;
  demo = { W, t: Math.random() * 40, wind: { speed: sp, dir, x: Math.sin(dir) * sp, z: -Math.cos(dir) * sp } };
  const h = W.hole; R.cam.pos.set(h.x + 20, h.y + 10, h.z + 24); R.cam.tgt.set(h.x, h.y + 1, h.z);
}

// ---------- Start ----------
async function boot(data) {
  const qs = new URLSearchParams(location.search); if (qs.get('raum') || qs.get('join') || qs.has('online')) { cfg.n = 0; if (cfg.mode === 'range') cfg.mode = 'course'; }
  calibrateClubs(); setLang(LANG);
  R.init($('view'), cfg.q); $('load-txt').textContent = 'Golf Sol 3D'; $('loading').hidden = false;
  try { await A3.start(p => { $('load-sub').textContent = Lg('Landschaft wird geladen, {0} %', Math.round(p * 100)); }); } catch (e) { $('load-sub').textContent = Lg('Die Spieldateien konnten nicht geladen werden. ({0})', e.message); return; }
  await A3.plants(Veg.names((COURSES[cfg.course] || COURSES.bandama).theme)); $('loading').hidden = true; $('load-sub').textContent = Lg('Gelände wird aufgebaut'); if (cfg.n === 0) $('opt-players').scrollIntoView({ block: 'center' });
  wireMenu(); wireGame(); Page.on = true; setLang(LANG); if (!Array.isArray(cfg.fig) || cfg.fig.length !== 3) cfg.fig = ['g1', 'g2', 'g3']; menuSync(); gaugeStatic();
  if (data && data.cfg) Object.assign(cfg, data.cfg);
  if (data && data.round && cfg.n !== 0) { cfg.mode = data.round.mode; if (data.round.mode === 'course') cfg.course = data.round.courseId; cfg.n = data.round.players.length; startRound(data.round); }
  else startDemo();
  requestAnimationFrame(frame);
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ cfg, round: G && G.mode !== 'range' && !G.net ? { mode: G.mode, courseId: G.courseId, list: G.list, hi: G.hi, seed: G.seed, players: G.players.map(p => ({ name: p.name, scores: p.scores })) } : null }));
if (hot && hot.ready) hot.ready(boot); else boot((hot && hot.data) || {});
// Für Tests von außen erreichbar
window.GolfSol = { get ready() { return !!(demo || G); }, get G() { return G; }, R, cfg, Net, startRound, toMenu, showCard, swingDown, swingUp, fps, Sw, Club, Golfer, LgMiss, get LANG() { return LANG; }, setLang, shot(p, u) { G.phase = 'acc'; G.meter.p = p; strike(u || 0); } };

})();
