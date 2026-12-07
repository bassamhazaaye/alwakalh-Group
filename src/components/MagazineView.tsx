import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  MessageCircle,
  ShoppingBag,
} from 'lucide-react';
import { CompanyDirectory, ProductItem } from '../types';
import { ResilientImage } from './ResilientImage';

interface MagazineViewProps {
  products: ProductItem[];
  directory: CompanyDirectory;
  isLoggedIn: boolean;
  onAddToCart: (product: ProductItem, qty?: number) => void;
}

export function MagazineView({
  products,
  directory,
  isLoggedIn,
  onAddToCart,
}: MagazineViewProps) {
  const featured = products.filter((p) => p.featuredInMagazine);
  const items = featured.length > 0 ? featured : products.slice(0, 6);
  const [pageIndex, setPageIndex] = useState(0);

  const active = items[pageIndex] || items[0];
  const waClean = directory.whatsapp.replace(/\D/g, '') || '967783783330';

  const handlePrev = () => setPageIndex((i) => (i > 0 ? i - 1 : items.length - 1));
  const handleNext = () => setPageIndex((i) => (i < items.length - 1 ? i + 1 : 0));

  if (!active) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200 dark:border-white/[0.08] pb-5">
        <div>
          <p className="text-xs text-[#C8102E] dark:text-[#E5C17B] font-medium">
            الإصدار السنوي المعتمد <span className="mx-1.5 opacity-50">·</span> مجموعة الوكالة التجارية
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white mt-1">
            المجلة التفاعلية للأصناف المختارة
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono-num text-sm text-zinc-500 dark:text-zinc-400">
            صفحة {pageIndex + 1} / {items.length}
          </span>
          <a
            href="https://alwakalh-group.com/catalog.php"
            target="_blank"
            rel="noreferrer"
            className="min-h-[44px] px-4 py-2 rounded-xl bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/10 text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100 inline-flex items-center gap-2 hover:border-[#C9A255] transition-colors whitespace-nowrap"
          >
            <span>فتح العارض 3D</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#C9A255]" />
          </a>
        </div>
      </div>

      {/* Interactive Magazine Two-Page Spread */}
      <article className="grid lg:grid-cols-12 bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/[0.08] rounded-3xl overflow-hidden">
        {/* Visual Showcase Side */}
        <div className="lg:col-span-7 relative bg-[#101218] min-h-[300px] sm:min-h-[420px] flex items-center justify-center overflow-hidden">
          <ResilientImage
            src={active.image}
            alt={active.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-black/85 via-black/40 to-transparent text-white">
            <div className="text-xs text-[#E5C17B] font-mono-num tracking-wider">
              {active.brand} · SKU {active.barcode}
            </div>
            <p className="mt-1 text-sm sm:text-base text-zinc-100 font-medium">
              {active.magazineTagline || active.category}
            </p>
          </div>
        </div>

        {/* Editorial Specification Side */}
        <div className="lg:col-span-5 p-6 sm:p-10 flex flex-col justify-between">
          <div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400">
              <span>{active.category}</span>
              <span className="mx-2" aria-hidden="true">
                ·
              </span>
              <span>{active.brandAr}</span>
              <span className="mx-2" aria-hidden="true">
                ·
              </span>
              <span className="font-mono-num">{active.barcode}</span>
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white mt-3 leading-snug">
              {active.name}
            </h2>

            <p className="mt-4 text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {active.description}
            </p>

            <div className="mt-6 pt-5 border-t border-zinc-200 dark:border-white/[0.08]">
              <h3 className="text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-3">
                المواصفات الفنية
              </h3>
              <ul className="space-y-2 text-sm text-zinc-800 dark:text-zinc-200">
                {active.specs.map((spec) => (
                  <li key={spec} className="flex items-center gap-2">
                    <span className="text-[#C8102E] font-bold">—</span>
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>
            </div>

            {isLoggedIn && (
              <div className="mt-6 pt-5 border-t border-zinc-200 dark:border-white/[0.08] flex items-baseline justify-between">
                <span className="text-sm text-zinc-500 dark:text-zinc-400">سعر الجملة المعتمد</span>
                <span className="font-mono-num text-2xl font-bold text-[#C8102E] dark:text-[#E5C17B]">
                  {active.price.toLocaleString('en-US')} ر.س
                </span>
              </div>
            )}
          </div>

          <div className="mt-8 space-y-3">
            <div className="flex flex-wrap gap-3">
              {isLoggedIn && (
                <button
                  type="button"
                  onClick={() => onAddToCart(active, 1)}
                  className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-[#C8102E] hover:bg-[#A60D26] text-white font-display font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>إضافة إلى السلة</span>
                </button>
              )}
              <a
                href={`https://wa.me/${waClean}?text=${encodeURIComponent(
                  `السلام عليكم، أرغب بالاستفسار عن صنف المجلة: ${active.name} (باركود: ${active.barcode})`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>طلب عبر واتساب</span>
              </a>
            </div>

            {/* Spread Flip Controls */}
            <div className="flex items-center justify-between pt-3">
              <button
                type="button"
                onClick={handlePrev}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-zinc-100 dark:bg-white/[0.06] hover:bg-zinc-200 dark:hover:bg-white/[0.12] text-zinc-800 dark:text-zinc-100 text-sm font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
                <span>الصفحة السابقة</span>
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-zinc-100 dark:bg-white/[0.06] hover:bg-zinc-200 dark:hover:bg-white/[0.12] text-zinc-800 dark:text-zinc-100 text-sm font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>الصفحة التالية</span>
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </article>

      {/* Spread Index Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {items.map((item, idx) => {
          const isActive = idx === pageIndex;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setPageIndex(idx)}
              className={`text-right p-2.5 rounded-2xl border transition-colors cursor-pointer ${
                isActive
                  ? 'bg-white dark:bg-[#1B1E29] border-[#C8102E]'
                  : 'bg-white/60 dark:bg-[#14161D]/60 border-zinc-200 dark:border-white/[0.06] hover:border-zinc-400 dark:hover:border-white/20'
              }`}
            >
              <div className="aspect-[4/3] rounded-xl overflow-hidden bg-zinc-900 mb-2">
                <ResilientImage
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="font-mono-num text-[11px] text-zinc-500 dark:text-zinc-400">
                0{idx + 1} · {item.brand}
              </div>
              <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate mt-0.5">
                {item.name}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
