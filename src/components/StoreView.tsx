import { useMemo, useState } from 'react';
import {
  Check,
  Lock,
  MessageCircle,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { CompanyDirectory, ProductItem } from '../types';
import { ResilientImage } from './ResilientImage';

interface StoreViewProps {
  products: ProductItem[];
  loading: boolean;
  isLoggedIn: boolean;
  directory: CompanyDirectory;
  onAddToCart: (product: ProductItem, quantity: number) => void;
  onGoToLogin: () => void;
  onGoToCart: () => void;
  cartCount: number;
}

const BRAND_FILTERS = ['الكل', 'RAKAN', 'ASEELTOP', 'GLMOD', 'BRAVORA'];

export function StoreView({
  products,
  loading,
  isLoggedIn,
  directory,
  onAddToCart,
  onGoToLogin,
  onGoToCart,
  cartCount,
}: StoreViewProps) {
  const [search, setSearch] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('الكل');
  const [selectedCategory, setSelectedCategory] = useState('الكل');
  const [sortBy, setSortBy] = useState<'default' | 'price_asc' | 'price_desc'>('default');
  const [activeProduct, setActiveProduct] = useState<ProductItem | null>(null);
  const [modalQty, setModalQty] = useState(1);
  const [recentlyAddedId, setRecentlyAddedId] = useState<number | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>(['الكل']);
    products.forEach((p) => set.add(p.category));
    return Array.from(set);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchesBrand = selectedBrand === 'الكل' || p.brand.toUpperCase() === selectedBrand;
      const matchesCat = selectedCategory === 'الكل' || p.category === selectedCategory;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.barcode.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.brandAr.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesBrand && matchesCat && matchesQuery;
    });

    if (sortBy === 'price_asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price_desc') return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [products, search, selectedBrand, selectedCategory, sortBy]);

  const handleQuickAdd = (product: ProductItem, qty = 1) => {
    onAddToCart(product, qty);
    setRecentlyAddedId(product.id);
    window.setTimeout(() => setRecentlyAddedId(null), 1300);
  };

  const waClean = directory.whatsapp.replace(/\D/g, '') || '967783783330';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      {/* Page Title & Toolbar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-zinc-200 dark:border-white/[0.08] pb-5">
        <div>
          <p className="text-xs text-[#C8102E] dark:text-[#E5C17B] font-medium">
            {isLoggedIn ? 'أسعار الجملة المعتمدة للوكيل' : 'كتالوج التصفح المفتوح'}
            <span className="mx-1.5 opacity-50">·</span>
            <span className="font-mono-num">{filteredProducts.length} صنف</span>
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white mt-1">
            {isLoggedIn ? 'متجر العميل والطلب المباشر' : 'المتجر المفتوح لقطع الغيار'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!isLoggedIn ? (
            <button
              type="button"
              onClick={onGoToLogin}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#C8102E] hover:bg-[#A60D26] text-white text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>سجّل الدخول لعرض أسعار الجملة والطلب</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onGoToCart}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#C8102E] hover:bg-[#A60D26] text-white text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>عرض سلة الطلب</span>
              <span className="font-mono-num">({cartCount})</span>
            </button>
          )}
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="space-y-3">
        <div className="grid md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-zinc-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث باسم الصنف، رقم الباركود، أو العلامة التجارية..."
              className="w-full min-h-[48px] pr-10 pl-4 rounded-xl bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/10 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#C8102E]"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="تصفية حسب التصنيف"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full min-h-[48px] px-3.5 rounded-xl bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/10 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-[#C8102E]"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'الكل' ? 'جميع التصنيفات' : cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 relative">
            <SlidersHorizontal className="w-4 h-4 text-zinc-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              aria-label="ترتيب الأصناف"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'default' | 'price_asc' | 'price_desc')}
              className="w-full min-h-[48px] pr-10 pl-3.5 rounded-xl bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/10 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-[#C8102E]"
            >
              <option value="default">الترتيب الافتراضي</option>
              {isLoggedIn && <option value="price_asc">السعر: من الأقل إلى الأعلى</option>}
              {isLoggedIn && <option value="price_desc">السعر: من الأعلى إلى الأقل</option>}
            </select>
          </div>
        </div>

        {/* Interactive Brand Segmented Filter */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {BRAND_FILTERS.map((brand) => {
            const active = selectedBrand === brand;
            return (
              <button
                key={brand}
                type="button"
                onClick={() => setSelectedBrand(brand)}
                className={`min-h-[40px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#C8102E] text-white'
                    : 'bg-white dark:bg-[#14161D] text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-white/[0.08] hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                {brand}
              </button>
            );
          })}
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="rounded-2xl bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/[0.08] overflow-hidden animate-pulse"
            >
              <div className="aspect-[4/3] bg-zinc-200 dark:bg-zinc-800" />
              <div className="p-5 space-y-3">
                <div className="h-3 w-1/3 bg-zinc-200 dark:bg-zinc-800 rounded" />
                <div className="h-5 w-4/5 bg-zinc-200 dark:bg-zinc-800 rounded" />
                <div className="h-10 w-full bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="py-16 text-center bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/[0.08] rounded-2xl">
          <p className="font-display text-lg font-bold text-zinc-900 dark:text-white">
            لا توجد أصناف مطابقة لبحثك
          </p>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            جرّب البحث برقم باركود آخر أو إعادة ضبط فلاتر العلامات التجارية.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setSelectedBrand('الكل');
              setSelectedCategory('الكل');
            }}
            className="mt-4 min-h-[44px] px-5 py-2 rounded-xl bg-[#C8102E] text-white text-sm font-bold cursor-pointer"
          >
            إعادة ضبط البحث
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => {
            const added = recentlyAddedId === product.id;
            return (
              <article
                key={product.id}
                className="group bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/[0.08] rounded-2xl overflow-hidden flex flex-col transition-transform duration-150 hover:-translate-y-0.5"
              >
                <button
                  type="button"
                  onClick={() => {
                    setActiveProduct(product);
                    setModalQty(1);
                  }}
                  className="aspect-[4/3] w-full bg-[#101218] overflow-hidden text-right block cursor-pointer"
                >
                  <ResilientImage
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </button>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5 flex-wrap">
                      <span className="font-mono-num font-semibold text-[#C8102E] dark:text-[#E5C17B]">
                        {product.brand}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{product.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num">{product.barcode}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setActiveProduct(product);
                        setModalQty(1);
                      }}
                      className="mt-2 text-right font-display font-bold text-base text-zinc-900 dark:text-white hover:text-[#C8102E] dark:hover:text-[#E5C17B] transition-colors line-clamp-2 cursor-pointer"
                    >
                      {product.name}
                    </button>
                  </div>

                  <div className="pt-3 border-t border-zinc-100 dark:border-white/[0.06] space-y-3">
                    {isLoggedIn ? (
                      <div className="flex items-baseline justify-between gap-2">
                        <div>
                          <span className="font-mono-num text-lg font-bold text-zinc-900 dark:text-white">
                            {product.price.toLocaleString('en-US')}
                          </span>
                          <span className="text-xs text-zinc-500 dark:text-zinc-400 mr-1">
                            ر.س / {product.wholesaleUnit}
                          </span>
                        </div>
                        <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                          متوفر ({product.stockQty})
                        </span>
                      </div>
                    ) : (
                      <div className="text-xs text-zinc-500 dark:text-zinc-400">
                        الأسعار متاحة للعملاء والوكلاء المسجلين فقط
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      {isLoggedIn ? (
                        <button
                          type="button"
                          onClick={() => handleQuickAdd(product, 1)}
                          className={`flex-1 min-h-[44px] px-4 py-2.5 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                            added
                              ? 'bg-emerald-600 text-white'
                              : 'bg-[#C8102E] hover:bg-[#A60D26] text-white'
                          }`}
                        >
                          {added ? (
                            <>
                              <Check className="w-4 h-4" />
                              <span>تمت الإضافة للسلة</span>
                            </>
                          ) : (
                            <>
                              <ShoppingBag className="w-4 h-4" />
                              <span>إضافة إلى السلة</span>
                            </>
                          )}
                        </button>
                      ) : (
                        <a
                          href={`https://wa.me/${waClean}?text=${encodeURIComponent(
                            `السلام عليكم، أستفسر عن الصنف: ${product.name} (باركود: ${product.barcode})`
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-zinc-900 dark:bg-white/[0.08] hover:bg-[#C8102E] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span>استفسار مبيعات</span>
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setActiveProduct(product);
                          setModalQty(1);
                        }}
                        className="min-h-[44px] px-3.5 rounded-xl bg-zinc-100 dark:bg-white/[0.06] hover:bg-zinc-200 dark:hover:bg-white/[0.12] text-zinc-800 dark:text-zinc-200 text-xs font-semibold cursor-pointer whitespace-nowrap"
                      >
                        التفاصيل
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Product Detail Modal */}
      {activeProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setActiveProduct(null)}
        >
          <div
            className="w-full sm:max-w-2xl bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/10 rounded-t-3xl sm:rounded-3xl overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-white/[0.08]">
              <div className="text-xs text-zinc-500 dark:text-zinc-400">
                <span className="font-mono-num font-bold text-[#C8102E] dark:text-[#E5C17B]">
                  {activeProduct.brand}
                </span>
                <span className="mx-1.5">·</span>
                <span className="font-mono-num">{activeProduct.barcode}</span>
              </div>
              <button
                type="button"
                onClick={() => setActiveProduct(null)}
                aria-label="إغلاق تفاصيل الصنف"
                className="min-w-[40px] min-h-[40px] rounded-xl hover:bg-zinc-100 dark:hover:bg-white/[0.08] flex items-center justify-center text-zinc-500 dark:text-zinc-300 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-5">
              <div className="aspect-[16/10] rounded-2xl overflow-hidden bg-[#101218]">
                <ResilientImage
                  src={activeProduct.image}
                  alt={activeProduct.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div>
                <h2 className="font-display text-xl sm:text-2xl font-black text-zinc-900 dark:text-white">
                  {activeProduct.name}
                </h2>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  {activeProduct.description}
                </p>
              </div>

              <div className="pt-4 border-t border-zinc-200 dark:border-white/[0.08]">
                <h3 className="text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-2.5">
                  المواصفات والاعتماد
                </h3>
                <ul className="space-y-1.5 text-sm text-zinc-800 dark:text-zinc-200">
                  {activeProduct.specs.map((s) => (
                    <li key={s}>— {s}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="p-5 border-t border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#101218] flex flex-wrap items-center justify-between gap-4">
              {isLoggedIn ? (
                <>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#14161D]">
                      <button
                        type="button"
                        onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                        aria-label="تقليل الكمية"
                        className="min-w-[44px] min-h-[44px] flex items-center justify-center text-zinc-700 dark:text-zinc-200 cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="font-mono-num w-10 text-center font-bold text-zinc-900 dark:text-white">
                        {modalQty}
                      </span>
                      <button
                        type="button"
                        onClick={() => setModalQty((q) => q + 1)}
                        aria-label="زيادة الكمية"
                        className="min-w-[44px] min-h-[44px] flex items-center justify-center text-zinc-700 dark:text-zinc-200 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="font-mono-num text-lg font-bold text-[#C8102E] dark:text-[#E5C17B]">
                      {(activeProduct.price * modalQty).toLocaleString('en-US')} ر.س
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      handleQuickAdd(activeProduct, modalQty);
                      setActiveProduct(null);
                    }}
                    className="flex-1 sm:flex-none min-h-[48px] px-6 py-3 rounded-xl bg-[#C8102E] hover:bg-[#A60D26] text-white font-display font-bold text-sm cursor-pointer"
                  >
                    إضافة للسلة الآن
                  </button>
                </>
              ) : (
                <div className="w-full flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">
                    لإضافة الأصناف للطلب وعرض أسعار الجملة يرجى تسجيل الدخول.
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveProduct(null);
                      onGoToLogin();
                    }}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#C8102E] text-white font-bold text-sm cursor-pointer"
                  >
                    تسجيل الدخول
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
