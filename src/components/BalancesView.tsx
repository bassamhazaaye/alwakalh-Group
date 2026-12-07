import React, { useState } from 'react';
import { CheckCircle2, Download, Send } from 'lucide-react';
import { CustomerUser, DebtInstallment, LedgerEntry } from '../types';

interface BalancesViewProps {
  user: CustomerUser;
  ledger: LedgerEntry[];
  installments: DebtInstallment[];
  onSubmitPaymentTransfer: (payload: {
    amount: number;
    transferRef: string;
    exchangeCompany: string;
  }) => void;
}

const TYPE_LABELS: Record<LedgerEntry['type'], string> = {
  invoice: 'فاتورة مبيعات',
  receipt: 'سند قبض',
  credit_note: 'إشعار دائن',
};

const INSTALLMENT_STATUS: Record<DebtInstallment['status'], string> = {
  paid: 'مسدد بالكامل',
  due_soon: 'يستحق قريباً',
  upcoming: 'قسط قادم',
};

export function BalancesView({
  user,
  ledger,
  installments,
  onSubmitPaymentTransfer,
}: BalancesViewProps) {
  const [filterType, setFilterType] = useState<'all' | LedgerEntry['type']>('all');
  const [amount, setAmount] = useState('');
  const [transferRef, setTransferRef] = useState('');
  const [exchangeCompany, setExchangeCompany] = useState('شركة الكريمي للصرافة');
  const [paymentSubmitted, setPaymentSubmitted] = useState(false);

  const availableCredit = Math.max(0, user.credit_limit - user.balance);
  const totalPaid = ledger.reduce((sum, entry) => sum + entry.credit, 0);

  const filteredLedger =
    filterType === 'all' ? ledger : ledger.filter((entry) => entry.type === filterType);

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amount);
    if (!numeric || numeric <= 0 || !transferRef.trim()) return;
    onSubmitPaymentTransfer({
      amount: numeric,
      transferRef: transferRef.trim(),
      exchangeCompany,
    });
    setAmount('');
    setTransferRef('');
    setPaymentSubmitted(true);
    window.setTimeout(() => setPaymentSubmitted(false), 3000);
  };

  const handleExportCsv = () => {
    const header = ['التاريخ', 'المرجع', 'النوع', 'البيان', 'مدين', 'دائن', 'الرصيد'];
    const rows = filteredLedger.map((r) => [
      r.date,
      r.reference,
      TYPE_LABELS[r.type],
      `"${r.description.replace(/"/g, '""')}"`,
      r.debit,
      r.credit,
      r.runningBalance,
    ]);
    const csv = '\uFEFF' + [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `statement-${user.id_code}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200 dark:border-white/[0.08] pb-5">
        <div>
          <p className="text-xs text-[#C8102E] dark:text-[#E5C17B] font-medium">
            الحساب المالي للعميل <span className="mx-1.5 opacity-50">·</span>{' '}
            <span className="font-mono-num">{user.id_code}</span>
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white mt-1">
            الأرصدة وكشف الحساب التفصيلي
          </h1>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/10 text-sm font-semibold text-zinc-900 dark:text-zinc-100 inline-flex items-center gap-2 hover:border-[#C9A255] transition-colors whitespace-nowrap cursor-pointer"
        >
          <Download className="w-4 h-4 text-[#C9A255]" />
          <span>تصدير كشف الحساب CSV</span>
        </button>
      </div>

      {/* 4-Column KPI Row */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-5">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">الرصيد الحالي المستحق</div>
          <div className="font-mono-num text-2xl font-bold text-[#C8102E] dark:text-[#F05252] mt-2">
            {user.balance.toLocaleString('en-US')} {user.currency}
          </div>
          <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            رصيد مدين على الحساب التجاري
          </div>
        </div>

        <div className="bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-5">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">حد الائتمان المعتمد</div>
          <div className="font-mono-num text-2xl font-bold text-zinc-900 dark:text-white mt-2">
            {user.credit_limit.toLocaleString('en-US')} {user.currency}
          </div>
          <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">سقف السحب الآجل الشهري</div>
        </div>

        <div className="bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-5">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">الائتمان المتاح للطلب</div>
          <div className="font-mono-num text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-2">
            {availableCredit.toLocaleString('en-US')} {user.currency}
          </div>
          <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">جاهز للطلب الفوري</div>
        </div>

        <div className="bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-5">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">إجمالي السداد والخصومات</div>
          <div className="font-mono-num text-2xl font-bold text-[#C9A255] mt-2">
            {totalPaid.toLocaleString('en-US')} {user.currency}
          </div>
          <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            ضمن الفترة المالية الحالية
          </div>
        </div>
      </div>

      {/* Main Content Split: Ledger + Transfer Notice / Installments */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Financial Ledger Table */}
        <div className="lg:col-span-8 bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/[0.08] rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-zinc-200 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-extrabold text-zinc-900 dark:text-white">
              حركات كشف الحساب
            </h2>

            <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-[#0B0C10]">
              {(
                [
                  { id: 'all', label: 'الكل' },
                  { id: 'invoice', label: 'فواتير' },
                  { id: 'receipt', label: 'سندات قبض' },
                  { id: 'credit_note', label: 'إشعارات دائنة' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterType(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    filterType === tab.id
                      ? 'bg-white dark:bg-[#C8102E] text-zinc-900 dark:text-white shadow-sm'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-white/[0.08] text-xs text-zinc-500 dark:text-zinc-400">
                  <th className="py-3 px-4 font-semibold">التاريخ والمرجع</th>
                  <th className="py-3 px-4 font-semibold">البيان</th>
                  <th className="py-3 px-3 font-semibold">مدين</th>
                  <th className="py-3 px-3 font-semibold">دائن</th>
                  <th className="py-3 px-4 font-semibold text-left">الرصيد</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-white/[0.06]">
                {filteredLedger.map((entry) => (
                  <tr
                    key={entry.id}
                    className="hover:bg-zinc-50 dark:hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-mono-num text-xs font-bold text-zinc-900 dark:text-white">
                        {entry.reference}
                      </div>
                      <div className="font-mono-num text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                        {entry.date} · {TYPE_LABELS[entry.type]}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-zinc-700 dark:text-zinc-300">
                      {entry.description}
                    </td>
                    <td className="py-3.5 px-3 font-mono-num text-zinc-900 dark:text-zinc-100">
                      {entry.debit > 0 ? entry.debit.toLocaleString('en-US') : '—'}
                    </td>
                    <td className="py-3.5 px-3 font-mono-num text-emerald-600 dark:text-emerald-400 font-semibold">
                      {entry.credit > 0 ? entry.credit.toLocaleString('en-US') : '—'}
                    </td>
                    <td className="py-3.5 px-4 font-mono-num font-bold text-zinc-900 dark:text-white text-left whitespace-nowrap">
                      {entry.runningBalance.toLocaleString('en-US')} {user.currency}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Installments & Submit Transfer Notice */}
        <div className="lg:col-span-4 space-y-6">
          {/* Debt Schedule */}
          <div className="bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-5 space-y-4">
            <h2 className="font-display text-base font-extrabold text-zinc-900 dark:text-white pb-3 border-b border-zinc-200 dark:border-white/[0.08]">
              جدولة الأقساط والدفعات
            </h2>
            <div className="divide-y divide-zinc-100 dark:divide-white/[0.06]">
              {installments.map((inst) => (
                <div key={inst.id} className="py-3 flex items-center justify-between gap-2 text-sm">
                  <div>
                    <div className="font-mono-num font-bold text-zinc-900 dark:text-white">
                      {inst.amount.toLocaleString('en-US')} {user.currency}
                    </div>
                    <div className="font-mono-num text-xs text-zinc-500 dark:text-zinc-400">
                      تاريخ الاستحقاق: {inst.dueDate}
                    </div>
                  </div>
                  <span
                    className={`text-xs font-bold ${
                      inst.status === 'paid'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : inst.status === 'due_soon'
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    {INSTALLMENT_STATUS[inst.status]}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Submit Payment Transfer Notice to Finance */}
          <form
            onSubmit={handlePaymentSubmit}
            className="bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-5 space-y-4"
          >
            <h2 className="font-display text-base font-extrabold text-zinc-900 dark:text-white pb-3 border-b border-zinc-200 dark:border-white/[0.08]">
              تأكيد حوالة سداد للمالية
            </h2>

            <div>
              <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-1.5">
                المبلغ المحوّل ({user.currency})
              </label>
              <input
                type="number"
                min={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="مثال: 5000"
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-zinc-50 dark:bg-[#0B0C10] border border-zinc-200 dark:border-white/10 text-sm text-zinc-900 dark:text-white font-mono-num focus:outline-none focus:border-[#C8102E]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-1.5">
                شركة الصرافة / البنك
              </label>
              <select
                value={exchangeCompany}
                onChange={(e) => setExchangeCompany(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-zinc-50 dark:bg-[#0B0C10] border border-zinc-200 dark:border-white/10 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-[#C8102E]"
              >
                <option value="شركة الكريمي للصرافة">شركة الكريمي للصرافة</option>
                <option value="شركة النجم للصرافة">شركة النجم للصرافة</option>
                <option value="بنك التضامن الإسلامي">بنك التضامن الإسلامي</option>
                <option value="تسليم نقدي في الخزينة">تسليم نقدي في الخزينة</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-1.5">
                رقم الحوالة / المرجع
              </label>
              <input
                type="text"
                value={transferRef}
                onChange={(e) => setTransferRef(e.target.value)}
                placeholder="مثال: KRM-882941"
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-zinc-50 dark:bg-[#0B0C10] border border-zinc-200 dark:border-white/10 text-sm text-zinc-900 dark:text-white font-mono-num focus:outline-none focus:border-[#C8102E]"
              />
            </div>

            {paymentSubmitted && (
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>تم تسجيل إشعار السداد وتحديث كشف الحساب وإبلاغ المالية</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full min-h-[46px] rounded-xl bg-[#C8102E] hover:bg-[#A60D26] text-white font-display font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>إرسال إشعار السداد للمالية</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
