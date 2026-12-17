# Anhang A7 – Nutzwertanalyse Frontend

<!-- Schritt 6 des Dokumentationsplans. Verweis aus Kapitel 3.3.1.
     Quellen: LS12.3.0 „Projektrahmenbedingungen“ S. 3 (Technologien der IT-Abteilung: Frontend HTML/CSS/JS/React,
     Backend Python/Django/REST, Datenbanken PostgreSQL und MySQL/MariaDB), fleetview/docs/architektur.md.
     Vom Autor festgelegt (17.12.2026): Backend und Datenbank sind in der IT-Abteilung bereits im Einsatz und
     werden nur in 3.3.1 begründet, ohne Nutzwertanalyse. Verglichen wird nur das Frontend, weil dort vom
     bisherigen Standard React abgewichen wurde. Der Entwickler hat Erfahrung mit Angular, aber keine mit React.
     Angular wurde in Absprache mit der IT-Abteilung gewählt, die dabei festgelegt hat, künftig auf Angular zu setzen.
     Rechenweg: Nutzwert = Σ Gewichtung × Punkte. -->

Backend (Python mit Django) und Datenbank (PostgreSQL) werden in der IT-Abteilung bereits eingesetzt und sind in Kapitel 3.3.1 begründet. Im Frontend setzt die IT-Abteilung bisher React ein. Weil davon abgewichen wurde, wurden für das Frontend drei Alternativen verglichen.

| Kriterium | Gewichtung | Bedeutung |
|---|---:|---|
| Eignung für die Anforderungen | 30 % | Interaktiver Belegungsplan, Filter ohne Neuladen der Seite, Formulare mit Validierung (siehe Anhang A2) |
| Vorkenntnisse des Entwicklers | 20 % | Einarbeitungszeit innerhalb der 80 Projektstunden |
| Know-how in der IT-Abteilung | 15 % | Vorhandene Erfahrung der IT-Abteilung, die die Anwendung nach Projektende betreut |
| Entwicklungsaufwand | 15 % | Mitgelieferte Funktionen, Umfang an eigenem Aufbau |
| Wartbarkeit und Zukunftssicherheit | 10 % | Einheitliche Struktur, Typsicherheit, künftige Ausrichtung der IT-Abteilung |
| Lizenzkosten | 10 % | Kosten für Entwicklung und Betrieb |
| **Summe** | **100 %** | |

*Tabelle A7.1: Bewertungskriterien und Gewichtung*

**Punkteskala:** 1 = ungenügend, 2 = mangelhaft, 3 = befriedigend, 4 = gut, 5 = sehr gut.
**Nutzwert** = Summe aus Gewichtung × Punkte, Höchstwert 5,00.

Die Vorkenntnisse des Entwicklers sind höher gewichtet als das Know-how der IT-Abteilung. Jede Einarbeitung geht unmittelbar von den 36 Stunden der Entwicklung ab. Die IT-Abteilung kann sich dagegen nach Projektende ohne Zeitdruck einarbeiten, zumal die Anwendung dokumentiert übergeben wird.

| Kriterium | Gewichtung | Angular | | React | | Django-Templates | |
|---|---:|---:|---:|---:|---:|---:|---:|
| | | Punkte | gewichtet | Punkte | gewichtet | Punkte | gewichtet |
| Eignung | 30 % | 5 | 1,50 | 5 | 1,50 | 2 | 0,60 |
| Vorkenntnisse Entwickler | 20 % | 4 | 0,80 | 1 | 0,20 | 3 | 0,60 |
| Know-how IT-Abteilung | 15 % | 3 | 0,45 | 5 | 0,75 | 5 | 0,75 |
| Entwicklungsaufwand | 15 % | 5 | 0,75 | 3 | 0,45 | 3 | 0,45 |
| Wartbarkeit | 10 % | 5 | 0,50 | 3 | 0,30 | 3 | 0,30 |
| Lizenzkosten | 10 % | 5 | 0,50 | 5 | 0,50 | 5 | 0,50 |
| **Nutzwert** | | | **4,50** | | **3,70** | | **3,20** |

*Tabelle A7.2: Nutzwertanalyse Frontend*

Serverseitig erzeugte Django-Templates wären der IT-Abteilung vertraut, eignen sich aber schlecht für den interaktiven Belegungsplan und für Filter ohne Neuladen der Seite; diese Teile müssten mit eigenem JavaScript ergänzt werden. React und Angular sind dafür gleich gut geeignet. React ist in der IT-Abteilung bereits im Einsatz, der Entwickler hat damit aber keine Erfahrung; die Einarbeitung hätte einen spürbaren Teil der Entwicklungszeit gekostet. Mit Angular hat er bereits gearbeitet. Die IT-Abteilung kennt Angular noch nicht, setzt aber TypeScript bereits ein, worauf Angular aufbaut. Angular bringt Routing, Formularvalidierung, HTTP-Anbindung und deutsche Datums- und Zahlenformate selbst mit, während React dafür zusätzliche Bibliotheken braucht, die erst ausgewählt und aufeinander abgestimmt werden müssten. Außerdem schreibt Angular TypeScript und eine einheitliche Projektstruktur vor. Bei der Wartbarkeit kommt hinzu, dass die IT-Abteilung bei der Abstimmung der Technologie festgelegt hat, künftig auf Angular zu setzen. Die Anwendung passt damit zur weiteren Ausrichtung der Abteilung.

Alle drei Alternativen sind *Open Source* und kostenlos nutzbar; das Kriterium Lizenzkosten unterscheidet sie daher nicht. Angular erreicht den höchsten Nutzwert und wurde ausgewählt.
