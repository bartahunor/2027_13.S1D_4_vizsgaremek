import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

function NotFoundPage() {
    const canvasRef = useRef(null);
    const containerRef = useRef(null);
    const respawnRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const container = containerRef.current;
        const ctx = canvas.getContext("2d");

        let width = container.clientWidth;
        let height = container.clientHeight;
        let dpr = Math.min(window.devicePixelRatio || 1, 2);

        const COLORS = ["#351F5B", "#4B2A7F", "#6D44B8", "#513186"];
        const HEXAGON_COLOR = "#351F5B";
        const SHAPE_TYPES = ["circle", "hexagon", "triangle", "square"];

        const GRAVITY = 0.42;
        const DAMPING = 0.992;
        const RESTITUTION = 0.58;
        const FRICTION = 0.96;

        let shapes = [];
        let draggedShape = null;
        let dragOffsetX = 0;
        let dragOffsetY = 0;
        let lastMouseX = 0;
        let lastMouseY = 0;
        let mouseVX = 0;
        let mouseVY = 0;
        let animationId;

        function resize() {
            width = container.clientWidth;
            height = container.clientHeight;
            dpr = Math.min(window.devicePixelRatio || 1, 2);

            canvas.width = width * dpr;
            canvas.height = height * dpr;
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        class Shape {
            constructor(x, y, radius, type, color) {
                this.x = x;
                this.y = y;
                this.radius = radius;
                this.type = type;
                this.color = color;

                this.vx = (Math.random() - 0.5) * 4;
                this.vy = Math.random() * 2;

                this.angle = Math.random() * Math.PI * 2;
                this.va = (Math.random() - 0.5) * 0.06;

                this.mass = radius * radius;
                this.isDragging = false;
            }

            draw() {
                ctx.save();
                ctx.translate(this.x, this.y);
                ctx.rotate(this.angle);
                ctx.fillStyle = this.color;

                const r = this.radius;

                if (this.type === "circle") {
                    ctx.beginPath();
                    ctx.arc(0, 0, r, 0, Math.PI * 2);
                    ctx.fill();
                }

                else if (this.type === "hexagon") {
                    ctx.beginPath();

                    for (let i = 0; i < 6; i++) {
                        const angle = (Math.PI / 3) * i;
                        const px = Math.cos(angle) * r;
                        const py = Math.sin(angle) * r;

                        if (i === 0) ctx.moveTo(px, py);
                        else ctx.lineTo(px, py);
                    }

                    ctx.closePath();
                    ctx.fill();
                }

                else if (this.type === "triangle") {
                    ctx.beginPath();

                    const h = r * 1.15;

                    ctx.moveTo(0, -h);
                    ctx.lineTo(h * 0.95, h * 0.75);
                    ctx.lineTo(-h * 0.95, h * 0.75);

                    ctx.closePath();
                    ctx.lineJoin = "round";
                    ctx.fill();
                }

                else if (this.type === "square") {
                    const size = r * 1.65;
                    const cr = r * 0.28;
                    const half = size / 2;

                    ctx.beginPath();
                    ctx.moveTo(-half + cr, -half);
                    ctx.lineTo(half - cr, -half);
                    ctx.quadraticCurveTo(half, -half, half, -half + cr);
                    ctx.lineTo(half, half - cr);
                    ctx.quadraticCurveTo(half, half, half - cr, half);
                    ctx.lineTo(-half + cr, half);
                    ctx.quadraticCurveTo(-half, half, -half, half - cr);
                    ctx.lineTo(-half, -half + cr);
                    ctx.quadraticCurveTo(-half, -half, -half + cr, -half);
                    ctx.closePath();
                    ctx.fill();
                }

                ctx.restore();
            }

            update() {
                if (this.isDragging) return;

                this.vy += GRAVITY;
                this.vx *= DAMPING;
                this.vy *= DAMPING;

                this.x += this.vx;
                this.y += this.vy;

                this.angle += this.va;
                this.va *= 0.985;

                if (this.x - this.radius < 0) {
                    this.x = this.radius;
                    this.vx = -this.vx * RESTITUTION;
                }
                else if (this.x + this.radius > width) {
                    this.x = width - this.radius;
                    this.vx = -this.vx * RESTITUTION;
                }

                if (this.y + this.radius > height) {
                    this.y = height - this.radius;
                    this.vy = -this.vy * RESTITUTION;
                    this.vx *= FRICTION;

                    if (Math.abs(this.vy) < 0.6) {
                        this.vy = 0;
                    }
                }
            }
        }

        function resolveCollisions() {
            for (let i = 0; i < shapes.length; i++) {
                for (let j = i + 1; j < shapes.length; j++) {
                    const a = shapes[i];
                    const b = shapes[j];

                    const dx = b.x - a.x;
                    const dy = b.y - a.y;

                    const minDist = a.radius + b.radius;
                    const distSq = dx * dx + dy * dy;

                    if (distSq < minDist * minDist) {
                        const dist = Math.sqrt(distSq) || 0.001;
                        const nx = dx / dist;
                        const ny = dy / dist;
                        const overlap = minDist - dist;

                        const totalMass = a.mass + b.mass;
                        const ratioA = b.mass / totalMass;
                        const ratioB = a.mass / totalMass;

                        if (!a.isDragging) {
                            a.x -= nx * overlap * ratioA;
                            a.y -= ny * overlap * ratioA;
                        }

                        if (!b.isDragging) {
                            b.x += nx * overlap * ratioB;
                            b.y += ny * overlap * ratioB;
                        }

                        const rvx = b.vx - a.vx;
                        const rvy = b.vy - a.vy;

                        const velAlongNormal = rvx * nx + rvy * ny;

                        if (velAlongNormal > 0) continue;

                        const impulse =
                            -(1 + RESTITUTION) * velAlongNormal /
                            (1 / a.mass + 1 / b.mass);

                        const ix = impulse * nx;
                        const iy = impulse * ny;

                        if (!a.isDragging) {
                            a.vx -= ix / a.mass;
                            a.vy -= iy / a.mass;
                        }

                        if (!b.isDragging) {
                            b.vx += ix / b.mass;
                            b.vy += iy / b.mass;
                        }
                    }
                }
            }
        }

        // A képernyő méretéhez igazítja az alakzatok méretét és darabszámát
        function getMetrics() {
            const MIN_SCALE = 0.55;

            const scale = Math.max(
                MIN_SCALE,
                Math.min(1, Math.min(width / 1280, height / 800))
            );

            // 0 = telefon, 1 = nagy képernyő
            const sizeFactor = (scale - MIN_SCALE) / (1 - MIN_SCALE);

            const minRadius = 38 * scale;
            const spread = 30 * scale;
            const avgRadius = minRadius + spread / 2;

            // Nagy képernyőn a terület ~15%-át, telefonon ~16%-át fedik az alakzatok
            const coverage = 0.16 - 0.01 * sizeFactor;

            const baseCount = Math.max(
                8,
                Math.round(
                    (coverage * width * height) /
                    (Math.PI * avgRadius * avgRadius)
                )
            );

            return { minRadius, spread, baseCount };
        }

        function spawnBatch(count) {
            const { minRadius, spread, baseCount } = getMetrics();

            // Ennél több alakzat nem lehet egyszerre, hogy a szöveg olvasható maradjon
            const maxShapes = Math.round(baseCount * 1.6);
            const overflow = shapes.length + count - maxShapes;

            if (overflow > 0) {
                shapes.splice(0, overflow);
            }

            for (let i = 0; i < count; i++) {
                const radius = minRadius + Math.random() * spread;
                const x = radius + Math.random() * (width - radius * 2);
                const y = -radius * 2 - Math.random() * height * 0.3;

                const type =
                    SHAPE_TYPES[Math.floor(Math.random() * SHAPE_TYPES.length)];

                const color =
                    type === "hexagon"
                        ? HEXAGON_COLOR
                        : COLORS[Math.floor(Math.random() * COLORS.length)];

                shapes.push(new Shape(x, y, radius, type, color));
            }
        }

        function getPointerPos(e) {
            const rect = canvas.getBoundingClientRect();

            return {
                x: e.clientX - rect.left,
                y: e.clientY - rect.top
            };
        }

        function onPointerDown(e) {
            const pos = getPointerPos(e);

            lastMouseX = pos.x;
            lastMouseY = pos.y;
            mouseVX = 0;
            mouseVY = 0;

            for (let i = shapes.length - 1; i >= 0; i--) {
                const s = shapes[i];

                const dx = pos.x - s.x;
                const dy = pos.y - s.y;

                if (
                    dx * dx + dy * dy <=
                    (s.radius + 8) * (s.radius + 8)
                ) {
                    draggedShape = s;
                    s.isDragging = true;

                    dragOffsetX = s.x - pos.x;
                    dragOffsetY = s.y - pos.y;

                    canvas.classList.add("grabbing");

                    canvas.setPointerCapture(e.pointerId);
                    break;
                }
            }
        }

        function onPointerMove(e) {
            if (!draggedShape) return;

            const pos = getPointerPos(e);

            mouseVX = pos.x - lastMouseX;
            mouseVY = pos.y - lastMouseY;

            lastMouseX = pos.x;
            lastMouseY = pos.y;

            draggedShape.x = pos.x + dragOffsetX;
            draggedShape.y = pos.y + dragOffsetY;

            draggedShape.vx = mouseVX;
            draggedShape.vy = mouseVY;
        }

        function onPointerUp() {
            if (!draggedShape) return;

            draggedShape.isDragging = false;

            draggedShape.vx = Math.max(
                -28,
                Math.min(28, mouseVX * 1.15)
            );

            draggedShape.vy = Math.max(
                -28,
                Math.min(28, mouseVY * 1.15)
            );

            draggedShape.va = mouseVX * 0.015;

            draggedShape = null;
            canvas.classList.remove("grabbing");
        }

        function animate() {
            ctx.clearRect(0, 0, width, height);

            shapes.forEach(shape => shape.update());

            resolveCollisions();

            shapes.forEach(shape => shape.draw());

            animationId = requestAnimationFrame(animate);
        }

        const handleRespawn = () =>
            spawnBatch(Math.round(getMetrics().baseCount * 0.55));

        canvas.addEventListener("pointerdown", onPointerDown);
        canvas.addEventListener("pointermove", onPointerMove);
        canvas.addEventListener("pointerup", onPointerUp);
        canvas.addEventListener("pointercancel", onPointerUp);

        window.addEventListener("resize", resize);
        respawnRef.current?.addEventListener("click", handleRespawn);

        resize();
        spawnBatch(getMetrics().baseCount);
        animate();

        return () => {
            cancelAnimationFrame(animationId);

            canvas.removeEventListener("pointerdown", onPointerDown);
            canvas.removeEventListener("pointermove", onPointerMove);
            canvas.removeEventListener("pointerup", onPointerUp);
            canvas.removeEventListener("pointercancel", onPointerUp);

            window.removeEventListener("resize", resize);
            respawnRef.current?.removeEventListener("click", handleRespawn);
        };
    }, []);

    return (
        <div
            ref={containerRef}
            className="relative h-screen h-[100dvh] w-full overflow-hidden bg-[#F4F2F8] text-[#24123D] font-display"
        >

            {/* Háttér fényhatások */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full bg-[#4B2A7F]/15 blur-[120px]" />
                <div className="absolute -bottom-48 -right-32 w-[550px] h-[550px] rounded-full bg-[#351F5B]/15 blur-[130px]" />
            </div>

            {/* Új alakzatok gomb */}
            <div className="absolute top-6 right-6 z-30">
                <button
                    ref={respawnRef}
                    type="button"
                    aria-label="Új alakzatok ledobása"
                    title="Új alakzatok ledobása"
                    className="w-11 h-11 rounded-full bg-white border border-[#351F5B]/10 text-[#351F5B] hover:bg-[#F4F2F8] hover:border-[#351F5B]/30 transition-all duration-200 flex items-center justify-center shadow-sm active:scale-95"
                >
                    <span className="material-symbols-outlined text-xl">
                        refresh
                    </span>
                </button>
            </div>

            {/* Központi 404 felirat */}
            <main className="absolute inset-0 z-20 flex flex-col items-center justify-center pointer-events-none px-4">

                <div
                    className="flex items-center justify-center gap-[0.02em] text-[#351F5B] select-none text-center font-bold"
                    style={{
                        fontSize: "clamp(8.5rem, 26vw, 22rem)",
                        lineHeight: 0.88,
                        letterSpacing: "-0.05em"
                    }}
                >
                    <span>4</span>

                    <svg
                        viewBox="0 0 100 100"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        className="w-[0.76em] h-[0.76em] shrink-0"
                        aria-hidden="true"
                    >
                        <path
                            d="M50 4L90 27V73L50 96L10 73V27L50 4Z"
                            fill="#351F5B"
                            stroke="#351F5B"
                            strokeWidth="6"
                            strokeLinejoin="round"
                        />
                    </svg>

                    <span>4</span>
                </div>

                <p className="mt-4 text-xl sm:text-2xl font-semibold text-[#24123D] text-center">
                    Hoppá! Ez az oldal épp lóg az óráról.
                </p>

                <Link
                    to="/"
                    className="mt-3 pointer-events-auto text-sm sm:text-base font-semibold text-[#4B2A7F] underline underline-offset-4 decoration-[#4B2A7F]/50 hover:decoration-[#351F5B] hover:text-[#351F5B] transition-colors duration-200"
                >
                    Vissza a főoldalra
                </Link>
            </main>

            {/* Fizikai alakzatok vászna */}
            <canvas
                ref={canvasRef}
                className="absolute inset-0 w-full h-full z-10 touch-none cursor-grab"
            />
        </div>
    );
}

export default NotFoundPage;