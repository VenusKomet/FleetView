# Anhang A5 – Nutzwertanalyse Frontend-Technologie

<!-- Verweis aus Kapitel 3.3.1. Backend und Datenbank sind Unternehmensstandard und werden
     dort nur im Text begründet. Die Punktwerte sind begründete Einschätzungen;
     vor allem „Know-how“ vor der Abgabe mit der tatsächlichen Situation abgleichen. -->

Backend (Python/Django) und Datenbank (PostgreSQL) entsprechen dem Unternehmensstandard und werden in Kapitel 3.3.1 begründet. Für das Frontend gibt es im Unternehmen keine Vorgabe, daher wurden drei Alternativen verglichen.

| Kriterium | Gewichtung | Bedeutung |
|---|---:|---|
| Know-how in der IT-Abteilung | 25 % | Vorhandene Erfahrung, Einarbeitungszeit |
| Entwicklungsaufwand | 25 % | Umsetzbarkeit im Rahmen der Entwicklungszeit, mitgelieferte Funktionen |
| Eignung für die Anforderungen | 25 % | Interaktiver Belegungsplan, Filter ohne Neuladen, Formulare mit Validierung |
| Wartbarkeit | 15 % | Struktur, Typsicherheit, Langzeitpflege |
| Lizenzkosten | 10 % | Kosten für Entwicklung und Betrieb |
| **Summe** | **100 %** | |

*Tabelle A5.1: Bewertungskriterien*

**Punkteskala:** 1 = ungenügend, 2 = mangelhaft, 3 = befriedigend, 4 = gut, 5 = sehr gut.
**Nutzwert** = Summe aus Gewichtung × Punkte (Höchstwert 5,00).

| Kriterium | Gewichtung | Angular | | React | | Django-Templates | |
|---|---:|---:|---:|---:|---:|---:|---:|
| | | Punkte | gewichtet | Punkte | gewichtet | Punkte | gewichtet |
| Know-how | 25 % | 4 | 1,00 | 3 | 0,75 | 5 | 1,25 |
| Entwicklungsaufwand | 25 % | 4 | 1,00 | 3 | 0,75 | 3 | 0,75 |
| Eignung | 25 % | 5 | 1,25 | 5 | 1,25 | 2 | 0,50 |
| Wartbarkeit | 15 % | 5 | 0,75 | 3 | 0,45 | 3 | 0,45 |
| Lizenzkosten | 10 % | 5 | 0,50 | 5 | 0,50 | 5 | 0,50 |
| **Nutzwert** | | | **4,50** | | **3,70** | | **3,45** |

*Tabelle A5.2: Nutzwertanalyse Frontend*

Django-Templates wären am schnellsten erlernt, eignen sich aber schlecht für den interaktiven Belegungsplan und Filter ohne Neuladen der Seite. React ist dafür ebenso geeignet wie Angular, benötigt für Routing, Formulare und HTTP-Anbindung jedoch zusätzliche Bibliotheken. Angular bringt diese Funktionen mit und erzwingt eine einheitliche Projektstruktur, was die Wartbarkeit erhöht. Angular wurde daher ausgewählt.
