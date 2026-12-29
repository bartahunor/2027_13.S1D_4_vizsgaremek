import React, { useId, useState } from "react";

function AiBadge() {
    const [open, setOpen] = useState(false);
    const tooltipId = useId();

    return (
        <span
            className="relative inline-flex"
            onMouseEnter={() => setOpen(true)}
            onMouseLeave={() => setOpen(false)}
        >
            <button
                type="button"
                aria-label="Mesterséges intelligenciával javítva"
                aria-describedby={tooltipId}
                onClick={(e) => {
                    e.currentTarget.focus();
                    setOpen(true);
                }}
                onFocus={() => setOpen(true)}
                onBlur={() => setOpen(false)}
                className="inline-flex items-center px-2 py-1 rounded-lg border border-[#351F5B]/10 bg-[#F4F2F8] text-[#351F5B] cursor-help"
            >
                <span className="material-symbols-outlined text-sm" aria-hidden="true">
                    auto_awesome
                </span>
            </button>

            <span
                id={tooltipId}
                role="tooltip"
                className={`absolute left-1/2 top-full z-20 mt-2 w-56 -translate-x-1/2 rounded-lg bg-[#200646] px-3 py-2 text-xs font-medium leading-relaxed text-white shadow-lg transition-opacity pointer-events-none ${
                    open ? "visible opacity-100" : "invisible opacity-0"
                }`}
            >
                Ezt a feladatot mesterséges intelligencia segítségével javítottuk,
                ezért előfordulhatnak hibák.
            </span>
        </span>
    );
}

export default AiBadge;