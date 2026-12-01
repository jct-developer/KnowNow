import { Legal, OPERATOR } from "@/components/Legal";

export const metadata = { title: "Datenschutz" };

export default function Datenschutz() {
  return (
    <Legal title="Datenschutzerklärung" updated="01.12.2026">
      <h2>1. Verantwortlicher</h2>
      <p>
        {OPERATOR.name}, {OPERATOR.street}, {OPERATOR.city}, E-Mail: {OPERATOR.email}
      </p>

      <h2>2. Grundsatz</h2>
      <p>
        Wir erheben so wenige Daten wie möglich. Know Now kann ohne Konto genutzt werden: Lesen, Suchen und Herunterladen funktionieren
        ohne Anmeldung. Wir verwenden keine Werbung, kein Tracking und keine Analyse-Tools.
      </p>

      <h2>3. Hosting und Server-Logs</h2>
      <p>
        Die Website wird bei Vercel Inc. (USA) gehostet. Beim Aufruf werden technisch notwendige Daten (IP-Adresse, Zeitpunkt, aufgerufene
        Seite, Browser) kurzzeitig in Server-Logs verarbeitet, um die Seite sicher auszuliefern (Art. 6 Abs. 1 lit. f DSGVO). Vercel ist
        unter dem EU-US Data Privacy Framework zertifiziert; zusätzlich bestehen Standardvertragsklauseln.
      </p>

      <h2>4. Konto</h2>
      <p>
        Für ein Konto speichern wir E-Mail-Adresse, Passwort (verschlüsselt), Benutzername, gewählten Avatar und XP-Stand. Rechtsgrundlage
        ist die Erfüllung des Nutzungsvertrags (Art. 6 Abs. 1 lit. b DSGVO). Benutzername, Avatar und Level sind öffentlich sichtbar. Die
        Datenbank wird von Supabase Inc. betrieben; die Daten liegen auf Servern in der EU (Frankfurt am Main). Mit Supabase besteht ein
        Auftragsverarbeitungsvertrag.
      </p>

      <h2>5. Hochgeladene Inhalte, Bewertungen, Kommentare</h2>
      <p>
        Lernzettel, Bewertungen und Kommentare, die du veröffentlichst, sind öffentlich zusammen mit deinem Benutzernamen sichtbar. Lade bitte
        keine personenbezogenen Daten (z. B. Namen, Fotos von Personen) in Lernzetteln hoch. Meldungen werden mit deinem Konto gespeichert,
        damit wir Missbrauch nachgehen können.
      </p>

      <h2>6. KI-Lernzettel</h2>
      <p>
        Wenn du dir einen KI-Lernzettel wünschst, werden Fach, Thema, Klassenstufe und deine optionalen Wünsche an Groq Inc. (USA)
        übermittelt, um den Text zu erzeugen. Dein Benutzername, deine E-Mail-Adresse oder andere Kontodaten werden dabei nicht
        übermittelt. Schreibe bitte keine persönlichen Daten in das Wunschfeld. Der Eintrag in der Warteschlange (Thema, Benutzername) ist
        für andere sichtbar.
      </p>

      <h2>7. Mein Kollektiv und Cloud-Sync</h2>
      <p>
        Gespeicherte Lernzettel und deine Markierungen liegen zunächst nur lokal in deinem Browser (IndexedDB). Erst wenn du bei einem
        Zettel die Synchronisierung aktivierst, werden der Verweis auf den Zettel und deine Markierungen in deinem Konto gespeichert. Du kannst
        die Synchronisierung jederzeit wieder abschalten; die Daten werden dann aus der Cloud gelöscht.
      </p>

      <h2>8. Lokale Speicherung</h2>
      <p>
        Wir verwenden ausschließlich technisch notwendige Speicherung: ein Sitzungs-Cookie für die Anmeldung sowie lokale Einträge für dein
        Kollektiv und den Hinweis, ob du die Einführung schon gesehen hast (§ 25 Abs. 2 TDDDG). Eine Einwilligung ist dafür nicht erforderlich.
      </p>

      <h2>9. Kinder und Jugendliche</h2>
      <p>
        Know Now richtet sich an Schülerinnen und Schüler. Wer jünger als 16 Jahre ist, darf ein Konto nur mit Zustimmung der Eltern
        anlegen. Eltern können sich jederzeit an uns wenden, um das Konto ihres Kindes löschen zu lassen.
      </p>

      <h2>10. Speicherdauer</h2>
      <p>
        Kontodaten speichern wir, bis du dein Konto löschst. Danach werden sie innerhalb von 30 Tagen gelöscht. Veröffentlichte Lernzettel
        werden mit dem Konto gelöscht, sofern du nichts anderes wünschst.
      </p>

      <h2>11. Deine Rechte</h2>
      <p>
        Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch
        (Art. 15–21 DSGVO). Schreib uns dazu an {OPERATOR.email}. Außerdem kannst du dich bei einer Datenschutz-Aufsichtsbehörde beschweren,
        z. B. bei der Behörde deines Bundeslandes.
      </p>
    </Legal>
  );
}
