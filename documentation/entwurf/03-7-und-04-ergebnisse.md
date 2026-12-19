# 3.7 Abweichungen, Anpassungen und Entscheidungen / 4 Projektergebnisse

<!-- Schritt 14 des Dokumentationsplans. Ziel: 3.7 ~0,5 Seite, Kapitel 4 ~1,5 Seiten mit zwei Tabellen (Tabelle 5 und 6).
     Quellen: Projektantrag 2.2, 3.1 und 4, A1, A2 (Version 1.1), A3, A17, Kapitel 1.3, 2.2, 2.4, 3.2.2, 3.5, 3.6,
     fleetview/docs/datenmodell.md (Erweiterbarkeit), usage/services.py.

     ANGABEN DES AUTORS (18.12.2026):
     - Ist-Stunden: Analyse 1 Std. mehr, Entwurf 1 Std. mehr, Entwicklung 2 Std. weniger. Phase 4 und 5 nicht
       genannt, deshalb wie geplant → 9 / 13 / 34 / 12 / 12 = 80.
     - Abnahme hat stattgefunden, Ergebnis: abgenommen mit offenen Punkten (F1, F2, H1).
     - F1, F2, H1: mit der Logistik abgesprochen, Behebung nach Projektende.
     - Die vier Änderungen aus Pflichtenheft 1.1 sind die richtigen Abweichungen für 3.7.

     - Abnahme am 07.12.2026 mit der Leitung der Logistik.
     - Gründe: Phase 1 Abstimmung der Anforderungen, Phase 2 Oberflächenentwürfe; Phase 3 kürzer durch gründlichen
       Entwurf und Wiederverwendung von Bausteinen.

     Bewusst NICHT hier: Beschreibung der Fehler → 3.5 und A17; Bereitstellung und Übergabe → 3.6. -->

## 3.7 Abweichungen, Anpassungen und Entscheidungen

Ziel und Umfang des Projektantrags blieben unverändert. Während der Implementierung wurden aber vier Erweiterungen mit der Logistik vereinbart und im Pflichtenheft als Version 1.1 festgehalten (siehe Anhang A2):

- **Selbstbuchung:** Der Antrag verlangt nur, dass Fahrzeuge Mitarbeitern zugeordnet werden. Statt jede Zuordnung durch die Logistik eintragen zu lassen, buchen Mitarbeiter nun selbst. Das erspart Rückfragen und entlastet die Logistik; die Fuhrparkleitung kann weiterhin für jeden buchen.
- **Dritte Rolle:** Weil dadurch nicht mehr nur Logistik und IT-Abteilung mit der Anwendung arbeiten, kam neben Fuhrparkleitung und Administration die Rolle *Mitarbeiter* mit eingeschränkten Rechten und eingeschränkter Sicht auf fremde Buchungen hinzu (siehe Kapitel 3.3.5).
- **Abteilungen und Fahrzeug-Pools:** Können Mitarbeiter selbst buchen, muss festgelegt sein, wer welche Fahrzeuge buchen darf. Ein *Pool* fasst Fahrzeuge zusammen und wird für Abteilungen freigegeben. Derzeit gibt es nur den Pool der Logistik; weitere Abteilungen lassen sich ohne Änderung am Datenmodell ergänzen.
- **Belegungsplan:** Die Kalenderansicht war eine Kann-Anforderung (/LF46/). Sie wurde umgesetzt, weil Mitarbeiter vor dem Buchen erkennen müssen, wann ein Fahrzeug frei ist.

Auch die beiden übrigen Kann-Anforderungen, Folgetermine und Startseite mit Kennzahlen, sind umgesetzt. Nicht umgesetzt wurde das Verschieben von Buchungen per Ziehen im Belegungsplan; Zeiträume werden stattdessen im Buchungsformular geändert.

Eine Abweichung vom Antrag gibt es beim Arbeitspaket 4.4. Vorgesehen war, festgestellte Fehler zu beheben und die betroffenen Abläufe erneut zu prüfen. Für die Fehler F1 und F2 und den Hinweis H1 wurden Ursache und Lösungsweg ermittelt, die Behebung wurde aber in Absprache mit der Logistik auf die Zeit nach dem Projekt verschoben (siehe Kapitel 3.5). Eine erneute Prüfung steht deshalb noch aus.

