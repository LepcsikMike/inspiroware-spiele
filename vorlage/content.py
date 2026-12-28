"""Alle Texte und Spiele von spiele.inspiroware.com. build.py macht daraus die Webseite.

Ein neues Spiel eintragen:
1. Spiel nach play/KURZNAME/index.html legen, Bilder nach img/ (KURZNAME-0, -1, -2 als webp, dazu kleine Fassungen mit -s, und KURZNAME-og.jpg).
2. In SPIELE einen Block kopieren und anpassen. Die Reihenfolge hier ist die Reihenfolge auf der Webseite, Bild 1 ist das Titelbild.
3. Bei neuen Figuren, Geräuschen oder Bausteinen auch EINZELSEITEN["info"] und LIZENZTEXT ergänzen.
Startseiten, 404, "Weitere Spiele", Suchmaschinenliste und sitemap.xml entstehen von allein.

download: Dateiname der Downloads ohne Endung, zum Beispiel "Liga-Sol-3D". Leer bedeutet: nur im Browser.
weitere: eigene Reihenfolge unter "Weitere Spiele", nur wenn sie von der Startseite abweichen soll.
online_text: Text zum Online-Spiel. Fehlt er, erscheint der Abschnitt nicht.
Die Texte sind HTML: Anführungszeichen " in Titel und Beschreibung vermeiden. Regel: keine Gedankenstriche.
"""

