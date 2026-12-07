import React, { useState } from 'react';
import {
  CheckCircle2,
  LogOut,
  Moon,
  Save,
  Shield,
  Sun,
  UserCheck,
} from 'lucide-react';
import { CustomerUser } from '../types';

interface AccountProfileViewProps {
  user: CustomerUser;
  isDark: boolean;
  onToggleTheme: () => void;
  onUpdateProfile: (updates: Partial<CustomerUser>) => void;
  onLogout: () => void;
}

export function AccountProfileView({
  user,
  isDark,
  onToggleTheme,
  onUpdateProfile,
  onLogout,
}: AccountProfileViewProps) {
  const [fullName, setFullName] = useState(user.full_name);
  const [city, setCity] = useState(user.city);
  const [address, setAddress] = useState(user.address);
  const [whatsapp, setWhatsapp] = useState(user.whatsapp);
  const [email, setEmail] = useState(user.email);
  const [savedNotice, setSavedNotice] = useState(false);

  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [pwdMessage, setPwdMessage] = useState<string | null>(null);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      full_name: fullName.trim() || user.full_name,
      city: city.trim(),
      address: address.trim(),
      whatsapp: whatsapp.trim(),
      email: email.trim(),
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPwd || newPwd.length < 6) {
      setPwdMessage('يرجى إدخال كلمة المرور الحالية وكلمة مرور جديدة من 6 أحرف على الأقل.');
      return;
    }
    setCurrentPwd('');
    setNewPwd('');
    setPwdMessage('تم تحديث كلمة المرور بنجاح.');
    window.setTimeout(() => setPwdMessage(null), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200 dark:border-white/[0.08] pb-5">
        <div>
          <p className="text-xs text-[#C8102E] dark:text-[#E5C17B] font-medium">
            {user.role_name} <span className="mx-1.5 opacity-50">·</span>{' '}
            <span className="font-mono-num">{user.id_code}</span>
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white mt-1">
            الصفحة الشخصية وإعدادات الحساب
          </h1>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 text-red-600 dark:text-red-400 text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>تسجيل الخروج</span>
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Identity Summary & Appearance */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-6 space-y-5">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#C8102E] text-white font-display font-black text-xl flex items-center justify-center shrink-0">
                {user.full_name.slice(0, 1)}
              </div>
              <div className="min-w-0">
                <h2 className="font-display font-extrabold text-lg text-zinc-900 dark:text-white truncate">
                  {user.full_name}
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                  {user.shop_name}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-200 dark:border-white/[0.08] space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-zinc-500 dark:text-zinc-400">رقم المعرف</span>
                <span className="font-mono-num font-bold text-zinc-900 dark:text-white">
                  {user.id_code}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500 dark:text-zinc-400">اسم المستخدم</span>
                <span className="font-mono-num text-zinc-900 dark:text-zinc-200">
                  {user.username}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500 dark:text-zinc-400">نوع الحساب</span>
                <span className="font-semibold text-[#C8102E] dark:text-[#E5C17B]">
                  {user.role_name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500 dark:text-zinc-400">الهاتف الأساسي</span>
                <span className="font-mono-num text-zinc-900 dark:text-zinc-200">
                  {user.phone}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-6 space-y-4">
            <h3 className="font-display font-bold text-base text-zinc-900 dark:text-white">
              مظهر التطبيق
            </h3>
            <button
              type="button"
              onClick={onToggleTheme}
              className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-zinc-100 dark:bg-[#0B0C10] border border-zinc-200 dark:border-white/10 text-sm font-semibold text-zinc-900 dark:text-white flex items-center justify-between cursor-pointer"
            >
              <span>{isDark ? 'الوضع الداكن الملكي (مفعّل)' : 'الوضع النهاري الواضح (مفعّل)'}</span>
              {isDark ? (
                <Moon className="w-4 h-4 text-[#E5C17B]" />
              ) : (
                <Sun className="w-4 h-4 text-[#C8102E]" />
              )}
            </button>
          </div>
        </div>

        {/* Editable Contact Form & Security */}
        <div className="lg:col-span-8 space-y-6">
          <form
            onSubmit={handleSaveProfile}
            className="bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-6 space-y-5"
          >
            <div className="flex items-center gap-2 pb-3 border-b border-zinc-200 dark:border-white/[0.08]">
              <UserCheck className="w-5 h-5 text-[#C8102E]" />
              <h2 className="font-display text-lg font-extrabold text-zinc-900 dark:text-white">
                بيانات التواصل والشحن المعتمدة
              </h2>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-1.5">
                  الاسم التجاري / العميل
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 rounded-xl bg-zinc-50 dark:bg-[#0B0C10] border border-zinc-200 dark:border-white/10 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-[#C8102E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-1.5">
                  المدينة / المحافظة
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 rounded-xl bg-zinc-50 dark:bg-[#0B0C10] border border-zinc-200 dark:border-white/10 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-[#C8102E]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-1.5">
                  العنوان التفصيلي للمعرض
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 rounded-xl bg-zinc-50 dark:bg-[#0B0C10] border border-zinc-200 dark:border-white/10 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-[#C8102E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-1.5">
                  رقم الواتساب لإشعارات الطلبات
                </label>
                <input
                  type="tel"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 rounded-xl bg-zinc-50 dark:bg-[#0B0C10] border border-zinc-200 dark:border-white/10 text-sm text-zinc-900 dark:text-white font-mono-num focus:outline-none focus:border-[#C8102E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-1.5">
                  البريد الإلكتروني
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 rounded-xl bg-zinc-50 dark:bg-[#0B0C10] border border-zinc-200 dark:border-white/10 text-sm text-zinc-900 dark:text-white font-mono-num focus:outline-none focus:border-[#C8102E]"
                />
              </div>
            </div>

            {savedNotice && (
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                <span>تم حفظ تحديثات الملف الشخصي بنجاح</span>
              </div>
            )}

            <button
              type="submit"
              className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#C8102E] hover:bg-[#A60D26] text-white font-display font-bold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>حفظ التعديلات</span>
            </button>
          </form>

          {/* Security Password Change */}
          <form
            onSubmit={handlePasswordChange}
            className="bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-center gap-2 pb-3 border-b border-zinc-200 dark:border-white/[0.08]">
              <Shield className="w-5 h-5 text-[#C9A255]" />
              <h2 className="font-display text-lg font-extrabold text-zinc-900 dark:text-white">
                الأمان وتغيير كلمة المرور
              </h2>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-1.5">
                  كلمة المرور الحالية
                </label>
                <input
                  type="password"
                  value={currentPwd}
                  onChange={(e) => setCurrentPwd(e.target.value)}
                  placeholder="••••••••"
                  className="w-full min-h-[46px] px-3.5 rounded-xl bg-zinc-50 dark:bg-[#0B0C10] border border-zinc-200 dark:border-white/10 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-[#C8102E]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-1.5">
                  كلمة المرور الجديدة
                </label>
                <input
                  type="password"
                  value={newPwd}
                  onChange={(e) => setNewPwd(e.target.value)}
                  placeholder="6 أحرف على الأقل"
                  className="w-full min-h-[46px] px-3.5 rounded-xl bg-zinc-50 dark:bg-[#0B0C10] border border-zinc-200 dark:border-white/10 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-[#C8102E]"
                />
              </div>
            </div>

            {pwdMessage && (
              <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">{pwdMessage}</p>
            )}

            <button
              type="submit"
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-zinc-900 dark:bg-white/[0.1] hover:bg-[#C8102E] text-white text-sm font-bold transition-colors cursor-pointer"
            >
              تحديث كلمة المرور
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
