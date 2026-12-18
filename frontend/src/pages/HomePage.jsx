import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import api from '../api/client';
import BookCard from '../components/BookCard';
import Spinner from '../components/Spinner';

export default function HomePage() {
  const [bestsellers, setBestsellers] = useState([]);
  const [newest, setNewest] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [bestRes, newRes, catRes] = await Promise.all([
          api.get('/books?sort=bestseller&limit=4'),
          api.get('/books?sort=newest&limit=4'),
          api.get('/categories'),
        ]);
        setBestsellers(bestRes.data.books);
        setNewest(newRes.data.books);
        setCategories(catRes.data.categories);
      } catch (err) {
        console.error('Ana səhifə məlumatları yüklənmədi:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHomeData();
  }, []);

  return (
    <div>
      {/* Hero Banner */}
      <section className="bg-sand border-b border-borderwarm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-terracotta bg-white/80 border border-borderwarm px-3.5 py-1.5 rounded-full">
              <Sparkles size={14} /> Yeni Mövsüm Kolleksiyası
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-bold text-ink leading-[1.12]">
              Hər səhifədə yeni bir <span className="text-forest">dünya kəşf edin</span>
            </h1>
            <p className="text-base sm:text-lg text-muted max-w-xl leading-relaxed">
              Azərbaycan klassikasından dünya bestsellerlərinə, elmi kitablardan proqramlaşdırma bələdçilərinə qədər minlərlə fikir bir klik uzaqlıqda.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/catalog"
                className="inline-flex items-center gap-2 bg-forest text-white font-medium px-6 py-3.5 rounded-xl hover:bg-forest-light transition-colors shadow-sm"
              >
                <span>Kataloqa keç</span>
                <ArrowRight size={18} />
              </Link>
              <Link
                to="/catalog?sort=bestseller"
                className="inline-flex items-center gap-2 bg-white border border-borderwarm text-ink font-medium px-6 py-3.5 rounded-xl hover:border-forest transition-colors"
              >
                Ən çox satılanlar
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-3 gap-4 items-center">
            <div className="bg-forest text-cream rounded-2xl p-6 shadow-md space-y-3 col-span-2">
              <BookOpen size={28} className="text-amber-300" />
              <p className="font-serif text-2xl font-semibold">14+ Seçilmiş Əsər</p>
              <p className="text-xs text-cream/75 leading-relaxed">
                Hər bir kitab oxucu rəyləri və reytinqləri ilə təqdim olunur.
              </p>
            </div>
            <div className="bg-white border border-borderwarm rounded-2xl p-5 text-center shadow-sm">
              <p className="font-serif text-2xl font-bold text-terracotta">5</p>
              <p className="text-xs text-muted mt-1">Əsas janr</p>
            </div>
            <div className="bg-white border border-borderwarm rounded-2xl p-5 flex items-center gap-3 shadow-sm col-span-3">
              <div className="p-2.5 bg-sand rounded-xl text-forest">
                <Truck size={20} />
              </div>
              <div>
                <p className="text-sm font-semibold">Pulsuz və sürətli çatdırılma</p>
                <p className="text-xs text-muted">Bakı, Xırdalan və bölgələrə etibarlı göndəriş</p>
              </div>
            </div>
            <div className="bg-white border border-borderwarm rounded-2xl p-5 flex items-center gap-3 shadow-sm col-span-3">
              <div className="p-2.5 bg-sand rounded-xl text-forest">
                <ShieldCheck size={20} />
              </div>
              <div>
                <p className="text-sm font-semibold">Orijinal nəşrlər və endirimlər</p>
                <p className="text-xs text-muted">Seçilmiş kitablarda 20%-dək daimi endirim</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
        {/* Kateqoriyalar */}
        <section>
          <div className="flex items-end justify-between mb-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold">Kateqoriyalar</h2>
              <p className="text-sm text-muted mt-1">Maraqlandığınız janr üzrə sürətli keçid</p>
            </div>
            <Link to="/catalog" className="text-sm font-medium text-forest hover:underline inline-flex items-center gap-1">
              Hamısı <ArrowRight size={15} />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/catalog?categoryId=${cat.id}`}
                className="bg-white border border-borderwarm rounded-2xl p-5 hover:border-forest hover:shadow-md transition-all text-center group"
              >
                <h3 className="font-serif text-lg font-semibold text-ink group-hover:text-forest transition-colors">
                  {cat.ad}
                </h3>
                <p className="text-xs text-muted mt-1">{cat._count?.books || 0} kitab</p>
              </Link>
            ))}
          </div>
        </section>

        {loading ? (
          <Spinner text="Kitablar yüklənir..." />
        ) : (
          <>
            {/* Ən çox satılanlar */}
            <section>
              <div className="flex items-end justify-between mb-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold">Ən çox satılanlar</h2>
                  <p className="text-sm text-muted mt-1">Oxucularımızın ən çox seçdiyi kitablar</p>
                </div>
                <Link
                  to="/catalog?sort=bestseller"
                  className="text-sm font-medium text-forest hover:underline inline-flex items-center gap-1"
                >
                  Daha çox <ArrowRight size={15} />
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {bestsellers.map((book) => (
                  <BookCard key={book.id} book={book} />
                ))}
              </div>
            </section>

            {/* Yeni əlavə olunanlar */}
            <section>
              <div className="flex items-end justify-between mb-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold">Yeni əlavə olunanlar</h2>
                  <p className="text-sm text-muted mt-1">Rəflərimizə yenicə daxil olan nəşrlər</p>
                </div>
                <Link
                  to="/catalog?sort=newest"
                  className="text-sm font-medium text-forest hover:underline inline-flex items-center gap-1"
                >
                  Bütün yenilər <ArrowRight size={15} />
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {newest.map((book) => (
                  <BookCard key={book.id} book={book} />
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
