import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Calendar, Layers, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { formatDate, formatPrice, getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import BookCover from '../components/BookCover';
import BookCard from '../components/BookCard';
import StarRating from '../components/StarRating';
import Spinner from '../components/Spinner';

export default function BookDetailPage() {
  const { id } = useParams();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const { addToCart } = useCart();

  const [book, setBook] = useState(null);
  const [relatedBooks, setRelatedBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);

  // Rəy formu
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadBook = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/books/${id}`);
      setBook(res.data.book);
      setRelatedBooks(res.data.relatedBooks);
      setQty(1);

      if (user) {
        const myReview = res.data.book.reviews?.find((r) => r.user_id === user.id);
        if (myReview) {
          setRating(myReview.reytinq);
          setComment(myReview.serh);
        } else {
          setRating(5);
          setComment('');
        }
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Kitab tapılmadı.'));
      setBook(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBook();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, user?.id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (comment.trim().length < 5) {
      toast.error('Şərh ən azı 5 simvol olmalıdır.');
      return;
    }
    setSubmittingReview(true);
    try {
      await api.post(`/books/${id}/reviews`, {
        reytinq: rating,
        serh: comment.trim(),
      });
      toast.success('Rəyiniz uğurla saxlanıldı.');
      await loadBook();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await api.delete(`/reviews/${reviewId}`);
      toast.success('Rəy silindi.');
      await loadBook();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <Spinner text="Kitab məlumatları yüklənir..." />;

  if (!book) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="text-3xl font-bold mb-3">Kitab tapılmadı</h1>
        <Link to="/catalog" className="text-forest font-medium hover:underline">
          Kataloqa qayıt
        </Link>
      </div>
    );
  }

  const hasDiscount = Boolean(book.endirimli_qiymet && book.endirimli_qiymet < book.qiymet);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      <div>
        <Link
          to="/catalog"
          className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-forest mb-6"
        >
          <ArrowLeft size={16} /> Kataloqa qayıt
        </Link>

        <div className="bg-white border border-borderwarm rounded-3xl p-6 sm:p-10 grid md:grid-cols-12 gap-8 lg:gap-12">
          <div className="md:col-span-4 lg:col-span-4">
            <BookCover book={book} className="w-full aspect-[3/4]" />
          </div>

          <div className="md:col-span-8 lg:col-span-8 flex flex-col">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <Link
                to={`/catalog?categoryId=${book.category_id}`}
                className="text-xs font-semibold uppercase tracking-wider bg-sand text-forest px-3 py-1 rounded-full"
              >
                {book.category?.ad}
              </Link>
              <span
                className={`text-xs font-semibold px-3 py-1 rounded-full ${
                  book.stok_sayi > 5
                    ? 'bg-emerald-50 text-emerald-700'
                    : book.stok_sayi > 0
                    ? 'bg-amber-50 text-amber-700'
                    : 'bg-red-50 text-red-700'
                }`}
              >
                {book.stok_sayi > 5
                  ? `Stokdadır (${book.stok_sayi} ədəd)`
                  : book.stok_sayi > 0
                  ? `Az qalıb (${book.stok_sayi} ədəd)`
                  : 'Stokda yoxdur'}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold text-ink">{book.ad}</h1>
            <p className="text-lg text-muted mt-1">{book.muellif}</p>

            <div className="flex items-center gap-2.5 mt-4">
              <StarRating value={book.avgRating || 0} size={18} />
              <span className="text-sm font-medium text-ink">
                {book.avgRating > 0 ? book.avgRating.toFixed(1) : 'Rəy yoxdur'}
              </span>
              <span className="text-sm text-muted">({book.reviewCount} rəy)</span>
            </div>

            <p className="text-sm sm:text-base text-ink/85 leading-relaxed mt-6">{book.tesvir}</p>

            {/* Xüsusiyyətlər */}
            <div className="grid grid-cols-3 gap-3 mt-6 py-5 border-y border-sand">
              <div className="flex items-center gap-2.5">
                <BookOpen size={18} className="text-terracotta shrink-0" />
                <div>
                  <p className="text-[11px] text-muted">Səhifə</p>
                  <p className="text-sm font-semibold">{book.sehife_sayi}</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Calendar size={18} className="text-terracotta shrink-0" />
                <div>
                  <p className="text-[11px] text-muted">Nəşr ili</p>
                  <p className="text-sm font-semibold">{book.nesr_ili}</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Layers size={18} className="text-terracotta shrink-0" />
                <div>
                  <p className="text-[11px] text-muted">Satış sayı</p>
                  <p className="text-sm font-semibold">{book.satis_sayi}</p>
                </div>
              </div>
            </div>

            {/* Qiymət və səbətə əlavə etmə */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                {hasDiscount ? (
                  <div className="flex items-baseline gap-3">
                    <span className="text-3xl font-bold text-forest">
                      {formatPrice(book.endirimli_qiymet)}
                    </span>
                    <span className="text-lg text-muted line-through">
                      {formatPrice(book.qiymet)}
                    </span>
                  </div>
                ) : (
                  <span className="text-3xl font-bold text-forest">
                    {formatPrice(book.qiymet)}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                <div className="inline-flex items-center border border-borderwarm rounded-xl bg-cream">
                  <button
                    type="button"
                    disabled={qty <= 1}
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="p-2.5 hover:bg-sand rounded-l-xl disabled:opacity-40"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="px-4 font-semibold text-sm">{qty}</span>
                  <button
                    type="button"
                    disabled={qty >= book.stok_sayi}
                    onClick={() => setQty((q) => Math.min(book.stok_sayi, q + 1))}
                    className="p-2.5 hover:bg-sand rounded-r-xl disabled:opacity-40"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={book.stok_sayi === 0}
                  onClick={() => addToCart(book, qty)}
                  className="inline-flex items-center gap-2 bg-forest text-white font-medium px-6 py-3 rounded-xl hover:bg-forest-light transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ShoppingBag size={18} />
                  <span>Səbətə əlavə et</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Rəylər bölməsi */}
      <section className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5">
          <div className="bg-white border border-borderwarm rounded-2xl p-6 sticky top-24">
            <h2 className="text-xl font-bold mb-1">Rəy yaz</h2>
            <p className="text-sm text-muted mb-5">
              Kitab haqqında təəssüratlarınızı digər oxucularla bölüşün.
            </p>

            {isAuthenticated ? (
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Reytinqiniz</label>
                  <StarRating value={rating} size={26} interactive onChange={setRating} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Şərhiniz</label>
                  <textarea
                    rows={4}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Kitab sizdə hansı təəssüratı yaratdı?"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-borderwarm text-sm focus:outline-none focus:border-forest"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="w-full bg-forest text-white font-medium py-2.5 rounded-xl hover:bg-forest-light transition-colors disabled:opacity-50"
                >
                  {submittingReview ? 'Göndərilir...' : 'Rəyi yadda saxla'}
                </button>
              </form>
            ) : (
              <div className="bg-sand rounded-xl p-5 text-center space-y-3">
                <p className="text-sm text-muted">
                  Rəy və ulduz vermək üçün hesabınıza daxil olmalısınız.
                </p>
                <Link
                  to="/login"
                  className="inline-block bg-forest text-white text-sm font-medium px-5 py-2 rounded-xl"
                >
                  Daxil ol
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-2xl font-bold">Oxucu rəyləri ({book.reviewCount})</h2>
          {book.reviews?.length === 0 ? (
            <div className="bg-white border border-borderwarm rounded-2xl p-8 text-center text-sm text-muted">
              Hələ heç bir rəy yazılmayıb. İlk rəyi siz yazın!
            </div>
          ) : (
            book.reviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-white border border-borderwarm rounded-2xl p-5 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-sm text-ink">{rev.user?.ad_soyad}</p>
                    <p className="text-xs text-muted">{formatDate(rev.tarix)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StarRating value={rev.reytinq} size={15} />
                    {(isAdmin || user?.id === rev.user_id) && (
                      <button
                        type="button"
                        onClick={() => handleDeleteReview(rev.id)}
                        title="Rəyi sil"
                        className="text-muted hover:text-red-600 transition-colors"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-sm text-ink/85 leading-relaxed">{rev.serh}</p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Oxşar kitablar */}
      {relatedBooks.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold mb-6">Oxşar kitablar</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedBooks.map((b) => (
              <BookCard key={b.id} book={b} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
