export function openaiBeallitasok() {
  const apiKey = process.env.OPENAI_API_KEY
  const modell = process.env.OPENAI_MODEL

  if (!apiKey) throw new Error('Hiányzik a OPENAI_API_KEY környezeti változó')
  if (!modell) throw new Error('Hiányzik a OPENAI_MODEL környezeti változó')

    //NIncs URL process mert SDK-t használunk, így a modellhez nem kell URL-t megadni, csak a kulcsot és a modellt. 

  return { apiKey, modell }
}