import { Legal, OPERATOR } from "@/components/Legal";

export const metadata = { title: "Impressum" };

export default function Impressum() {
  return (
    <Legal title="Impressum" updated="01.12.2026">
      <h2>Angaben gemäß § 5 DDG</h2>
      <p>
        {OPERATOR.name}
        <br />
        {OPERATOR.street}
        <br />
        {OPERATOR.city}
        <br />
        Deutschland
      </p>
      <h2>Kontakt</h2>
      <p>E-Mail: {OPERATOR.email}</p>
      <h2>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
      <p>
        {OPERATOR.name}, Anschrift wie oben.
      </p>
      <h2>Nutzerinhalte</h2>
      <p>
        Know Now ist eine Plattform, auf der Nutzerinnen und Nutzer eigene Lernzettel veröffentlichen. Für diese Inhalte sind die jeweiligen
        Urheber verantwortlich. Wir prüfen Inhalte nach Hinweis und entfernen rechtswidrige Inhalte unverzüglich. Meldungen sind über die
        Melde-Funktion an jedem Lernzettel oder per E-Mail möglich.
      </p>
      <h2>KI-generierte Inhalte</h2>
      <p>
        Mit „KI“ gekennzeichnete Lernzettel werden automatisch durch ein Sprachmodell erstellt. Sie können Fehler enthalten und ersetzen keinen
        Unterricht. Bitte prüfe wichtige Inhalte mit deinem Schulbuch oder deiner Lehrkraft.
      </p>
      <h2>Verbraucherstreitbeilegung</h2>
      <p>Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>
    </Legal>
  );
}
