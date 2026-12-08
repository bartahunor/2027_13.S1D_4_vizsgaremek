import { useEffect, useRef, useState } from "react";

// Egyetlen közös observer az összes Reveal-nek (olcsóbb, mint elemenként egy)
let sharedObserver = null;
const callbacks = new WeakMap();

function getObserver() {
    if (!sharedObserver) {
        sharedObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    callbacks.get(entry.target)?.();
                    callbacks.delete(entry.target);
                    sharedObserver.unobserve(entry.target); // csak egyszer fut
                });
            },
            { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
        );
    }
    return sharedObserver;
}

function Reveal({
    children,
    variant = "up", // up | left | right | scale | fade
    delay = 0,      // ms, staggerhez
    className = "",
    as: Tag = "div",
}) {
    const ref = useRef(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const node = ref.current;
        if (!node) return;

        if (typeof IntersectionObserver === "undefined") {
            setVisible(true);
            return;
        }

        const observer = getObserver();
        callbacks.set(node, () => setVisible(true));
        observer.observe(node);

        return () => {
            observer.unobserve(node);
            callbacks.delete(node);
        };
    }, []);

    return (
        <Tag
            ref={ref}
            className={`reveal reveal-${variant} ${visible ? "is-visible" : ""} ${className}`}
            style={{ "--reveal-delay": `${delay}ms` }}
        >
            {children}
        </Tag>
    );
}

export default Reveal;