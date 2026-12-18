import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/client';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';

  const [email, setEmail] = useState('');
  const [sifre, setSifre] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(email, sifre);
      toast.success(`Xoş gəldiniz, ${data.user.ad_soyad}!`);
      navigate(data.user.rol === 'admin' && from === '/' ? '/admin' : from, { replace: true });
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
          <h1 className="text-3xl font-bold">Hesaba giriş</h1>
          <p className="text-sm text-muted mt-1">Sifarişlərinizi izləmək üçün daxil olun</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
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
            <label className="block text-sm font-medium mb-1">Şifrə</label>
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
            {loading ? 'Yoxlanılır...' : 'Daxil ol'}
          </button>
        </form>

        <p className="text-center text-sm text-muted">
          Hesabınız yoxdur?{' '}
          <Link to="/register" className="text-forest font-semibold hover:underline">
            Qeydiyyatdan keçin
          </Link>
        </p>
      </div>
    </div>
  );
}
