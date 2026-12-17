# 3 Durchführung und Auftragsbearbeitung

<!-- Schritt 4 des Dokumentationsplans. Ziel: ~0,5 Seiten (rund 280 Wörter), keine Tabelle, keine Abbildung.
     Quelle: „1.4 – Umfang und Zeitplanung festlegen.md“, Abschnitt 2.3 Entwicklungsprozess (Teambezüge entfernt:
     Zuweisung von User Stories an Projektmitglieder und das Weekly entfallen), Pflichtenheft A2 Abschnitt 6 und 8.

     ANNAHMEN, BITTE PRÜFEN:
     - Branch-Modell: Im Repository gibt es keinen develop-Branch, nur main und je Aufgabe einen feature/- bzw.
       documentation/-Branch. Der Text spricht deshalb von einem „an Gitflow angelehnten“ Ablauf und beschreibt nur
       main und Feature-Branches. Falls doch mit develop gearbeitet wurde, den dritten Absatz entsprechend ergänzen.
     - „Programmierrichtlinien der IT-Abteilung“ ersetzt den Platzhalter „[FIRMA] Software Standards“ aus dem alten Text.
     - Die Abstimmung mit der Logistik während der Implementierung (1 Std., siehe 2.1) wird als Ausgleich für die
       geringe Flexibilität des Wasserfallmodells genannt; das passt zu Pflichtenheft-Version 1.1 und Kapitel 3.7. -->

## 3.1 Vorgehensmodell und Qualitätssicherung

Als Vorgehensmodell wurde das *Wasserfallmodell* gewählt. Die Anforderungen lagen mit dem Projektantrag fest und waren mit dem Auftraggeber abgestimmt, und der Rahmen von 80 Stunden lässt kaum Raum für mehrere Iterationen. Ein agiles Vorgehen wie *Scrum* wurde verworfen, weil dessen Rollen und regelmäßige Termine auf ein Team ausgelegt sind und bei einer Einzelperson vor allem zusätzlichen Aufwand verursacht hätten. Die fünf Phasen aus Kapitel 2.2 wurden nacheinander bearbeitet und jeweils mit einem Ergebnis abgeschlossen, etwa dem Lastenheft oder dem Pflichtenheft. Dem bekannten Nachteil, dass späte Änderungen aufwendig sind, wirkte eine kurze Abstimmung mit der Logistik während der Implementierung entgegen; die dabei vereinbarten Änderungen sind im Pflichtenheft als Version 1.1 festgehalten (siehe Anhang A2 und Kapitel 3.7).

Innerhalb der Implementierungsphase wurden die Produktfunktionen des Pflichtenhefts in *User Stories* zerlegt und in der in Kapitel 2.2 begründeten Reihenfolge umgesetzt. Jede User Story wurde vollständig bearbeitet, also Datenmodell, Schnittstelle im Backend und Oberfläche im Frontend, und anschließend im Browser geprüft, bevor die nächste begann.

Die Versionsverwaltung erfolgte mit Git in einem an *Gitflow* angelehnten Ablauf. Der Hauptzweig `main` enthält nur geprüfte, lauffähige Stände. Für jede User Story wurde ein eigener Feature-Branch angelegt, der ausschließlich über einen *Pull Request* zurückgeführt werden durfte. Jeder Pull Request wurde von einem Kollegen der IT-Abteilung begutachtet. So wurden Fehler früh erkannt und die Programmierrichtlinien der IT-Abteilung eingehalten, die die Anwendung nach Projektende betreuen wird.

Automatisierte Tests waren laut Projektantrag nicht beauftragt. Die Qualität wurde deshalb durch eine geplante *manuelle Prüfung* mit Beispieldaten und vorab festgelegten Testfällen gesichert (siehe Kapitel 3.5 und Anhang A17). Zwei Entwurfsentscheidungen unterstützen das: Alle fachlichen Regeln, etwa die Prüfung einer Buchung, werden im Backend unabhängig vom Frontend geprüft, sodass auch direkte Aufrufe der REST-Schnittstelle keine ungültigen Daten erzeugen; das Frontend prüft Eingaben nur zur schnellen Rückmeldung. Außerdem werden die Datentypen des Frontends aus der Schnittstellenbeschreibung des Backends erzeugt, wodurch Abweichungen zwischen beiden Teilen schon beim Übersetzen auffallen.

---

## Für dich in Word zu tun

<!-- Dieser Abschnitt wird NICHT nach Word übertragen. -->

- [ ] **Annahmen prüfen** (siehe Kommentar oben): Branch-Modell ohne `develop`, Formulierung „Programmierrichtlinien der IT-Abteilung“, Abstimmung mit der Logistik als Ausgleich zum Wasserfallmodell.
- [ ] **Text einfügen:** Die vier Absätze von 3.1 unter die Überschrift „3.1 Vorgehensmodell und Qualitätssicherung“ kopieren und mit **Start › Formatvorlagen › „Standard“** formatieren. *Kursive* Fachbegriffe kursiv setzen (Strg + I). `main` in Word als normales Wort ohne Codeformatierung schreiben oder in eine Festbreitenschrift (z. B. Consolas) setzen, aber im ganzen Dokument einheitlich.
- [ ] **Abkürzungsverzeichnis ergänzen**, falls noch nicht vorhanden: **REST** – Representational State Transfer. Im Glossar bzw. bei der ersten Verwendung ggf. kurz erklären: *User Story*, *Pull Request*, *Feature-Branch*, *Gitflow*.
- [ ] **Querverweise:** Der Text verweist auf Kapitel 2.2, 3.5 und 3.7 sowie auf die Anhänge A2 und A17. 3.5, 3.7 und A17 (überarbeitet) entstehen in späteren Schritten; in der Endkontrolle (Schritt 15) prüfen.
- [ ] **Verzeichnisse aktualisieren:** **Strg + A**, dann **F9**, bei Rückfrage „Gesamtes Verzeichnis aktualisieren“.
