// The score's thematic material: composed melodies and harmony, not patterns.
//
// Notation. Melody: "D4:3 A4:1 | r:4": note:beats, r = rest, | = bar line.
// Harmony: one or more chords per bar, evenly dividing it; "Dm/C" sets the bass.
// `alt` is the same theme recast in the opposite mode (for triumph or grief).
// climax: the bar the phrase dynamics lean towards. tail: what a broken version hangs on.

export const THEMES = {
  // MYSTIC. A rising fifth that holds, then falls short of where it was going. Four phrases (a a' b c):
  // the third climbs by sequence, the fourth reaches the sixth above and finally comes home.
  main: {
    tonic: 'D', mode: 'minor', meter: 4, bpm: 66, climax: 13, solo: 'piano', tail: 'E4',
    mel: `D4:3 A4:1 | A4:4 | Bb4:1.5 A4:0.5 F4:2 | G4:2 E4:2 |
          D4:3 A4:1 | A4:3 C5:1 | C5:1.5 Bb4:0.5 A4:2 | G4:1 F4:1 E4:2 |
          F4:1 G4:1 A4:2 | D5:3 C5:1 | Bb4:2 A4:1 G4:1 | A4:4 |
          D5:3 E5:1 | F5:2 E5:1 D5:1 | E5:2 C#5:2 | D5:4`,
    harm: `Dm | Dm/C | Bbmaj7 | C6 | Bb | Gm9 | F/A | Asus4 A |
           F | Bb | Gm7 | A/C# | Bb/D | Gm7 | A7sus4 A7 | Dm`,
    alt: {
      mode: 'major',
      mel: `D4:3 A4:1 | A4:4 | B4:1.5 A4:0.5 F#4:2 | G4:2 E4:2 |
            D4:3 A4:1 | A4:3 D5:1 | D5:1.5 C#5:0.5 B4:2 | A4:1 G4:1 E4:2 |
            F#4:1 G4:1 A4:2 | D5:3 C#5:1 | B4:2 A4:1 G4:1 | A4:4 |
            D5:3 E5:1 | F#5:2 E5:1 D5:1 | E5:2 C#5:2 | D5:4`,
      harm: `D | D/C# | Bm7 | Em7 | G | D/F# | G | Asus4 A |
             D/F# | Bm7 | Em7 | A/C# | Bm | G | Asus4 A7 | D`,
    },
  },

  // The responders: a hymn tune for horns. Fourths and steps, plagal warmth, no hero's fanfare.
  responders: {
    tonic: 'Bb', mode: 'major', meter: 4, bpm: 74, climax: 5, solo: 'horn', tail: 'C5',
    mel: `F4:1 Bb4:2 C5:1 | D5:3 C5:1 | Bb4:1 G4:2 Bb4:1 | F4:4 |
          G4:1 Bb4:2 Eb5:1 | D5:2 C5:2 | Bb4:1.5 C5:0.5 A4:2 | Bb4:4`,
    harm: `Bb | Gm7 | Eb/G | Bb/F | Ebmaj7 | Gm7 C7 | Cm7 F7 | Bb`,
    alt: {
      mode: 'minor',
      mel: `F4:1 Bb4:2 C5:1 | Db5:3 C5:1 | Bb4:1 Gb4:2 Bb4:1 | F4:4 |
            Gb4:1 Bb4:2 Eb5:1 | Db5:2 C5:2 | Bb4:1.5 C5:0.5 A4:2 | Bb4:4`,
      harm: `Bbm | Gbmaj7 | Ebm/Gb | Bbm/Db | Gbmaj7 | Ebm7 F7 | Cm7b5 F7 | Bbm`,
    },
  },

  // The pathogen. A five-beat cell that slips a semitone and falls a tritone, then copies itself a minor
  // third higher each time: it doubles by the same interval the harmony does (Cm, Ebm, F#m, back to C).
  outbreak: {
    tonic: 'C', mode: 'minor', meter: 5, bpm: 92, climax: 6, solo: 'cello', tail: 'Gb3', canon: true, chromatic: true,
    mel: `C3:2 Db3:0.5 C3:0.5 Gb3:2 | F3:1 Eb3:1 C3:3 | Eb3:2 E3:0.5 Eb3:0.5 A3:2 | Ab3:1 Gb3:1 Eb3:3 |
          F#3:2 G3:0.5 F#3:0.5 C4:2 | B3:1 A3:1 F#3:3 | C4:1 Db4:1 C4:1 B3:1 G3:1 | C3:5`,
    harm: 'Cm | Cm | Ebm | Ebm | F#m | F#m | G7b9 | Cm',
  },

  // Remembrance. A lament bass (B A G F#) under a line made of sighs; the strong beats are suspensions that
  // resolve downwards.
  loss: {
    tonic: 'B', mode: 'minor', meter: 4, bpm: 50, climax: 5, solo: 'violin', tail: 'C#5',
    mel: `F#5:4 | F#5:2 E5:1 C#5:1 | E5:2 D5:2 | D5:1 B4:1 C#5:2 |
          B4:1 D5:1 F#5:2 | G5:2 F#5:1 E5:1 | D5:2 C#5:2 | B4:4`,
    harm: `Bm | F#m7/A | Gmaj7 | F#sus4 F# | G | Em7 | Bm/F# F#7 | Bm`,
    alt: {
      mode: 'major',
      mel: `F#5:4 | F#5:2 E5:1 C#5:1 | E5:2 D#5:2 | D#5:1 B4:1 C#5:2 |
            B4:1 D#5:1 F#5:2 | G#5:2 F#5:1 E5:1 | D#5:2 C#5:2 | B4:4`,
      harm: `B | B/A# | G#m7 | F#sus4 F# | E/G# | C#m7 | B/F# F#7 | B`,
    },
  },

  // The investigator: a dorian waltz that keeps asking. Question and answer, sixteen bars, a raised sixth
  // for curiosity and one chromatic turn when the thread is found.
  investigator: {
    tonic: 'E', mode: 'dorian', meter: 3, bpm: 88, climax: 10, solo: 'clarinet', tail: 'F#4',
    mel: `B4:1 E5:1 D5:1 | C#5:2 B4:1 | A4:1 B4:1 G4:1 | E4:3 | G4:1 A4:1 B4:1 | D5:2 C#5:1 | B4:1 F#4:1 A4:1 | B4:3 |
          E5:1 F#5:1 G5:1 | F#5:2 D5:1 | E5:1 C#5:1 A4:1 | B4:3 | C5:1 B4:1 A4:1 | G4:2 F#4:1 | F#4:1 G4:1 D#4:1 | E4:3`,
    harm: `Em | A/E | Cmaj7 | Em | G/B | Bm7 | D | B7sus4 | Cmaj7 | D/F# | A | G | Am7 | Em/G | B7 | Em`,
  },

  // Taiwan Command. A long, plain-spoken line over open fifths and wide registers; seven notes, not five.
  // The colour is breath, wood and distance rather than a scale.
  taiwan: {
    tonic: 'G', mode: 'major', meter: 4, bpm: 60, climax: 13, solo: 'bamboo', tail: 'A4',
    mel: `D5:1.5 E5:0.5 B4:2 | A4:3 G4:1 | A4:1 C5:1 B4:1 G4:1 | E4:4 |
          G4:1.5 A4:0.5 C5:2 | B4:1 D5:1 F#5:2 | E5:2 D5:1 B4:1 | A4:4 |
          D5:1.5 E5:0.5 B4:2 | A4:3 G4:1 | A4:1 C5:1 E5:1 D5:1 | B4:4 |
          C5:1.5 D5:0.5 E5:2 | G5:1.5 F#5:0.5 D5:2 | E5:1 D5:1 A4:2 | G4:4`,
    harm: `G | D/F# | Am7 | Em/G | C | Bm7 | Cmaj7 | Dsus4 | G | D/F# | F | Em7 | Am7 | G/B | C D | G`,
  },

  // The unknown. Three triads that share a note and slide by semitones (E minor, C minor, A flat minor):
  // every chord sounds like home and none is. It never cadences.
  unknown: {
    tonic: 'E', mode: 'minor', meter: 4, bpm: 56, climax: 5, solo: 'celesta', tail: 'F#4', open: true, chromatic: true,
    mel: `B4:2 G4:2 | G4:1 C5:1 Eb5:2 | Eb5:2 B4:1 Ab4:1 | B4:4 | B4:2 E5:2 | G5:3 F#5:1 | Eb5:2 C5:1 G4:1 | F#4:4`,
    harm: `Em | Cm/Eb | Abm/Eb | Abm/Eb | Em | Cmaj7/E | Cm/Eb | Bsus4`,
  },

  // Phantom Outbreak. A two-note alert, answered slightly wrong each time. Lydian brightness that will not settle.
  phantom: {
    tonic: 'F#', mode: 'minor', meter: 4, bpm: 96, climax: 5, solo: 'vibes', tail: 'C#5', open: true,
    mel: `C#5:1 D5:3 | C#5:1 A4:3 | B4:1 C#5:1 G4:2 | F#4:4 | C#5:1 D5:1 F#5:2 | E5:1 D5:1 B4:2 | G4:2 A4:1 C#5:1 | D5:4`,
    harm: `F#m | D | G6 | F#m | F#m | Bm7 | Gmaj7 | D/F#`,
  },
};

export const THEME_NAMES = Object.keys(THEMES);
