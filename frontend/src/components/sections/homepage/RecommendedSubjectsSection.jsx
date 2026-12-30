import { useState, useEffect } from "react";
import SubjectCard from "../../ui/SubjectCard";
import Reveal from "../../layout/Reveal";
import { publicFetch } from '../../../lib/publicFetch';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

const SUBJECT_STYLES = {
    "Angol nyelv": {
        icon: "translate",
        color:
            "w-16 h-16 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-6 group-hover:bg-blue-600 group-hover:text-white transition-colors",
    },
    Történelem: {
        icon: "history_edu",
        color:
            "w-16 h-16 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center mb-6 group-hover:bg-orange-600 group-hover:text-white transition-colors",
    },
    Irodalom: {
        icon: "menu_book",
        color:
            "w-16 h-16 rounded-xl bg-red-100 text-red-600 flex items-center justify-center mb-6 group-hover:bg-red-600 group-hover:text-white transition-colors",
    },
    Kémia: {
        icon: "science",
        color:
            "w-16 h-16 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center mb-6 group-hover:bg-purple-600 group-hover:text-white transition-colors",
    },
    Biológia: {
        icon: "biotech",
        color:
            "w-16 h-16 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-6 group-hover:bg-emerald-600 group-hover:text-white transition-colors",
    },
    "Honvédelmi alapismeretek": {
        icon: "military_tech",
        color:
            "w-16 h-16 rounded-xl bg-lime-100 text-lime-700 flex items-center justify-center mb-6 group-hover:bg-lime-700 group-hover:text-white transition-colors",
    },
    Földrajz: {
        icon: "public",
        color:
            "w-16 h-16 rounded-xl bg-teal-100 text-teal-600 flex items-center justify-center mb-6 group-hover:bg-teal-600 group-hover:text-white transition-colors",
    },
    Matematika: {
        icon: "functions",
        color:
            "w-16 h-16 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center mb-6 group-hover:bg-indigo-600 group-hover:text-white transition-colors",
    },
    "Német nyelv": {
        icon: "translate",
        color:
            "w-16 h-16 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center mb-6 group-hover:bg-amber-600 group-hover:text-white transition-colors",
    },
    "Orosz nyelv": {
        icon: "translate",
        color:
            "w-16 h-16 rounded-xl bg-slate-200 text-slate-600 flex items-center justify-center mb-6 group-hover:bg-slate-600 group-hover:text-white transition-colors",
    },
    "Francia nyelv": {
        icon: "translate",
        color:
            "w-16 h-16 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center mb-6 group-hover:bg-sky-600 group-hover:text-white transition-colors",
    },
    "Olasz nyelv": {
        icon: "translate",
        color:
            "w-16 h-16 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center mb-6 group-hover:bg-rose-600 group-hover:text-white transition-colors",
    },
};

const DEFAULT_STYLE = {
    icon: "school",
    color:
        "w-16 h-16 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center mb-6 group-hover:bg-slate-600 group-hover:text-white transition-colors",
};

