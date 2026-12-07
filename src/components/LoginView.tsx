import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Phone,
  ShieldCheck,
  Store,
  User,
  UserPlus,
} from 'lucide-react';
import { ASSET_IMAGES, DEMO_CUSTOMER } from '../data/wakalahData';
import { loginToCloud } from '../services/wakalahApi';
import { AppRoute, CustomerUser } from '../types';
import { ResilientImage } from './ResilientImage';

interface LoginViewProps {
  onLoginSuccess: (token: string, user: CustomerUser) => void;
  onNavigate: (route: AppRoute) => void;
}

type AuthPanelMode = 'login' | 'forgot-otp' | 'register-b2b';

export function LoginView({ onLoginSuccess, onNavigate }: LoginViewProps) {
  const [mode, setMode] = useState<AuthPanelMode>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // SMS OTP Recovery state (fixes duplicate modal close + timer cleanup bug from legacy login.php)
  const [otpStep, setOtpStep] = useState<'phone' | 'verify' | 'done'>('phone');
  const [otpPhone, setOtpPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [otpTimer, setOtpTimer] = useState(0);
  const timerRef = useRef<number | null>(null);

  // B2B Registration state
  const [regName, setRegName] = useState('');
  const [regShop, setRegShop] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regCity, setRegCity] = useState('صنعاء');
  const [regSubmitted, setRegSubmitted] = useState(false);

  const stopOtpTimer = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopOtpTimer();
  }, []);

  const startOtpTimer = () => {
    stopOtpTimer();
    setOtpTimer(60);
    timerRef.current = window.setInterval(() => {
      setOtpTimer((prev) => {
        if (prev <= 1) {
          stopOtpTimer();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const closeRecoveryAndReturn = () => {
    stopOtpTimer();
    setOtpStep('phone');
    setOtpCode('');
    setNewPassword('');
    setErrorMsg(null);
    setMode('login');
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setErrorMsg('يرجى إدخال اسم المستخدم أو رقم الهاتف وكلمة المرور');
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    const result = await loginToCloud(username.trim(), password);
    setLoading(false);
    if (result.success && result.token && result.user) {
      onLoginSuccess(result.token, result.user);
    } else {
      setErrorMsg(result.message || 'تعذر تسجيل الدخول');
    }
  };

  const handleDemoLogin = () => {
    setErrorMsg(null);
    onLoginSuccess('demo-session-token-wakalah', DEMO_CUSTOMER);
  };

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = otpPhone.replace(/\D/g, '');
    if (cleaned.length < 9) {
      setErrorMsg('يرجى إدخال رقم هاتف يمني صحيح مكون من 9 أرقام على الأقل');
      return;
    }
    setErrorMsg(null);
    setOtpStep('verify');
    startOtpTimer();
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.trim().length < 4 || newPassword.length < 6) {
      setErrorMsg('أدخل رمز التحقق (4 أرقام على الأقل) وكلمة مرور جديدة من 6 أحرف فأكثر');
      return;
    }
    stopOtpTimer();
    setErrorMsg(null);
    setOtpStep('done');
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regShop.trim() || regPhone.replace(/\D/g, '').length < 9) {
      setErrorMsg('يرجى استكمال اسم التاجر، اسم المعرض، ورقم الهاتف');
      return;
    }
    setErrorMsg(null);
    setRegSubmitted(true);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] grid lg:grid-cols-12 items-stretch">
      {/* Editorial Hero Column (Desktop Right in RTL) */}
      <section className="relative lg:col-span-7 overflow-hidden bg-[#101218] min-h-[280px] lg:min-h-full flex flex-col justify-between p-6 sm:p-10 lg:p-14">
        <ResilientImage
          src={ASSET_IMAGES.hero}
          alt="قطع غيار الدراجات النارية الأصلية — مجموعة الوكالة التجارية"
          className="absolute inset-0 w-full h-full object-cover opacity-50"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#0B0C10] via-[#0B0C10]/65 to-[#28080A]/55"
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="text-sm text-[#E5C17B] font-medium">
            مجموعة الوكالة التجارية <span className="mx-1.5 opacity-50">·</span> صنعاء — الجمهورية اليمنية
          </div>
        </div>

        <div className="relative z-10 my-8 lg:my-0 max-w-xl">
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight tracking-tight">
            بوابة الوكلاء والعملاء لقطع غيار الدراجات النارية
          </h1>
          <p className="mt-4 text-base text-zinc-300 leading-relaxed max-w-lg">
            تصفّح الكتالوج المعتمد لعلاماتنا الحصرية، أدر سلة طلبات الجملة وأرسلها مباشرة إلى قسم
            المبيعات، وتابع حالة الشحن والأرصدة والإشعارات من مكان واحد.
          </p>

          <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { code: 'RAKAN', label: 'فئة النخبة' },
              { code: 'ASEELTOP', label: 'الفئة القياسية' },
              { code: 'GLMOD', label: 'الفئة المتوازنة' },
              { code: 'BRAVORA', label: 'الفئة الاقتصادية' },
            ].map((b) => (
              <div key={b.code}>
                <div className="font-mono-num text-sm font-bold text-white tracking-wide">
                  {b.code}
                </div>
                <div className="text-xs text-zinc-400 mt-0.5">{b.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Direct Guest Access to the 3 External Pages */}
        <div className="relative z-10 pt-4">
          <p className="text-xs text-zinc-400 mb-3">التصفح الخارجي بدون تسجيل دخول</p>
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => onNavigate('open-store')}
              className="min-h-[48px] flex items-center justify-center gap-2 px-3 py-3 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/10 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Store className="w-4 h-4 text-[#E5C17B] shrink-0" />
              <span>المتجر المفتوح</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('profile-public')}
              className="min-h-[48px] flex items-center justify-center gap-2 px-3 py-3 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/10 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Building2 className="w-4 h-4 text-[#E5C17B] shrink-0" />
              <span>الملف التعريفي</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('magazine')}
              className="min-h-[48px] flex items-center justify-center gap-2 px-3 py-3 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/10 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4 text-[#E5C17B] shrink-0" />
              <span>المجلة</span>
            </button>
          </div>
        </div>
      </section>

      {/* Authentication Panel Column (Desktop Left in RTL) */}
      <section className="lg:col-span-5 flex items-center justify-center p-6 sm:p-10 lg:p-12 bg-[#F8F7F5] dark:bg-[#0B0C10]">
        <div className="w-full max-w-md">
          {mode === 'login' && (
            <div>
              <div className="mb-8">
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white">
                  تسجيل الدخول إلى حسابك
                </h2>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                  استخدم اسم المستخدم، رقم الهاتف، البريد الإلكتروني، أو رقم المعرف التجاري.
                </p>
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="login-identifier"
                    className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
                  >
                    اسم المستخدم أو رقم الهاتف أو المعرف
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-zinc-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="login-identifier"
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="مثال: 777450120 أو AW-7741"
                      className="w-full min-h-[48px] pr-10 pl-4 rounded-xl bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#C8102E] transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="login-password"
                      className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                    >
                      كلمة المرور
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setErrorMsg(null);
                        setMode('forgot-otp');
                      }}
                      className="text-xs font-medium text-[#C8102E] dark:text-[#F05252] hover:underline"
                    >
                      نسيت كلمة المرور؟
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-zinc-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full min-h-[48px] pr-10 pl-12 rounded-xl bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#C8102E] transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                      className="absolute left-1.5 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] flex items-center justify-center text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/25 text-red-700 dark:text-red-300 text-sm"
                  >
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full min-h-[48px] px-6 py-3 rounded-xl bg-[#C8102E] hover:bg-[#A60D26] disabled:opacity-60 text-white font-display font-bold text-base transition-colors cursor-pointer"
                >
                  {loading ? 'جارٍ التحقق من الحساب السحابي...' : 'دخول إلى بوابة العميل'}
                </button>
              </form>

              <div className="my-6 flex items-center gap-3 text-xs text-zinc-400">
                <span className="h-px flex-1 bg-zinc-200 dark:bg-white/10" />
                <span>أو اختبر كامل المنظومة الآن</span>
                <span className="h-px flex-1 bg-zinc-200 dark:bg-white/10" />
              </div>

              <button
                type="button"
                onClick={handleDemoLogin}
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-white dark:bg-[#14161D] hover:bg-zinc-100 dark:hover:bg-[#1C1F2A] border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-[#C9A255]" />
                <span>تجربة فورية بحساب وكيل معتمد (مؤسسة النجم)</span>
              </button>

              <div className="mt-6 pt-5 border-t border-zinc-200 dark:border-white/10 flex items-center justify-between text-sm">
                <span className="text-zinc-600 dark:text-zinc-400">تاجر جملة جديد؟</span>
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setRegSubmitted(false);
                    setMode('register-b2b');
                  }}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#C8102E] dark:text-[#E5C17B] hover:underline"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>طلب فتح حساب تجاري B2B</span>
                </button>
              </div>
            </div>
          )}

          {mode === 'forgot-otp' && (
            <div>
              <button
                type="button"
                onClick={closeRecoveryAndReturn}
                className="inline-flex items-center gap-1.5 text-sm text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white mb-6 min-h-[44px]"
              >
                <ArrowRight className="w-4 h-4" />
                <span>العودة إلى تسجيل الدخول</span>
              </button>

              <h2 className="font-display text-2xl font-extrabold text-zinc-900 dark:text-white">
                استعادة كلمة المرور عبر SMS
              </h2>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                أدخل رقم هاتفك المسجل لدى مجموعة الوكالة لاستلام رمز التحقق وتعيين كلمة مرور جديدة.
              </p>

              {otpStep === 'phone' && (
                <form onSubmit={handleSendOtp} className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="otp-phone"
                      className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
                    >
                      رقم الهاتف المسجل
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-zinc-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="otp-phone"
                        type="tel"
                        value={otpPhone}
                        onChange={(e) => setOtpPhone(e.target.value)}
                        placeholder="77XXXXXXX"
                        className="w-full min-h-[48px] pr-10 pl-4 rounded-xl bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white font-mono-num focus:outline-none focus:border-[#C8102E]"
                      />
                    </div>
                  </div>
                  {errorMsg && <p className="text-sm text-red-500">{errorMsg}</p>}
                  <button
                    type="submit"
                    className="w-full min-h-[48px] rounded-xl bg-[#C8102E] hover:bg-[#A60D26] text-white font-bold transition-colors"
                  >
                    إرسال رمز التحقق OTP
                  </button>
                </form>
              )}

              {otpStep === 'verify' && (
                <form onSubmit={handleVerifyOtp} className="mt-6 space-y-4">
                  <div className="p-3.5 rounded-xl bg-zinc-100 dark:bg-[#14161D] border border-zinc-200 dark:border-white/10 text-xs text-zinc-600 dark:text-zinc-300">
                    تم إرسال رمز التحقق إلى الرقم <span className="font-mono-num font-bold">{otpPhone}</span>
                    {otpTimer > 0 ? (
                      <span className="mr-2 text-[#C9A255] font-mono-num">
                        · إعادة الإرسال خلال {otpTimer} ث
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={startOtpTimer}
                        className="mr-2 text-[#C8102E] underline font-semibold"
                      >
                        إعادة إرسال الرمز
                      </button>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="otp-code"
                      className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
                    >
                      رمز التحقق (OTP)
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-zinc-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="otp-code"
                        type="text"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder="أدخل الرمز المرسل (مثال: 4829)"
                        className="w-full min-h-[48px] pr-10 pl-4 rounded-xl bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white font-mono-num focus:outline-none focus:border-[#C8102E]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="otp-new-pwd"
                      className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
                    >
                      كلمة المرور الجديدة
                    </label>
                    <input
                      id="otp-new-pwd"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="6 أحرف على الأقل"
                      className="w-full min-h-[48px] px-4 rounded-xl bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white focus:outline-none focus:border-[#C8102E]"
                    />
                  </div>

                  {errorMsg && <p className="text-sm text-red-500">{errorMsg}</p>}

                  <button
                    type="submit"
                    className="w-full min-h-[48px] rounded-xl bg-[#C8102E] hover:bg-[#A60D26] text-white font-bold transition-colors"
                  >
                    تأكيد وتحديث كلمة المرور
                  </button>
                </form>
              )}

              {otpStep === 'done' && (
                <div className="mt-6 p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 space-y-4">
                  <div className="flex items-center gap-2.5 text-emerald-700 dark:text-emerald-300 font-bold">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>تم تحديث كلمة المرور بنجاح</span>
                  </div>
                  <p className="text-sm text-zinc-600 dark:text-zinc-300">
                    يمكنك الآن العودة لتسجيل الدخول باستخدام كلمة المرور الجديدة.
                  </p>
                  <button
                    type="button"
                    onClick={closeRecoveryAndReturn}
                    className="w-full min-h-[44px] rounded-xl bg-[#C8102E] text-white font-bold text-sm"
                  >
                    العودة لتسجيل الدخول
                  </button>
                </div>
              )}
            </div>
          )}

          {mode === 'register-b2b' && (
            <div>
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setMode('login');
                }}
                className="inline-flex items-center gap-1.5 text-sm text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white mb-6 min-h-[44px]"
              >
                <ArrowRight className="w-4 h-4" />
                <span>العودة إلى تسجيل الدخول</span>
              </button>

              <h2 className="font-display text-2xl font-extrabold text-zinc-900 dark:text-white">
                طلب تسجيل حساب تجاري (B2B)
              </h2>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                سجّل بيانات معرضك لتفعيل أسعار الجملة والطلب الإلكتروني بعد مراجعة إدارة المبيعات.
              </p>

              {!regSubmitted ? (
                <form onSubmit={handleRegisterSubmit} className="mt-6 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                      الاسم الكامل للتاجر
                    </label>
                    <input
                      type="text"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="الاسم الثلاثي"
                      className="w-full min-h-[48px] px-4 rounded-xl bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white focus:outline-none focus:border-[#C8102E]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                      اسم المعرض أو المؤسسة التجارية
                    </label>
                    <input
                      type="text"
                      value={regShop}
                      onChange={(e) => setRegShop(e.target.value)}
                      placeholder="مثال: مركز الأمان لقطع غيار الدراجات"
                      className="w-full min-h-[48px] px-4 rounded-xl bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white focus:outline-none focus:border-[#C8102E]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                        رقم الواتساب / الهاتف
                      </label>
                      <input
                        type="tel"
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        placeholder="77XXXXXXX"
                        className="w-full min-h-[48px] px-3.5 rounded-xl bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white font-mono-num focus:outline-none focus:border-[#C8102E]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                        المدينة / المحافظة
                      </label>
                      <select
                        value={regCity}
                        onChange={(e) => setRegCity(e.target.value)}
                        className="w-full min-h-[48px] px-3.5 rounded-xl bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white focus:outline-none focus:border-[#C8102E]"
                      >
                        <option value="صنعاء">صنعاء</option>
                        <option value="عدن">عدن</option>
                        <option value="تعز">تعز</option>
                        <option value="إب">إب</option>
                        <option value="الحديدة">الحديدة</option>
                        <option value="حضرموت">حضرموت</option>
                        <option value="ذمار">ذمار</option>
                        <option value="عمران">عمران</option>
                      </select>
                    </div>
                  </div>
                  {errorMsg && <p className="text-sm text-red-500">{errorMsg}</p>}
                  <button
                    type="submit"
                    className="w-full min-h-[48px] rounded-xl bg-[#C8102E] hover:bg-[#A60D26] text-white font-bold transition-colors"
                  >
                    إرسال طلب فتح الحساب التجاري
                  </button>
                </form>
              ) : (
                <div className="mt-6 p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 space-y-4">
                  <div className="flex items-center gap-2.5 text-emerald-700 dark:text-emerald-300 font-bold">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>تم استلام طلب فتح الحساب التجاري</span>
                  </div>
                  <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                    شكراً {regName}. تم تحويل طلب <span className="font-bold">{regShop}</span> ({regCity}) إلى
                    إدارة العلاقات والمبيعات، وسيتم التواصل معك على الرقم{' '}
                    <span className="font-mono-num font-bold">{regPhone}</span> لتفعيل الحساب.
                  </p>
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className="w-full min-h-[44px] rounded-xl bg-[#C8102E] text-white font-bold text-sm"
                  >
                    العودة لشاشة الدخول
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
