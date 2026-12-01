-- Fächer und Startthemen
insert into public.subjects (slug, name, emoji, color, sort) values
  ('mathe', 'Mathe', '📐', '#2f7bf5', 1),
  ('deutsch', 'Deutsch', '📖', '#f5684a', 2),
  ('englisch', 'Englisch', '🇬🇧', '#7a5af5', 3),
  ('biologie', 'Biologie', '🧬', '#22b07d', 4),
  ('chemie', 'Chemie', '⚗️', '#13a8c4', 5),
  ('physik', 'Physik', '⚛️', '#4a63f5', 6),
  ('geschichte', 'Geschichte', '🏛️', '#c98a2b', 7),
  ('geografie', 'Geografie', '🌍', '#3aa55a', 8),
  ('politik-wirtschaft', 'Politik & Wirtschaft', '⚖️', '#5b6b82', 9),
  ('informatik', 'Informatik', '💻', '#1f2a44', 10),
  ('franzoesisch', 'Französisch', '🇫🇷', '#2e6bd1', 11),
  ('spanisch', 'Spanisch', '🇪🇸', '#e0a100', 12),
  ('latein', 'Latein', '🏺', '#a0623c', 13),
  ('religion-ethik', 'Religion & Ethik', '🕊️', '#8a7cc9', 14),
  ('kunst', 'Kunst', '🎨', '#e2557a', 15),
  ('musik', 'Musik', '🎵', '#d1497b', 16)
on conflict (slug) do nothing;

insert into public.topics (subject_id, name)
select s.id, t.name
from (values
  ('mathe', 'Bruchrechnung'), ('mathe', 'Lineare Funktionen'), ('mathe', 'Quadratische Funktionen'),
  ('mathe', 'Satz des Pythagoras'), ('mathe', 'Trigonometrie'), ('mathe', 'Wahrscheinlichkeitsrechnung'),
  ('mathe', 'Ableitungen'), ('mathe', 'Integralrechnung'), ('mathe', 'Vektoren'), ('mathe', 'Exponentialfunktionen'),
  ('deutsch', 'Gedichtanalyse'), ('deutsch', 'Erörterung'), ('deutsch', 'Epochen der Literatur'),
  ('deutsch', 'Rhetorische Stilmittel'), ('deutsch', 'Kommasetzung'), ('deutsch', 'Sachtextanalyse'),
  ('englisch', 'Tenses'), ('englisch', 'If-Clauses'), ('englisch', 'Passive Voice'),
  ('englisch', 'Reported Speech'), ('englisch', 'Text Analysis'),
  ('biologie', 'Zellbiologie'), ('biologie', 'Genetik'), ('biologie', 'Ökologie'),
  ('biologie', 'Evolution'), ('biologie', 'Neurobiologie'), ('biologie', 'Fotosynthese'),
  ('chemie', 'Periodensystem'), ('chemie', 'Atombau'), ('chemie', 'Redoxreaktionen'),
  ('chemie', 'Säuren und Basen'), ('chemie', 'Organische Chemie'),
  ('physik', 'Mechanik'), ('physik', 'Elektrizitätslehre'), ('physik', 'Optik'),
  ('physik', 'Wärmelehre'), ('physik', 'Atomphysik'),
  ('geschichte', 'Französische Revolution'), ('geschichte', 'Weimarer Republik'),
  ('geschichte', 'Nationalsozialismus'), ('geschichte', 'Kalter Krieg'), ('geschichte', 'Industrialisierung'),
  ('geografie', 'Klimazonen'), ('geografie', 'Plattentektonik'), ('geografie', 'Globalisierung'),
  ('politik-wirtschaft', 'Grundgesetz'), ('politik-wirtschaft', 'Wahlen in Deutschland'),
  ('politik-wirtschaft', 'Europäische Union'), ('politik-wirtschaft', 'Soziale Marktwirtschaft'),
  ('informatik', 'Algorithmen'), ('informatik', 'Datenbanken und SQL'), ('informatik', 'Objektorientierung'),
  ('franzoesisch', 'Passé composé'), ('franzoesisch', 'Subjonctif'),
  ('spanisch', 'Indefinido'), ('spanisch', 'Subjuntivo'),
  ('latein', 'Deklinationen'), ('latein', 'AcI'),
  ('religion-ethik', 'Weltreligionen'), ('religion-ethik', 'Ethische Theorien'),
  ('kunst', 'Bildanalyse'), ('kunst', 'Kunstepochen'),
  ('musik', 'Musiktheorie'), ('musik', 'Epochen der Musik')
) as t(slug, name)
join public.subjects s on s.slug = t.slug
on conflict do nothing;
