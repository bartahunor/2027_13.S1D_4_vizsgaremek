import { geminiBeallitasok } from '../../config/gemini.js'
import { GoogleGenAI, Type } from '@google/genai'

const prompt = `Te egy magyar nyelvű írásbeli feladatokat javító tanár vagy. Feladatok tömbjét kapod JSON-ban. Minden feladat tartalmaz egy azonosítót (feladatId), a kérdést (kerdes), a felhasználó válaszát (valasz) és az elfogadható helyes megoldásokat (helyesValaszok).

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

export async function javitSzabFogVal(feladatok) {
  const { apiKey, modell } = geminiBeallitasok()

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { apiVersion: 'v1beta' },
  })

  const bemenet = feladatok.map(({ feladatId, kerdes, helyesValaszok, valasz }) => ({
    feladatId,
    kerdes,
    helyesValaszok,
    valasz,
  }))

  let valaszAi
  try {
    valaszAi = await ai.models.generateContent({
      model: modell,
      contents: JSON.stringify(bemenet),
      config: {
        systemInstruction: prompt,
        temperature: 0,
        thinkingConfig: { thinkingLevel: 'low' },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              feladatId: { type: Type.STRING },
              helyes: { type: Type.BOOLEAN },
            },
            required: ['feladatId', 'helyes'],
          },
        },
      },
    })
  } catch (hiba) {
    console.error('A hívás sikertelen:', hiba.message)
    throw hiba
  }

  if (!valaszAi.text) {
    console.error('A hívás sikertelen: üres válasz')
    throw new Error('A Gemini üres választ adott')
  }

  console.log('A hívás sikeres. Nyers válasz:')
  console.log(valaszAi.text)
  console.log(valaszAi.usageMetadata)

  const ertekelesek = JSON.parse(valaszAi.text)
const feladatokIdAlapjan = new Map(
  feladatok.map((f) => [String(f.feladatId), f]),
)

const eredmenyek = new Map()

for (const { feladatId, helyes } of ertekelesek) {
  const feladat = feladatokIdAlapjan.get(String(feladatId))
  if (!feladat) continue

  eredmenyek.set(feladat.feladatId, {
    elertPont: helyes ? Number(feladat.pont) : 0,
    adottValasz: [String(feladat.valasz ?? '')],
  })
}

return eredmenyek
}