# Inspiroware Spiele

Kostenlose 3D-Spiele von Inspiroware OÜ, ohne Werbung, ohne Käufe, ohne Tracking.
Live: https://spiele.inspiroware.com

Die Seite ist statisch (GitHub Pages). Die HTML-Seiten, sitemap.xml und THIRD-PARTY-NOTICES.txt entstehen aus der Vorlage im Ordner vorlage:

- vorlage/content.py: alle Texte und Spiele, mit Anleitung für neue Spiele
- vorlage/build.py: erzeugt daraus die Seiten

Ablauf: zuerst den neuesten Stand von main holen, dann content.py ändern, mit `python3 vorlage/build.py --pruefen` die Unterschiede ansehen und mit `python3 vorlage/build.py` erzeugen. Die fertigen Seiten nicht von Hand ändern, sonst gehen die Änderungen beim nächsten Erzeugen verloren. Die Spiele in play und die Bilder in img werden dabei nie verändert.

Lizenzen von Drittanbietern: siehe THIRD-PARTY-NOTICES.txt.