# 4 Projektergebnisse

## 4.1 Abnahme durch den Auftraggeber

Die Abnahme fand am 07.12.2026 mit der Leitung der Logistik statt. Maßstab war das im Lastenheft vereinbarte Kriterium: Die Abnahme gilt als erteilt, wenn alle Muss-Anforderungen in einer Vorführung mit Beispieldaten nachgewiesen sind (siehe Anhang A1). Die Logistik hat die Anwendung *mit offenen Punkten* abgenommen. Offen sind die Fehler F1 und F2 sowie der Darstellungshinweis H1 aus der manuellen Prüfung. Mit der Logistik ist abgesprochen, dass sie nach Projektende behoben werden, weil sie weder falsche Daten noch Doppelbuchungen verursachen. Ergebnis und offene Punkte hält das *Abnahmeprotokoll* fest (siehe Anhang A18).

## 4.2 Soll-Ist-Vergleich (zeitlich und inhaltlich), Qualitätskontrolle

**Zeitlicher Vergleich.** Der Rahmen von 80 Stunden wurde eingehalten, die Verteilung auf die Phasen verschob sich leicht (siehe Tabelle 5).

*Tabelle 5: Zeitlicher Soll-Ist-Vergleich*

| Nr. | Phase | Soll (Std.) | Ist (Std.) | Differenz |
|---|---|---:|---:|---:|
| 1 | Analyse und Projektplanung | 8 | 9 | +1 |
| 2 | Anforderungsspezifikation und Entwurf | 12 | 13 | +1 |
| 3 | Entwicklung der Anwendung | 36 | 34 | −2 |
| 4 | Manuelle Prüfung, Abnahme und Einführung | 12 | 12 | 0 |
| 5 | Dokumentation und Projektabschluss | 12 | 12 | 0 |
| | **Gesamt** | **80** | **80** | **0** |

Analyse und Entwurf dauerten jeweils eine Stunde länger als geplant: Die Abstimmung der Anforderungen mit der Logistik war aufwendiger als erwartet, ebenso die Gestaltung der klickbaren Seitenentwürfe. Ausgeglichen wurde das in der Entwicklung, die trotz der Erweiterungen aus Pflichtenheft 1.1 zwei Stunden weniger benötigte. Der gründliche Entwurf verringerte die Nacharbeit, und gemeinsame Bausteine der Oberfläche wie Formularfelder, Statusanzeigen und Registerkarten wurden auf mehreren Seiten wiederverwendet. Weil die Gesamtstunden gleich blieben, ändern sich auch die Kosten für die eigene Arbeitszeit von 2.400 € nicht (siehe Kapitel 2.4). In Phase 4 wurden die drei für die Fehlerbehebung geplanten Stunden für weitere Tests genutzt, weil F1, F2 und H1 erst später auffielen.

**Inhaltlicher Vergleich.** Alle sechs Anforderungen aus dem Projektantrag sind erfüllt (siehe Tabelle 6). Die offenen Punkte betreffen Randfälle und die Darstellung, nicht die geforderte Funktion.

*Tabelle 6: Inhaltlicher Soll-Ist-Vergleich*

| Anforderung (Antrag 2.2) | Erfüllt | Über die Anforderung hinaus | Offen |
|---|---|---|---|
| Fahrzeugverwaltung | ja | Status wird berechnet statt gepflegt | – |
| Wartungs- und Reparaturplanung | ja | Fälligkeit auch nach Kilometerstand | – |
| Werkstatthistorie | ja | Folgetermine aus dem Intervall | – |
| Fahrzeugnutzung | ja | Selbstbuchung, Pools, Belegungsplan | F1, F2 |
| Fahrzeugübersicht | ja | Startseite mit Kennzahlen | – |
| Bedienung und Speicherung | ja | eingeschränkte Sicht je Rolle | H1 |

