import Link from "next/link";
import { Empty } from "@/components/Empty";

export default function NotFound() {
  return (
    <Empty img="lookingforanswers" title="Seite nicht gefunden" text="Diesen Zettel oder diese Seite gibt es nicht (mehr).">
      <Link href="/" className="btn btn-primary">Zur Startseite</Link>
    </Empty>
  );
}
