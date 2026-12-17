# 3.2 Analyse

<!-- Schritt 5 des Dokumentationsplans. Ziel: ~1,5 Seiten (rund 650 Wörter), keine Tabelle und keine Abbildung im Text.
     Quellen: Projektantrag 2.2 und 3.1, Lastenheft A1, Pflichtenheft A2 (Rollen), fleetview/docs/architektur.md,
     Rechte im Backend (accounts/permissions.py), Kosten aus Kapitel 2.4.
     Detailrechnung in A5 (entwurf/A5-wirtschaftlichkeit.md), Use-Case-Diagramm in A6 (diagrams/A6-use-case.puml).

     ANNAHMEN, BITTE PRÜFEN (alle Zahlen stehen auch in A5 und müssen dort gleich geändert werden):
     - Bisheriger Aufwand der Logistik 13 Std./Monat, künftig 4 Std./Monat, Ersparnis 9 Std./Monat (Aufteilung in A5).
     - Betrieb der Eigenentwicklung: 1 Std./Monat IT-Betreuung (55 €) + 10 €/Monat anteilige Server- und Sicherungskosten.
     - Einmalige Ersterfassung der 14 Fahrzeuge durch die Logistik: 5 Std. (225 €), weil es keinen Excel-Import gibt.
     - Mietsoftware: 10 € je Fahrzeug und Monat, Einführung 6 Std. IT, Betreuung 0,5 Std./Monat IT. Der Preis ist eine
       Annahme für marktübliche Angebote (Größenordnung 5–15 € je Fahrzeug und Monat); mit einem konkreten Angebot
       abgleichen, wenn du eins hast.
     - Der Mitarbeiter als aktiver Akteur (Selbstbuchung) kam erst mit Pflichtenheft 1.1 dazu; die Wirtschaftlichkeits-
       rechnung stammt aus der Analysephase und rechnet deshalb ohne die Entlastung durch Selbstbuchung. -->

## 3.2.1 Anwendungsfälle

Aus den Anforderungen des Lastenhefts (siehe Anhang A1) wurden zu Beginn des Projekts die *Akteure* und ihre *Anwendungsfälle* abgeleitet. Sie bilden die Grundlage für das Rollenkonzept (siehe Kapitel 3.3.5) und für die Testfälle der manuellen Prüfung (siehe Anhang A17). Das Use-Case-Diagramm in Anhang A6 zeigt den Stand nach Version 1.1 des Pflichtenhefts mit drei Akteuren.

Der **Mitarbeiter** sucht und filtert Fahrzeuge, bucht ein Fahrzeug für einen Zeitraum, holt es ab und gibt es mit dem Kilometerstand zurück. Beim Buchen prüft die Anwendung stets, ob das Fahrzeug im gewünschten Zeitraum verfügbar ist; im Diagramm ist diese Prüfung deshalb als eingebundener Anwendungsfall (*include*) dargestellt. In der Analyse war der Mitarbeiter noch kein eigener Akteur, sondern nur Fahrer: Gebucht hätte ausschließlich die Logistik. Dass Mitarbeiter selbst buchen, wurde während der Implementierung vereinbart (siehe Kapitel 3.7).

Die **Fuhrparkleitung** sind die für den Fuhrpark zuständigen Mitarbeiter der Logistik. Sie erbt alle Anwendungsfälle des Mitarbeiters (*Generalisierung*) und darf darüber hinaus Buchungen für jeden Mitarbeiter anlegen. Ihre eigenen Anwendungsfälle sind das Pflegen der Fahrzeuge einschließlich Sperren und Außerdienststellen, das Planen von Wartungs-, Reparatur- und Prüfterminen, das Erfassen und Abschließen von Werkstattbesuchen sowie das Pflegen der Stammdaten wie Werkstätten und Leistungsarten. Beim Abschließen eines Werkstattbesuchs werden die erledigten Termine geschlossen; hat die Leistungsart ein Intervall, legt die Anwendung zusätzlich den Folgetermin an. Weil das nur unter dieser Bedingung geschieht, ist der Folgetermin als Erweiterung (*extend*) modelliert.

