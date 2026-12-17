# 3.4.1 Grundgerüst (Container, Datenbank, Anmeldung, Frontend)

<!-- Schritt 9 des Dokumentationsplans. Ziel: ~0,5 Seite Text (rund 300 Wörter), keine Abbildung im Text.
     Quellen: fleetview/docker-compose.yml, .env.example, fleetview.backend/entrypoint.sh, config/settings.py
     (SIMPLE_JWT, REFRESH_COOKIE), accounts/views.py (LoginView, RefreshView, LogoutView, MeView),
     accounts/management/commands/seed_demo.py und die übrigen seed_*-Befehle,
     fleetview.app/src/app/app.config.ts, app.routes.ts, core/auth/ (auth.store.ts, auth.interceptor.ts,
     auth.guard.ts, login.page.ts), core/http/error.interceptor.ts, core/layout/ (nav-items.ts, sidebar.ts,
     not-found.page.ts), fleetview/docs/architektur.md (Anmeldung per JWT, Setup-Paket mit Abnahmekriterium).
     Diagramm: diagrams/A12-sequenz-anmeldung.puml (Anhang A12).

     Im Code geprüft (Stand der Abnahme):
     - Access-Token 15 Min., Refresh-Token 8 Std., Rotation mit Blacklist, Cookie „fv_refresh“
       HttpOnly + SameSite=Strict + Path=/api/auth/, Secure per REFRESH_COOKIE_SECURE (Standard true).
     - Fachliche Anfragen tragen den Access-Token im Authorization-Header, nicht im Cookie → kein CSRF-Angriff
       auf die Fach-API möglich; das Cookie wird nur an /api/auth/ gesendet.
     - Beim Start der App (provideAppInitializer) wird per Refresh wieder angemeldet; gleichzeitige 401 teilen
       sich eine Erneuerung.
     - Rollen-Seiten über canMatch gesperrt; fehlt die Rolle, erscheint „Seite nicht gefunden … oder deine Rolle
       hat keinen Zugriff darauf“.
     - Seed-Befehle laufen nur bei DJANGO_SEED_DEMO=true und verändern vorhandene Daten nicht.

     Bewusst NICHT hier: Containeraufbau und nginx als gleiche Origin → schon 3.3.2; Menüs je Rolle und Startseite
     → schon 3.3.4; Rechteprüfung im Backend → 3.3.5; .env, docker compose up und erster Admin → 3.6 / A19.
     HTTPS auf dem Server (Secure-Cookie) → Hinweis aus Schritt 7, Klärung in Schritt 13. -->

Zu Beginn der Implementierung entstand ein lauffähiges Grundgerüst, auf dem alle Fachfunktionen aufbauen. Geheime und umgebungsabhängige Werte wie das Datenbankpasswort stehen nicht im Quellcode, sondern in einer *Umgebungsdatei*, von der nur eine Vorlage im Repository liegt. Beim Start bringt das Backend das Datenbankschema über *Migrationen* auf den aktuellen Stand und legt, falls eingeschaltet, Beispieldaten an: ein Konto je Rolle, die 14 Fahrzeuge aus dem Entwurf, Termine, Werkstattbesuche und Buchungen. Echte Daten wurden nicht übernommen (siehe Kapitel 1.3); die Beispieldaten machen Prüfung und Abnahme wiederholbar.

Angemeldet wird mit E-Mail und Passwort, das Django nur als Hashwert speichert. Die Schnittstelle arbeitet mit *JSON Web Tokens* (JWT) und braucht so keine Sitzung auf dem Server. Wichtigste Entscheidung war, wo die Tokens im Browser liegen. Der *Access-Token*, der jede Anfrage ausweist, gilt 15 Minuten und liegt nur im Arbeitsspeicher der Anwendung. Der *Refresh-Token*, mit dem sich ein neuer Access-Token holen lässt, gilt einen Arbeitstag lang und steht in einem *HttpOnly-Cookie*. Anders als im lokalen Speicher des Browsers kann ihn dort kein Skript lesen, auch kein eingeschleustes. Das Cookie geht nur an die Anmeldeadressen und nur von der eigenen Seite aus; alle übrigen Anfragen tragen den Access-Token im Kopf der Anfrage, den der Browser nie von selbst mitschickt. Gefälschte Anfragen fremder Seiten (*CSRF*) laufen damit ins Leere. Jede Erneuerung ersetzt den Refresh-Token und sperrt den alten, ebenso das Abmelden. Läuft der Access-Token ab, holt das Frontend unbemerkt einen neuen und wiederholt die Anfrage; erst wenn das scheitert, erscheint die Anmeldung (siehe Anhang A12).