SPIELE = [
    {
        'slug': 'skate-sol',
        'farbe': '#ffc42e',
        'download': '',
        'spielmodus': 'SinglePlayer',
        'galerie': [0, 2],
        'galerie_umbruch': False,
        'en': {
            'name': 'Skate Sol 3D',
            'art': 'Skateboarding',
            'titel': 'Skate Sol 3D: free 3D skateboard game in your browser',
            'desc': 'Skate through a giant city, a jungle and volcano land: seven huge parks, 13 boards, 61 tricks and cars to drive. Free in your browser, no ads.',
            'kurz': 'Your board. Your city. Just roll.',
            'lead': 'Skateboarding in 3D through Ciudad Sol, a giant city with streets, traffic and houses you can enter. A dense jungle starts on one side of the city, a land of volcanoes on the other. Choose your board, chain your tricks and make the volcano erupt.',
            'laedt': 'Loads in your browser, about 14 MB. No installation.',
            'spieler': '1',
            'geraet': 'Computer with keyboard',
            'punkte': [
                '13 boards that ride differently, from the mini to the fast longboard and the e-board. Trick board and surfskate are yours from the start, you buy the others with coins from the game.',
                '61 tricks with a trick book: flips, grabs, grinds, wallrides, slides, body flips and full loops in round tunnels.',
                'Seven giant skateparks and a map of the whole world: tap any spot and you are there. Look for the 13 abandoned houses and factories, skate inside, get onto the roof and do your tricks up there.',
                'Parque del Fuego, the fire park: pass all eight trials and the volcano erupts.',
                'Buy a car in the city with your coins and drive it through the streets, the jungle and up the volcano.',
                'Three more places: Hafen Sol by the sea, Plaza Vieja in the old town and Crater Park at the volcano.',
                'Free session without a clock, or a two minute run for the best score.',
                'Collect coins with your tricks and spend them in the city on boards, cars, clothes or even a house. It is play money, nothing costs real money.',
                'Easy mode for beginners, real mode for precise landings. By day, in the evening or at night.',
            ],
        },
        'de': {
            'name': 'Skate Sol 3D',
            'art': 'Skateboard',
            'titel': 'Skate Sol 3D: kostenloses 3D-Skateboardspiel im Browser',
            'desc': 'Skate durch Großstadt, Dschungel und Vulkanland: sieben riesige Parks, 13 Boards, 61 Tricks und Autos zum Fahren. Kostenlos im Browser, ohne Werbung.',
            'kurz': 'Dein Board. Deine Stadt. Einfach rollen.',
            'lead': 'Skateboard in 3D durch Ciudad Sol, eine riesige Stadt mit Straßen, Verkehr und Häusern, in die du hineingehen kannst. Auf der einen Seite beginnt ein dichter Dschungel, auf der anderen das Land der Vulkane. Wähle dein Board, verbinde deine Tricks und bring den Vulkan zum Ausbruch.',
            'laedt': 'Lädt im Browser, etwa 14 MB. Keine Installation.',
            'spieler': '1',
            'geraet': 'Computer mit Tastatur',
            'punkte': [
                '13 Boards, die sich verschieden fahren, vom Mini bis zum schnellen Longboard und E-Board. Trickboard und Surfskate hast du von Anfang an, die anderen kaufst du mit Münzen aus dem Spiel.',
                '61 Tricks mit Trickbuch: Flips, Grabs, Grinds, Wallrides, Slides, Saltos und ganze Runden in runden Tunneln.',
                'Sieben riesige Skateparks und eine Karte der ganzen Welt: Tippe auf eine Stelle und du bist dort. Dazu 13 verlassene Häuser und Fabriken: hineinfahren, aufs Dach und dort oben Tricks machen.',
                'Parque del Fuego, der Feuerpark: Schaff alle acht Prüfungen, dann bricht der Vulkan aus.',
                'Kauf dir in der Stadt mit deinen Münzen ein Auto und fahr damit durch die Straßen, den Dschungel und auf den Vulkan.',
                'Drei weitere Plätze: Hafen Sol am Meer, Plaza Vieja in der Altstadt und Krater-Park am Vulkan.',
                'Freie Session ohne Uhr oder ein Lauf von zwei Minuten um die beste Punktzahl.',
                'Sammle mit deinen Tricks Münzen und gib sie in der Stadt für Boards, Autos, Kleidung oder sogar ein Haus aus. Das ist Spielgeld, nichts kostet echtes Geld.',
                'Einfacher Modus zum Einsteigen, echter Modus für genaue Landungen. Bei Tag, am Abend oder in der Nacht.',
            ],
        },
        'es': {
            'name': 'Skate Sol 3D',
            'art': 'Skate',
            'titel': 'Skate Sol 3D: juego de skate 3D gratis en el navegador',
            'desc': 'Patina por una ciudad gigante, la selva y la tierra de volcanes: siete parques enormes, 13 tablas, 61 trucos y coches. Gratis en el navegador, sin anuncios.',
            'kurz': 'Tu tabla. Tu ciudad. A rodar.',
            'lead': 'Skate en 3D por Ciudad Sol, una ciudad gigante con calles, tráfico y casas en las que puedes entrar. A un lado empieza una selva muy densa y al otro la tierra de los volcanes. Elige tu tabla, encadena trucos y haz que el volcán explote.',
            'laedt': 'Se carga en el navegador, unos 14 MB. Sin instalación.',
            'spieler': '1',
            'geraet': 'Ordenador con teclado',
            'punkte': [
                '13 tablas que se conducen de forma distinta, desde la mini hasta el longboard rápido y la eléctrica. La de trucos y el surfskate son tuyos desde el principio, las demás se compran con monedas del juego.',
                '61 trucos con su libro: flips, grabs, grinds, wallrides, slides, mortales y vueltas completas en túneles redondos.',
                'Siete skateparks gigantes y un mapa del mundo entero: pulsa en un sitio y ya estás allí. Busca las 13 casas y fábricas abandonadas: entra, sube al tejado y haz trucos allí arriba.',
                'Parque del Fuego: supera las ocho pruebas y el volcán explota.',
                'Compra un coche en la ciudad con tus monedas y condúcelo por las calles, la selva y hasta la cima del volcán.',
                'Tres lugares más: Hafen Sol junto al mar, Plaza Vieja en el casco antiguo y Parque del Cráter en el volcán.',
                'Sesión libre sin reloj o una ronda de dos minutos para lograr la mejor puntuación.',
                'Gana monedas con tus trucos y gástalas en la ciudad en tablas, coches, ropa o incluso una casa. Es dinero de juego, nada cuesta dinero real.',
                'Modo fácil para empezar, modo real para aterrizajes precisos. De día, al atardecer o de noche.',
            ],
        },
    },
    {
        'slug': 'voley-sol',
        'farbe': '#3fd0c4',
        'download': '',
        'spielmodus': ['SinglePlayer', 'MultiPlayer'],
        'galerie': [0, 2],
        'galerie_umbruch': False,
        'weitere': ['skate-sol', 'tennis-sol', 'basket-sol', 'liga-sol', 'inselbaron', 'schach'],
        'en': {
            'name': 'Voley Sol 3D',
            'art': 'Volleyball',
            'titel': 'Voley Sol 3D: free 3D volleyball game in your browser',
            'desc': 'Build your team, win the league and the cup and play volleyball online with friends. Free 3D volleyball game in your browser, no ads and no purchases.',
            'kurz': 'Your team. Your league. Your arena.',
            'lead': 'Six against six volleyball in 3D with full stands, a referee and a real libero. Create your own club, sign players and lead your team to the title.',
            'laedt': 'Loads in your browser, about 7 MB. No installation.',
            'spieler': '1 against the computer, 2 online, up to 3 in the online league',
            'geraet': 'Computer with keyboard, or phone and tablet held sideways',
            'punkte': [
                'Career: your own club, a league with 20 teams, a cup, transfers and training.',
                'Friendly match against a club of your choice, or a tournament with national teams.',
                'Jump serve, float serve, pass, set, spike, tip, lob and block with the right timing.',
                'Real rules: three touches, rotation, libero, substitutions and sets with two points difference.',
                'Training: serve, receive, attack, block and free play.',
                'Online with a friend using a code, or an online league for two or three players.',
                'Kids mode: receiving and jumping happen on their own, you aim and choose.',
            ],
            'online_text': 'Free, no sign-up and no email. In the game choose “Play online”, get a code and send it to your friend. They type it in and off you go. You each lead your own team.',
        },
        'de': {
            'name': 'Voley Sol 3D',
            'art': 'Volleyball',
            'titel': 'Voley Sol 3D: kostenloses 3D-Volleyballspiel im Browser',
            'desc': 'Baue dein Team auf, gewinne Liga und Pokal und spiele online mit Freunden. Kostenloses 3D-Volleyballspiel im Browser, ohne Werbung und Käufe.',
            'kurz': 'Dein Team. Deine Liga. Deine Halle.',
            'lead': 'Volleyball sechs gegen sechs in 3D mit vollen Rängen, Schiedsrichter und echtem Libero. Gründe deinen eigenen Verein, verpflichte Spieler und führe dein Team zum Titel.',
            'laedt': 'Lädt im Browser, etwa 7 MB. Keine Installation.',
            'spieler': '1 gegen den Computer, 2 online, bis zu 3 in der Online-Liga',
            'geraet': 'Computer mit Tastatur, oder Handy und Tablet quer',
            'punkte': [
                'Karriere: eigener Verein, Liga mit 20 Teams, Pokal, Transfers und Training.',
                'Freundschaftsspiel gegen einen Verein deiner Wahl oder ein Turnier mit Nationalteams.',
                'Sprungaufschlag, Flatteraufschlag, Annahme, Zuspiel, Schmetterball, Finte, Lob und Block mit dem richtigen Timing.',
                'Echte Regeln: drei Ballkontakte, Rotation, Libero, Wechsel und Sätze mit zwei Punkten Abstand.',
                'Training: Aufschlag, Annahme, Angriff, Block und freies Spiel.',
                'Online mit einem Freund per Code, oder eine Online-Liga für zwei oder drei Spieler.',
                'Kindermodus: Annahme und Absprung gehen von selbst, du zielst und wählst.',
            ],
            'online_text': 'Kostenlos, ohne Anmeldung und ohne E-Mail. Wähle im Spiel „Online spielen“, hol dir einen Code und schick ihn deinem Freund. Er gibt ihn ein, und es geht los. Jeder führt sein eigenes Team.',
        },
        'es': {
            'name': 'Voley Sol 3D',
            'art': 'Voleibol',
            'titel': 'Voley Sol 3D: juego de voleibol 3D gratis en el navegador',
            'desc': 'Crea tu equipo, gana la liga y la copa y juega en línea con amigos. Juego de voleibol 3D gratis en el navegador, sin anuncios ni compras.',
            'kurz': 'Tu equipo. Tu liga. Tu pabellón.',
            'lead': 'Voleibol seis contra seis en 3D con las gradas llenas, árbitro y un líbero de verdad. Crea tu propio club, ficha jugadores y lleva a tu equipo al título.',
            'laedt': 'Se carga en el navegador, unos 7 MB. Sin instalación.',
            'spieler': '1 contra el ordenador, 2 en línea, hasta 3 en la liga en línea',
            'geraet': 'Ordenador con teclado, o móvil y tableta en horizontal',
            'punkte': [
                'Carrera: tu propio club, una liga con 20 equipos, copa, fichajes y entrenamiento.',
                'Partido amistoso contra el club que elijas o un torneo con selecciones nacionales.',
                'Saque en salto, saque flotante, recepción, colocación, remate, finta, globo y bloqueo en el momento justo.',
                'Reglas de verdad: tres toques, rotación, líbero, cambios y sets con dos puntos de diferencia.',
                'Entrenamiento: saque, recepción, ataque, bloqueo y juego libre.',
                'En línea con un amigo con un código, o una liga en línea para dos o tres jugadores.',
                'Modo infantil: la recepción y el salto van solos, tú apuntas y eliges.',
            ],
            'online_text': 'Gratis, sin registro y sin correo. En el juego elige «Jugar en línea», pide un código y envíaselo a tu amigo. Lo escribe y empezáis. Cada uno dirige su propio equipo.',
        },
    },
    {
        'slug': 'basket-sol',
        'farbe': '#ff7a3d',
        'download': '',
        'spielmodus': ['SinglePlayer', 'MultiPlayer'],
        'galerie': [0, 2],
        'galerie_umbruch': False,
        'weitere': ['skate-sol', 'voley-sol', 'tennis-sol', 'liga-sol', 'inselbaron', 'schach'],
        'en': {
            'name': 'Basket Sol 3D',
            'art': 'Basketball',
            'titel': 'Basket Sol 3D: free 3D basketball game in your browser',
            'desc': 'Create your team, win the league and the cup and go for the Nations Cup. Free 3D basketball game, no ads, no purchases, right in your browser.',
            'kurz': 'Your club. Your league. Your arena.',
            'lead': 'Basketball in 3D, five against five in a full house. Create your own team, train your players and hit the shot at the buzzer.',
            'laedt': 'Loads in your browser, about 7 MB. No installation.',
            'spieler': '1 against the computer, or online with friends',
            'geraet': 'Computer with keyboard, or phone and tablet held sideways',
            'punkte': [
                'League with 20 clubs, cup and your own team: colours, crest, players and transfer market.',
                'Nations Cup: pick your country and play from the group stage to the final.',
                'Real basketball: four quarters, 24-second clock, fouls, free throws and overtime.',
                'Hold and release in the green zone: jump shots, threes, layups and dunks with slow motion.',
                'Crossover, spin move, step-back, alley-oop, blocks and steals.',
                'Training: three-point contest, free throws, dribbling, defense and free play.',
                'Kids mode: easier shots, no fouls and a gentle opponent.',
            ],
            'online_text': 'Free, no sign-up and no email. In the game choose “Play online”, get a code and send it to your friend. They type it in and off you go. You can play a single game or a whole league together.',
        },
        'de': {
            'name': 'Basket Sol 3D',
            'art': 'Basketball',
            'titel': 'Basket Sol 3D: kostenloses 3D-Basketballspiel im Browser',
            'desc': 'Erstelle dein Team, gewinne Liga und Pokal und hol dir den Welt-Cup. Kostenloses 3D-Basketballspiel im Browser, ohne Werbung und Käufe.',
            'kurz': 'Dein Verein. Deine Liga. Deine Halle.',
            'lead': 'Basketball in 3D, fünf gegen fünf in der vollen Halle. Erstelle dein eigenes Team, trainiere deine Spieler und triff den Wurf mit der Schlusssirene.',
            'laedt': 'Lädt im Browser, etwa 7 MB. Keine Installation.',
            'spieler': '1 gegen den Computer oder online mit Freunden',
            'geraet': 'Computer mit Tastatur, oder Handy und Tablet quer',
            'punkte': [
                'Liga mit 20 Vereinen, Pokal und eigenem Team: Farben, Wappen, Spieler und Transfermarkt.',
                'Welt-Cup: Wähle dein Land und spiel dich von der Gruppe bis ins Finale.',
                'Echter Basketball: vier Viertel, 24-Sekunden-Uhr, Fouls, Freiwürfe und Verlängerung.',
                'Halten und im grünen Bereich loslassen: Sprungwürfe, Dreier, Korbleger und Dunks mit Zeitlupe.',
                'Crossover, Spin Move, Step-back, Alley-oop, Blocks und Steals.',
                'Training: Dreier-Wettbewerb, Freiwürfe, Dribbling, Verteidigung und freies Spiel.',
                'Kindermodus: Der Wurf trifft leichter, es gibt keine Fouls und einen leichten Gegner.',
            ],
            'online_text': 'Kostenlos, ohne Anmeldung und ohne E-Mail. Wähle im Spiel „Online spielen“, hol dir einen Code und schick ihn deinem Freund. Er gibt ihn ein, und es geht los. Ihr könnt ein einzelnes Spiel oder eine ganze Liga zusammen spielen.',
        },
        'es': {
            'name': 'Basket Sol 3D',
            'art': 'Baloncesto',
            'titel': 'Basket Sol 3D: juego de baloncesto 3D gratis en el navegador',
            'desc': 'Crea tu equipo, gana la liga y la copa y ve a por la Copa de Naciones. Juego de baloncesto 3D gratis en el navegador, sin anuncios ni compras.',
            'kurz': 'Tu club. Tu liga. Tu pabellón.',
            'lead': 'Baloncesto en 3D, cinco contra cinco con el pabellón lleno. Crea tu propio equipo, entrena a tus jugadores y mete la canasta sobre la bocina.',
            'laedt': 'Se carga en el navegador, unos 7 MB. Sin instalación.',
            'spieler': '1 contra el ordenador o en línea con amigos',
            'geraet': 'Ordenador con teclado, o móvil y tableta en horizontal',
            'punkte': [
                'Liga con 20 clubes, copa y equipo propio: colores, escudo, jugadores y mercado de fichajes.',
                'Copa de Naciones: elige tu país y juega desde el grupo hasta la final.',
                'Baloncesto de verdad: cuatro cuartos, reloj de 24 segundos, faltas, tiros libres y prórroga.',
                'Mantén y suelta en la zona verde: tiros en suspensión, triples, bandejas y mates a cámara lenta.',
                'Crossover, reverso, step-back, alley-oop, tapones y robos.',
                'Entrenamiento: concurso de triples, tiros libres, bote, defensa y juego libre.',
                'Modo infantil: tiros más fáciles, sin faltas y con un rival fácil.',
            ],
            'online_text': 'Gratis, sin registro y sin correo. En el juego elige «Jugar en línea», pide un código y envíaselo a tu amigo. Lo escribe y empezáis. Podéis jugar un partido suelto o una liga entera juntos.',
        },
    },
    {
        'slug': 'tennis-sol',
        'farbe': '#ff9f5a',
        'download': '',
        'spielmodus': ['SinglePlayer', 'MultiPlayer'],
        'galerie': [0, 2],
        'galerie_umbruch': False,
        'weitere': ['skate-sol', 'voley-sol', 'basket-sol', 'liga-sol', 'inselbaron', 'schach'],
        'en': {
            'name': 'Tennis Sol 3D',
            'art': 'Tennis',
            'titel': 'Tennis Sol 3D: free 3D tennis game in your browser',
            'desc': 'Create your player, win tournaments on hard court, clay and grass and become world number 1. Free 3D tennis game, no ads, no purchases, right in your browser.',
            'kurz': 'Your racket. Your tour. Your match point.',
            'lead': 'Tennis in 3D with full stands on hard court, clay and grass. Create your own player, train your skills and climb to the top of the world ranking.',
            'laedt': 'Loads in your browser, about 6 MB. No installation.',
            'spieler': '1 against the computer, 2 on one device or online',
            'geraet': 'Computer with keyboard, or phone and tablet held sideways',
            'punkte': [
                'Career: your own player, eight tournaments per season and a world ranking.',
                'Tournament with 16 players, or a single match against an opponent of your choice.',
                'Three surfaces: the ball bounces differently on hard court, clay and grass.',
                'Topspin, slice, lob, drop shot, smash and serve with real tennis scoring.',
                'Training: serve, groundstrokes and target practice.',
                'Two players on one device, or online with a friend using a code.',
                'Kids mode: running and hitting happen on their own, you just aim.',
            ],
            'online_text': 'Free, no sign-up and no email. In the game choose “Play online”, get a code and send it to your friend. They type it in and off you go. You both see the court from your own side.',
        },
        'de': {
            'name': 'Tennis Sol 3D',
            'art': 'Tennis',
            'titel': 'Tennis Sol 3D: kostenloses 3D-Tennisspiel im Browser',
            'desc': 'Erstelle deinen Spieler, gewinne Turniere auf Hartplatz, Sand und Rasen und werde die Nummer 1. Kostenloses 3D-Tennisspiel im Browser, ohne Werbung und Käufe.',
            'kurz': 'Dein Schläger. Deine Tour. Dein Matchball.',
            'lead': 'Tennis in 3D mit vollen Rängen auf Hartplatz, Sand und Rasen. Erstelle deinen eigenen Spieler, trainiere seine Fähigkeiten und spiel dich an die Spitze der Weltrangliste.',
            'laedt': 'Lädt im Browser, etwa 6 MB. Keine Installation.',
            'spieler': '1 gegen den Computer, 2 an einem Gerät oder online',
            'geraet': 'Computer mit Tastatur, oder Handy und Tablet quer',
            'punkte': [
                'Karriere: eigener Spieler, acht Turniere pro Saison und eine Weltrangliste.',
                'Turnier mit 16 Spielern oder ein einzelnes Match gegen einen Gegner deiner Wahl.',
                'Drei Beläge: Auf Hartplatz, Sand und Rasen springt der Ball anders ab.',
                'Topspin, Slice, Lob, Stoppball, Schmetterball und Aufschlag mit echter Tenniszählung.',
                'Training: Aufschlag, Grundschläge und Zielschießen.',
                'Zu zweit an einem Gerät oder online mit einem Freund per Code.',
                'Kindermodus: Laufen und Schlagen gehen von selbst, du zielst nur.',
            ],
            'online_text': 'Kostenlos, ohne Anmeldung und ohne E-Mail. Wähle im Spiel „Online spielen“, hol dir einen Code und schick ihn deinem Freund. Er gibt ihn ein, und es geht los. Jeder sieht den Platz von seiner eigenen Seite.',
        },
        'es': {
            'name': 'Tennis Sol 3D',
            'art': 'Tenis',
            'titel': 'Tennis Sol 3D: juego de tenis 3D gratis en el navegador',
            'desc': 'Crea tu jugador, gana torneos en pista dura, tierra batida y hierba y llega al número 1. Juego de tenis 3D gratis en el navegador, sin anuncios ni compras.',
            'kurz': 'Tu raqueta. Tu circuito. Tu punto de partido.',
            'lead': 'Tenis en 3D con las gradas llenas en pista dura, tierra batida y hierba. Crea tu propio jugador, entrena sus habilidades y llega a lo más alto del ranking mundial.',
            'laedt': 'Se carga en el navegador, unos 6 MB. Sin instalación.',
            'spieler': '1 contra el ordenador, 2 en un dispositivo o en línea',
            'geraet': 'Ordenador con teclado, o móvil y tableta en horizontal',
            'punkte': [
                'Carrera: tu propio jugador, ocho torneos por temporada y un ranking mundial.',
                'Torneo con 16 jugadores o un partido suelto contra el rival que elijas.',
                'Tres superficies: la bola bota distinto en pista dura, tierra batida y hierba.',
                'Liftado, cortado, globo, dejada, remate y saque con el marcador real del tenis.',
                'Entrenamiento: saque, golpes de fondo y tiro al blanco.',
                'Dos jugadores en un dispositivo, o en línea con un amigo con un código.',
                'Modo infantil: correr y golpear van solos, tú solo apuntas.',
            ],
            'online_text': 'Gratis, sin registro y sin correo. En el juego elige «Jugar en línea», pide un código y envíaselo a tu amigo. Lo escribe y empezáis. Cada uno ve la pista desde su lado.',
        },
    },
    {
        'slug': 'inselbaron',
        'farbe': '#f2b84b',
        'download': 'Inselbaron-3D',
        'spielmodus': 'SinglePlayer',
        'galerie': [0, 1],
        'galerie_umbruch': True,
        'en': {
            'name': 'Inselbaron 3D',
            'art': 'Board game',
            'titel': 'Inselbaron 3D: free 3D board game in your browser',
            'desc': 'Roll the dice around a living Canary island, buy plots and build. Free 3D board game for families, no ads, no purchases. Play in the browser or download.',
            'kurz': 'Buy, build and trade around the Canary Islands.',
            'lead': 'A cosy board game in 3D. Roll the dice around an island with a volcano, beaches and ferries, buy plots and build them up. Play against friendly computer players or with your family on the same device.',
            'laedt': 'Loads in your browser, about 8 MB. No installation.',
            'spieler': '1 or more, on one device or up to 4 online',
            'geraet': 'Computer with mouse',
            'punkte': [
                'Quick game: a fixed number of rounds or minutes, whoever owns the most wins.',
                'Campaign: seven islands, each with its own special rule.',
                'Family mode: simpler rules and quiz questions about the Canary Islands.',
                'First game with tips that explain every step.',
                'Custom board: your own names and prices, for your town or your family.',
                'Online with friends: up to 4 players with a code or link.',
                'Narrator, sound effects and music.',
            ],
            'online_text': 'Free, no sign-up and no email. In the game choose the online mode, tap Create and send the code to your friend. Your friend types it in and off you go.',
        },
        'de': {
            'name': 'Inselbaron 3D',
            'art': 'Brettspiel',
            'titel': 'Inselbaron 3D: kostenloses 3D-Brettspiel im Browser',
            'desc': 'Würfle über eine lebendige Kanareninsel, kaufe Grundstücke und baue aus. Kostenloses 3D-Brettspiel für Familien, ohne Werbung und Käufe. Im Browser oder als Download.',
            'kurz': 'Kaufen, bauen und handeln rund um die Kanaren.',
            'lead': 'Ein gemütliches Brettspiel in 3D. Würfle über eine Insel mit Vulkan, Stränden und Fähren, kaufe Grundstücke und baue sie aus. Spiel gegen freundliche Computer-Gegner oder mit der Familie am selben Gerät.',
            'laedt': 'Lädt im Browser, etwa 8 MB. Keine Installation.',
            'spieler': '1 oder mehr, an einem Gerät oder bis zu 4 online',
            'geraet': 'Computer mit Maus',
            'punkte': [
                'Schnelle Partie: feste Runden oder Minuten, wer am Ende am meisten besitzt, gewinnt.',
                'Kampagne: sieben Inseln, jede mit einer eigenen Sonderregel.',
                'Familienmodus: einfachere Regeln und Wissensfragen über die Kanaren.',
                'Erste Partie mit Tipps, die jeden Schritt erklären.',
                'Eigenes Brett: eigene Namen und Preise, zum Beispiel für eure Stadt oder Familie.',
                'Online mit Freunden: bis zu 4 Personen per Code oder Link.',
                'Erzähler, Geräusche und Musik.',
            ],
            'online_text': 'Kostenlos, ohne Anmeldung und ohne E-Mail. Wähle im Spiel das Online-Spiel, tippe auf Erstellen und schick deinem Freund den Code. Er gibt ihn ein, und es geht los.',
        },
        'es': {
            'name': 'Inselbaron 3D',
            'art': 'Juego de mesa',
            'titel': 'Inselbaron 3D: juego de mesa 3D gratis en el navegador',
            'desc': 'Tira los dados por una isla canaria llena de vida, compra terrenos y construye. Juego de mesa 3D gratis para familias, sin anuncios ni compras.',
            'kurz': 'Compra, construye y negocia por las Islas Canarias.',
            'lead': 'Un juego de mesa acogedor en 3D. Tira los dados por una isla con volcán, playas y ferris, compra terrenos y constrúyelos. Juega contra rivales amables del ordenador o en familia en el mismo dispositivo.',
            'laedt': 'Se carga en el navegador, unos 8 MB. Sin instalación.',
            'spieler': '1 o más, en un dispositivo o hasta 4 online',
            'geraet': 'Ordenador con ratón',
            'punkte': [
                'Partida rápida: un número fijo de rondas o minutos, gana quien más posea.',
                'Campaña: siete islas, cada una con su propia regla especial.',
                'Modo familiar: reglas más sencillas y preguntas sobre las Islas Canarias.',
                'Primera partida con consejos que explican cada paso.',
                'Tablero propio: tus propios nombres y precios, para tu ciudad o tu familia.',
                'Online con amigos: hasta 4 personas con un código o enlace.',
                'Narrador, efectos de sonido y música.',
            ],
            'online_text': 'Gratis, sin registro y sin correo. En el juego elige el modo online, toca Crear y envía el código a tu amigo. Él lo escribe y empezáis.',
        },
    },
    {
        'slug': 'liga-sol',
        'farbe': '#d9f24b',
        'download': 'Liga-Sol-3D',
        'spielmodus': 'SinglePlayer',
        'galerie': [0, 1],
        'galerie_umbruch': True,
        'en': {
            'name': 'Liga Sol 3D',
            'art': 'Football',
            'titel': 'Liga Sol 3D: free 3D football game in your browser',
            'desc': 'Found your own club, choose colours and players and play a whole season. Free 3D football game, no ads, no purchases. Play in the browser or download.',
            'kurz': 'Your club. Your league. Your stadium.',
            'lead': 'Football in 3D with full stands. Create your own club, pick colours, formation and players, and play your way through a whole season of the Liga Sol.',
            'laedt': 'Loads in your browser, about 9 MB. No installation.',
            'spieler': '1 against the computer, up to 3 online',
            'geraet': 'Computer with keyboard, or phone and tablet held sideways',
            'punkte': [
                'Your own team: name, colours, formation and players.',
                'League with table: a season of 11 or 22 matchdays.',
                'Friendly match against a club of your choice.',
                'Training: penalties, free kicks, corners, tricks, goalkeeping and free play.',
                'Adjustable difficulty, match length, sound and music.',
                'Online with friends: a single match, or two or three of you in the same league, with a code or link.',
                'Big stadium atmosphere with commentary and crowds.',
            ],
            'online_text': "Free, no sign-up and no email. In the game choose “Play online”, create a single match or a league and send the code to your friends. They type it in and off you go. In the league, two or three of you play the same season: against each other and against the computer's clubs.",
        },
        'de': {
            'name': 'Liga Sol 3D',
            'art': 'Fußball',
            'titel': 'Liga Sol 3D: kostenloses 3D-Fußballspiel im Browser',
            'desc': 'Gründe deinen eigenen Verein, wähle Farben und Spieler und spiel eine ganze Saison. Kostenloses 3D-Fußballspiel ohne Werbung und Käufe. Im Browser oder als Download.',
            'kurz': 'Dein Verein. Deine Liga. Dein Stadion.',
            'lead': 'Fußball in 3D mit vollen Rängen. Gründe deinen eigenen Verein, wähle Farben, Aufstellung und Spieler und spiel dich durch eine ganze Saison der Liga Sol.',
            'laedt': 'Lädt im Browser, etwa 9 MB. Keine Installation.',
            'spieler': '1 gegen den Computer, online bis zu 3',
            'geraet': 'Computer mit Tastatur, oder Handy und Tablet quer',
            'punkte': [
                'Eigenes Team: Name, Farben, Aufstellung und Spieler.',
                'Liga mit Tabelle: eine Saison mit 11 oder 22 Spieltagen.',
                'Freundschaftsspiel gegen einen Verein deiner Wahl.',
                'Training: Elfmeter, Freistöße, Ecken, Tricks, Torwart und freies Spiel.',
                'Schwierigkeit, Spiellänge, Ton und Musik einstellbar.',
                'Online mit Freunden: ein einzelnes Spiel oder zu zweit und zu dritt in derselben Liga, per Code oder Link.',
                'Stadionstimmung mit vollen Rängen.',
            ],
            'online_text': 'Kostenlos, ohne Anmeldung und ohne E-Mail. Wähle im Spiel „Online spielen“, erstelle ein einzelnes Spiel oder eine Liga und schick deinen Freunden den Code. Sie geben ihn ein, und es geht los. In der Liga spielt ihr zu zweit oder zu dritt dieselbe Saison: gegeneinander und gegen die Vereine des Computers.',
        },
        'es': {
            'name': 'Liga Sol 3D',
            'art': 'Fútbol',
            'titel': 'Liga Sol 3D: juego de fútbol 3D gratis en el navegador',
            'desc': 'Funda tu propio club, elige colores y jugadores y juega toda una temporada. Juego de fútbol 3D gratis, sin anuncios ni compras.',
            'kurz': 'Tu club. Tu liga. Tu estadio.',
            'lead': 'Fútbol en 3D con las gradas llenas. Crea tu propio club, elige colores, formación y jugadores, y juega toda una temporada de la Liga Sol.',
            'laedt': 'Se carga en el navegador, unos 9 MB. Sin instalación.',
            'spieler': '1 contra el ordenador, hasta 3 online',
            'geraet': 'Ordenador con teclado, o móvil y tableta en horizontal',
            'punkte': [
                'Tu propio equipo: nombre, colores, formación y jugadores.',
                'Liga con clasificación: una temporada de 11 o 22 jornadas.',
                'Partido amistoso contra el club que elijas.',
                'Entrenamiento: penaltis, faltas, córners, regates, portero y juego libre.',
                'Dificultad, duración, sonido y música ajustables.',
                'Online con amigos: un solo partido, o dos o tres en la misma liga, con un código o enlace.',
                'Ambiente de estadio con las gradas llenas.',
            ],
            'online_text': 'Gratis, sin registro y sin correo. En el juego elige «Jugar en línea», crea un solo partido o una liga y envía el código a tus amigos. Lo escriben y empezáis. En la liga jugáis dos o tres la misma temporada: entre vosotros y contra los clubes del ordenador.',
        },
    },
    {
        'slug': 'schach',
        'farbe': '#e4b35a',
        'download': 'Schach-3D',
        'spielmodus': 'SinglePlayer',
        'galerie': [0, 1],
        'galerie_umbruch': True,
        'en': {
            'name': 'Chess 3D',
            'art': 'Chess',
            'titel': 'Chess 3D: free chess against the computer in your browser',
            'desc': 'Play chess against the computer in five levels or with two players on one device. Hints and undo make it great for learning. Free, no ads, no account.',
            'kurz': 'Classic chess with beautiful 3D pieces.',
            'lead': 'Play against the computer in five levels, from beginner to master, or with two players on one device. With hints and undo, it is ideal for learning.',
            'laedt': 'Loads in your browser, about 1 MB. No installation.',
            'spieler': '1 or 2, also online',
            'geraet': 'Computer or tablet',
            'punkte': [
                'Five difficulty levels against the computer.',
                'Two players on one device.',
                'Hints and undo move.',
                'Turn the board and move the camera freely.',
                'Choose white, black or random.',
                'Online for two with a code or link.',
                'Small and fast: loads in seconds.',
            ],
            'online_text': 'Free, no sign-up and no email. In the game choose the online mode, tap Create and send the code to your friend. Your friend types it in and off you go.',
        },
        'de': {
            'name': 'Schach 3D',
            'art': 'Schach',
            'titel': 'Schach 3D: kostenlos gegen den Computer im Browser',
            'desc': 'Spiel Schach gegen den Computer in fünf Stufen oder zu zweit an einem Gerät. Mit Tipps und Zug zurück, ideal zum Lernen. Kostenlos, ohne Werbung, ohne Konto.',
            'kurz': 'Klassisches Schach mit schönen 3D-Figuren.',
            'lead': 'Spiel gegen den Computer in fünf Stufen, vom Anfänger bis zum Meister, oder zu zweit an einem Gerät. Mit Tipps und Zug zurücknehmen ist es ideal zum Lernen.',
            'laedt': 'Lädt im Browser, etwa 1 MB. Keine Installation.',
            'spieler': '1 oder 2, auch online',
            'geraet': 'Computer oder Tablet',
            'punkte': [
                'Fünf Stufen gegen den Computer.',
                'Zwei Spieler an einem Gerät.',
                'Tipps und Zug zurücknehmen.',
                'Brett drehen und Kamera frei bewegen.',
                'Weiß, Schwarz oder zufällig wählen.',
                'Online zu zweit per Code oder Link.',
                'Klein und schnell: lädt in Sekunden.',
            ],
            'online_text': 'Kostenlos, ohne Anmeldung und ohne E-Mail. Wähle im Spiel das Online-Spiel, tippe auf Erstellen und schick deinem Freund den Code. Er gibt ihn ein, und es geht los.',
        },
        'es': {
            'name': 'Ajedrez 3D',
            'art': 'Ajedrez',
            'titel': 'Ajedrez 3D: gratis contra el ordenador en el navegador',
            'desc': 'Juega al ajedrez contra el ordenador en cinco niveles o entre dos en un dispositivo. Con pistas y deshacer, ideal para aprender. Gratis, sin anuncios.',
            'kurz': 'Ajedrez clásico con bonitas piezas en 3D.',
            'lead': 'Juega contra el ordenador en cinco niveles, de principiante a maestro, o entre dos en un mismo dispositivo. Con pistas y deshacer jugada, es ideal para aprender.',
            'laedt': 'Se carga en el navegador, unos 1 MB. Sin instalación.',
            'spieler': '1 o 2, también online',
            'geraet': 'Ordenador o tableta',
            'punkte': [
                'Cinco niveles contra el ordenador.',
                'Dos jugadores en un dispositivo.',
                'Pistas y deshacer jugada.',
                'Gira el tablero y mueve la cámara libremente.',
                'Elige blancas, negras o al azar.',
                'Online entre dos con un código o enlace.',
                'Pequeño y rápido: carga en segundos.',
            ],
            'online_text': 'Gratis, sin registro y sin correo. En el juego elige el modo online, toca Crear y envía el código a tu amigo. Él lo escribe y empezáis.',
        },
    },
]

