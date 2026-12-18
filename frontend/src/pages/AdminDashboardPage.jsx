import { useEffect, useState } from 'react';
import {
  BookOpen,
  DollarSign,
  FolderPlus,
  Pencil,
  Plus,
  ShoppingCart,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { formatDate, formatPrice, getErrorMessage } from '../api/client';
import Spinner from '../components/Spinner';

const ORDER_STATUSES = ['Gözləmədə', 'Təsdiqləndi', 'Çatdırıldı', 'Ləğv edildi'];

const EMPTY_BOOK_FORM = {
  ad: '',
  muellif: '',
  tesvir: '',
  qiymet: '',
  endirimli_qiymet: '',
  sehife_sayi: '',
  nesr_ili: String(new Date().getFullYear()),
  stok_sayi: '10',
  sekil_url: '',
  category_id: '',
};

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState(null);
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);

  // Kateqoriya formu
  const [newCategoryName, setNewCategoryName] = useState('');

  // Kitab modal formu
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [editingBookId, setEditingBookId] = useState(null);
  const [bookForm, setBookForm] = useState(EMPTY_BOOK_FORM);
  const [savingBook, setSavingBook] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [statsRes, booksRes, catRes, ordersRes, usersRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/books?limit=50&sort=newest'),
        api.get('/categories'),
        api.get('/admin/orders'),
        api.get('/admin/users'),
      ]);
      setStats(statsRes.data.stats);
      setBooks(booksRes.data.books);
      setCategories(catRes.data.categories);
      setOrders(ordersRes.data.orders);
      setUsers(usersRes.data.users);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Admin məlumatları yüklənmədi.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const openCreateBook = () => {
    setEditingBookId(null);
    setBookForm({
      ...EMPTY_BOOK_FORM,
      category_id: categories[0]?.id ? String(categories[0].id) : '',
    });
    setBookModalOpen(true);
  };

  const openEditBook = (book) => {
    setEditingBookId(book.id);
    setBookForm({
      ad: book.ad,
      muellif: book.muellif,
      tesvir: book.tesvir,
      qiymet: String(book.qiymet),
      endirimli_qiymet: book.endirimli_qiymet ? String(book.endirimli_qiymet) : '',
      sehife_sayi: String(book.sehife_sayi),
      nesr_ili: String(book.nesr_ili),
      stok_sayi: String(book.stok_sayi),
      sekil_url: book.sekil_url || '',
      category_id: String(book.category_id),
    });
    setBookModalOpen(true);
  };

  const handleSaveBook = async (e) => {
    e.preventDefault();
    setSavingBook(true);
    try {
      const payload = {
        ...bookForm,
        qiymet: Number(bookForm.qiymet),
        endirimli_qiymet: bookForm.endirimli_qiymet ? Number(bookForm.endirimli_qiymet) : null,
        sehife_sayi: Number(bookForm.sehife_sayi),
        nesr_ili: Number(bookForm.nesr_ili),
        stok_sayi: Number(bookForm.stok_sayi),
        category_id: Number(bookForm.category_id),
      };

      if (editingBookId) {
        await api.put(`/books/${editingBookId}`, payload);
        toast.success('Kitab uğurla yeniləndi.');
      } else {
        await api.post('/books', payload);
        toast.success('Yeni kitab əlavə edildi.');
      }
      setBookModalOpen(false);
      await loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingBook(false);
    }
  };

  const handleDeleteBook = async (book) => {
    if (!window.confirm(`"${book.ad}" kitabını silmək istədiyinizə əminsiniz?`)) return;
    try {
      await api.delete(`/books/${book.id}`);
      toast.success('Kitab silindi.');
      await loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    try {
      await api.post('/categories', { ad: newCategoryName.trim() });
      setNewCategoryName('');
      toast.success('Kateqoriya yaradıldı.');
      await loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDeleteCategory = async (cat) => {
    if (!window.confirm(`"${cat.ad}" kateqoriyasını silmək istəyirsiniz?`)) return;
    try {
      await api.delete(`/categories/${cat.id}`);
      toast.success('Kateqoriya silindi.');
      await loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleStatusChange = async (orderId, status) => {
    try {
      await api.patch(`/admin/orders/${orderId}/status`, { status });
      toast.success(`Sifariş #${orderId} statusu dəyişdirildi: ${status}`);
      await loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <Spinner text="Admin panel yüklənir..." />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold">Admin İdarə Paneli</h1>
          <p className="text-sm text-muted mt-1">
            Kitablar, kateqoriyalar, sifarişlər və ümumi statistika
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateBook}
          className="inline-flex items-center gap-2 bg-forest text-white text-sm font-medium px-5 py-2.5 rounded-xl hover:bg-forest-light transition-colors"
        >
          <Plus size={18} /> Yeni kitab əlavə et
        </button>
      </div>

      {/* Tablar */}
      <div className="flex flex-wrap gap-2 border-b border-borderwarm pb-3">
        {[
          { key: 'dashboard', label: 'İcmal (Dashboard)' },
          { key: 'books', label: `Kitablar (${books.length})` },
          { key: 'categories', label: `Kateqoriyalar (${categories.length})` },
          { key: 'users', label: `İstifadəçilər (${users.length})` },
          { key: 'orders', label: `Sifarişlər (${orders.length})` },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? 'bg-forest text-white'
                : 'bg-white border border-borderwarm text-ink hover:bg-sand'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* DASHBOARD TAB */}
      {activeTab === 'dashboard' && stats && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white border border-borderwarm rounded-2xl p-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Ümumi Kitab
                </span>
                <BookOpen size={20} className="text-forest" />
              </div>
              <p className="text-3xl font-bold">{stats.totalBooks}</p>
              <p className="text-xs text-terracotta mt-1">
                {stats.lowStockCount} kitabın stoku azdır (≤5)
              </p>
            </div>

            <div className="bg-white border border-borderwarm rounded-2xl p-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                  İstifadəçilər
                </span>
                <Users size={20} className="text-sky-700" />
              </div>
              <p className="text-3xl font-bold">{stats.totalUsers}</p>
              <p className="text-xs text-muted mt-1">Qeydiyyatlı hesablar</p>
            </div>

            <div className="bg-white border border-borderwarm rounded-2xl p-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Sifarişlər
                </span>
                <ShoppingCart size={20} className="text-terracotta" />
              </div>
              <p className="text-3xl font-bold">{stats.totalOrders}</p>
              <p className="text-xs text-muted mt-1">
                Gözləmədə: {stats.ordersByStatus?.['Gözləmədə'] || 0}
              </p>
            </div>

            <div className="bg-forest text-cream rounded-2xl p-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-cream/75">
                  Ümumi Gəlir
                </span>
                <DollarSign size={20} className="text-amber-300" />
              </div>
              <p className="text-3xl font-bold">{formatPrice(stats.totalRevenue)}</p>
              <p className="text-xs text-cream/75 mt-1">Ləğv edilməmiş sifarişlər</p>
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white border border-borderwarm rounded-2xl p-6 space-y-4">
              <h2 className="text-lg font-bold">Statuslar üzrə sifarişlər</h2>
              {ORDER_STATUSES.map((status) => {
                const count = stats.ordersByStatus?.[status] || 0;
                const percent = stats.totalOrders > 0 ? (count / stats.totalOrders) * 100 : 0;
                return (
                  <div key={status} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>{status}</span>
                      <span className="font-semibold">{count}</span>
                    </div>
                    <div className="w-full h-2.5 bg-sand rounded-full overflow-hidden">
                      <div
                        className="h-full bg-forest rounded-full transition-all"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="lg:col-span-7 bg-white border border-borderwarm rounded-2xl p-6">
              <h2 className="text-lg font-bold mb-4">Son sifarişlər</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs uppercase text-muted border-b border-sand">
                    <tr>
                      <th className="py-2 pr-4">ID</th>
                      <th className="py-2 pr-4">Müştəri</th>
                      <th className="py-2 pr-4">Məbləğ</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sand">
                    {stats.recentOrders.map((o) => (
                      <tr key={o.id}>
                        <td className="py-3 pr-4 font-semibold">#{o.id}</td>
                        <td className="py-3 pr-4">{o.user?.ad_soyad}</td>
                        <td className="py-3 pr-4 font-medium">{formatPrice(o.umumi_mebleg)}</td>
                        <td className="py-3 text-xs font-medium">{o.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* BOOKS TAB */}
      {activeTab === 'books' && (
        <div className="bg-white border border-borderwarm rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-sand/60 text-xs uppercase text-muted border-b border-borderwarm">
                <tr>
                  <th className="px-4 py-3">Kitab / Müəllif</th>
                  <th className="px-4 py-3">Kateqoriya</th>
                  <th className="px-4 py-3">Qiymət</th>
                  <th className="px-4 py-3">Stok</th>
                  <th className="px-4 py-3">Satış</th>
                  <th className="px-4 py-3 text-right">Əməliyyat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand">
                {books.map((book) => (
                  <tr key={book.id} className="hover:bg-cream/60">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-ink">{book.ad}</p>
                      <p className="text-xs text-muted">{book.muellif}</p>
                    </td>
                    <td className="px-4 py-3">{book.category?.ad}</td>
                    <td className="px-4 py-3">
                      {book.endirimli_qiymet ? (
                        <div>
                          <span className="font-bold text-forest">
                            {formatPrice(book.endirimli_qiymet)}
                          </span>
                          <span className="text-xs text-muted line-through ml-1.5">
                            {formatPrice(book.qiymet)}
                          </span>
                        </div>
                      ) : (
                        <span className="font-medium">{formatPrice(book.qiymet)}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                          book.stok_sayi <= 5
                            ? 'bg-red-50 text-red-700'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {book.stok_sayi}
                      </span>
                    </td>
                    <td className="px-4 py-3">{book.satis_sayi}</td>
                    <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEditBook(book)}
                        className="inline-flex items-center p-2 rounded-lg border border-borderwarm hover:border-forest text-ink"
                        title="Redaktə et"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteBook(book)}
                        className="inline-flex items-center p-2 rounded-lg border border-borderwarm hover:border-red-300 text-red-600"
                        title="Sil"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CATEGORIES TAB */}
      {activeTab === 'categories' && (
        <div className="grid md:grid-cols-12 gap-6">
          <form
            onSubmit={handleAddCategory}
            className="md:col-span-4 bg-white border border-borderwarm rounded-2xl p-6 h-fit space-y-4"
          >
            <h2 className="text-lg font-bold flex items-center gap-2">
              <FolderPlus size={20} className="text-forest" /> Yeni kateqoriya
            </h2>
            <input
              type="text"
              required
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="Məs: Fəlsəfə"
              className="w-full px-3.5 py-2.5 rounded-xl border border-borderwarm text-sm focus:outline-none focus:border-forest"
            />
            <button
              type="submit"
              className="w-full bg-forest text-white font-medium py-2.5 rounded-xl hover:bg-forest-light"
            >
              Əlavə et
            </button>
          </form>

          <div className="md:col-span-8 bg-white border border-borderwarm rounded-2xl divide-y divide-sand">
            {categories.map((cat) => (
              <div key={cat.id} className="flex items-center justify-between px-5 py-4">
                <div>
                  <p className="font-semibold">{cat.ad}</p>
                  <p className="text-xs text-muted">{cat._count?.books || 0} kitab</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(cat)}
                  className="p-2 rounded-lg border border-borderwarm text-red-600 hover:border-red-300"
                  title="Sil"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ORDERS TAB */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="bg-white border border-borderwarm rounded-2xl p-10 text-center text-muted">
              Hələ sifariş yoxdur.
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="bg-white border border-borderwarm rounded-2xl p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand pb-3">
                  <div>
                    <p className="font-bold text-sm">
                      Sifariş #{order.id} — {order.user?.ad_soyad} ({order.user?.email})
                    </p>
                    <p className="text-xs text-muted">
                      {formatDate(order.yaradilma_tarixi)} • {order.odeme_usulu}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-bold text-forest">{formatPrice(order.umumi_mebleg)}</span>
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className="px-3 py-1.5 rounded-xl border border-borderwarm text-xs font-semibold bg-cream focus:outline-none focus:border-forest"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="text-sm space-y-1">
                  {order.items.map((item) => (
                    <p key={item.id}>
                      • {item.book?.ad || 'Silinmiş kitab'} × {item.say} (
                      {formatPrice(item.vahid_qiymet * item.say)})
                    </p>
                  ))}
                </div>
                <p className="text-xs text-muted">
                  <strong>Ünvan:</strong> {order.catdirilma_unvani}{' '}
                  {order.telefon && `| Tel: ${order.telefon}`}
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {/* USERS TAB */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          <p className="text-sm text-muted">
            Hesab adları, e-poçtlar və sifariş sayı göstərilir. Şifrələr qorunmuş formada saxlanılır və heç kimə göstərilmir.
          </p>
          {users.length === 0 ? (
            <div className="bg-white border border-borderwarm rounded-2xl p-10 text-center text-muted">
              Hələ qeydiyyatdan keçən istifadəçi yoxdur.
            </div>
          ) : (
            <div className="grid gap-3">
              {users.map((account) => (
                <div
                  key={account.id}
                  className="bg-white border border-borderwarm rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold text-ink">{account.ad_soyad}</p>
                    <p className="text-sm text-muted">{account.email}</p>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-muted">
                    <span>{account.rol === 'admin' ? 'Admin' : 'İstifadəçi'}</span>
                    <span>{account._count.orders} sifariş</span>
                    <span>Qeydiyyat: {formatDate(account.yaradilma_tarixi)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* KITAB ƏLAVƏ/REDAKTƏ MODALI */}
      {bookModalOpen && (
        <div className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-xl space-y-5">
            <div className="flex items-center justify-between border-b border-sand pb-3">
              <h2 className="text-2xl font-bold">
                {editingBookId ? 'Kitabı redaktə et' : 'Yeni kitab əlavə et'}
              </h2>
              <button
                type="button"
                onClick={() => setBookModalOpen(false)}
                className="p-2 rounded-xl hover:bg-sand"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveBook} className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">Kitabın adı</label>
                <input
                  required
                  value={bookForm.ad}
                  onChange={(e) => setBookForm({ ...bookForm, ad: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-borderwarm text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Müəllif</label>
                <input
                  required
                  value={bookForm.muellif}
                  onChange={(e) => setBookForm({ ...bookForm, muellif: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-borderwarm text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Kateqoriya</label>
                <select
                  required
                  value={bookForm.category_id}
                  onChange={(e) => setBookForm({ ...bookForm, category_id: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-borderwarm text-sm bg-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.ad}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Qiymət (₼)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={bookForm.qiymet}
                  onChange={(e) => setBookForm({ ...bookForm, qiymet: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-borderwarm text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Endirimli qiymət (₼, istəyə bağlı)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={bookForm.endirimli_qiymet}
                  onChange={(e) => setBookForm({ ...bookForm, endirimli_qiymet: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-borderwarm text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Səhifə sayı</label>
                <input
                  type="number"
                  required
                  value={bookForm.sehife_sayi}
                  onChange={(e) => setBookForm({ ...bookForm, sehife_sayi: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-borderwarm text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Nəşr ili</label>
                <input
                  type="number"
                  required
                  value={bookForm.nesr_ili}
                  onChange={(e) => setBookForm({ ...bookForm, nesr_ili: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-borderwarm text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Stok sayı</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={bookForm.stok_sayi}
                  onChange={(e) => setBookForm({ ...bookForm, stok_sayi: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-borderwarm text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Şəkil URL (istəyə bağlı)</label>
                <input
                  type="text"
                  value={bookForm.sekil_url}
                  onChange={(e) => setBookForm({ ...bookForm, sekil_url: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2 rounded-xl border border-borderwarm text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">Təsvir</label>
                <textarea
                  rows={3}
                  required
                  value={bookForm.tesvir}
                  onChange={(e) => setBookForm({ ...bookForm, tesvir: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-borderwarm text-sm"
                />
              </div>

              <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setBookModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-borderwarm text-sm font-medium"
                >
                  Ləğv et
                </button>
                <button
                  type="submit"
                  disabled={savingBook}
                  className="px-6 py-2.5 rounded-xl bg-forest text-white text-sm font-semibold hover:bg-forest-light disabled:opacity-50"
                >
                  {savingBook ? 'Saxlanılır...' : 'Yadda saxla'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
