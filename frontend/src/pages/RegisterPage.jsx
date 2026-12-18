import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/client';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [adSoyad, setAdSoyad] = useState('');
  const [email, setEmail] = useState('');
  const [sifre, setSifre] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (sifre.length < 6) {
      toast.error('Şifrə ən azı 6 simvol olmalıdır.');
      return;
    }

    setLoading(true);
    try {
      await register(adSoyad, email, sifre);
      toast.success('Qeydiyyat uğurla tamamlandı!');
      navigate('/');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="bg-white border border-borderwarm rounded-3xl p-8 shadow-sm space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold">Qeydiyyat</h1>
          <p className="text-sm text-muted mt-1">KitabEvi ailəsinə qoşulun</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Ad və Soyad</label>
            <input
              type="text"
              required
              value={adSoyad}
              onChange={(e) => setAdSoyad(e.target.value)}
              placeholder="Məs: Aysel Əliyeva"
              className="w-full px-3.5 py-2.5 rounded-xl border border-borderwarm text-sm focus:outline-none focus:border-forest"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">E-poçt ünvanı</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ornek@mail.az"
              className="w-full px-3.5 py-2.5 rounded-xl border border-borderwarm text-sm focus:outline-none focus:border-forest"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Şifrə (min. 6 simvol)</label>
            <input
              type="password"
              required
              value={sifre}
              onChange={(e) => setSifre(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-xl border border-borderwarm text-sm focus:outline-none focus:border-forest"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-forest text-white font-semibold py-3 rounded-xl hover:bg-forest-light transition-colors disabled:opacity-50"
          >
            {loading ? 'Yaradılır...' : 'Qeydiyyatdan keç'}
          </button>
        </form>

        <p className="text-center text-sm text-muted">
          Artıq hesabınız var?{' '}
          <Link to="/login" className="text-forest font-semibold hover:underline">
            Daxil olun
          </Link>
        </p>
      </div>
    </div>
  );
}
