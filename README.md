# NO PAIN NO GAIN – Gym Tracker v3.0

## Struktur

Die App trennt jetzt drei Ebenen:

1. **Trainingstage** – ein fixer Haupttrainingstag plus optionale Zusatztage.
2. **Trainingspläne** – geordnete Listen von Übungen aus dem zentralen Pool.
3. **Übungsprogression** – Gewicht, Ramp-up und letzter Stand werden pro Übung gespeichert und bleiben beim Tauschen erhalten.

## Hauptfunktionen

- Haupttrainingstag in den Einstellungen frei wählbar.
- Hauptserie mit Trainingsfenster **1 Tag davor bis 2 Tage danach**.
- Optionale Zusatztage; sie beeinflussen die Hauptserie nicht.
- Übung dauerhaft oder nur für die aktuelle Einheit tauschen.
- Übungen hinzufügen, entfernen und sortieren.
- Zentraler Übungspool mit Kategorien und Progressionsdaten.
- Manuelle Arbeits- und Ramp-up-Gewichte bleiben erhalten.
- Körpergewicht: Progression primär über Wiederholungen; Planks über Zeit.
- Unterstützte Klimmzüge: weniger Unterstützung = Progression.
- Dips: Körpergewicht, Unterstützungs- oder Zusatzgewicht.
- Bestehende v2.x-Daten werden beim ersten Start migriert; Historie, Streaks und Fortschritte bleiben erhalten.

## Push

Die neue `gym-reminders.yml` ist für einen variablen Haupttrainingstag ausgelegt. Sie läuft täglich zu den vorgesehenen Erinnerungszeiten und filtert über OneSignal-Tags nach dem aktuell in der App eingestellten Wochentag. Zusatztage können separat für Push aktiviert werden.

**GitHub Secret bleibt unverändert:** `ONESIGNAL_API_KEY`.


## Version 3.1 – Satzschema je Übung

- Jede Übung besitzt ein dauerhaft bearbeitbares Standard-Satzschema.
- Unter „Übungen → Übung bearbeiten“ können Aufwärm- und Arbeitssätze hinzugefügt oder entfernt werden.
- Für jeden Standardsatz ist der Zielbereich (Wiederholungen bzw. Sekunden) editierbar.
- Bestehende individuelle Ramp-up-Gewichte und Arbeitsgewichte bleiben erhalten.
- Änderungen am Standardschema gelten für neue Trainingseinheiten; bereits geöffnete Sessions werden nicht überschrieben.
- Im Training gibt es getrennte Buttons „+ Aufwärmsatz“ und „+ Arbeitssatz“. Beide gelten nur für die aktuelle Einheit und verändern das dauerhafte Satzschema nicht.
- Zusätzliche Aufwärmsätze werden vor den Arbeitssätzen eingefügt; zusätzliche Arbeitssätze am Ende ergänzt.


## Version 3.2 – Profil & Einstellungen
- eigener Profil-/Einstellungsbutton oben rechts
- Profilname wird dort geändert
- „Trainingstage verwalten“ dient nur noch der Verwaltung von Haupt- und Zusatztrainingstagen
- Trainingsdaten, Verlauf, Progression und Push-Logik bleiben unverändert


## Version 3.3 – Design Update (09.12.2026 22:46)
- Header optisch aufgewertet und technische Beschriftungen reduziert
- Versionshinweise nicht mehr prominent im sichtbaren Bereich
- Trainingstags-Karten responsiv: bei 1–2 Tagen breiter, bei mehreren Tagen kompakter
- „Trainingstage verwalten“ direkt unter den Trainingstagen platziert
- moderneres Karten- und Oberflächendesign


## Version 3.4 – Visual Upgrade + Profil-Fix (10.12.2026 08:18)
- Profil-Zahnrad technisch repariert und direkt in die App-Logik integriert
- Profilname wird ausschließlich im Profil-Dialog geändert
- Hero-Bereich mit App-Icon und stärkerem NO-PAIN-NO-GAIN-Branding
- rote Akzentfarbe bei Tabs und Hauptaktionen
- dunkle Premium-Streak-Karte mit rotem Fortschrittsbalken
- kompakterer mobiler Header
- Trainingsdaten, Verlauf, Progression und Push-Logik bleiben unverändert
