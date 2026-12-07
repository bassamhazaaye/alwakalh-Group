import React, { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Bell,
  CheckCheck,
  Send,
} from 'lucide-react';
import { AppNotification, CustomerOrder } from '../types';

interface NotificationsViewProps {
  notifications: AppNotification[];
  orders: CustomerOrder[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onSendNotification: (payload: {
    department: AppNotification['department'];
    title: string;
    body: string;
    orderRef?: string;
  }) => void;
}

export function NotificationsView({
  notifications,
  orders,
  onMarkRead,
  onMarkAllRead,
  onSendNotification,
}: NotificationsViewProps) {
  const [filter, setFilter] = useState<'all' | 'incoming' | 'outgoing'>('all');
  const [department, setDepartment] = useState<AppNotification['department']>('المبيعات');
  const [orderRef, setOrderRef] = useState('');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [sentSuccess, setSentSuccess] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filtered = notifications.filter((n) => {
    if (filter === 'incoming') return n.direction === 'incoming';
    if (filter === 'outgoing') return n.direction === 'outgoing';
    return true;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    onSendNotification({
      department,
      title: title.trim(),
      body: body.trim(),
      orderRef: orderRef || undefined,
    });
    setTitle('');
    setBody('');
    setOrderRef('');
    setSentSuccess(true);
    window.setTimeout(() => setSentSuccess(false), 2500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200 dark:border-white/[0.08] pb-5">
        <div>
          <p className="text-xs text-[#C8102E] dark:text-[#E5C17B] font-medium">
            التواصل المباشر من وإلى العميل <span className="mx-1.5 opacity-50">·</span>{' '}
            <span className="font-mono-num">{unreadCount} غير مقروء</span>
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white mt-1">
            مركز الإشعارات والتنبيهات
          </h1>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/10 text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100 inline-flex items-center gap-2 hover:border-[#C8102E] cursor-pointer whitespace-nowrap"
          >
            <CheckCheck className="w-4 h-4 text-emerald-500" />
            <span>تحديد الكل كمقروء</span>
          </button>
        )}
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Notifications Feed */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-200/70 dark:bg-[#14161D] border border-zinc-200 dark:border-white/[0.08] w-fit">
            {(
              [
                { id: 'all', label: `الكل (${notifications.length})` },
                {
                  id: 'incoming',
                  label: `واردة من الوكالة (${
                    notifications.filter((n) => n.direction === 'incoming').length
                  })`,
                },
                {
                  id: 'outgoing',
                  label: `صادرة منك (${
                    notifications.filter((n) => n.direction === 'outgoing').length
                  })`,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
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

          {filtered.length === 0 ? (
            <div className="py-14 text-center bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/[0.08] rounded-2xl">
              <Bell className="w-8 h-8 mx-auto text-zinc-400 mb-2" strokeWidth={1.5} />
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                لا توجد إشعارات ضمن هذا التبويب حالياً.
              </p>
            </div>
          ) : (
            <div className="bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/[0.08] rounded-2xl divide-y divide-zinc-200 dark:divide-white/[0.08]">
              {filtered.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => !notif.read && onMarkRead(notif.id)}
                  className={`p-5 transition-colors ${
                    !notif.read
                      ? 'bg-[#C8102E]/[0.04] dark:bg-[#C8102E]/[0.08] cursor-pointer'
                      : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 flex-wrap">
                      {notif.direction === 'incoming' ? (
                        <ArrowDownLeft className="w-4 h-4 text-[#C8102E] dark:text-[#E5C17B] shrink-0" />
                      ) : (
                        <ArrowUpRight className="w-4 h-4 text-emerald-500 shrink-0" />
                      )}
                      <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                        {notif.direction === 'incoming'
                          ? `وارد من ${notif.department}`
                          : `مُرسل إلى ${notif.department}`}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{notif.timestamp}</span>
                      {notif.orderRef && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-num font-bold text-[#C8102E] dark:text-[#E5C17B]">
                            {notif.orderRef}
                          </span>
                        </>
                      )}
                    </div>

                    {!notif.read && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onMarkRead(notif.id);
                        }}
                        className="text-xs font-bold text-[#C8102E] dark:text-[#E5C17B] whitespace-nowrap hover:underline cursor-pointer"
                      >
                        جديد · قراءة
                      </button>
                    )}
                  </div>

                  <h3 className="font-display font-bold text-base text-zinc-900 dark:text-white mt-2">
                    {notif.title}
                  </h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-300 mt-1.5 leading-relaxed">
                    {notif.body}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Compose Outgoing Notification to Sales / Finance / Warehouse */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-6 space-y-4"
        >
          <div className="pb-3 border-b border-zinc-200 dark:border-white/[0.08]">
            <h2 className="font-display text-lg font-extrabold text-zinc-900 dark:text-white">
              إرسال إشعار جديد إلى الإدارة
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              يصل إشعارك مباشرة إلى القسم المختص ويصلك الرد والتأكيد في هذه الصفحة.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-1.5">
                القسم المستلم
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value as AppNotification['department'])}
                className="w-full min-h-[44px] px-3 rounded-xl bg-zinc-50 dark:bg-[#0B0C10] border border-zinc-200 dark:border-white/10 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-[#C8102E]"
              >
                <option value="المبيعات">قسم المبيعات</option>
                <option value="المالية">قسم المالية والحسابات</option>
                <option value="المستودع">المستودع والشحن</option>
                <option value="الإدارة العامة">الإدارة العامة</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-1.5">
                ربط برقم طلب (اختياري)
              </label>
              <select
                value={orderRef}
                onChange={(e) => setOrderRef(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl bg-zinc-50 dark:bg-[#0B0C10] border border-zinc-200 dark:border-white/10 text-sm text-zinc-900 dark:text-white font-mono-num focus:outline-none focus:border-[#C8102E]"
              >
                <option value="">بدون ربط بطلب</option>
                {orders.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.id}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-1.5">
              عنوان الإشعار
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: استفسار عن موعد شحن الطلبية أو طلب تسعيرة خاصة"
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-zinc-50 dark:bg-[#0B0C10] border border-zinc-200 dark:border-white/10 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-[#C8102E]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-1.5">
              نص الرسالة
            </label>
            <textarea
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="اكتب تفاصيل طلبك أو استفسارك بوضوح..."
              className="w-full p-3.5 rounded-xl bg-zinc-50 dark:bg-[#0B0C10] border border-zinc-200 dark:border-white/10 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-[#C8102E]"
            />
          </div>

          {sentSuccess && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs font-bold text-emerald-700 dark:text-emerald-300">
              تم إرسال إشعارك إلى قسم {department} بنجاح ووصل تأكيد الاستلام.
            </div>
          )}

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-xl bg-[#C8102E] hover:bg-[#A60D26] text-white font-display font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>إرسال الإشعار الآن</span>
          </button>
        </form>
      </div>
    </div>
  );
}
