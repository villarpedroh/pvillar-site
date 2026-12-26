// One page of printed piano music -> bars. The reader is told to transcribe, not to compose.
export const ASK = `This is a photo of printed sheet music that I own and want to practise. Transcribe exactly what is printed. Do not recall the piece from memory and do not fill in anything you cannot see.
Return JSON only:
{"title":string|null,"composer":string|null,"tempo":number|null,"key":number,"time":[beats,unit],"bars":[{"r":[["E5",0.5],["C4+E4",1],["-",1]],"l":[...]}]}
- key: sharps positive, flats negative. time: from the signature; if this page shows none, use [CTX_TIME] and key CTX_KEY.
- One entry in "bars" for every printed bar, in reading order across all systems. "r" is the upper staff, "l" the lower staff (empty list if there is only one staff).
- Each event is [pitches, length in quarter notes]. Join notes of a chord with "+". "-" is a rest. Pitches carry the key signature and accidentals already applied, e.g. "F#4", "Bb3". Triplet eighths are 0.3333.
- If a staff has several voices, merge them: at each moment list the notes that start there, and give the event the time until the next note starts.
- The lengths in each hand must add up to the length of the bar. Check clefs and ledger lines carefully.`;
