import { useEffect, useState } from 'react';
import { Package, User } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { formatDate, formatPrice, getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';

const STATUS_BADGE = {
  Gözləmədə: 'bg-amber-50 text-amber-700 border-amber-200',
  Təsdiqləndi: 'bg-sky-50 text-sky-700 border-sky-200',
  Çatdırıldı: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Ləğv edildi': 'bg-red-50 text-red-700 border-red-200',
};

export default function ProfilePage() {
  const { user, updateUserState } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  const [adSoyad, setAdSoyad] = useState(user?.ad_soyad || '');
  const [cariSifre, setCariSifre] = useState('');
  const [yeniSifre, setYeniSifre] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setAdSoyad(user?.ad_soyad || '');
  }, [user?.ad_soyad]);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await api.get('/orders/my');
        setOrders(res.data.orders);
      } catch (err) {
        toast.error(getErrorMessage(err, 'Sifarişlər yüklənmədi.'));
      } finally {
        setLoadingOrders(false);
      }
    };
    fetchOrders();
  }, []);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ad_soyad: adSoyad };
      if (yeniSifre.trim()) {
        payload.cari_sifre = cariSifre;
        payload.yeni_sifre = yeniSifre;
      }
      const res = await api.put('/auth/profile', payload);
      updateUserState(res.data.user);
      setCariSifre('');
      setYeniSifre('');
      toast.success('Profil yeniləndi.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-3xl sm:text-4xl font-bold">Şəxsi Kabinet</h1>
        <p className="text-sm text-muted mt-1">Profil məlumatlarınızı idarə edin və sifariş tarixçənizi izləyin</p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Profil formu */}
        <div className="lg:col-span-4">
          <div className="bg-white border border-borderwarm rounded-2xl p-6 space-y-5">
            <div className="flex items-center gap-3 border-b border-sand pb-4">
              <div className="w-11 h-11 rounded-full bg-sand flex items-center justify-center text-forest">
                <User size={22} />
              </div>
              <div>
                <p className="font-semibold text-sm">{user?.ad_soyad}</p>
                <p className="text-xs text-muted">{user?.email}</p>
                <span className="inline-block mt-1 text-[10px] uppercase tracking-wider bg-forest/10 text-forest px-2 py-0.5 rounded font-semibold">
                  {user?.rol === 'admin' ? 'Admin' : 'Oxucu'}
                </span>
              </div>
            </div>

            <form onSubmit={handleProfileUpdate} className="space-y-3.5">
              <div>
                <label className="block text-sm font-medium mb-1">Ad və Soyad</label>
                <input
                  type="text"
                  required
                  value={adSoyad}
                  onChange={(e) => setAdSoyad(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-borderwarm text-sm focus:outline-none focus:border-forest"
                />
              </div>

              <div className="pt-2 border-t border-sand">
                <p className="text-xs text-muted mb-2">Şifrəni dəyişmək (istəyə bağlı)</p>
                <div className="space-y-2.5">
                  <input
                    type="password"
                    value={cariSifre}
                    onChange={(e) => setCariSifre(e.target.value)}
                    placeholder="Cari şifrə"
                    className="w-full px-3.5 py-2 rounded-xl border border-borderwarm text-sm focus:outline-none focus:border-forest"
                  />
                  <input
                    type="password"
                    value={yeniSifre}
                    onChange={(e) => setYeniSifre(e.target.value)}
                    placeholder="Yeni şifrə (min. 6 simvol)"
                    className="w-full px-3.5 py-2 rounded-xl border border-borderwarm text-sm focus:outline-none focus:border-forest"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-forest text-white font-medium py-2.5 rounded-xl hover:bg-forest-light transition-colors disabled:opacity-50"
              >
                {saving ? 'Yadda saxlanır...' : 'Dəyişiklikləri saxla'}
              </button>
            </form>
          </div>
        </div>

        {/* Sifariş tarixçəsi */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center gap-2">
            <Package size={20} className="text-forest" />
            <h2 className="text-2xl font-bold">Sifariş tarixçəsi ({orders.length})</h2>
          </div>

          {loadingOrders ? (
            <Spinner text="Sifarişlər yüklənir..." />
          ) : orders.length === 0 ? (
            <div className="bg-white border border-borderwarm rounded-2xl p-10 text-center text-sm text-muted">
              Hələ heç bir sifariş verməmisiniz.
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white border border-borderwarm rounded-2xl p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sand pb-3">
                    <div>
                      <p className="font-semibold text-sm">Sifariş #{order.id}</p>
                      <p className="text-xs text-muted">{formatDate(order.yaradilma_tarixi)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`text-xs font-semibold px-3 py-1 rounded-full border ${
                          STATUS_BADGE[order.status] || 'bg-sand text-ink'
                        }`}
                      >
                        {order.status}
                      </span>
                      <span className="font-bold text-forest text-base">
                        {formatPrice(order.umumi_mebleg)}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex justify-between text-sm">
                        <span className="text-ink">
                          {item.book?.ad || 'Silinmiş kitab'}{' '}
                          <span className="text-muted">× {item.say}</span>
                        </span>
                        <span className="font-medium">
                          {formatPrice(item.vahid_qiymet * item.say)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="text-xs text-muted pt-2 border-t border-sand flex flex-wrap gap-x-6 gap-y-1">
                    <span><strong>Ünvan:</strong> {order.catdirilma_unvani}</span>
                    {order.telefon && <span><strong>Tel:</strong> {order.telefon}</span>}
                    <span><strong>Ödəniş:</strong> {order.odeme_usulu}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