Im Frontend entstanden zuerst die Shell mit rollenabhängiger Seitenleiste (siehe Kapitel 3.3.4), das Routing und zwei zentrale Bausteine, die jede Anfrage durchläuft: Der eine hängt den Access-Token an und erneuert ihn, der andere vereinheitlicht Fehlerantworten und meldet etwa fehlende Berechtigungen, sodass keine Seite das selbst behandeln muss. Fertig war das Grundgerüst, als sich jede Rolle anmelden konnte, ihr Menü sah und nach dem Neuladen der Seite angemeldet blieb.

---

## Für dich in Word zu tun

<!-- Dieser Abschnitt wird NICHT nach Word übertragen. -->

> **Stand 17.12.2026:** Die Punkte mit [x] hat Claude auf ausdrückliche Bitte direkt in `Projektdokumentation.docx` eingetragen (Sicherung vorher: `Projektdokumentation_vor-schritt9-word.docx`). Abweichend von der ersten Fassung der Anleitung: Das Diagramm A12 wurde kompakter gerendert (ohne Abschnitt „Neuladen der Seite“, der jetzt im Begleittext steht) und ist **18 cm hoch, 13,4 cm breit**, damit Überschrift, Absatz, Bild und Beschriftung auf eine Seite passen. „Abbildung 1“ im A12-Text ist ein Querverweis-Feld (mit `\* CHARFORMAT`, damit es 8 pt bleibt). Die A12-Überschrift hat „Seitenumbruch oberhalb“. CSRF ohne den Klammerzusatz eingetragen, wie die übrigen Einträge. Die Abbildung ist Abbildung 10; Entwürfe und Screenshots rücken auf 11 bis 23. Schon vor Schritt 9 so und nicht geändert: Das Inhaltsverzeichnis endet mit den Zeilen A19 und A20 allein auf einer Seite.

- [x] **Text einfügen:** Die drei Absätze unter die vorhandene Überschrift „Grundgerüst (Container, Datenbank, Anmeldung, Frontend)“ (3.4.1) kopieren, Formatvorlage **„Standard“**. *Kursive* Begriffe kursiv setzen (Strg + I).
- [x] **Abkürzungsverzeichnis ergänzen** (alphabetisch einsortieren; JWT steht schon drin): **CSRF** – Cross-Site Request Forgery (gefälschte Anfrage einer fremden Website).
- [x] **Anhang A12:** Überschrift „A12 Sequenzdiagramm Anmeldung“ umbenennen in **„A12 Sequenzdiagramm Anmeldung und Token-Erneuerung“** (Formatvorlage bleibt). Darunter den Absatz aus „Text für Anhang A12“ in **8 pt** wie in A5/A7/A10. Darunter **Einfügen › Bilder › Dieses Gerät** › `diagrams/png/A12-sequenz-anmeldung.png`, **Höhe 18 cm** (Seitenverhältnis gesperrt, Breite ergibt sich mit rund 13,4 cm), Hochformat, zentriert. Beschriftung **unter** dem Bild: **Verweise › Beschriftung einfügen**, „Abbildung“, Text „Sequenzdiagramm Anmeldung und Token-Erneuerung“. A12 beginnt auf einer neuen Seite (Seitenumbruch oberhalb wie bei den übrigen Anhängen).
- [ ] **Querverweise:** Der Text verweist auf Kapitel 1.3 und 3.3.4 sowie Anhang A12. Kapitelverweise stehen wie in den übrigen Kapiteln als normaler Text; in der Endkontrolle (Schritt 15) prüfen.
- [x] **Verzeichnisse aktualisieren:** **Strg + A**, dann **F9**, bei Rückfrage „Gesamtes Verzeichnis aktualisieren“.

---

## Text für Anhang A12 (unter die Überschrift „A12 Sequenzdiagramm Anmeldung und Token-Erneuerung“)

Das Diagramm zeigt die Anmeldung und die Erneuerung eines abgelaufenen Access-Tokens (siehe Kapitel 3.4.1). Anmeldung und Erneuerung schickt der AuthStore direkt an das Backend, weil sie mit dem Cookie statt mit dem Access-Token arbeiten; alle übrigen Anfragen laufen über den authInterceptor, der den Access-Token anhängt. Das Backend führt in der Datenbank eine Liste der ausgegebenen Refresh-Tokens, sodass ein gesperrter Token nicht erneut verwendet werden kann. Nach dem Neuladen der Seite ist der Access-Token verloren; bevor die Anwendung startet, holt der AuthStore auf demselben Weg einen neuen, und ohne gültiges Cookie erscheint die Anmeldung. Der Webserver nginx ist nicht dargestellt, weil er die Anfragen nur weiterleitet (siehe Abbildung 1).
