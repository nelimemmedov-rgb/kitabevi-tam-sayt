import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { formatPrice } from '../api/client';
import { useCart } from '../context/CartContext';
import BookCover from './BookCover';
import StarRating from './StarRating';

export default function BookCard({ book }) {
  const { addToCart } = useCart();

  const hasDiscount = Boolean(book.endirimli_qiymet && book.endirimli_qiymet < book.qiymet);
  const discountPercent = hasDiscount
    ? Math.round(((book.qiymet - book.endirimli_qiymet) / book.qiymet) * 100)
    : 0;

  return (
    <div className="group bg-white border border-borderwarm rounded-2xl p-4 flex flex-col transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5">
      <Link to={`/books/${book.id}`} className="relative block aspect-[3/4] mb-4">
        <BookCover book={book} className="w-full h-full" />
        {hasDiscount && (
          <span className="absolute top-3 right-3 bg-terracotta text-white text-xs font-semibold px-2.5 py-1 rounded-full shadow">
            -{discountPercent}%
          </span>
        )}
        {book.stok_sayi === 0 && (
          <span className="absolute inset-0 bg-ink/55 rounded-lg flex items-center justify-center text-white text-sm font-semibold">
            Stokda yoxdur
          </span>
        )}
      </Link>

      <div className="flex flex-col flex-1">
        <span className="text-xs font-medium text-terracotta mb-1">
          {book.category?.ad || 'Ümumi'}
        </span>

        <Link
          to={`/books/${book.id}`}
          className="font-serif font-semibold text-ink leading-snug line-clamp-2 hover:text-forest transition-colors"
        >
          {book.ad}
        </Link>

        <p className="text-sm text-muted mt-1 truncate">{book.muellif}</p>

        <div className="flex items-center gap-1.5 mt-2">
          <StarRating value={book.avgRating || 0} size={14} />
          <span className="text-xs text-muted">
            {book.avgRating > 0 ? book.avgRating.toFixed(1) : 'Yeni'} ({book.reviewCount || 0})
          </span>
        </div>

        <div className="mt-auto pt-4 flex items-center justify-between gap-2 border-t border-sand">
          <div className="flex flex-col">
            {hasDiscount ? (
              <>
                <span className="text-xs text-muted line-through">
                  {formatPrice(book.qiymet)}
                </span>
                <span className="text-base font-bold text-forest">
                  {formatPrice(book.endirimli_qiymet)}
                </span>
              </>
            ) : (
              <span className="text-base font-bold text-forest">{formatPrice(book.qiymet)}</span>
            )}
          </div>

          <button
            type="button"
            disabled={book.stok_sayi === 0}
            onClick={() => addToCart(book, 1)}
            className="inline-flex items-center gap-1.5 bg-forest text-white text-xs font-medium px-3.5 py-2.5 rounded-xl hover:bg-forest-light transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ShoppingBag size={15} />
            <span>Səbətə</span>
          </button>
        </div>
      </div>
    </div>
  );
}
