import React, { useState } from 'react';
import {
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  Send,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import {
  CartLine,
  CompanyDirectory,
  CustomerOrder,
  CustomerUser,
} from '../types';
import { ResilientImage } from './ResilientImage';

interface CartCheckoutViewProps {
  cart: CartLine[];
  user: CustomerUser;
  directory: CompanyDirectory;
  onUpdateQty: (productId: number, qty: number) => void;
  onRemoveItem: (productId: number) => void;
  onSubmitOrder: (payload: {
    paymentMethod: 'credit' | 'cod' | 'transfer';
    shippingCarrier: string;
    shippingCity: string;
    notes: string;
  }) => CustomerOrder;
  onGoToStore: () => void;
  onGoToOrders: () => void;
}

export function CartCheckoutView({
  cart,
  user,
  directory,
  onUpdateQty,
  onRemoveItem,
  onSubmitOrder,
  onGoToStore,
  onGoToOrders,
}: CartCheckoutViewProps) {
  const [paymentMethod, setPaymentMethod] = useState<'credit' | 'cod' | 'transfer'>('credit');
  const [shippingCity, setShippingCity] = useState(user.city || 'صنعاء');
  const [shippingCarrier, setShippingCarrier] = useState('نقل الوكالة المباشر');
  const [notes, setNotes] = useState('');
  const [submittedOrder, setSubmittedOrder] = useState<CustomerOrder | null>(null);

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const totalPieces = cart.reduce((sum, item) => sum + item.quantity, 0);
  const availableCredit = Math.max(0, user.credit_limit - user.balance);
  const exceedsCredit = paymentMethod === 'credit' && subtotal > availableCredit;

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    const order = onSubmitOrder({
      paymentMethod,
      shippingCarrier,
      shippingCity,
      notes,
    });
    setSubmittedOrder(order);
    setNotes('');
  };

  const waClean = directory.whatsapp.replace(/\D/g, '') || '967783783330';

  if (submittedOrder) {
    const waText = encodeURIComponent(
      `السلام عليكم قسم المبيعات، تم إرسال الطلب الإلكتروني رقم ${submittedOrder.id}\nالعميل: ${user.full_name} (${user.id_code})\nالإجمالي: ${submittedOrder.totalAmount} ${submittedOrder.currency}\nعدد الأصناف: ${submittedOrder.items.length}\nالمدينة: ${submittedOrder.shippingCity} — ${submittedOrder.shippingCarrier}`
    );

    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/[0.08] rounded-3xl p-8 space-y-6">
          <div className="flex items-center gap-3 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="w-8 h-8 shrink-0" />
            <div>
              <h1 className="font-display text-2xl font-black text-zinc-900 dark:text-white">
                تم إرسال طلبك إلى قسم المبيعات بنجاح
              </h1>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
                رقم المرجع:{' '}
                <span className="font-mono-num font-bold text-zinc-900 dark:text-white">
                  {submittedOrder.id}
                </span>
              </p>
            </div>
          </div>

          <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
            تم قيد الطلب في سجل طلباتك وإرسال إشعار تلقائي إلى مسؤول المبيعات ({submittedOrder.salesRep})
            لمراجعته واعتماد التجهيز من المستودع.
          </p>

          <div className="grid sm:grid-cols-3 gap-4 py-4 border-y border-zinc-200 dark:border-white/[0.08] text-sm">
            <div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400">إجمالي الطلب</div>
              <div className="font-mono-num text-lg font-bold text-[#C8102E] dark:text-[#E5C17B] mt-0.5">
                {submittedOrder.totalAmount.toLocaleString('en-US')} {submittedOrder.currency}
              </div>
            </div>
            <div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400">وجهة الشحن</div>
              <div className="font-semibold text-zinc-900 dark:text-white mt-0.5">
                {submittedOrder.shippingCity} · {submittedOrder.shippingCarrier}
              </div>
            </div>
            <div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400">الحالة الحالية</div>
              <div className="font-semibold text-zinc-900 dark:text-white mt-0.5">
                بانتظار اعتماد المبيعات
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onGoToOrders}
              className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-[#C8102E] hover:bg-[#A60D26] text-white font-display font-bold text-sm cursor-pointer"
            >
              متابعة حالة الطلب الآن
            </button>
            <a
              href={`https://wa.me/${waClean}?text=${waText}`}
              target="_blank"
              rel="noreferrer"
              className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>إرسال نسخة للمبيعات عبر واتساب</span>
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      <div className="border-b border-zinc-200 dark:border-white/[0.08] pb-5 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#C8102E] dark:text-[#E5C17B] font-medium">
            إعداد طلبات الجملة <span className="mx-1.5 opacity-50">·</span>{' '}
            <span className="font-mono-num">{totalPieces} قطعة</span>
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white mt-1">
            سلة الشراء وإرسال الطلب للمبيعات
          </h1>
        </div>
        <button
          type="button"
          onClick={onGoToStore}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/10 text-sm font-semibold text-zinc-800 dark:text-zinc-200 hover:border-[#C8102E] cursor-pointer whitespace-nowrap"
        >
          إضافة أصناف أخرى
        </button>
      </div>

      {cart.length === 0 ? (
        <div className="py-20 text-center bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/[0.08] rounded-3xl space-y-4">
          <ShoppingBag className="w-10 h-10 mx-auto text-zinc-400" strokeWidth={1.5} />
          <div>
            <h2 className="font-display text-xl font-bold text-zinc-900 dark:text-white">
              سلة الشراء فارغة حالياً
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              ابدأ بتصفح متجر العميل وأضف الأصناف المطلوبة لتجهيز طلبك وإرساله للمبيعات.
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToStore}
            className="min-h-[48px] px-6 py-3 rounded-xl bg-[#C8102E] hover:bg-[#A60D26] text-white font-display font-bold text-sm cursor-pointer"
          >
            الانتقال إلى متجر العميل
          </button>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Cart Items List */}
          <div className="lg:col-span-7 bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/[0.08] rounded-2xl divide-y divide-zinc-200 dark:divide-white/[0.08]">
            {cart.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4"
              >
                <div className="w-full sm:w-24 aspect-[4/3] rounded-xl overflow-hidden bg-[#101218] shrink-0">
                  <ResilientImage
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">
                    <span className="font-mono-num text-[#C8102E] dark:text-[#E5C17B] font-semibold">
                      {product.brand}
                    </span>
                    <span className="mx-1.5">·</span>
                    <span className="font-mono-num">{product.barcode}</span>
                  </div>
                  <h3 className="font-display font-bold text-sm sm:text-base text-zinc-900 dark:text-white mt-0.5">
                    {product.name}
                  </h3>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 font-mono-num">
                    سعر الوحدة: {product.price.toLocaleString('en-US')} {user.currency}
                  </div>
                </div>

                <div className="flex items-center justify-between sm:flex-col sm:items-end gap-3">
                  <div className="font-mono-num text-base font-bold text-zinc-900 dark:text-white">
                    {(product.price * quantity).toLocaleString('en-US')} {user.currency}
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex items-center rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#0B0C10]">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product.id, quantity - 1)}
                        aria-label="إنقاص الكمية"
                        className="min-w-[38px] min-h-[38px] flex items-center justify-center text-zinc-700 dark:text-zinc-200 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-mono-num w-9 text-center text-sm font-bold text-zinc-900 dark:text-white">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product.id, quantity + 1)}
                        aria-label="زيادة الكمية"
                        className="min-w-[38px] min-h-[38px] flex items-center justify-center text-zinc-700 dark:text-zinc-200 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(product.id)}
                      aria-label={`حذف ${product.name}`}
                      className="min-w-[38px] min-h-[38px] rounded-xl text-zinc-400 hover:text-red-500 hover:bg-red-500/10 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Configuration & Submit to Sales */}
          <form
            onSubmit={handleCheckout}
            className="lg:col-span-5 bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-6 space-y-5"
          >
            <h2 className="font-display text-lg font-extrabold text-zinc-900 dark:text-white pb-3 border-b border-zinc-200 dark:border-white/[0.08]">
              تجهيز وإرسال الطلب إلى المبيعات
            </h2>

            {/* Payment Method */}
            <div>
              <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-2">
                آلية السداد
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'credit', label: 'آجل (على الحساب)' },
                  { id: 'transfer', label: 'حوالة مالية' },
                  { id: 'cod', label: 'نقدي عند الاستلام' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPaymentMethod(opt.id as 'credit' | 'cod' | 'transfer')}
                    className={`min-h-[44px] px-2.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      paymentMethod === opt.id
                        ? 'bg-[#C8102E] text-white border-[#C8102E]'
                        : 'bg-zinc-50 dark:bg-[#0B0C10] text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-white/10'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-1.5">
                  مدينة التسليم
                </label>
                <input
                  type="text"
                  value={shippingCity}
                  onChange={(e) => setShippingCity(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-zinc-50 dark:bg-[#0B0C10] border border-zinc-200 dark:border-white/10 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-[#C8102E]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-1.5">
                  وسيلة / مكتب الشحن
                </label>
                <select
                  value={shippingCarrier}
                  onChange={(e) => setShippingCarrier(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-zinc-50 dark:bg-[#0B0C10] border border-zinc-200 dark:border-white/10 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-[#C8102E]"
                >
                  <option value="نقل الوكالة المباشر">نقل الوكالة المباشر</option>
                  <option value="شركة الرويشان للنقل">شركة الرويشان للنقل</option>
                  <option value="شركة البسيري للشحن">شركة البسيري للشحن</option>
                  <option value="استلام مباشر من المستودع">استلام مباشر من المستودع</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-1.5">
                ملاحظات وتوجيهات لفريق المبيعات والمستودع
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="مثال: تغليف مقوى، أولوية شحن صباحية، أو طلب تسعيرة كميات..."
                className="w-full p-3.5 rounded-xl bg-zinc-50 dark:bg-[#0B0C10] border border-zinc-200 dark:border-white/10 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#C8102E]"
              />
            </div>

            {/* Financial Summary */}
            <div className="pt-4 border-t border-zinc-200 dark:border-white/[0.08] space-y-2 text-sm">
              <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>عدد الأصناف / القطع</span>
                <span className="font-mono-num">
                  {cart.length} أصناف · {totalPieces} قطعة
                </span>
              </div>
              <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>الائتمان المتاح على حسابك</span>
                <span className="font-mono-num font-semibold text-zinc-900 dark:text-zinc-200">
                  {availableCredit.toLocaleString('en-US')} {user.currency}
                </span>
              </div>
              <div className="flex justify-between items-baseline pt-2 border-t border-zinc-100 dark:border-white/[0.06]">
                <span className="font-display font-bold text-zinc-900 dark:text-white">
                  الإجمالي التقديري للطلب
                </span>
                <span className="font-mono-num text-xl font-bold text-[#C8102E] dark:text-[#E5C17B]">
                  {subtotal.toLocaleString('en-US')} {user.currency}
                </span>
              </div>
            </div>

            {exceedsCredit && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-700 dark:text-amber-300">
                تنبيه: قيمة الطلب تتجاوز حد الائتمان المتاح حالياً، وسيُحال للمراجعة المالية قبل
                اعتماد الشحن.
              </div>
            )}

            <button
              type="submit"
              className="w-full min-h-[50px] px-6 py-3.5 rounded-xl bg-[#C8102E] hover:bg-[#A60D26] text-white font-display font-bold text-base inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>إرسال الطلب الآن إلى المبيعات</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
