# 3.3.1 Technologieauswahl

<!-- Überarbeitete Fassung des Textes aus Projektdokumentation_v1.1.docx.
     Ziel: ~0,5 Seiten Fließtext, keine Unterkapitel.
     Annahme: Python/Django und PostgreSQL sind im Unternehmen Standard, Angular ist die einzige Abweichung.
     Falls das nicht stimmt, die Absätze „Backend“ und „Datenbank“ anpassen. -->

Für Backend und Datenbank wurden die im Unternehmen bereits eingesetzten Technologien verwendet. Dadurch kann auf vorhandenes Know-how zurückgegriffen werden, und Betrieb und Wartung der Anwendung fügen sich in die bestehenden Abläufe der IT-Abteilung ein. Lediglich für das Frontend wurde eine neue Technologie gewählt; diese Entscheidung wurde mit einer *Nutzwertanalyse* abgesichert (siehe Anhang A5).

**Backend.** Das Backend wurde mit *Python* und dem Framework *Django* umgesetzt, die im Unternehmen bereits für andere Anwendungen genutzt werden. Für dieses Projekt ist zudem von Vorteil, dass Django Benutzerverwaltung, Berechtigungen und Schutz gegen gängige Angriffe wie CSRF, XSS und SQL-Injection bereits mitbringt. Das spart Entwicklungszeit und ist wichtig, weil die Anwendung personenbezogene Nutzungsdaten speichert. Das *Django REST Framework* stellt die Funktionen als REST-Schnittstelle für das Frontend bereit.

**Datenbank.** Als Datenbank wird das im Unternehmen etablierte *PostgreSQL* eingesetzt. Für dieses Projekt ist entscheidend, dass PostgreSQL Zeiträume als eigenen Datentyp unterstützt. Damit verhindert die Datenbank selbst überlappende Buchungen eines Fahrzeugs, auch wenn zwei Anfragen gleichzeitig eintreffen (siehe Kapitel 3.4.5).

**Frontend.** Für die Oberfläche wurden Angular, React und serverseitig erzeugte Django-Templates verglichen. *Angular* erreichte mit 4,50 von 5 Punkten den höchsten Nutzwert vor React (3,70) und Django-Templates (3,45). Ausschlaggebend war, dass Belegungsplan und Fahrzeugübersicht viele interaktive Elemente enthalten, etwa die Auswahl im Kalender und Filter ohne Neuladen der Seite, die sich mit Templates nur aufwendig umsetzen lassen. Gegenüber React bringt Angular Routing, Formularvalidierung und HTTP-Anbindung bereits mit und erzwingt eine einheitliche Projektstruktur, was die spätere Wartung erleichtert.

**Betrieb.** Alle Bestandteile laufen in *Docker*-Containern und werden mit Docker Compose gemeinsam gestartet. So lässt sich die Anwendung in der Projektumgebung mit einem Befehl bereitstellen. Die verwendeten Entwicklungswerkzeuge sind in der Sachmittelplanung (Kapitel 2.3) aufgeführt.