**Qualitätskontrolle.** Grundlage ist die manuelle Prüfung: Von 43 Testfällen sind 41 bestanden, darunter alle 41 geplanten (siehe Anhang A17). Für die im Pflichtenheft am höchsten gewichtete Eigenschaft, die Korrektheit, wurden Regeln und Rechte zusätzlich direkt an der REST-Schnittstelle geprüft. Einschränkend gilt, dass es keine automatisierten Tests gibt. Nach jeder Änderung müssen die betroffenen Testfälle deshalb von Hand wiederholt werden.

## 4.3 Fazit und Ausblick

Das Projektziel ist erreicht. Fahrzeugdaten, Termine, Werkstatthistorie und Nutzung liegen in einer gemeinsamen Datenbasis, Fälligkeiten und Verfügbarkeit ermittelt die Anwendung selbst. Damit entfällt die Ursache der in Kapitel 1.2 beschriebenen Probleme, sobald die Logistik ihre echten Fahrzeuge erfasst hat. Ob die geschätzte Zeitersparnis und die Amortisation nach rund neun Monaten eintreten (siehe Kapitel 3.2.2), kann erst der Betrieb zeigen.

Aus dem Verlauf lassen sich drei Erkenntnisse ableiten. Wer die Anwendung mit welchen Rechten nutzt, sollte schon in der Analyse vollständig geklärt werden, denn drei der vier späteren Erweiterungen folgten aus der einen Entscheidung, Mitarbeiter selbst buchen zu lassen. Bewährt hat sich, die fachlichen Regeln an einer Stelle im Backend zu bündeln, weil sie dadurch unabhängig von der Oberfläche prüfbar waren. Die beiden Fehler wurden dagegen erst in der abschließenden Prüfung sichtbar; Randfälle wie eine Rückgabe vor dem gebuchten Start gehören deshalb schon in die Prüfung der einzelnen User Story.

Als Nächstes sind F1, F2 und H1 zu beheben und die zugehörigen Testfälle zu wiederholen. Danach richtet die IT-Abteilung den Produktivbetrieb ein. Für die Weiterentwicklung bieten sich an:

- *Automatisierte Tests*, beginnend mit den Buchungsregeln, damit Änderungen ohne vollständige manuelle Wiederholung möglich sind.
- *Freigabe nicht abgeholter Buchungen*, die ein Fahrzeug bisher bis zu ihrem Ende blockieren.
- *Ausweitung auf weitere Abteilungen* über eigene Fahrzeug-Pools.
- *Import der Excel-Dateien*, falls dabei deutlich mehr als die 14 Fahrzeuge der Logistik zu erfassen sind.

---

## Für dich in Word zu tun

<!-- Dieser Abschnitt wird NICHT nach Word übertragen. -->

> **Stand 18.12.2026:** Die Punkte mit [x] unter „Übertragen“ hat Claude auf ausdrückliche Bitte für Schritt 14 direkt in `Projektdokumentation.docx` eingetragen (Sicherung vorher: `Projektdokumentation_vor-schritt14-word.docx`). 3.7 steht auf Seite 21–22, Kapitel 4 auf Seite 22–24, A18 auf Seite xlii. Neu sind Tabelle 5 und 6 im Text und Tabelle 34 bis 36 in A18; die übrigen Anhangtabellen sind entsprechend weitergerückt. Das Dokument hat 78 Seiten, das PDF ist 2,6 MB groß. **Der Text ist damit 24 Seiten lang (Grenze 15), der Anhang 46 Seiten (Grenze 30);** gekürzt wird in Schritt 15.

**Vor dem Übertragen klären**

