import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';

const CartContext = createContext(null);
const STORAGE_KEY = 'kitabevi_cart';

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addToCart = (book, quantity = 1) => {
    if (!book || book.stok_sayi <= 0) {
      toast.error('Bu kitab hazırda stokda yoxdur.');
      return;
    }

    setItems((prev) => {
      const existing = prev.find((i) => i.id === book.id);
      if (existing) {
        const nextQty = existing.say + quantity;
        if (nextQty > book.stok_sayi) {
          toast.error(`Stokda maksimum ${book.stok_sayi} ədəd mövcuddur.`);
          return prev;
        }
        toast.success(`"${book.ad}" səbətdə yeniləndi.`);
        return prev.map((i) =>
          i.id === book.id ? { ...i, say: nextQty, stok_sayi: book.stok_sayi } : i
        );
      }

      const safeQty = Math.min(quantity, book.stok_sayi);
      toast.success(`"${book.ad}" səbətə əlavə edildi.`);
      return [
        ...prev,
        {
          id: book.id,
          ad: book.ad,
          muellif: book.muellif,
          qiymet: book.qiymet,
          endirimli_qiymet: book.endirimli_qiymet,
          sekil_url: book.sekil_url,
          stok_sayi: book.stok_sayi,
          category: book.category,
          say: safeQty,
        },
      ];
    });
  };

  const updateQuantity = (bookId, newQty) => {
    if (newQty <= 0) {
      removeFromCart(bookId);
      return;
    }
    setItems((prev) =>
      prev.map((i) => {
        if (i.id !== bookId) return i;
        if (newQty > i.stok_sayi) {
          toast.error(`Stokda maksimum ${i.stok_sayi} ədəd mövcuddur.`);
          return i;
        }
        return { ...i, say: newQty };
      })
    );
  };

  const removeFromCart = (bookId) => {
    setItems((prev) => prev.filter((i) => i.id !== bookId));
    toast.success('Kitab səbətdən silindi.');
  };

  const clearCart = () => setItems([]);

  const totals = useMemo(() => {
    const totalCount = items.reduce((sum, i) => sum + i.say, 0);
    const originalTotal = items.reduce((sum, i) => sum + i.qiymet * i.say, 0);
    const subtotal = items.reduce((sum, i) => sum + (i.endirimli_qiymet ?? i.qiymet) * i.say, 0);
    return {
      totalCount,
      originalTotal: Number(originalTotal.toFixed(2)),
      subtotal: Number(subtotal.toFixed(2)),
      totalDiscount: Number((originalTotal - subtotal).toFixed(2)),
    };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        ...totals,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart yalnız CartProvider daxilində istifadə edilə bilər.');
  return ctx;
};
