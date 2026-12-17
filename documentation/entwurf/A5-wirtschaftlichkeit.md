# A5 Wirtschaftlichkeitsrechnung (Detail)

<!-- Verweis im Text: Kapitel 3.2.2. Ziel: ~1,5 Seiten im Anhang, Hochformat.
     Stundensätze und Entwicklungskosten aus Kapitel 2.4 (Tabelle 2). Alle übrigen Werte sind Schätzungen bzw.
     Annahmen und im Kommentar von 03-2-analyse.md aufgelistet. Wird eine Zahl geändert, Abschnitt 5 neu rechnen
     und die Ergebnisse in Kapitel 3.2.2 anpassen (9 Monate, knapp zwei Jahre, 25 Monate, 3.600 €). -->

Die Rechnung entstand in der Analysephase (Arbeitspaket 1.3, siehe Anhang A3). Kosten der Beteiligten werden mit den internen Stundensätzen des Controllings bewertet (siehe Kapitel 2.4): Logistik 45 €/Std., IT-Abteilung 55 €/Std. Beträge sind auf volle Euro bzw. Cent gerundet.

## 1 Einmalige Kosten der Eigenentwicklung

*Tabelle A5.1: Einmalige Kosten der Eigenentwicklung*

| Position | Menge | Satz | Kosten |
|---|---:|---:|---:|
| Entwicklung laut Kostenplanung (Kapitel 2.4) | – | – | 2.890 € |
| Ersterfassung der 14 Fahrzeuge mit offenen Terminen durch die Logistik (ca. 20 Min. je Fahrzeug) | 5 Std. | 45 €/Std. | 225 € |
| **Summe einmalige Kosten** | | | **3.115 €** |

Die Ersterfassung ist nötig, weil die Excel-Dateien nicht automatisch übernommen werden (siehe Kapitel 1.3). Sie liegt nach dem Projektende und gehört deshalb nicht zu den Projektkosten.

## 2 Laufende Betriebskosten der Eigenentwicklung

*Tabelle A5.2: Monatliche Betriebskosten der Eigenentwicklung*

| Position | Menge je Monat | Satz | Kosten je Monat |
|---|---:|---:|---:|
| Betreuung durch die IT-Abteilung (Updates einspielen, Datensicherung kontrollieren, Konten pflegen) | 1 Std. | 55 €/Std. | 55,00 € |
| Anteilige Kosten für Server, Strom und Datensicherung (Pauschale) | – | – | 10,00 € |
| Lizenzen (Open Source, siehe Kapitel 2.3) | – | – | 0,00 € |
| **Summe Betriebskosten** | | | **65,00 €** |

## 3 Zeitersparnis der Logistik

Der Aufwand wurde im Gespräch mit der Logistik zur Aufnahme des Ist-Zustands geschätzt. Für den künftigen Aufwand wurde angenommen, dass die Logistik wie im Lastenheft vorgesehen alle Buchungen selbst in der Anwendung erfasst; die spätere Selbstbuchung durch Mitarbeiter ist nicht berücksichtigt.

*Tabelle A5.3: Monatlicher Zeitaufwand der Logistik vor und nach der Einführung*

| Tätigkeit | Bisher | Künftig | Ersparnis | Grund für die Ersparnis |
|---|---:|---:|---:|---|
| Fällige Wartungen, Inspektionen und HU ermitteln | 4,0 Std. | 0,5 Std. | 3,5 Std. | Fälligkeiten nach Datum und km-Stand werden berechnet und hervorgehoben |
| Nutzung der Poolfahrzeuge abstimmen, Rückfragen beantworten, Zuordnung eintragen | 4,0 Std. | 1,5 Std. | 2,5 Std. | Verfügbarkeit ist sichtbar, Überschneidungen werden automatisch abgewiesen |
| Werkstattunterlagen ablegen, Arbeiten und Kosten nachschlagen | 3,0 Std. | 1,5 Std. | 1,5 Std. | Erfassung bleibt nötig, das Zusammensuchen entfällt |
| Übersichten über den Fuhrpark erstellen | 2,0 Std. | 0,5 Std. | 1,5 Std. | Fahrzeugliste mit Filtern und Startseite ersetzen manuell erstellte Listen |
| **Summe** | **13,0 Std.** | **4,0 Std.** | **9,0 Std.** | |

