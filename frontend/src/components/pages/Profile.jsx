import { useEffect, useState } from "react";
import { apiFetch } from '../../lib/apiClient';
import { getProfilkepUrl } from '../../lib/supabaseStorage';
import ProfileHeader from "../sections/profile/ProfileHeader";
import ProgressAnalytics from "../sections/profile/ProgressAnalytics";
import SubjectPieChart from "../sections/profile/SubjectPieChart";
import ActivityCalendar from "../sections/profile/ActivityCalendar";
import ActivityLog from "../sections/profile/ActivityLog";
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

function ProfileTwoPage() {

    const [profildata, setProfildata] = useState([]);
    const [profilkepUrl, setProfilkepUrl] = useState(null);
    const [pieStats, setPieStats] = useState([]);
    const [calendarStats, setCalendarStats] = useState([]);
    const [tabSubjects, setTabSubjects] = useState(["Mind"]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        let cancelled = false;

        const loadStaticData = async () => {
            try {
                setLoading(true);
                setError(null);

                const [profil, pie, calendar] = await Promise.all([
                    apiFetch('/profilroutes/me'),
                    apiFetch('/profilroutes/me/piechart'),
                    apiFetch('/profilroutes/me/calendar'),
                ]);

                // A /me végpont a profilkep bucket-útvonalat adja vissza,
                // ebből generálunk signed URL-t (hiba esetén null, nem dob).
                const kepUrl = await getProfilkepUrl(profil?.profilkep);

                if (cancelled) return;
                setProfildata(profil);
                setProfilkepUrl(kepUrl);
                setPieStats(pie);
                setCalendarStats(calendar);
                setTabSubjects(["Mind", ...new Set(pie.map((p) => p.tantargy))]);
            } catch (err) {
                if (cancelled) return;
                setError("Nem sikerült betölteni az adatokat.");
                console.error(err);
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        loadStaticData();
        return () => { cancelled = true; };
    }, []);

    if (error) {
        return (
            <div className="min-h-screen bg-[#F4F2F8] flex items-center justify-center">
                <p className="text-red-600 font-semibold">{error}</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F4F2F8]">
            <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 pt-24 flex-grow">
                <div className="flex flex-col w-full pb-10">

                    {/* 1. SKELETON VÁZ (amíg tölt) */}
                    {loading && (
                        <>
                            {/* ProfileHeader placeholder */}
                            <div className="bg-white rounded-2xl p-6 mb-6 shadow-sm flex items-center gap-4">
                                <Skeleton circle width={72} height={72} />
                                <div className="flex-1">
                                    <Skeleton width={200} height={24} className="mb-2" />
                                    <Skeleton width={140} height={16} />
                                </div>
                            </div>

                            {/* ProgressAnalytics placeholder */}
                            <div className="bg-white rounded-2xl p-6 mb-6 shadow-sm">
                                <Skeleton width={180} height={22} className="mb-4" />
                                <Skeleton height={220} borderRadius={12} />
                            </div>

                            {/* Alsó 3 oszlopos grid placeholder */}
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6 items-stretch">
                                <div className="lg:col-span-4 bg-white rounded-2xl p-6 shadow-sm">
                                    <Skeleton width={140} height={20} className="mb-4" />
                                    <Skeleton circle width={180} height={180} className="mx-auto" />
                                </div>
                                <div className="lg:col-span-4 bg-white rounded-2xl p-6 shadow-sm">
                                    <Skeleton width={150} height={20} className="mb-4" />
                                    <Skeleton height={180} borderRadius={12} />
                                </div>
                                <div className="lg:col-span-4 bg-white rounded-2xl p-6 shadow-sm">
                                    <Skeleton width={130} height={20} className="mb-4" />
                                    <Skeleton count={4} height={36} className="mb-2" />
                                </div>
                            </div>
                        </>
                    )}

                    {/* 2. VALÓDI KOMPONENSEK (valódi szélességgel a háttérben, így nem torzul a diagram) */}
                    <div
                        className={
                            loading
                                ? "opacity-0 pointer-events-none fixed inset-0 -z-10 overflow-hidden"
                                : "opacity-100 transition-opacity duration-200"
                        }
                        aria-hidden={loading}
                    >
                        <ProfileHeader
                            profildata={profildata}
                            profilkepUrl={profilkepUrl}
                        />

                        <ProgressAnalytics tabSubjects={tabSubjects} />

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6 items-stretch">
                            <SubjectPieChart pieStats={pieStats} />
                            <ActivityCalendar calendarStats={calendarStats} />
                            <ActivityLog tabSubjects={tabSubjects} />
                        </div>
                    </div>

                </div>
            </main>
        </div>
    );
}

export default ProfileTwoPage;