# Liegt unter play/, hat aber absichtlich keine eigene Seite
OHNE_SEITE = ['hrp-demo']

TEXTE = {
    'en': {
        'site': 'Inspiroware Games',
        'locale': 'en_GB',
        'nav_spiele': 'Games',
        'nav_eltern': 'For parents',
        'www': 'https://www.inspiroware.com/',
        'fuss': '© 2026 Made with care by Inspiroware OÜ, Tallinn · Las Palmas de Gran Canaria',
        'fuss_info': 'Licences and privacy',
        'url_privacy': 'https://www.inspiroware.com/privacy',
        'fuss_privacy': 'Privacy policy',
        'url_terms': 'https://www.inspiroware.com/terms',
        'fuss_terms': 'Terms',
        'start_titel': 'Free 3D games for families, no ads',
        'start_kicker': 'Free 3D games',
        'start_h1': 'Games that are simply fun.',
        'start_desc': 'Free 3D games for the whole family. Play right in your browser or download them for Windows and Mac. No ads, no purchases, no account.',
        'start_knopf': 'Choose a game ↓',
        'versprechen': [
            'No ads',
            'No in-game purchases',
            'Non-violent',
            'No account, no tracking',
        ],
        'start_spiele': 'Our games',
        'eltern_h2': 'Made for families',
        'eltern_punkte': [
            'We build games we would give to our own children. Calm, friendly and fair.',
            'No ads, no shop, no hidden costs. There is no chat with strangers and you never need an account.',
            'Game progress stays only on your own device. This website sets no cookies and uses no tracking.',
            'Every game works in several languages, so it can also help a little with learning.',
        ],
        'blog_url': 'https://www.inspiroware.com/blog/peaceful-pc-games-for-kids-10-plus',
        'blog_text': 'Read more: peaceful PC games for kids →',
        'neu_h3': 'New games coming',
        'neu_text': 'We keep building. Want to know when the next game is out? Send us a short email and we will let you know. No newsletter spam, promise.',
        'neu_mail': 'mailto:hi@inspiroware.com?subject=New%20games&amp;body=Hi%2C%20please%20let%20me%20know%20when%20a%20new%20game%20is%20out.',
        'neu_knopf': '✉ Notify me',
        'promo_kicker': 'Want more?',
        'promo_text': 'Our big game for Windows and Mac: build your own luxury hotel by the sea, explore a whole world and meet friendly characters. Also without ads and without violence.',
        'promo_url': 'https://www.inspiroware.com/hrp-big-luxus-hause',
        'promo_knopf': 'Take a look →',
        'firma_h2': 'A game for your school, hotel or company?',
        'firma_text': 'Inspiroware also builds custom games, websites and AI solutions. Small team, based in Las Palmas de Gran Canaria.',
        'firma_knopf': 'Get in touch →',
        'kostenlos': 'Free',
        'spielen': 'Play now',
        'mehr': 'More about the game',
        'alle': '← All games',
        'machen_h2': 'What you can do',
        'blick_h3': 'At a glance',
        'f_preis': 'Price',
        'f_preis_wert': 'Free, no purchases',
        'f_spieler': 'Players',
        'f_geraet': 'Best on',
        'f_sprachen': 'Languages',
        'f_sprachen_wert': 'German, English, Spanish, French',
        'f_speichern': 'Saving',
        'f_speichern_wert': 'Only on your device, no account',
        'online_h2': 'Play online with friends',
        'online_knopf': 'Play online now',
        'weitere_h2': 'More free games',
        'nur_browser': 'Browser',
        'dl_h2': 'Download for your computer',
        'dl_text': 'Prefer to play offline? The download version runs without internet. It is not digitally signed yet, so your computer may show a warning the first time.',
        'dl_windows': 'Windows: if &quot;Windows protected your PC&quot; appears, click &quot;More info&quot; and then &quot;Run anyway&quot;.',
        'dl_mac': 'Mac: unzip, move the app to Applications, then right click it and choose &quot;Open&quot;. If macOS blocks it, go to System Settings, Privacy and Security, and click &quot;Open Anyway&quot;.',
    },
    'de': {
        'site': 'Inspiroware Spiele',
        'locale': 'de_DE',
        'nav_spiele': 'Spiele',
        'nav_eltern': 'Für Eltern',
        'www': 'https://www.inspiroware.com/de',
        'fuss': '© 2026 Mit Sorgfalt gemacht von Inspiroware OÜ, Tallinn · Las Palmas de Gran Canaria',
        'fuss_info': 'Lizenzen und Datenschutz',
        'url_privacy': 'https://www.inspiroware.com/de/privacy',
        'fuss_privacy': 'Datenschutzerklärung',
        'url_terms': 'https://www.inspiroware.com/de/terms',
        'fuss_terms': 'AGB',
        'start_titel': 'Kostenlose 3D-Spiele für Familien, ohne Werbung',
        'start_kicker': 'Kostenlose 3D-Spiele',
        'start_h1': 'Spiele, die einfach Freude machen.',
        'start_desc': 'Kostenlose 3D-Spiele für die ganze Familie. Direkt im Browser spielen oder für Windows und Mac herunterladen. Ohne Werbung, ohne Käufe, ohne Konto.',
        'start_knopf': 'Spiel auswählen ↓',
        'versprechen': [
            'Keine Werbung',
            'Keine Käufe im Spiel',
            'Gewaltfrei',
            'Ohne Konto, ohne Tracking',
        ],
        'start_spiele': 'Unsere Spiele',
        'eltern_h2': 'Gemacht für Familien',
        'eltern_punkte': [
            'Wir bauen Spiele, die wir auch unseren eigenen Kindern geben würden. Ruhig, freundlich und fair.',
            'Keine Werbung, kein Shop, keine versteckten Kosten. Es gibt keinen Chat mit Fremden, und ein Konto braucht ihr nie.',
            'Spielstände bleiben nur auf eurem eigenen Gerät. Diese Webseite setzt keine Cookies und nutzt kein Tracking.',
            'Jedes Spiel läuft in mehreren Sprachen und hilft so nebenbei auch ein bisschen beim Lernen.',
        ],
        'blog_url': 'https://www.inspiroware.com/de/blog/friedliche-pc-spiele-kinder-ab-10',
        'blog_text': 'Mehr dazu: friedliche PC-Spiele für Kinder →',
        'neu_h3': 'Neue Spiele kommen',
        'neu_text': 'Wir bauen weiter. Möchtest du wissen, wann das nächste Spiel erscheint? Schreib uns eine kurze E-Mail, dann sagen wir dir Bescheid. Versprochen, kein Spam.',
        'neu_mail': 'mailto:hi@inspiroware.com?subject=Neue%20Spiele&amp;body=Hallo%2C%20gebt%20mir%20bitte%20Bescheid%2C%20wenn%20ein%20neues%20Spiel%20erscheint.',
        'neu_knopf': '✉ Bescheid geben',
        'promo_kicker': 'Lust auf mehr?',
        'promo_text': 'Unser großes Spiel für Windows und Mac: Bau dein eigenes Luxushotel am Meer, entdecke eine ganze Welt und triff freundliche Figuren. Auch ohne Werbung und ohne Gewalt.',
        'promo_url': 'https://www.inspiroware.com/de/hrp-big-luxus-hause',
        'promo_knopf': 'Ansehen →',
        'firma_h2': 'Ein Spiel für deine Schule, dein Hotel oder deine Firma?',
        'firma_text': 'Inspiroware entwickelt auch eigene Spiele, Webseiten und KI-Lösungen nach Wunsch. Ein kleines Team aus Las Palmas de Gran Canaria.',
        'firma_knopf': 'Kontakt aufnehmen →',
        'kostenlos': 'Kostenlos',
        'spielen': 'Jetzt spielen',
        'mehr': 'Mehr zum Spiel',
        'alle': '← Alle Spiele',
        'machen_h2': 'Was du machen kannst',
        'blick_h3': 'Auf einen Blick',
        'f_preis': 'Preis',
        'f_preis_wert': 'Kostenlos, keine Käufe',
        'f_spieler': 'Spieler',
        'f_geraet': 'Am besten auf',
        'f_sprachen': 'Sprachen',
        'f_sprachen_wert': 'Deutsch, Englisch, Spanisch, Französisch',
        'f_speichern': 'Speichern',
        'f_speichern_wert': 'Nur auf deinem Gerät, ohne Konto',
        'online_h2': 'Online mit Freunden spielen',
        'online_knopf': 'Jetzt online spielen',
        'weitere_h2': 'Weitere kostenlose Spiele',
        'nur_browser': 'Browser',
        'dl_h2': 'Für deinen Computer herunterladen',
        'dl_text': 'Lieber offline spielen? Die Download-Version läuft ganz ohne Internet. Sie ist noch nicht digital signiert, deshalb zeigt dein Computer beim ersten Start eventuell eine Warnung.',
        'dl_windows': 'Windows: Erscheint &quot;Der Computer wurde durch Windows geschützt&quot;, auf &quot;Weitere Informationen&quot; und dann auf &quot;Trotzdem ausführen&quot; klicken.',
        'dl_mac': 'Mac: entpacken, die App in den Ordner Programme ziehen, dann mit Rechtsklick auf &quot;Öffnen&quot;. Blockiert macOS die App, unter Systemeinstellungen, Datenschutz und Sicherheit, auf &quot;Dennoch öffnen&quot; klicken.',
    },
    'es': {
        'site': 'Juegos Inspiroware',
        'locale': 'es_ES',
        'nav_spiele': 'Juegos',
        'nav_eltern': 'Para familias',
        'www': 'https://www.inspiroware.com/es',
        'fuss': '© 2026 Hecho con cariño por Inspiroware OÜ, Tallinn · Las Palmas de Gran Canaria',
        'fuss_info': 'Licencias y privacidad',
        'url_privacy': 'https://www.inspiroware.com/es/privacy',
        'fuss_privacy': 'Política de privacidad',
        'url_terms': 'https://www.inspiroware.com/es/terms',
        'fuss_terms': 'Condiciones',
        'start_titel': 'Juegos 3D gratis para familias, sin anuncios',
        'start_kicker': 'Juegos 3D gratis',
        'start_h1': 'Juegos que simplemente dan alegría.',
        'start_desc': 'Juegos 3D gratis para toda la familia. Juega directamente en el navegador o descárgalos para Windows y Mac. Sin anuncios, sin compras, sin cuenta.',
        'start_knopf': 'Elegir un juego ↓',
        'versprechen': [
            'Sin anuncios',
            'Sin compras en el juego',
            'Sin violencia',
            'Sin cuenta, sin rastreo',
        ],
        'start_spiele': 'Nuestros juegos',
        'eltern_h2': 'Hechos para familias',
        'eltern_punkte': [
            'Creamos juegos que también daríamos a nuestros propios hijos. Tranquilos, amables y justos.',
            'Sin anuncios, sin tienda, sin costes ocultos. No hay chat con desconocidos y nunca necesitas una cuenta.',
            'El progreso del juego se guarda solo en tu propio dispositivo. Esta web no usa cookies ni rastreo.',
            'Cada juego funciona en varios idiomas, así que de paso también ayuda un poco a aprender.',
        ],
        'blog_url': 'https://www.inspiroware.com/es/blog/juegos-pc-tranquilos-ninos-10-anos',
        'blog_text': 'Más información: juegos de PC tranquilos para niños →',
        'neu_h3': 'Llegan más juegos',
        'neu_text': 'Seguimos creando. ¿Quieres saber cuándo sale el próximo juego? Escríbenos un email corto y te avisamos. Prometido, nada de spam.',
        'neu_mail': 'mailto:hi@inspiroware.com?subject=Nuevos%20juegos&amp;body=Hola%2C%20avisadme%20cuando%20salga%20un%20juego%20nuevo%2C%20por%20favor.',
        'neu_knopf': '✉ Avísame',
        'promo_kicker': '¿Quieres más?',
        'promo_text': 'Nuestro gran juego para Windows y Mac: construye tu propio hotel de lujo junto al mar, explora todo un mundo y conoce personajes amables. También sin anuncios y sin violencia.',
        'promo_url': 'https://www.inspiroware.com/es/hrp-big-luxus-hause',
        'promo_knopf': 'Echar un vistazo →',
        'firma_h2': '¿Un juego para tu escuela, hotel o empresa?',
        'firma_text': 'Inspiroware también desarrolla juegos a medida, webs y soluciones de IA. Un equipo pequeño en Las Palmas de Gran Canaria.',
        'firma_knopf': 'Contactar →',
        'kostenlos': 'Gratis',
        'spielen': 'Jugar ahora',
        'mehr': 'Más sobre el juego',
        'alle': '← Todos los juegos',
        'machen_h2': 'Qué puedes hacer',
        'blick_h3': 'De un vistazo',
        'f_preis': 'Precio',
        'f_preis_wert': 'Gratis, sin compras',
        'f_spieler': 'Jugadores',
        'f_geraet': 'Mejor en',
        'f_sprachen': 'Idiomas',
        'f_sprachen_wert': 'Alemán, inglés, español, francés',
        'f_speichern': 'Guardado',
        'f_speichern_wert': 'Solo en tu dispositivo, sin cuenta',
        'online_h2': 'Jugar online con amigos',
        'online_knopf': 'Jugar online ahora',
        'weitere_h2': 'Más juegos gratis',
        'nur_browser': 'Navegador',
        'dl_h2': 'Descargar para tu ordenador',
        'dl_text': '¿Prefieres jugar sin conexión? La versión descargable funciona sin internet. Todavía no está firmada digitalmente, así que tu ordenador puede mostrar un aviso la primera vez.',
        'dl_windows': 'Windows: si aparece &quot;Windows protegió tu PC&quot;, pulsa &quot;Más información&quot; y luego &quot;Ejecutar de todas formas&quot;.',
        'dl_mac': 'Mac: descomprime, mueve la app a Aplicaciones y haz clic derecho en &quot;Abrir&quot;. Si macOS la bloquea, ve a Ajustes del Sistema, Privacidad y seguridad, y pulsa &quot;Abrir igualmente&quot;.',
    },
}

