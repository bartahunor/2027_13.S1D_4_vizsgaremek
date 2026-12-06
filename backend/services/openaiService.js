import OpenAI from 'openai'
import { openaiBeallitasok } from '../config/openaiConfig.js'

const ALAP_GONDOLKODAS = 'low'

let kliens = null
let alapModell = null

function getKliens() {
    if (!kliens) {
        const { apiKey, modell } = openaiBeallitasok()
        kliens = new OpenAI({ apiKey })
        alapModell = modell
    }
    return { kliens, alapModell }
}

/**
 * Szolgáltatófüggetlen szerződés (minden AI service ugyanezt exportálja):
 *   bemenet: { rendszerPrompt, bemenet, sema, cimke, opciok? }
 *   kimenet: { adat, usage: { bemenetiToken, kimenetiToken } }
 *   hiba:    mindig Error
 * opciok: { modell?, gondolkodas?: 'low' | 'medium' | 'high' }
 */
export async function generalJson({
    rendszerPrompt,
    bemenet,
    sema,
    cimke = 'ai-hivas',
    opciok = {},
}) {
    const { kliens, alapModell } = getKliens()

    const modell = opciok.modell ?? alapModell
    const gondolkodas = opciok.gondolkodas ?? ALAP_GONDOLKODAS

    let valasz
    try {
        valasz = await kliens.responses.create({
            model: modell,
            instructions: rendszerPrompt,
            input: typeof bemenet === 'string' ? bemenet : JSON.stringify(bemenet),
            reasoning: { effort: gondolkodas },
            text: {
                format: {
                    type: 'json_schema',
                    name: cimke.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64),
                    schema: sema,
                    strict: true,
                },
            },
        })
    } catch (hiba) {
        console.error(`[${cimke}] A hívás sikertelen:`, hiba.message)
        throw new Error(`Az OpenAI hívás sikertelen: ${hiba.message}`)
    }

    if (valasz.status === 'incomplete') {
        const ok = valasz.incomplete_details?.reason ?? 'ismeretlen'
        console.error(`[${cimke}] Hiányos válasz: ${ok}`)
        throw new Error(`Az OpenAI hiányos választ adott (${ok})`)
    }

    const szoveg = valasz.output_text
    if (!szoveg) {
        console.error(`[${cimke}] A hívás sikertelen: üres válasz`)
        throw new Error('Az OpenAI üres választ adott')
    }

    let adat
    try {
        adat = JSON.parse(szoveg)
    } catch (hiba) {
        console.error(`[${cimke}] Érvénytelen JSON. Nyers válasz:`, szoveg)
        throw new Error(`Az OpenAI válasza nem érvényes JSON: ${hiba.message}`)
    }

    const usage = {
        bemenetiToken: valasz.usage?.input_tokens ?? 0,
        kimenetiToken: valasz.usage?.output_tokens ?? 0,
    }

    console.log(`[${cimke}] Sikeres hívás (${modell})`, usage)

    return { adat, usage }
}