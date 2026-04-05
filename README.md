# ESC Platform – DE/HR Version

Dieses Projekt ist die aktualisierte ESC-Tippplattform mit:

- Profil-Auswahl statt Login
- 7 Teilnehmern oder mehr (Teilnehmer werden direkt aus Supabase geladen)
- Sprachumschaltung Deutsch / Kroatisch pro Gerät
- Admin-PIN
- Countdown-Seite vor dem Finale
- Voting mit Autosave
- Auswertung nach der bestehenden 3-2-1-Logik

## Wichtig zur Teilnehmerzahl
Die Anzahl der Teilnehmer ist **nicht im Code fest verdrahtet**.  
Sobald du in Supabase zusätzliche Profile in `participants` anlegst, erscheinen sie automatisch auf der Profil-Auswahlseite.

Das heißt:
- 4 Teilnehmer → 4 Profile sichtbar
- 7 Teilnehmer → 7 Profile sichtbar
- 10 Teilnehmer → 10 Profile sichtbar

## 1. Installation
```bash
npm install
```

## 2. Environment anlegen
Datei `.env.local` im Projekt-Root anlegen und mit deinen Werten füllen:

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
NEXT_PUBLIC_EVENT_SLUG=esc-2026
ADMIN_PIN=1234
```

## 3. Lokal starten
```bash
npm run dev
```

## 4. Production testen
```bash
npm run build
npm start
```

## 5. Supabase vorbereiten
Die Datei `supabase_schema.sql` im Supabase SQL Editor ausführen.

## 6. Teilnehmer hinzufügen
Beispiel:

```sql
with ev as (select id from public.events where slug='esc-2026')
insert into public.participants (event_id, display_name, emoji)
select ev.id, x.display_name, x.emoji
from ev,
(values
  ('Brana','🦁'),
  ('Anna','✨'),
  ('Ben','😎'),
  ('Clara','🌸'),
  ('Luka','🔥'),
  ('Mia','🌟'),
  ('Ivan','🎵')
) as x(display_name, emoji);
```

## 7. Ablauf
- `/` → Profil-Auswahl
- vor dem Finale → Redirect nach `/countdown`
- `/admin` → Admin PIN + Startreihenfolge
- `/results` → Endplatzierungen
- `/overview` → Auswertung

## 8. Vercel
In Vercel dieselben ENV Variablen setzen wie in `.env.local` und danach deployen.