EINZELSEITEN = {
    'info': {
        'versteckt': False,
        'en': {
            'titel': 'Licences and privacy',
            'desc': 'This website and the browser games set no cookies, use no analytics or tracking and show no ads.',
            'html': r"""<main><section class="ghero"><div class="wrap">
<a class="crumb" href="/">← All games</a>
<h1 style="font-size:clamp(32px,5vw,48px)">Licences and privacy</h1>
<h2 style="font-size:24px;margin-top:30px">Privacy on this website</h2>
<ul class="ticks"><li>This website and the browser games set no cookies, use no analytics or tracking and show no ads.</li><li>The games save progress and settings only in your browser (local storage) on your own device. Nothing is sent to us.</li><li>The website is hosted by GitHub Pages (GitHub Inc.). To deliver the pages, GitHub technically processes your IP address in server logs.</li><li>Online play: you only need a room code, no account and no email. To find each other, the browsers use the PeerJS service. If possible, the devices then connect directly, and the other player&#x27;s device can technically see your IP address. If that does not work, the game data (your chosen name and your moves) runs through a relay at our backend provider (Supabase). It is only passed on, not stored.</li><li>If you email us, we use your address only to answer you or to tell you about new games, and we delete it when you ask us to.</li></ul>
<p class="small" style="margin-top:16px"><a href="https://www.inspiroware.com/privacy">Full privacy policy of Inspiroware OÜ →</a></p>
<h2 style="font-size:24px;margin-top:40px">Third party licences</h2>
<p class="muted">Our games are made by Inspiroware OÜ. They use the following free building blocks. Thank you to everyone who shares their work.</p>
<div class="lic"><div class="panel"><h3><a href="https://threejs.org">three.js</a></h3><p class="muted" style="margin:0">3D graphics in all games. MIT License, Copyright 2010 to 2023 three.js authors</p></div><div class="panel"><h3><a href="https://github.com/microsoft/Microsoft-Rocketbox">Microsoft Rocketbox Avatar Library</a></h3><p class="muted" style="margin:0">Figures in Liga Sol 3D, Tennis Sol 3D, Basket Sol 3D, Voley Sol 3D and Skate Sol 3D. MIT License, Copyright (c) 2020 Microsoft</p></div><div class="panel"><h3><a href="https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept">Car Concept</a></h3><p class="muted" style="margin:0">Sports car in Skate Sol 3D, by Eric Chadwick, © 2024 Darmstadt Graphics Group GmbH, from the Khronos glTF Sample Assets, modified (simplified, logos removed). <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p></div><div class="panel"><h3><a href="https://fonts.google.com/specimen/Bowlby+One">Bowlby One</a> &amp; <a href="https://github.com/jpt/barlow">Barlow</a></h3><p class="muted" style="margin:0">Fonts in Skate Sol 3D. <a href="/play/skate-sol/fonts/OFL.txt">SIL Open Font License 1.1</a></p></div><div class="panel"><h3><a href="https://peerjs.com">PeerJS</a></h3><p class="muted" style="margin:0">Online play for two (or up to four) players. MIT License, Copyright (c) 2015 Michelle Bu and Eric Zhang</p></div><div class="panel"><h3><a href="https://elevenlabs.io">ElevenLabs</a></h3><p class="muted" style="margin:0">Narrator, sounds and music in Inselbaron 3D, crowd and music in Liga Sol 3D, Tennis Sol 3D, Basket Sol 3D and Voley Sol 3D, made with ElevenLabs</p></div></div>
<h3 style="margin-top:28px">MIT License</h3>
<pre class="mit">{{mit}}</pre>
<h2 style="font-size:24px;margin-top:40px">Company</h2>
<p class="muted">Inspiroware OÜ, Registrikood 17226292, KMKR EE102862463, Tallinn, Estonia · <a href="mailto:hi@inspiroware.com">hi@inspiroware.com</a> · <a href="https://www.inspiroware.com/">inspiroware.com</a></p>
</div></section></main>""",
        },
        'de': {
            'titel': 'Lizenzen und Datenschutz',
            'desc': 'Diese Webseite und die Browserspiele setzen keine Cookies, nutzen keine Analyse oder Tracking und zeigen keine Werbung.',
            'html': r"""<main><section class="ghero"><div class="wrap">
<a class="crumb" href="/de/">← Alle Spiele</a>
<h1 style="font-size:clamp(32px,5vw,48px)">Lizenzen und Datenschutz</h1>
<h2 style="font-size:24px;margin-top:30px">Datenschutz auf dieser Webseite</h2>
<ul class="ticks"><li>Diese Webseite und die Browserspiele setzen keine Cookies, nutzen keine Analyse oder Tracking und zeigen keine Werbung.</li><li>Die Spiele speichern Spielstände und Einstellungen nur in deinem Browser (lokaler Speicher) auf deinem eigenen Gerät. Nichts davon wird an uns gesendet.</li><li>Die Webseite wird bei GitHub Pages (GitHub Inc.) gehostet. Um die Seiten auszuliefern, verarbeitet GitHub technisch deine IP-Adresse in Server-Logs.</li><li>Online-Spiel: Ihr braucht nur einen Raumcode, kein Konto und keine E-Mail. Damit sich die Browser finden, nutzen sie den Dienst PeerJS. Wenn es geht, verbinden sich die Geräte danach direkt, und das Gerät des Mitspielers kann technisch deine IP-Adresse sehen. Geht das nicht, laufen die Spieldaten (dein gewählter Name und deine Spielzüge) über einen Vermittler bei unserem Backend-Anbieter (Supabase). Dort werden sie nur weitergereicht und nicht gespeichert.</li><li>Wenn du uns eine E-Mail schreibst, nutzen wir deine Adresse nur, um dir zu antworten oder dir von neuen Spielen zu erzählen, und löschen sie, wenn du es möchtest.</li></ul>
<p class="small" style="margin-top:16px"><a href="https://www.inspiroware.com/de/privacy">Vollständige Datenschutzerklärung der Inspiroware OÜ →</a></p>
<h2 style="font-size:24px;margin-top:40px">Lizenzen von Drittanbietern</h2>
<p class="muted">Unsere Spiele sind von Inspiroware OÜ. Sie nutzen diese freien Bausteine. Danke an alle, die ihre Arbeit teilen.</p>
<div class="lic"><div class="panel"><h3><a href="https://threejs.org">three.js</a></h3><p class="muted" style="margin:0">3D-Grafik in allen Spielen. MIT License, Copyright 2010 to 2023 three.js authors</p></div><div class="panel"><h3><a href="https://github.com/microsoft/Microsoft-Rocketbox">Microsoft Rocketbox Avatar Library</a></h3><p class="muted" style="margin:0">Figuren in Liga Sol 3D, Tennis Sol 3D, Basket Sol 3D, Voley Sol 3D und Skate Sol 3D. MIT License, Copyright (c) 2020 Microsoft</p></div><div class="panel"><h3><a href="https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept">Car Concept</a></h3><p class="muted" style="margin:0">Sportwagen in Skate Sol 3D, von Eric Chadwick, © 2024 Darmstadt Graphics Group GmbH, aus den Khronos glTF Sample Assets, verändert (vereinfacht, Logos entfernt). <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p></div><div class="panel"><h3><a href="https://fonts.google.com/specimen/Bowlby+One">Bowlby One</a> &amp; <a href="https://github.com/jpt/barlow">Barlow</a></h3><p class="muted" style="margin:0">Schriften in Skate Sol 3D. <a href="/play/skate-sol/fonts/OFL.txt">SIL Open Font License 1.1</a></p></div><div class="panel"><h3><a href="https://peerjs.com">PeerJS</a></h3><p class="muted" style="margin:0">Online-Spiel zu zweit (oder bis zu viert). MIT License, Copyright (c) 2015 Michelle Bu and Eric Zhang</p></div><div class="panel"><h3><a href="https://elevenlabs.io">ElevenLabs</a></h3><p class="muted" style="margin:0">Erzähler, Geräusche und Musik in Inselbaron 3D, Publikum und Musik in Liga Sol 3D, Tennis Sol 3D, Basket Sol 3D und Voley Sol 3D, erzeugt mit ElevenLabs</p></div></div>
<h3 style="margin-top:28px">MIT License</h3>
<pre class="mit">{{mit}}</pre>
<h2 style="font-size:24px;margin-top:40px">Anbieter</h2>
<p class="muted">Inspiroware OÜ, Registrikood 17226292, KMKR EE102862463, Tallinn, Estonia · <a href="mailto:hi@inspiroware.com">hi@inspiroware.com</a> · <a href="https://www.inspiroware.com/de">inspiroware.com</a></p>
</div></section></main>""",
        },
        'es': {
            'titel': 'Licencias y privacidad',
            'desc': 'Esta web y los juegos del navegador no usan cookies, ni analítica, ni rastreo, ni muestran anuncios.',
            'html': r"""<main><section class="ghero"><div class="wrap">
<a class="crumb" href="/es/">← Todos los juegos</a>
<h1 style="font-size:clamp(32px,5vw,48px)">Licencias y privacidad</h1>
<h2 style="font-size:24px;margin-top:30px">Privacidad en esta web</h2>
<ul class="ticks"><li>Esta web y los juegos del navegador no usan cookies, ni analítica, ni rastreo, ni muestran anuncios.</li><li>Los juegos guardan el progreso y los ajustes solo en tu navegador (almacenamiento local) en tu propio dispositivo. No se nos envía nada.</li><li>La web está alojada en GitHub Pages (GitHub Inc.). Para servir las páginas, GitHub procesa técnicamente tu dirección IP en los registros del servidor.</li><li>Juego online: solo necesitáis un código de sala, sin cuenta y sin correo. Para encontrarse, los navegadores usan el servicio PeerJS. Si es posible, los dispositivos se conectan después directamente, y el dispositivo del otro jugador puede ver técnicamente tu dirección IP. Si no es posible, los datos del juego (tu nombre elegido y tus jugadas) pasan por un intermediario de nuestro proveedor de backend (Supabase). Solo se transmiten, no se guardan.</li><li>Si nos escribes un email, usamos tu dirección solo para responderte o avisarte de nuevos juegos, y la borramos cuando nos lo pidas.</li></ul>
<p class="small" style="margin-top:16px"><a href="https://www.inspiroware.com/es/privacy">Política de privacidad completa de Inspiroware OÜ →</a></p>
<h2 style="font-size:24px;margin-top:40px">Licencias de terceros</h2>
<p class="muted">Nuestros juegos son de Inspiroware OÜ. Usan estas piezas libres. Gracias a todas las personas que comparten su trabajo.</p>
<div class="lic"><div class="panel"><h3><a href="https://threejs.org">three.js</a></h3><p class="muted" style="margin:0">Gráficos 3D en todos los juegos. MIT License, Copyright 2010 to 2023 three.js authors</p></div><div class="panel"><h3><a href="https://github.com/microsoft/Microsoft-Rocketbox">Microsoft Rocketbox Avatar Library</a></h3><p class="muted" style="margin:0">Figuras en Liga Sol 3D, Tennis Sol 3D, Basket Sol 3D, Voley Sol 3D y Skate Sol 3D. MIT License, Copyright (c) 2020 Microsoft</p></div><div class="panel"><h3><a href="https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept">Car Concept</a></h3><p class="muted" style="margin:0">Deportivo en Skate Sol 3D, de Eric Chadwick, © 2024 Darmstadt Graphics Group GmbH, de los Khronos glTF Sample Assets, modificado (simplificado, sin logotipos). <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p></div><div class="panel"><h3><a href="https://fonts.google.com/specimen/Bowlby+One">Bowlby One</a> &amp; <a href="https://github.com/jpt/barlow">Barlow</a></h3><p class="muted" style="margin:0">Tipografías en Skate Sol 3D. <a href="/play/skate-sol/fonts/OFL.txt">SIL Open Font License 1.1</a></p></div><div class="panel"><h3><a href="https://peerjs.com">PeerJS</a></h3><p class="muted" style="margin:0">Juego online entre dos (o hasta cuatro). MIT License, Copyright (c) 2015 Michelle Bu and Eric Zhang</p></div><div class="panel"><h3><a href="https://elevenlabs.io">ElevenLabs</a></h3><p class="muted" style="margin:0">Narrador, sonidos y música en Inselbaron 3D, público y música en Liga Sol 3D, Tennis Sol 3D, Basket Sol 3D y Voley Sol 3D, creados con ElevenLabs</p></div></div>
<h3 style="margin-top:28px">MIT License</h3>
<pre class="mit">{{mit}}</pre>
<h2 style="font-size:24px;margin-top:40px">Empresa</h2>
<p class="muted">Inspiroware OÜ, Registrikood 17226292, KMKR EE102862463, Tallinn, Estonia · <a href="mailto:hi@inspiroware.com">hi@inspiroware.com</a> · <a href="https://www.inspiroware.com/es">inspiroware.com</a></p>
</div></section></main>""",
        },
    },
    'freischalten': {
        'versteckt': True,
        'en': {
            'titel': 'Playing online no longer needs an email',
            'desc': 'You no longer need a code by email. Choose a game, tap Create in the online mode and send the room code to your friend.',
            'html': r"""<main><section class="ghero"><div class="wrap" style="max-width:720px">
<a class="crumb" href="/">← All games</a>
<h1 style="font-size:clamp(32px,5vw,46px)">Playing online no longer needs an email</h1>
<p class="lead">You no longer need a code by email. Choose a game, tap Create in the online mode and send the room code to your friend.</p>
<div class="panel" style="margin-bottom:18px"><h2 style="font-size:22px;margin:0 0 14px">How it works</h2><ul class="ticks"><li>Open the game and choose the online mode.</li><li>Tap Create. You get a room code with 5 characters.</li><li>Your friend opens the same game, types in the code and taps Join.</li></ul>
<div class="dl" style="margin-top:16px"><a class="btn" href="/play/liga-sol/?online">▶ Play Liga Sol 3D</a><a class="btn ghost" href="/play/inselbaron/?online">▶ Play Inselbaron 3D</a><a class="btn ghost" href="/play/schach/?online">▶ Play Chess 3D</a></div></div>
<div class="panel"><h2 style="font-size:22px;margin:0 0 10px">Your downloaded version still asks for a code?</h2><p class="muted" style="margin:0">Then type in the word SPIELE. It unlocks online play in older Windows and Mac versions.</p></div>
</div></section></main>""",
        },
        'de': {
            'titel': 'Online spielen geht jetzt ohne E-Mail',
            'desc': 'Du brauchst keinen Code per E-Mail mehr. Such dir ein Spiel aus, tippe im Online-Spiel auf Erstellen und schick deinem Freund den Raumcode.',
            'html': r"""<main><section class="ghero"><div class="wrap" style="max-width:720px">
<a class="crumb" href="/de/">← Alle Spiele</a>
<h1 style="font-size:clamp(32px,5vw,46px)">Online spielen geht jetzt ohne E-Mail</h1>
<p class="lead">Du brauchst keinen Code per E-Mail mehr. Such dir ein Spiel aus, tippe im Online-Spiel auf Erstellen und schick deinem Freund den Raumcode.</p>
<div class="panel" style="margin-bottom:18px"><h2 style="font-size:22px;margin:0 0 14px">So geht es</h2><ul class="ticks"><li>Öffne das Spiel und wähle das Online-Spiel.</li><li>Tippe auf Erstellen. Du bekommst einen Raumcode mit 5 Zeichen.</li><li>Dein Freund öffnet dasselbe Spiel, gibt den Code ein und tippt auf Beitreten.</li></ul>
<div class="dl" style="margin-top:16px"><a class="btn" href="/play/liga-sol/?online">▶ Liga Sol 3D spielen</a><a class="btn ghost" href="/play/inselbaron/?online">▶ Inselbaron 3D spielen</a><a class="btn ghost" href="/play/schach/?online">▶ Schach 3D spielen</a></div></div>
<div class="panel"><h2 style="font-size:22px;margin:0 0 10px">Deine Download-Version fragt noch nach einem Code?</h2><p class="muted" style="margin:0">Dann gib das Wort SPIELE ein. Damit schaltest du das Online-Spiel in älteren Windows- und Mac-Versionen frei.</p></div>
</div></section></main>""",
        },
        'es': {
            'titel': 'Jugar online ya no necesita correo',
            'desc': 'Ya no necesitas un código por correo. Elige un juego, toca Crear en el modo online y envía el código de sala a tu amigo.',
            'html': r"""<main><section class="ghero"><div class="wrap" style="max-width:720px">
<a class="crumb" href="/es/">← Todos los juegos</a>
<h1 style="font-size:clamp(32px,5vw,46px)">Jugar online ya no necesita correo</h1>
<p class="lead">Ya no necesitas un código por correo. Elige un juego, toca Crear en el modo online y envía el código de sala a tu amigo.</p>
<div class="panel" style="margin-bottom:18px"><h2 style="font-size:22px;margin:0 0 14px">Cómo funciona</h2><ul class="ticks"><li>Abre el juego y elige el modo online.</li><li>Toca Crear. Recibes un código de sala de 5 caracteres.</li><li>Tu amigo abre el mismo juego, escribe el código y toca Unirse.</li></ul>
<div class="dl" style="margin-top:16px"><a class="btn" href="/play/liga-sol/?online">▶ Jugar a Liga Sol 3D</a><a class="btn ghost" href="/play/inselbaron/?online">▶ Jugar a Inselbaron 3D</a><a class="btn ghost" href="/play/schach/?online">▶ Jugar a Ajedrez 3D</a></div></div>
<div class="panel"><h2 style="font-size:22px;margin:0 0 10px">¿Tu versión descargada todavía pide un código?</h2><p class="muted" style="margin:0">Escribe la palabra SPIELE. Con ella desbloqueas el juego online en versiones antiguas de Windows y Mac.</p></div>
</div></section></main>""",
        },
    },
}

