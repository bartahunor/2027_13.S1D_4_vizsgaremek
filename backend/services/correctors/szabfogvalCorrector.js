import { generalJson } from '../openaiService.js'

const rendszerPrompt = `Te egy magyar nyelvű írásbeli feladatokat javító tanár vagy. Feladatok tömbjét kapod JSON-ban. Minden feladat tartalmaz egy azonosítót (feladatId), a kérdést (kerdes), a felhasználó válaszát (valasz) és az elfogadható helyes megoldásokat (helyesValaszok).

Feladatod: minden feladatnál döntsd el, hogy a felhasználó válasza ÉRTELMÉT tekintve megegyezik-e legalább egy elfogadható helyes megoldással.

Szabályok:
- Nem a szó szerinti egyezést nézed, hanem a tartalmi egyezést. Szinonimák, körülírások, más megfogalmazás elfogadható, ha ugyanazt jelenti.
- A helyesValaszok elemei egymás alternatívái: elég, ha a válasz egyet tartalmilag lefed.
- A kérdést csak a válasz értelmezéséhez használd, a helyes megoldások az irányadók.
- Ha a válasz általánosabb, pontatlan, vagy más jelenségre utal, mint a megoldások, az helytelen.
- Ha a válasz üres, értelmetlen, vagy a kérdéstől független, az helytelen.
- Ha a válasz a megoldásnak ellentmondó elemet is tartalmaz, az helytelen.
- Ne használj saját tudást a megoldásokon felül, ne találj ki új elfogadható válaszokat.
- Minden feladatra pontosan egy eredményt adj vissza, a feladatId megtartásával.

A válasz kizárólag JSON legyen, ebben a formában, minden más szöveg nélkül:
[{"feladatId": "<feladat feladatId-ja>", "helyes": true}, ...]`

// Szabványos JSON Schema (a service fordítja az adott szolgáltatóra).
// A gyökér objektum, mert pl. az OpenAI strict módja nem enged tömb gyökeret.
const sema = {
  type: 'object',
  properties: {
    eredmenyek: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          feladatId: { type: 'string' },
          helyes: { type: 'boolean' },
        },
        required: ['feladatId', 'helyes'],
        additionalProperties: false,
      },
    },
  },
  required: ['eredmenyek'],
  additionalProperties: false,
}

export async function javitSzabFogVal(feladatok) {
  const bemenet = feladatok.map(({ feladatId, kerdes, helyesValaszok, valasz }) => ({
    feladatId,
    kerdes,
    helyesValaszok,
    valasz,
  }))

  const { adat } = await generalJson({
    cimke: 'szabfogval-javitas',
    rendszerPrompt,
    bemenet,
    sema,
  })

  const feladatokIdAlapjan = new Map(
    feladatok.map((f) => [String(f.feladatId), f]),
  )

  const eredmenyek = new Map()

  for (const { feladatId, helyes } of adat.eredmenyek) {
    const feladat = feladatokIdAlapjan.get(String(feladatId))
    if (!feladat) continue

    eredmenyek.set(feladat.feladatId, {
      elertPont: helyes ? Number(feladat.pont) : 0,
      adottValasz: [String(feladat.valasz ?? '')],
    })
  }

  return eredmenyek
}