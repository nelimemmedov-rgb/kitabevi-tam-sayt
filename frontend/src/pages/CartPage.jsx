import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CreditCard, Minus, Plus, ShoppingBag, Trash2, Truck } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { formatPrice, getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import BookCover from '../components/BookCover';

const isValidCardNumber = (value) => {
  const digits = value.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;

  let sum = 0;
  let doubleDigit = false;
  for (let index = digits.length - 1; index >= 0; index -= 1) {
    let digit = Number(digits[index]);
    if (doubleDigit) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    doubleDigit = !doubleDigit;
  }
  return sum % 10 === 0;
};

const isValidExpiry = (value) => {
  const match = value.match(/^(0[1-9]|1[0-2])\/(\d{2})$/);
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  const now = new Date();
  return year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1);
};

export default function CartPage() {
  const { items, subtotal, totalDiscount, updateQuantity, removeFromCart, clearCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Qapıda nağd ödəniş');
  const [cardholder, setCardholder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleCheckout = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast.error('Sifarişi tamamlamaq üçün əvvəlcə daxil olun.');
      navigate('/login', { state: { from: '/cart' } });
      return;
    }

    if (address.trim().length < 8) {
      toast.error('Çatdırılma ünvanını tam daxil edin.');
      return;
    }

    if (phone.trim().length < 7) {
      toast.error('Düzgün əlaqə nömrəsi daxil edin.');
      return;
    }

    if (paymentMethod === 'Kartla ödəniş (demo)') {
      if (cardholder.trim().length < 3) {
        toast.error('Kart sahibinin adını daxil edin.');
        return;
      }
      if (!isValidCardNumber(cardNumber)) {
        toast.error('Kart nömrəsini düzgün daxil edin.');
        return;
      }
      if (!isValidExpiry(cardExpiry)) {
        toast.error('Kartın son istifadə tarixini düzgün daxil edin.');
        return;
      }
      if (!/^\d{3,4}$/.test(cardCvv)) {
        toast.error('CVV/CVC kodunu düzgün daxil edin.');
        return;
      }
    }

    setSubmitting(true);
    try {
      await api.post('/orders', {
        catdirilma_unvani: address.trim(),
        telefon: phone.trim(),
        odeme_usulu: paymentMethod,
        items: items.map((i) => ({ bookId: i.id, say: i.say })),
      });
      clearCart();
      setCardholder('');
      setCardNumber('');
      setCardExpiry('');
      setCardCvv('');
      toast.success('Sifarişiniz uğurla yaradıldı!');
      navigate('/profile');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-sand flex items-center justify-center text-forest">
          <ShoppingBag size={30} />
        </div>
        <h1 className="text-3xl font-bold">Səbətiniz boşdur</h1>
        <p className="text-sm text-muted">
          Sevdiyiniz kitabları kəşf edərək səbətə əlavə edə bilərsiniz.
        </p>
        <Link
          to="/catalog"
          className="inline-block bg-forest text-white font-medium px-6 py-3 rounded-xl hover:bg-forest-light transition-colors"
        >
          Kataloqa keç
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl sm:text-4xl font-bold mb-8">Səbət və Sifariş</h1>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Səbət məhsulları */}
        <div className="lg:col-span-7 space-y-4">
          {items.map((item) => {
            const unitPrice = item.endirimli_qiymet ?? item.qiymet;
            return (
              <div
                key={item.id}
                className="bg-white border border-borderwarm rounded-2xl p-4 flex gap-4 items-center"
              >
                <Link to={`/books/${item.id}`} className="w-20 h-28 shrink-0">
                  <BookCover book={item} className="w-full h-full" />
                </Link>

                <div className="flex-1 min-w-0">
                  <Link
                    to={`/books/${item.id}`}
                    className="font-serif font-semibold text-base text-ink hover:text-forest line-clamp-1"
                  >
                    {item.ad}
                  </Link>
                  <p className="text-xs text-muted mt-0.5">{item.muellif}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="font-bold text-forest text-sm">{formatPrice(unitPrice)}</span>
                    {item.endirimli_qiymet && (
                      <span className="text-xs text-muted line-through">
                        {formatPrice(item.qiymet)}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-muted mt-1">Mövcud stok: {item.stok_sayi} ədəd</p>
                </div>

                <div className="flex flex-col items-end gap-3">
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id)}
                    className="text-muted hover:text-red-600 transition-colors"
                    title="Sil"
                  >
                    <Trash2 size={17} />
                  </button>

                  <div className="inline-flex items-center border border-borderwarm rounded-xl bg-cream">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.say - 1)}
                      className="p-2 hover:bg-sand rounded-l-xl"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="px-3 text-sm font-semibold">{item.say}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.say + 1)}
                      className="p-2 hover:bg-sand rounded-r-xl"
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <p className="text-sm font-bold text-ink">{formatPrice(unitPrice * item.say)}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Sifariş formu */}
        <div className="lg:col-span-5">
          <div className="bg-white border border-borderwarm rounded-2xl p-6 sticky top-24 space-y-5">
            <h2 className="text-xl font-bold">Sifarişi tamamla</h2>

            <div className="space-y-2 text-sm border-b border-sand pb-4">
              <div className="flex justify-between">
                <span className="text-muted">Məhsulların cəmi</span>
                <span className="font-medium">{formatPrice(subtotal + totalDiscount)}</span>
              </div>
              {totalDiscount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Endirim qənaəti</span>
                  <span className="font-medium">-{formatPrice(totalDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted">Çatdırılma</span>
                <span className="font-medium text-emerald-700">Pulsuz</span>
              </div>
              <div className="flex justify-between text-base font-bold pt-2 border-t border-sand">
                <span>Yekun məbləğ</span>
                <span className="text-forest">{formatPrice(subtotal)}</span>
              </div>
            </div>

            <form onSubmit={handleCheckout} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Çatdırılma ünvanı</label>
                <textarea
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Şəhər, küçə, bina, mənzil..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-borderwarm text-sm focus:outline-none focus:border-forest"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Əlaqə telefonu</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+994 50 123 45 67"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-borderwarm text-sm focus:outline-none focus:border-forest"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Ödəniş üsulu</label>
                <div className="grid grid-cols-1 gap-2">
                  <label className="flex items-center gap-2.5 p-3 rounded-xl border border-borderwarm cursor-pointer hover:bg-cream">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'Qapıda nağd ödəniş'}
                      onChange={() => setPaymentMethod('Qapıda nağd ödəniş')}
                    />
                    <Truck size={17} className="text-forest" />
                    <span className="text-sm font-medium">Qapıda nağd ödəniş</span>
                  </label>

                  <label className="flex items-center gap-2.5 p-3 rounded-xl border border-borderwarm cursor-pointer hover:bg-cream">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'Kartla ödəniş (demo)'}
                      onChange={() => setPaymentMethod('Kartla ödəniş (demo)')}
                    />
                    <CreditCard size={17} className="text-terracotta" />
                    <span className="text-sm font-medium">Kartla ödəniş (demo)</span>
                  </label>
                </div>
              </div>

              {paymentMethod === 'Kartla ödəniş (demo)' && (
                <div className="space-y-3 rounded-xl border border-borderwarm bg-cream p-4">
                  <p className="text-xs leading-relaxed text-muted">
                    Demo formudur: real ödəniş tutulmur. Kart məlumatları sifariş serverinə göndərilmir və saxlanmır.
                  </p>
                  <div>
                    <label className="block text-xs font-medium text-muted mb-1">Kart sahibinin adı</label>
                    <input
                      type="text"
                      autoComplete="cc-name"
                      required
                      value={cardholder}
                      onChange={(e) => setCardholder(e.target.value)}
                      placeholder="Ad Soyad"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-borderwarm text-sm focus:outline-none focus:border-forest"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted mb-1">Kart nömrəsi</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="cc-number"
                      required
                      maxLength={23}
                      value={cardNumber}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, '').slice(0, 19);
                        setCardNumber(digits.replace(/(.{4})/g, '$1 ').trim());
                      }}
                      placeholder="1234 5678 9012 3456"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-borderwarm text-sm focus:outline-none focus:border-forest"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-muted mb-1">Son istifadə tarixi</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        autoComplete="cc-exp"
                        required
                        maxLength={5}
                        value={cardExpiry}
                        onChange={(e) => {
                          const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
                          setCardExpiry(digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits);
                        }}
                        placeholder="AA/İİ"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-borderwarm text-sm focus:outline-none focus:border-forest"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-muted mb-1">CVV/CVC</label>
                      <input
                        type="password"
                        inputMode="numeric"
                        autoComplete="cc-csc"
                        required
                        maxLength={4}
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        placeholder="•••"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-borderwarm text-sm focus:outline-none focus:border-forest"
                      />
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-forest text-white font-semibold py-3 rounded-xl hover:bg-forest-light transition-colors disabled:opacity-50"
              >
                {submitting
                  ? 'Sifariş göndərilir...'
                  : isAuthenticated
                  ? `Sifarişi təsdiqlə (${formatPrice(subtotal)})`
                  : 'Daxil ol və sifarişi tamamla'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