LIZENZTEXT = r"""Inspiroware Spiele, third party notices

three.js (https://threejs.org): MIT License, Copyright 2010 to 2023 three.js authors
Microsoft Rocketbox Avatar Library (https://github.com/microsoft/Microsoft-Rocketbox): MIT License, Copyright (c) 2020 Microsoft
Adobe Mixamo (https://www.mixamo.com): motion capture animations used in Liga Sol 3D, Tennis Sol 3D, Basket Sol 3D, Voley Sol 3D and Inselbaron 3D under the Adobe Mixamo terms; the animation source files are not distributed
Car Concept (https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept): sports car in Skate Sol 3D, by Eric Chadwick, Copyright (c) 2024 Darmstadt Graphics Group GmbH, Creative Commons Attribution 4.0 International (https://creativecommons.org/licenses/by/4.0/), modified: simplified, logos and number plate removed
Bowlby One (Copyright (c) 2011 by vernon adams) and Barlow Condensed (Copyright 2017 The Barlow Project Authors): fonts in Skate Sol 3D, SIL Open Font License 1.1, full text in play/skate-sol/fonts/OFL.txt
PeerJS (https://peerjs.com): MIT License, Copyright (c) 2015 Michelle Bu and Eric Zhang
ElevenLabs (https://elevenlabs.io): see website

MIT License

{{mit}}
"""

MIT = r"""Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE."""
