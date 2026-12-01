import { Legal, OPERATOR } from "@/components/Legal";

export const metadata = { title: "Nutzungsbedingungen" };

export default function Terms() {
  return (
    <Legal title="Nutzungsbedingungen" updated="01.12.2026">
      <h2>1. Worum es geht</h2>
      <p>
        Know Now – Deutsches Lernkollektiv (betrieben von {OPERATOR.name}) ist eine kostenlose Plattform zum Finden, Lernen und Teilen von
        Lernzetteln. Mit der Registrierung akzeptierst du diese Bedingungen.
      </p>

      <h2>2. Konto</h2>
      <p>
        Du brauchst ein Konto, um Zettel hochzuladen, zu bewerten oder KI-Zettel zu wünschen. Unter 16 Jahren nur mit Zustimmung deiner
        Eltern. Halte dein Passwort geheim. Wähle keinen Benutzernamen, der beleidigend ist oder deinen vollen echten Namen enthält.
      </p>

      <h2>3. Deine Inhalte</h2>
      <ul>
        <li>Lade nur Inhalte hoch, die du selbst erstellt hast oder für die du die Rechte hast. Keine Scans aus Schulbüchern, Arbeitsheften oder Klausuren.</li>
        <li>Keine Beleidigungen, Hassrede, Werbung, Spam oder personenbezogene Daten anderer.</li>
        <li>
          Mit dem Hochladen erlaubst du Know Now, den Inhalt kostenlos auf der Plattform anzuzeigen und anderen zum Download für private
          Lernzwecke bereitzustellen. Du bleibst Urheber und kannst deine Inhalte jederzeit löschen.
        </li>
      </ul>

      <h2>4. Bewertungen und Kommentare</h2>
      <p>Bewerte ehrlich und sachlich. Kritik ist erwünscht, Beleidigungen nicht.</p>

      <h2>5. KI-Lernzettel</h2>
      <p>
        KI-Zettel werden automatisch erstellt und können Fehler enthalten. Pro Stunde kannst du einen Wunsch abgeben. Missbrauch (z. B.
        unangemessene Themen) führt zur Sperrung.
      </p>

      <h2>6. Moderation</h2>
      <p>
        Wir dürfen Inhalte entfernen und Konten sperren, die gegen diese Regeln oder geltendes Recht verstoßen. Melde problematische Inhalte
        über die Melde-Funktion.
      </p>

      <h2>7. Haftung</h2>
      <p>
        Die Inhalte dienen der Unterstützung beim Lernen. Wir übernehmen keine Gewähr für Richtigkeit und Vollständigkeit. Wir haften
        unbeschränkt bei Vorsatz und grober Fahrlässigkeit sowie bei Verletzung von Leben, Körper und Gesundheit; im Übrigen nur bei
        Verletzung wesentlicher Pflichten und begrenzt auf den vorhersehbaren Schaden.
      </p>

      <h2>8. XP und Level</h2>
      <p>XP und Level haben keinen Geldwert und können bei Missbrauch zurückgesetzt werden.</p>

      <h2>9. Kündigung</h2>
      <p>Du kannst dein Konto jederzeit löschen lassen, eine E-Mail an {OPERATOR.email} genügt.</p>

      <h2>10. Änderungen</h2>
      <p>Wenn wir diese Bedingungen ändern, informieren wir dich rechtzeitig in der App. Es gilt deutsches Recht.</p>
    </Legal>
  );
}
