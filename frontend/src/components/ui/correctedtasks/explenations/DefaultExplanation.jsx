import { Fragment } from "react";

// Szöveges forrás formázása:
//   „idézet” (Szerző, kor) → dőlt idézet, a zárójeles rész új sorban, félkövéren.
//   **szöveg** → félkövér.
const QUOTE_PATTERN = /„([^”]*)”\s*(\([^()]*\))(\.?)/g;
const BOLD_PATTERN = /\*\*([\s\S]+?)\*\*/g;

// A split a páratlan indexekre teszi a ** ** közötti részeket
function renderBold(text) {
    return text.split(BOLD_PATTERN).map((part, i) =>
        i % 2 === 1 ? <strong key={i} className="font-bold">{part}</strong> : part
    );
}

function FormattedSourceText({ text }) {
    const parts = [];
    let lastIndex = 0;

    for (const match of text.matchAll(QUOTE_PATTERN)) {
        const [full, quote, attribution, dot] = match;

        // az idézet előtti szöveg (pl. "A) ", "B) ")
        if (match.index > lastIndex) {
            parts.push(
                <Fragment key={`text-${lastIndex}`}>
                    {renderBold(text.slice(lastIndex, match.index))}
                </Fragment>
            );
        }

        parts.push(
            <span key={`quote-${match.index}`}>
                <em>„{renderBold(quote)}”</em>
                <strong className="block mt-2 mb-4 font-semibold">
                    {renderBold(attribution.replace(/\s+/g, " "))}{dot}
                </strong>
            </span>
        );

        lastIndex = match.index + full.length;
    }

    // Ha egyetlen pár sem illeszkedett, csak a félkövér formázás kell
    if (parts.length === 0) return <>{renderBold(text)}</>;

    // az utolsó pár utáni maradék szöveg
    if (lastIndex < text.length) {
        parts.push(
            <Fragment key={`text-${lastIndex}`}>
                {renderBold(text.slice(lastIndex))}
            </Fragment>
        );
    }

    return <>{parts}</>;
}

export default function DefaultExplanation({ forrasKep, forrasSzoveg }) {
    const hasImage = Boolean(forrasKep);
    // ugyanaz a logika, mint a DefaultSource-ban: ha van kép, a szöveg nem jelenik meg
    const hasText = !hasImage && Boolean(forrasSzoveg);

    if (!hasImage && !hasText) return null;

    return (
        <div className="rounded-lg border border-[#351F5B]/10 bg-white overflow-hidden">
            {hasImage && (
                <img
                    src={forrasKep}
                    alt="Forrás"
                    className="mx-auto max-w-full max-h-64 sm:max-h-80 w-auto object-contain p-2"
                />
            )}

            {hasText && (
                <div className="p-4 text-sm leading-relaxed text-slate-700 whitespace-pre-line">
                    <FormattedSourceText text={forrasSzoveg} />
                </div>
            )}
        </div>
    );
}