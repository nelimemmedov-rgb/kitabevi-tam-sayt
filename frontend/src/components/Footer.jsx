import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-forest text-cream/90 mt-16 border-t border-forest-light">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 rounded-lg bg-cream/15 flex items-center justify-center">
              <BookOpen size={18} />
            </div>
            <span className="font-serif text-xl font-bold">KitabEvi</span>
          </div>
          <p className="text-sm text-cream/75 leading-relaxed max-w-xs">
            Azərbaycan və dünya ədəbiyyatının seçilmiş nümunələrini rahat, sürətli və etibarlı şəkildə qapınıza çatdırırıq.
          </p>
        </div>

        <div>
          <h4 className="font-serif font-semibold mb-3 text-white">Sürətli Keçidlər</h4>
          <ul className="space-y-2 text-sm text-cream/75">
            <li><Link to="/" className="hover:text-white transition-colors">Ana Səhifə</Link></li>
            <li><Link to="/catalog" className="hover:text-white transition-colors">Bütün Kitablar</Link></li>
            <li><Link to="/catalog?sort=bestseller" className="hover:text-white transition-colors">Ən çox satılanlar</Link></li>
            <li><Link to="/cart" className="hover:text-white transition-colors">Səbət</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-serif font-semibold mb-3 text-white">Əlaqə və Məlumat</h4>
          <ul className="space-y-2 text-sm text-cream/75">
            <li>Ünvan: Bakı / Xırdalan, Azərbaycan</li>
            <li>E-poçt: destek@kitabevi.az</li>
            <li>Çatdırılma: Bütün sifarişlərdə pulsuz</li>
            <li>İş saatları: 09:00 – 21:00</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 text-center text-xs text-cream/60">
        © {new Date().getFullYear()} KitabEvi
      </div>
    </footer>
  );
}
