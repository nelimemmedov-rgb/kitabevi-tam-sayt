import { useEffect, useState } from 'react';

const LOCAL_COVERS = {
  'Əli və Nino': '/book-covers/ali-ve-nino.svg',
  '1984': '/book-covers/1984.svg',
  'Cinayət və Cəza': '/book-covers/cinayet-ve-ceza.svg',
  'Kürk Mantolu Madonna': '/book-covers/kurk-mantolu-madonna.svg',
  'Zamanın Qısa Tarixi': '/book-covers/zamanin-qisa-tarixi.svg',
  Kosmos: '/book-covers/kosmos.svg',
  'Gen: Şəxsi Tarix': '/book-covers/gen-sexsi-tarix.svg',
  'Atomik Vərdişlər': '/book-covers/atomik-verdisler.svg',
  'Sürətli və Yavaş Düşünmə': '/book-covers/suretli-ve-yavas-dusunme.svg',
  'İnsanın Məna Axtarışı': '/book-covers/insanin-mena-axtarisi.svg',
  'Təmiz Kod (Clean Code)': '/book-covers/temiz-kod.svg',
  'Alqoritmlərə Giriş': '/book-covers/alqoritmlere-giris.svg',
  'Sapiens: İnsan Növünün Qısa Tarixi': '/book-covers/sapiens.svg',
  'Azərbaycan Tarixi': '/book-covers/azerbaycan-tarixi.svg',
};

const PALETTES = [
  'from-[#233D32] to-[#172821] text-[#F5EFE6]',
  'from-[#6E3B2B] to-[#4B2519] text-[#FAF3EA]',
  'from-[#2D3A4A] to-[#1C2632] text-[#F3F5F8]',
  'from-[#524032] to-[#36281E] text-[#F9F3EC]',
  'from-[#3E4C3E] to-[#263026] text-[#F4F6F1]',
  'from-[#4A2E3F] to-[#2E1B26] text-[#FBF2F6]',
];

export default function BookCover({ book, className = '' }) {
  const [failedSource, setFailedSource] = useState('');

  useEffect(() => {
    setFailedSource('');
  }, [book?.id, book?.sekil_url]);

  const remoteSource = book?.sekil_url?.trim() || '';
  const localSource = LOCAL_COVERS[book?.ad] || '';
  const source = [remoteSource, localSource].find((candidate) => candidate && candidate !== failedSource);

  if (source) {
    return (
      <div className={`overflow-hidden rounded-lg bg-sand shadow-sm ${className}`}>
        <img
          src={source}
          alt={book.ad}
          onError={() => setFailedSource(source)}
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
          loading="lazy"
        />
      </div>
    );
  }

  const palette = PALETTES[(book?.id || book?.ad?.length || 0) % PALETTES.length];

  return (
    <div
      className={`relative overflow-hidden rounded-lg bg-gradient-to-br ${palette} p-5 flex flex-col justify-between shadow-md select-none ${className}`}
    >
      {/* Kitab onurğa effekti */}
      <div className="absolute left-0 top-0 bottom-0 w-3 bg-black/20" />
      <div className="absolute left-3 top-0 bottom-0 w-px bg-white/15" />

      <div className="pl-2">
        {book?.category?.ad && (
          <span className="inline-block text-[10px] uppercase tracking-[0.18em] opacity-75 border border-white/25 rounded px-2 py-0.5">
            {book.category.ad}
          </span>
        )}
      </div>

      <div className="pl-2 my-auto py-4">
        <div className="w-8 h-px bg-white/40 mb-3" />
        <h4 className="font-serif font-semibold leading-snug text-base sm:text-lg line-clamp-3">
          {book?.ad || 'Kitab'}
        </h4>
      </div>

      <div className="pl-2 border-t border-white/15 pt-3 flex items-end justify-between gap-2">
        <p className="text-xs opacity-85 truncate">{book?.muellif || 'Müəllif'}</p>
        <span className="text-[10px] opacity-60 shrink-0">{book?.nesr_ili || ''}</span>
      </div>
    </div>
  );
}
