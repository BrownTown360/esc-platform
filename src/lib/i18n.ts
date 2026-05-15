import type { Lang } from "./useLanguage";

export const texts = {
  de: {
    common: {
      admin: "Admin",
      overview: "Auswertung",
      back: "Zurück",
      profileSelection: "Profil auswählen",
      voting: "Voting",
      save: "Speichern",
      eventReset: "Event Reset",
      enterPin: "Admin PIN",
      continue: "Weiter",
      cancel: "Abbrechen",
      unlock: "Freischalten",
      profile: "Profil",
      autosaveActive: "Autosave aktiv",
      ideal: "Ideal",
      startNo: "Startnr.",
      rank: "Rang",
      points: "Punkte",
      winner: "Gewinner",
      countdownTitle: "ESC Countdown",
      countdownIntro: "Du musst dich noch etwas gedulden. der ESC startet in:",
      days: "Tage",
      hours: "Stunden",
      minutes: "Minuten",
      seconds: "Sekunden"
    },
    home: {
      subtitle: "Profil auswählen",
    },
    vote: {
      noStartOrder: "Startreihenfolge ist noch nicht gesetzt. Admin muss zuerst 25 Startplätze vergeben.",
      autosaved: "✅ Autosaved",
      autosaving: "Autosave...",
      saveError: "Fehler",
    },
    admin: {
      title: "Admin",
      startOrderIntro: "Startreihenfolge vergeben (1–25). Nicht qualifizierte Länder leer lassen.",
      saveStartOrder: "Startreihenfolge speichern",
      enterResults: "Endplatzierungen eingeben",
      openOverview: "Auswertung",
      pinSet: "✅ PIN gesetzt (wird serverseitig geprüft bei Aktionen).",
      startOrderErrorRange: "Startnummern müssen 1..25 sein.",
      startOrderErrorDuplicate: "Doppelte Startnummern gefunden.",
      startOrderSaved: "✅ Startreihenfolge gespeichert",
      resetDone: "✅ Reset durchgeführt",
      resetConfirm: "Wirklich Reset? (Votes löschen, Startorder + Ranks leeren)"
    },
    results: {
      title: "Endplatzierungen",
      incompleteStartOrder: "Startreihenfolge ist nicht vollständig gesetzt. Bitte zuerst im Admin setzen.",
      enterAllRanks: "Bitte für alle 25 Finalisten einen Rang setzen.",
      ranksSaved: "✅ Endplatzierungen gespeichert",
      toOverview: "Zur Auswertung",
      finalsCount: "Finalisten"
    },
    overview: {
      title: "Auswertung",
      startOrderMissing: "❌ Startreihenfolge noch nicht vollständig gesetzt (25 erforderlich).",
      ranksMissing: "❌ Endplatzierungen noch nicht vollständig eingegeben.",
      scoreExplainer: "Score = Summe |Tipp (1–3) – ESC-Punkte (3/2/1)|. Kleinster Score gewinnt.",
      toVoting: "Zum Voting"
    }
  },
  hr: {
    common: {
      admin: "Admin",
      overview: "Pregled",
      back: "Natrag",
      profileSelection: "Odaberi profil",
      voting: "Glasanje",
      save: "Spremi",
      eventReset: "Reset događaja",
      enterPin: "Admin PIN",
      continue: "Nastavi",
      cancel: "Odustani",
      unlock: "Otključaj",
      profile: "Profil",
      autosaveActive: "Automatsko spremanje aktivno",
      ideal: "Idealno",
      startNo: "Startni broj",
      rank: "Poredak",
      points: "Bodovi",
      winner: "Pobjednik",
      countdownTitle: "ESC Odbrojavanje",
      countdownIntro: "Moraš se još malo strpjeti. ESC počinje za:",
      days: "Dana",
      hours: "Sati",
      minutes: "Minute",
      seconds: "Sekunde"
    },
    home: {
      subtitle: "Odaberi profil",
    },
    vote: {
      noStartOrder: "Startni redoslijed još nije postavljen. Admin prvo mora postaviti 25 startnih mjesta.",
      autosaved: "✅ Automatski spremljeno",
      autosaving: "Automatsko spremanje...",
      saveError: "Greška",
    },
    admin: {
      title: "Admin",
      startOrderIntro: "Postavi startni redoslijed (1–25). Zemlje koje se nisu kvalificirale ostavi prazne.",
      saveStartOrder: "Spremi startni redoslijed",
      enterResults: "Unesi završni poredak",
      openOverview: "Pregled",
      pinSet: "✅ PIN postavljen (provjera se radi na serveru).",
      startOrderErrorRange: "Startni brojevi moraju biti 1..25.",
      startOrderErrorDuplicate: "Pronađeni su dupli startni brojevi.",
      startOrderSaved: "✅ Startni redoslijed spremljen",
      resetDone: "✅ Reset je izvršen",
      resetConfirm: "Stvarno resetirati? (obrisati glasove i obrisati startni redoslijed + poredak)"
    },
    results: {
      title: "Završni poredak",
      incompleteStartOrder: "Startni redoslijed nije potpuno postavljen. Prvo ga postavi u Adminu.",
      enterAllRanks: "Molimo unesi poredak za svih 25 finalista.",
      ranksSaved: "✅ Završni poredak spremljen",
      toOverview: "Na pregled",
      finalsCount: "Finalisti"
    },
    overview: {
      title: "Pregled",
      startOrderMissing: "❌ Startni redoslijed još nije potpuno postavljen (potrebno 25).",
      ranksMissing: "❌ Završni poredak još nije potpuno unesen.",
      scoreExplainer: "Rezultat = zbroj |tvoj tip (1–3) – ESC bodovi (3/2/1)|. Pobjeđuje najmanji rezultat.",
      toVoting: "Na glasanje"
    }
  }
} as const;

export function t(lang: Lang, path: string): string {
  const parts = path.split(".");
  let current: any = texts[lang];
  for (const part of parts) {
    current = current?.[part];
  }
  return typeof current === "string" ? current : path;
}
