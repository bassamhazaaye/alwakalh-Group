import { useState } from 'react';
import {
  ArrowUpLeft,
  Check,
  ChevronDown,
  ChevronUp,
  MessageSquarePlus,
  PackageCheck,
  Send,
} from 'lucide-react';
import { CustomerOrder, OrderStage } from '../types';

interface OrdersViewProps {
  orders: CustomerOrder[];
  onAdvanceOrderStage: (orderId: string) => void;
  onSendOrderFollowUp: (orderId: string, message: string) => void;
  onGoToStore: () => void;
}

const STAGES: { key: OrderStage; label: string }[] = [
  { key: 'submitted', label: 'تقديم الطلب' },
  { key: 'sales_approved', label: 'اعتماد المبيعات' },
  { key: 'finance_verified', label: 'المراجعة المالية' },
  { key: 'warehouse_packing', label: 'تجهيز المستودع' },
  { key: 'shipped', label: 'تم الشحن' },
  { key: 'delivered', label: 'تم التسليم' },
];

const PAYMENT_LABEL: Record<CustomerOrder['paymentMethod'], string> = {
  credit: 'آجل على الحساب',
  transfer: 'حوالة مالية',
  cod: 'نقدي عند الاستلام',
};

export function OrdersView({
  orders,
  onAdvanceOrderStage,
  onSendOrderFollowUp,
  onGoToStore,
}: OrdersViewProps) {
  const [filter, setFilter] = useState<'all' | 'active' | 'delivered'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(orders[0]?.id ?? null);
  const [followUpText, setFollowUpText] = useState<Record<string, string>>({});
  const [sentFeedbackId, setSentFeedbackId] = useState<string | null>(null);

  const filtered = orders.filter((o) => {
    if (filter === 'active') return o.stage !== 'delivered';
    if (filter === 'delivered') return o.stage === 'delivered';
    return true;
  });

  const handleFollowUp = (orderId: string) => {
    const msg = (followUpText[orderId] || '').trim();
    if (!msg) return;
    onSendOrderFollowUp(orderId, msg);
    setFollowUpText((prev) => ({ ...prev, [orderId]: '' }));
    setSentFeedbackId(orderId);
    window.setTimeout(() => setSentFeedbackId(null), 2200);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200 dark:border-white/[0.08] pb-5">
        <div>
          <p className="text-xs text-[#C8102E] dark:text-[#E5C17B] font-medium">
            دورة الاعتماد والشحن المباشر <span className="mx-1.5 opacity-50">·</span>{' '}
            <span className="font-mono-num">{orders.length} طلبات</span>
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white mt-1">
            متابعة طلبات المبيعات
          </h1>
        </div>

        {/* Interactive Filter Tabs */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-200/70 dark:bg-[#14161D] border border-zinc-200 dark:border-white/[0.08]">
          {[
            { id: 'all', label: `الكل (${orders.length})` },
            {
              id: 'active',
              label: `قيد التنفيذ (${orders.filter((o) => o.stage !== 'delivered').length})`,
            },
            {
              id: 'delivered',
              label: `مكتملة (${orders.filter((o) => o.stage === 'delivered').length})`,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as 'all' | 'active' | 'delivered')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                filter === tab.id
                  ? 'bg-white dark:bg-[#C8102E] text-zinc-900 dark:text-white shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-16 text-center bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/[0.08] rounded-2xl space-y-3">
          <PackageCheck className="w-9 h-9 mx-auto text-zinc-400" strokeWidth={1.5} />
          <p className="font-display text-lg font-bold text-zinc-900 dark:text-white">
            لا توجد طلبات ضمن هذا التصنيف
          </p>
          <button
            type="button"
            onClick={onGoToStore}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#C8102E] text-white text-sm font-bold cursor-pointer"
          >
            إنشاء طلب جديد من المتجر
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => {
            const stageIdx = STAGES.findIndex((s) => s.key === order.stage);
            const currentStageLabel = STAGES[stageIdx]?.label || order.stage;
            const isExpanded = expandedId === order.id;

            return (
              <div
                key={order.id}
                className="bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/[0.08] rounded-2xl overflow-hidden"
              >
                {/* Order Summary Row */}
                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : order.id)}
                  className="w-full p-5 text-right flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-zinc-50/70 dark:hover:bg-white/[0.02] transition-colors cursor-pointer"
                >
                  <div className="space-y-1">
                    <div className="flex items-center flex-wrap gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                      <span className="font-mono-num font-bold text-zinc-900 dark:text-white text-sm">
                        {order.id}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num">{order.createdAt}</span>
                      <span aria-hidden="true">·</span>
                      <span>{PAYMENT_LABEL[order.paymentMethod]}</span>
                      <span aria-hidden="true">·</span>
                      <span>{order.shippingCity}</span>
                    </div>
                    <div className="text-sm text-zinc-700 dark:text-zinc-300">
                      {order.lastUpdate}
                    </div>
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-5 shrink-0">
                    <div className="text-left">
                      <div className="font-mono-num text-lg font-bold text-[#C8102E] dark:text-[#E5C17B]">
                        {order.totalAmount.toLocaleString('en-US')} {order.currency}
                      </div>
                      <div className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                        الحالة: {currentStageLabel}
                      </div>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="w-5 h-5 text-zinc-400" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-zinc-400" />
                    )}
                  </div>
                </button>

                {/* Expanded Timeline, Items & Sales Follow-up */}
                {isExpanded && (
                  <div className="px-5 pb-6 pt-4 border-t border-zinc-200 dark:border-white/[0.08] space-y-6">
                    {/* 6-Stage Approval Stepper */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-xs font-bold text-zinc-500 dark:text-zinc-400">
                          مسار اعتماد وتنفيذ الطلب
                        </h3>
                        {order.stage !== 'delivered' && (
                          <button
                            type="button"
                            onClick={() => onAdvanceOrderStage(order.id)}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C8102E] dark:text-[#E5C17B] hover:underline cursor-pointer"
                          >
                            <span>محاكاة انتقال المرحلة التالية (للتجربة)</span>
                            <ArrowUpLeft className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                        {STAGES.map((st, idx) => {
                          const completed = idx <= stageIdx;
                          const isCurrent = idx === stageIdx;
                          return (
                            <div
                              key={st.key}
                              className={`p-3 rounded-xl border text-xs ${
                                isCurrent
                                  ? 'bg-[#C8102E]/10 border-[#C8102E] text-[#C8102E] dark:text-[#F05252] font-bold'
                                  : completed
                                  ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-300 font-medium'
                                  : 'bg-zinc-50 dark:bg-[#0B0C10] border-zinc-200 dark:border-white/[0.06] text-zinc-400'
                              }`}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-mono-num">0{idx + 1}</span>
                                {completed && <Check className="w-3.5 h-3.5" />}
                              </div>
                              <div>{st.label}</div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Itemized Table */}
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-right border-collapse">
                        <thead>
                          <tr className="border-b border-zinc-200 dark:border-white/[0.08] text-xs text-zinc-500 dark:text-zinc-400">
                            <th className="py-2.5 pl-4 font-semibold">الصنف</th>
                            <th className="py-2.5 px-3 font-semibold">الباركود</th>
                            <th className="py-2.5 px-3 font-semibold">الكمية</th>
                            <th className="py-2.5 px-3 font-semibold">سعر الوحدة</th>
                            <th className="py-2.5 pr-3 font-semibold text-left">الإجمالي</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100 dark:divide-white/[0.06]">
                          {order.items.map((item) => (
                            <tr key={`${order.id}-${item.productId}`}>
                              <td className="py-3 pl-4 font-medium text-zinc-900 dark:text-zinc-100">
                                {item.name}
                                <span className="block text-xs text-zinc-500 dark:text-zinc-400 font-mono-num">
                                  {item.brand}
                                </span>
                              </td>
                              <td className="py-3 px-3 font-mono-num text-zinc-600 dark:text-zinc-400">
                                {item.barcode}
                              </td>
                              <td className="py-3 px-3 font-mono-num font-semibold text-zinc-900 dark:text-white">
                                {item.quantity}
                              </td>
                              <td className="py-3 px-3 font-mono-num text-zinc-600 dark:text-zinc-300">
                                {item.unitPrice.toLocaleString('en-US')}
                              </td>
                              <td className="py-3 pr-3 font-mono-num font-bold text-zinc-900 dark:text-white text-left">
                                {item.lineTotal.toLocaleString('en-US')} {order.currency}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Direct Customer-to-Sales Notification Form for this Order */}
                    <div className="pt-4 border-t border-zinc-200 dark:border-white/[0.08] flex flex-col sm:flex-row gap-3">
                      <div className="flex-1 relative">
                        <MessageSquarePlus className="w-4 h-4 text-zinc-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={followUpText[order.id] || ''}
                          onChange={(e) =>
                            setFollowUpText((prev) => ({ ...prev, [order.id]: e.target.value }))
                          }
                          placeholder={`أرسل استفساراً أو إشعاراً للمبيعات بخصوص الطلب ${order.id}...`}
                          className="w-full min-h-[44px] pr-10 pl-4 rounded-xl bg-zinc-50 dark:bg-[#0B0C10] border border-zinc-200 dark:border-white/10 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-[#C8102E]"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleFollowUp(order.id)}
                        className="min-h-[44px] px-5 py-2.5 rounded-xl bg-zinc-900 dark:bg-white/[0.1] hover:bg-[#C8102E] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Send className="w-4 h-4" />
                        <span>
                          {sentFeedbackId === order.id ? 'تم إرسال الإشعار!' : 'إرسال للمبيعات'}
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