- [x] **Lücken füllen:** Datum, Teilnehmer und Gründe sind nach deinen Angaben vom 18.12.2026 eingetragen.
- [ ] **Datum der Abnahme:** Eingetragen ist der 07.12.2026, passend zu Kapitel 2.2, 3.6 und A4. Die Fachfunktionen wurden laut Git aber erst am 08. und 09.12.2026 eingecheckt. Für das Fachgespräch eine Erklärung bereithalten; war die Abnahme doch später, das Datum in 4.1 und A18 ändern und die Verschiebung in 4.2 nennen.
- [ ] **Prüfdatum in A17 abgleichen:** Dort steht der 02.12.2026. Das Datum wurde in Schritt 12 an den Zeitplan angepasst; die erste Fassung nannte den 16.12.2026. Der 02.12.2026 liegt vor den Commits der Fachfunktionen (08. und 09.12.2026). Wer das Repository ansieht, bemerkt den Widerspruch.
- [x] **Stunden in Phase 4 prüfen** (geklärt 20.12.2026: für weitere Tests genutzt, steht in 4.2)**:** 12 Stunden sind übernommen, weil du keine Abweichung genannt hast. Arbeitspaket 4.4 (3 Std.) bestand aber nur aus Ursachenanalyse und Lösungsweg. War es kürzer, Tabelle 5 anpassen.
- [ ] **Erkenntnisse in 4.3 prüfen:** Die drei Punkte sind aus dem dokumentierten Verlauf abgeleitet. Passen sie nicht zu deiner Erfahrung, ersetzen; im Fachgespräch wird danach gefragt.
- [x] **Widerspruch zu A14 klären** (geklärt 20.12.2026: Entwürfe nach der Änderung der Anforderungen ergänzt, steht in A14)**:** Laut A14 und 3.3.4 entstanden die Entwürfe vor der Implementierung. Sie zeigen aber schon „Belegungsplan“ und „Meine Buchungen“, die laut Pflichtenheft 1.1 und 3.7 erst während der Implementierung dazukamen. Wurden die Entwürfe nachträglich ergänzt, genügt in A14 ein Satz dazu. Außerdem verweist A14 für „Abweichungen der fertigen Anwendung“ auf 3.7; dort stehen nur die fachlichen Erweiterungen.

**Übertragen**

- [x] **Satz in 3.5 ersetzen** (steht schon in Word): Im letzten Absatz „Behoben wurden sie im Projekt nicht, denn keiner führt zu falschen Daten oder lässt eine Doppelbuchung zu.“ ersetzen durch „In Absprache mit der Logistik werden sie erst nach Projektende behoben, denn keiner führt zu falschen Daten oder lässt eine Doppelbuchung zu.“ In `entwurf/03-5-pruefung.md` ist das schon geändert.
- [x] **Text einfügen:** 3.7 und 4.1 bis 4.3 unter die vorhandenen Überschriften kopieren, Formatvorlage **„Standard“**. Die Aufzählungen in 3.7 und 4.3 mit **Start › Absatz › Aufzählungszeichen**. Die fetten Absatzanfänge in 4.2 fett lassen, aber **nicht** als Überschrift formatieren. *Kursive* Begriffe kursiv setzen (Strg + I).
- [x] **Tabelle 5 und 6:** Als Word-Tabellen anlegen, gestaltet wie Tabelle 1 und 2 (10 pt, Kopf- und Summenzeile fett). In Tabelle 5 die Stundenspalten rechtsbündig. Beschriftung über **Verweise › Beschriftung einfügen**, „Tabelle“, **„Über dem ausgewählten Element“**, nur den Text nach dem Doppelpunkt. Die Anhangtabellen rücken dadurch um zwei Nummern weiter.
- [ ] (Felder zu Tabelle 5 und 6 sind gesetzt, Kapitel- und Anhangverweise in Schritt 15 prüfen) **Querverweise setzen:** „Tabelle 5“ und „Tabelle 6“ im Text als Querverweis (Verweistyp „Tabelle“, „Nur Kategorie und Nummer“). Der Text verweist auf Kapitel 1.2, 2.4, 3.2.2, 3.3.5 und 3.5 sowie Anhang A1, A2, A17 und A18; in der Endkontrolle (Schritt 15) prüfen.
- [x] **Anhang A18:** Inhalt von `entwurf/A18-abnahmeprotokoll.md` unter die Überschrift „A18 Abnahmeprotokoll“ einfügen (Hinweise dort).
- [x] **Abkürzungsverzeichnis:** Keine neuen Abkürzungen.
- [x] **Verzeichnisse aktualisieren:** **Strg + A**, dann **F9**, bei Rückfrage „Gesamtes Verzeichnis aktualisieren“. Danach die Seite notieren, auf der 4.3 endet; gekürzt wird in Schritt 15.