Monetär bewertet: 9,0 Std. × 45 €/Std. = **405,00 € Ersparnis je Monat**.

## 4 Alternative: Fuhrparksoftware im Mietmodell (SaaS)

*Tabelle A5.4: Kosten einer Mietlösung*

| Position | Menge | Satz | Kosten |
|---|---:|---:|---:|
| Einführung durch die IT-Abteilung (Auswahl, Datenschutzprüfung, Einrichtung, Konten) | 6 Std. | 55 €/Std. | 330 € |
| Ersterfassung der Fahrzeuge durch die Logistik | 5 Std. | 45 €/Std. | 225 € |
| **Summe einmalige Kosten** | | | **555 €** |
| Nutzungsgebühr je Monat (Annahme: 10 € je Fahrzeug) | 14 Fahrzeuge | 10 € | 140,00 € |
| Betreuung durch die IT-Abteilung je Monat (Konten, Ansprechpartner für den Anbieter) | 0,5 Std. | 55 €/Std. | 27,50 € |
| **Summe laufende Kosten je Monat** | | | **167,50 €** |

Für den Vergleich wird angenommen, dass die Mietlösung dieselbe Zeitersparnis bringt wie die Eigenentwicklung. Der Vergleich beschränkt sich deshalb auf die Kosten.

*Tabelle A5.5: Qualitativer Vergleich von Eigenentwicklung und Mietlösung*

| Kriterium | Eigenentwicklung | Mietlösung |
|---|---|---|
| Verfügbarkeit | nach rund fünf Wochen Projektlaufzeit | sofort nach der Einführung |
| Passung zum Ablauf der Logistik | genau nach Lastenheft, z. B. Pools je Abteilung | Standardfunktionen, viele davon ungenutzt (Telematik, Tankkarten, Leasing) |
| Datenschutz | Daten bleiben im internen Netz | Daten beim Anbieter, Vertrag zur Auftragsverarbeitung nötig |
| Abhängigkeit | Quellcode und Daten im Unternehmen | Preis- und Produktpolitik des Anbieters |
| Erweiterbarkeit | durch die IT-Abteilung, z. B. für weitere Abteilungen | nur im Rahmen des Produkts |
| Wartung | Aufwand bei der IT-Abteilung | übernimmt der Anbieter |

## 5 Ergebnis

**Amortisation der Eigenentwicklung**

- Monatlicher Nutzen: 405,00 € Ersparnis − 65,00 € Betriebskosten = **340,00 €**
- Amortisationszeit: 3.115 € ÷ 340,00 €/Monat = 9,2 Monate, also **rund 9 Monate**
- Bei nur halber Zeitersparnis: (202,50 € − 65,00 €) = 137,50 €/Monat; 3.115 € ÷ 137,50 €/Monat = 22,7 Monate, also **knapp 2 Jahre**

**Vergleich Eigenentwicklung und Mietlösung**

- Mehrkosten der Eigenentwicklung zu Beginn: 3.115 € − 555 € = 2.560 €
- Geringere laufende Kosten der Eigenentwicklung: 167,50 € − 65,00 € = 102,50 € je Monat
- Gleichstand: 2.560 € ÷ 102,50 €/Monat = 25,0 Monate, also **nach rund 25 Monaten**

*Tabelle A5.6: Kumulierte Kosten beider Lösungen*

| Zeitpunkt | Eigenentwicklung | Mietlösung | Differenz |
|---|---:|---:|---:|
| Einführung | 3.115 € | 555 € | +2.560 € |
| nach 1 Jahr | 3.895 € | 2.565 € | +1.330 € |
| nach 2 Jahren | 4.675 € | 4.575 € | +100 € |
| nach 3 Jahren | 5.455 € | 6.585 € | −1.130 € |
| nach 5 Jahren | 7.015 € | 10.605 € | −3.590 € |

Eine positive Differenz bedeutet, dass die Eigenentwicklung bis dahin teurer ist. Nach fünf Jahren spart sie rund 3.600 €. Wegen dieses Kostenvorteils und der fachlichen Gründe aus der vorangehenden Tabelle wurde die Eigenentwicklung gewählt.
