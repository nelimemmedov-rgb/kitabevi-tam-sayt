import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-4">
      <p className="font-serif text-7xl font-bold text-forest/25">404</p>
      <h1 className="text-3xl font-bold">Səhifə tapılmadı</h1>
      <p className="text-sm text-muted">
        Axtardığınız səhifə mövcud deyil və ya ünvanı dəyişdirilib.
      </p>
      <Link
        to="/"
        className="inline-block bg-forest text-white text-sm font-medium px-6 py-3 rounded-xl hover:bg-forest-light"
      >
        Ana səhifəyə qayıt
      </Link>
    </div>
  );
}