function RecommendedSubjectsSection() {
    const [subs, setSubs] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loading2, setLoading2] = useState(true);
    const [error, setError] = useState(null);
    const [error2, setError2] = useState(null);

    useEffect(() => {
        async function fetchSubjects() {
            try {
                setLoading(true);
                const data = await publicFetch('/publicroutes/szuro_tantargyossz');
                setSubs(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        async function fetchTasks() {
            try {
                setLoading2(true);
                const data = await publicFetch('/publicroutes/szuro_tanfel');
                setTasks(data);
            } catch (err) {
                setError2(err.message);
            } finally {
                setLoading2(false);
            }
        }

        fetchSubjects();
        fetchTasks();
    }, []);

    const isLoading = loading || loading2;

    if (error) return <p>Hiba: {error}</p>;
    if (error2) return <p>Hiba: {error2}</p>;

    const allSubjectNames = new Set([
        ...subs.map((s) => s.tantargy),
        ...tasks.map((t) => t.tantargy),
    ]);

    const subjects = Array.from(allSubjectNames).map((name) => {
        const topicEntry = subs.find((s) => s.tantargy === name);
        const taskEntry = tasks.find((t) => t.tantargy === name);
        const style = SUBJECT_STYLES[name] || DEFAULT_STYLE;

        return {
            name,
            icon: style.icon,
            color: style.color,
            topic: topicEntry ? Number(topicEntry.darab) : 0,
            task: taskEntry ? Number(taskEntry.darab) : 0,
        };
    });

    return (
        <section
            id="tantargyak"
            className="relative isolate flex min-h-dvh flex-col justify-center overflow-hidden px-6 pt-20 pb-12"
        >
            <div
                className="
                    absolute top-0 right-0 -z-10
                    w-[28rem] h-[28rem]
                    bg-purple-200/40
                    rounded-full
                    -mr-56 -mt-56
                    animate-float-subtle
                    pointer-events-none
                "
                aria-hidden="true"
            />

            {/* Felső jobb körvonal */}
            <div
                className="
                    absolute top-12 right-12 -z-10
                    w-[38rem] h-[38rem]
                    border border-purple-300/50
                    rounded-full
                    -mr-72 -mt-72
                    animate-spin-slow
                    pointer-events-none
                "
                aria-hidden="true"
            />

            {/* Alsó bal kitöltött kör */}
            <div
                className="
                    absolute bottom-0 left-0 -z-10
                    w-[28rem] h-[28rem]
                    bg-violet-200/40
                    rounded-full
                    -ml-56 -mb-56
                    animate-pulse-slow
                    pointer-events-none
                "
                aria-hidden="true"
            />

            {/* Alsó bal körvonal */}
            <div
                className="
                    absolute bottom-12 left-12 -z-10
                    w-[38rem] h-[38rem]
                    border border-violet-300/50
                    rounded-full
                    -ml-72 -mb-72
                    animate-spin-slow
                    pointer-events-none
                "
                style={{ animationDirection: "reverse" }}
                aria-hidden="true"
            />

            <div className="relative z-10 w-full max-w-7xl mx-auto">

                <Reveal>
                    <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
                        <div className="max-w-xl">
                            <h2 className="text-4xl font-black mb-4">
                                Népszerű tantárgyaink:
                            </h2>
                            <p className="text-slate-500">
                                Minden tananyagunk az Oktatási Hivatal által közzétett érettségi
                                feladatok követelményeit tartalmazza.
                            </p>
                        </div>
                        <a
                            className="text-primary font-bold flex items-center gap-2 group"
                            href="#"
                        ></a>
                    </div>
                </Reveal>

                <div className="grid grid-cols-2 auto-rows-fr gap-4 lg:flex lg:flex-wrap lg:justify-center lg:gap-6">
                    {isLoading
                        ? Array.from({ length: 3 }).map((_, index) => (
                            <div
                                key={index}
                                className="min-w-0 lg:w-[calc(25%-1.125rem)] bg-white rounded-2xl p-6 border border-slate-100 shadow-sm"
                            >
                                <Skeleton width={64} height={64} borderRadius={12} className="mb-6" />
                                <Skeleton width="70%" height={24} className="mb-3" />
                                <Skeleton width="50%" height={16} className="mb-1" />
                                <Skeleton width="45%" height={16} />
                            </div>
                        ))
                        : subjects.map((subject, index) => (
                            <Reveal
                                key={subject.name}
                                delay={Math.min(index, 5) * 80}
                                className="min-w-0 [&>*]:h-full lg:w-[calc(25%-1.125rem)]"
                            >
                                <SubjectCard
                                    icon={subject.icon}
                                    color={subject.color}
                                    name={subject.name}
                                    topic={subject.topic}
                                    task={subject.task}
                                />
                            </Reveal>
                        ))}
                </div>
            </div>
        </section>
    );
}

export default RecommendedSubjectsSection;