import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 py-16 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 border-b border-slate-800 pb-12 mb-12">

        {/* Logo + leírás + social */}
        <div>
          <div className="flex items-center gap-3 text-white mb-6">
            <img src="/logofeher.png" alt="Tudástér logo" style={{ width: '40%' }} />
          </div>
          <p className="text-sm leading-relaxed mb-6">
            A legmodernebb digitális platform az érettségire való felkészüléshez. Tanulj okosabban, nem többet.
          </p>
          <div className="flex gap-4">
            {/* Twitter */}
            
          </div>
        </div>

        {/* Kapcsolat */}
        <div>
          <h4 className="text-white font-bold mb-6">Kapcsolat</h4>
          <ul className="flex flex-col gap-3">
            <li className="flex items-center gap-3">
              <span className="material-symbols-outlined text-[20px]">mail</span>
              <a
                className="hover:text-primary transition-colors"
                href="mailto:IDE_AZ_EMAIL_CIMED@example.hu"
              >
                IDE_AZ_EMAIL_CIMED@example.hu
              </a>
            </li>
            <li className="flex items-center gap-3">
              <span className="material-symbols-outlined text-[20px]">bug_report</span>
              <a
                className="hover:text-primary transition-colors"
                href="mailto:IDE_AZ_EMAIL_CIMED@example.hu?subject=Hib%C3%A1s%20feladat"
              >
                Hibás a feladat? Jelezd nekünk!
              </a>
            </li>
          </ul>
        </div>

        {/* Jogi */}
        <div>
          <h4 className="text-white font-bold mb-6">Jogi nyilatkozat</h4>
          <ul className="flex flex-col gap-3">
            <li><Link className="hover:text-primary transition-colors" to="/adatok">ÁSZF</Link></li>
            <li><Link className="hover:text-primary transition-colors" to="/adatok">Adatkezelés</Link></li>
            <li><Link className="hover:text-primary transition-colors" to="/adatok">Sütik</Link></li>
          </ul>
        </div>

      </div>

      {/* Alsó sor */}
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-medium uppercase tracking-widest">
        <p>© 2026 TUDÁSTÉR - MINDEN JOG FENNTARTVA</p>
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-sm">language</span>
          MAGYAR (HU)
        </div>
      </div>
    </footer>
  )
}