Die **Administration** in der IT-Abteilung pflegt Mitarbeiterkonten mit ihren Rollen sowie Abteilungen und Fahrzeug-Pools. Fachliche Daten des Fuhrparks bearbeitet sie bewusst nicht; die Verantwortung dafür bleibt bei der Logistik.

## 3.2.2 Wirtschaftlichkeitsanalyse

**Make-or-Buy-Entscheidung.** Als Alternative zur Eigenentwicklung wurde eine am Markt erhältliche *Fuhrparksoftware* im Mietmodell (*Software as a Service*, SaaS) betrachtet. Solche Produkte werden meist je Fahrzeug und Monat abgerechnet und sind sofort einsetzbar. Sie zielen aber vor allem auf große Flotten mit Telematik, Tankkarten und Leasingverwaltung; die Freigabe von Fahrzeug-Pools für einzelne Abteilungen müsste an den Funktionsumfang des Produkts angepasst werden. Außerdem lägen personenbezogene Nutzungsdaten bei einem externen Anbieter, was einen Vertrag zur Auftragsverarbeitung nach DSGVO und eine Prüfung durch den Datenschutzbeauftragten erfordert hätte. Die Eigenentwicklung läuft dagegen auf vorhandener Infrastruktur, passt genau zum Ablauf der Logistik und kann von der IT-Abteilung später auf weitere Abteilungen ausgeweitet werden.

Rechnerisch verursacht die Eigenentwicklung höhere einmalige Kosten, die Mietlösung höhere laufende Kosten. Bei angenommenen 10 € je Fahrzeug und Monat ist die Eigenentwicklung nach rund 25 Monaten günstiger; über fünf Jahre spart sie etwa 3.600 €. Zusammen mit den genannten fachlichen Gründen fiel die Entscheidung deshalb auf die Eigenentwicklung.

**Kosten und Nutzen.** Den Entwicklungskosten von 2.890 € (siehe Kapitel 2.4) kommen 225 € für die einmalige Ersterfassung der 14 Fahrzeuge durch die Logistik hinzu, da kein Import der Excel-Dateien vorgesehen ist. Für den Betrieb fallen rund 65 € im Monat an, vor allem für eine Stunde Betreuung durch die IT-Abteilung.

Dem steht die Zeitersparnis der Logistik gegenüber. Im Gespräch zur Aufnahme des Ist-Zustands wurde der monatliche Aufwand für die bisherige Verwaltung geschätzt: Fälligkeiten ermitteln, Rückfragen zur Nutzung der Poolfahrzeuge beantworten, Werkstattunterlagen zusammensuchen und Übersichten erstellen. Er sinkt nach dieser Schätzung von 13 auf 4 Stunden im Monat, weil Fälligkeiten und Verfügbarkeit nicht mehr aus mehreren Listen ermittelt werden müssen. Bewertet mit dem Stundensatz des Controllings für die Logistik von 45 € ergibt das eine Ersparnis von 405 € und nach Abzug der Betriebskosten einen Nutzen von 340 € im Monat.

**Amortisation.** Die einmaligen Kosten von 3.115 € sind damit nach rund neun Monaten wieder eingespielt. Selbst wenn nur die Hälfte der geschätzten Zeitersparnis eintritt, amortisiert sich das Projekt nach knapp zwei Jahren. Nicht in Geld bewertet sind weitere Vorteile: Übersehene Hauptuntersuchungen und die damit verbundenen Bußgelder werden unwahrscheinlicher, Mitarbeiter sparen Rückfragen, und die Werkstattkosten je Fahrzeug werden erstmals auf einen Blick sichtbar. Die Selbstbuchung durch die Mitarbeiter, die erst während der Implementierung hinzukam, entlastet die Logistik zusätzlich; sie ist in der Rechnung noch nicht enthalten. Alle Annahmen und die Detailrechnung stehen in Anhang A5.

---

## Für dich in Word zu tun

<!-- Dieser Abschnitt wird NICHT nach Word übertragen. -->

