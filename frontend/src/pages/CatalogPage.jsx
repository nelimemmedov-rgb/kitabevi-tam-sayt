import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import toast from 'react-hot-toast';
import BookCard from '../components/BookCard';
import Spinner from '../components/Spinner';

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [categories, setCategories] = useState([]);
  const [books, setBooks] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  // URL parametrlərindən ilkin dəyərlər
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const categoryId = searchParams.get('categoryId') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const minRating = searchParams.get('minRating') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = Number(searchParams.get('page') || 1);

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data.categories))
      .catch(() => {});
  }, []);

  // Canlı axtarış üçün 350ms debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      const currentSearch = searchParams.get('search') || '';
      if (searchInput.trim() !== currentSearch) {
        updateParam('search', searchInput.trim());
      }
    }, 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  useEffect(() => {
    const fetchBooks = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        const searchVal = searchParams.get('search');
        if (searchVal) params.set('search', searchVal);
        if (categoryId) params.set('categoryId', categoryId);
        if (minPrice) params.set('minPrice', minPrice);
        if (maxPrice) params.set('maxPrice', maxPrice);
        if (minRating) params.set('minRating', minRating);
        if (sort) params.set('sort', sort);
        params.set('page', String(page));
        params.set('limit', '8');

        const res = await api.get(`/books?${params.toString()}`);
        setBooks(res.data.books);
        setPagination(res.data.pagination);
      } catch (err) {
        toast.error(getErrorMessage(err, 'Kitablar yüklənərkən xəta baş verdi.'));
      } finally {
        setLoading(false);
      }
    };
    fetchBooks();
  }, [searchParams, categoryId, minPrice, maxPrice, minRating, sort, page]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value === '' || value === null || value === undefined) {
      next.delete(key);
    } else {
      next.set(key, String(value));
    }
    if (key !== 'page') {
      next.set('page', '1');
    }
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSearchInput('');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold">Kitab Kataloqu</h1>
          <p className="text-sm text-muted mt-1">
            Cəmi <strong className="text-ink">{pagination.total}</strong> kitab tapıldı
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-72">
            <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Kitab adı və ya müəllif..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-borderwarm text-sm focus:outline-none focus:border-forest"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-white border border-borderwarm text-sm focus:outline-none focus:border-forest"
          >
            <option value="newest">Ən yenilər</option>
            <option value="bestseller">Ən çox satılanlar</option>
            <option value="price_asc">Qiymət: ucuzdan bahaya</option>
            <option value="price_desc">Qiymət: bahadan ucuza</option>
            <option value="rating_desc">Reytinqə görə</option>
          </select>

          <button
            type="button"
            onClick={() => setShowFilters((s) => !s)}
            className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-borderwarm text-sm font-medium"
          >
            <SlidersHorizontal size={16} /> Filtrlər
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Filtr paneli */}
        <aside
          className={`lg:col-span-3 space-y-6 bg-white border border-borderwarm rounded-2xl p-5 h-fit ${
            showFilters ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="flex items-center justify-between border-b border-sand pb-3">
            <h2 className="font-serif text-lg font-semibold">Filtrlər</h2>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-xs font-medium text-terracotta hover:underline"
            >
              <RotateCcw size={13} /> Sıfırla
            </button>
          </div>

          {/* Kateqoriya */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-2.5">
              Kateqoriya
            </label>
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => updateParam('categoryId', '')}
                className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-colors ${
                  !categoryId ? 'bg-forest text-white font-medium' : 'hover:bg-sand text-ink'
                }`}
              >
                Bütün kateqoriyalar
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => updateParam('categoryId', cat.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm transition-colors ${
                    String(cat.id) === String(categoryId)
                      ? 'bg-forest text-white font-medium'
                      : 'hover:bg-sand text-ink'
                  }`}
                >
                  <span>{cat.ad}</span>
                  <span className="text-xs opacity-75">{cat._count?.books || 0}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Qiymət aralığı */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-2.5">
              Qiymət aralığı (₼)
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min="0"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => updateParam('minPrice', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-borderwarm text-sm focus:outline-none focus:border-forest"
              />
              <input
                type="number"
                min="0"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => updateParam('maxPrice', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-borderwarm text-sm focus:outline-none focus:border-forest"
              />
            </div>
          </div>

          {/* Reytinq */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-2.5">
              Minimum reytinq
            </label>
            <select
              value={minRating}
              onChange={(e) => updateParam('minRating', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-borderwarm text-sm bg-white focus:outline-none focus:border-forest"
            >
              <option value="">Hamısı</option>
              <option value="5">5 ulduz</option>
              <option value="4">4 ulduz və yuxarı</option>
              <option value="3">3 ulduz və yuxarı</option>
              <option value="2">2 ulduz və yuxarı</option>
            </select>
          </div>
        </aside>

        {/* Kitab siyahısı */}
        <div className="lg:col-span-9">
          {loading ? (
            <Spinner text="Kitablar axtarılır..." />
          ) : books.length === 0 ? (
            <div className="bg-white border border-borderwarm rounded-2xl p-12 text-center">
              <p className="font-serif text-xl font-semibold text-ink mb-2">
                Uyğun kitab tapılmadı
              </p>
              <p className="text-sm text-muted mb-5">
                Axtarış sözünü və ya filtrləri dəyişərək yenidən yoxlayın.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-5 py-2.5 rounded-xl bg-forest text-white text-sm font-medium hover:bg-forest-light"
              >
                Filtrləri sıfırla
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {books.map((book) => (
                  <BookCard key={book.id} book={book} />
                ))}
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => updateParam('page', page - 1)}
                    className="p-2 rounded-xl border border-borderwarm bg-white disabled:opacity-40 hover:border-forest"
                  >
                    <ChevronLeft size={18} />
                  </button>

                  {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => updateParam('page', p)}
                      className={`w-10 h-10 rounded-xl text-sm font-medium transition-colors ${
                        p === pagination.page
                          ? 'bg-forest text-white'
                          : 'bg-white border border-borderwarm hover:border-forest'
                      }`}
                    >
                      {p}
                    </button>
                  ))}

                  <button
                    type="button"
                    disabled={page >= pagination.totalPages}
                    onClick={() => updateParam('page', page + 1)}
                    className="p-2 rounded-xl border border-borderwarm bg-white disabled:opacity-40 hover:border-forest"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