> **Stand 17.12.2026:** Die Punkte mit [x] hat Claude auf ausdrückliche Bitte direkt in `Projektdokumentation.docx` eingetragen (Sicherung vorher: `Projektdokumentation_vor-schritt5-word.docx`). Abweichend von der Anleitung: Tabellen in A5 in 8 pt wie in A1/A2 (nicht 10 pt), Fließtext in A5 ebenfalls 8 pt wie in A1/A2, Bezug „aus Tabelle A5.5“ ersetzt durch „aus der vorangehenden Tabelle“, weil Word die Tabellen automatisch nummeriert. A6 beginnt auf einer neuen Seite, damit Überschrift, Text und Diagramm zusammenstehen. Verzeichnisse sind aktualisiert.

- [ ] **Annahmen prüfen** (siehe Kommentar oben): Zeitaufwand der Logistik vorher/nachher, Betriebskosten, Ersterfassung, Preis der Mietsoftware. Wenn du eine Zahl änderst, ändern sich auch Amortisationszeit und Make-or-Buy-Vergleich; die Formeln stehen in A5 Abschnitt 5, sag mir dann Bescheid oder rechne dort nach.
- [x] **Text einfügen:** 3.2.1 und 3.2.2 unter die vorhandenen Überschriften kopieren und mit **Start › Formatvorlagen › „Standard“** formatieren. Die fett gesetzten Absatzanfänge in 3.2.2 („Make-or-Buy-Entscheidung.“ usw.) fett lassen, aber **nicht** als Überschrift formatieren. *Kursive* Fachbegriffe kursiv setzen (Strg + I).
- [x] **Abkürzungsverzeichnis ergänzen** (alphabetisch einsortieren): **DSGVO** – Datenschutz-Grundverordnung · **SaaS** – Software as a Service.
- [x] **Anhang A5:** Inhalt von `A5-wirtschaftlichkeit.md` unter die Überschrift „A5 Wirtschaftlichkeitsrechnung (Detail)“ einfügen. A5 muss wieder im **Hochformat** stehen; das ist der Fall, wenn der Abschnittsumbruch vor A5 aus Schritt 3 vorhanden ist (Cursor in A5 › **Layout › Ausrichtung** zeigt „Hochformat“). Die Zwischenüberschriften in A5 („1 Annahmen“ usw.) fett im Stil „Standard“, **nicht** als Überschrift 2/3. Die Tabellen wie in A1/A2 anlegen: kursive Zeile „Tabelle A5.1: …“ löschen und über **Verweise › Beschriftung einfügen**, Bezeichnung „Tabelle“, Position „Über dem ausgewählten Element“, nur den Text nach dem Doppelpunkt eintragen. Zahlenspalten rechtsbündig, Summenzeilen fett, Schrift 10 pt wie bei den übrigen Anhangtabellen.
- [x] **Anhang A6:** Unter die Überschrift „A6 Use-Case-Diagramm“ den kurzen Absatz aus dem Abschnitt „Text für Anhang A6“ ganz unten in dieser Datei einfügen, darunter das Bild `diagrams/png/A6-use-case.png` über **Einfügen › Bilder › Dieses Gerät**, Breite **16 cm** (**Bildformat › Größe**, Seitenverhältnis gesperrt). Darunter **Verweise › Beschriftung einfügen**, Bezeichnung „Abbildung“, Position **„Unter dem ausgewählten Element“**, Text „Use-Case-Diagramm“.
- [ ] **Querverweise:** Der Text verweist auf Kapitel 2.4, 3.3.5 und 3.7 sowie auf die Anhänge A1, A5, A6 und A17. 3.3.5, 3.7 und A17 (überarbeitet) entstehen in späteren Schritten; in der Endkontrolle (Schritt 15) prüfen.
- [x] **Verzeichnisse aktualisieren:** **Strg + A**, dann **F9**, bei Rückfrage „Gesamtes Verzeichnis aktualisieren“.

---

## Text für Anhang A6 (unter die Überschrift „A6 Use-Case-Diagramm“)

Das Diagramm zeigt die Akteure und Anwendungsfälle nach Version 1.1 des Pflichtenhefts (siehe Kapitel 3.2.1). Die Fuhrparkleitung erbt alle Anwendungsfälle des Mitarbeiters. Die Rechte jeder Rolle werden im Backend geprüft (siehe Kapitel 3.3.5).
