import { useState } from 'react';
import {
  Check,
  Copy,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Shield,
  Store,
  Truck,
} from 'lucide-react';
import { ASSET_IMAGES, BRAND_TIERS } from '../data/wakalahData';
import { AppRoute, CompanyDirectory } from '../types';
import { ResilientImage } from './ResilientImage';

interface PublicProfileViewProps {
  directory: CompanyDirectory;
  onNavigate: (route: AppRoute) => void;
  isLoggedIn: boolean;
}

export function PublicProfileView({
  directory,
  onNavigate,
  isLoggedIn,
}: PublicProfileViewProps) {
  const [copiedPhone, setCopiedPhone] = useState<string | null>(null);

  const handleCopy = (phone: string) => {
    navigator.clipboard?.writeText(phone);
    setCopiedPhone(phone);
    window.setTimeout(() => setCopiedPhone(null), 1800);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-14">
      {/* Split Hero Profile */}
      <section className="grid lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-6 sm:p-10">
          <div>
            <p className="text-sm font-medium text-[#C8102E] dark:text-[#E5C17B]">
              الملف التعريفي الرسمي <span className="mx-1.5 opacity-50">·</span> الجمهورية اليمنية
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-black text-zinc-900 dark:text-white mt-3 leading-tight">
              {directory.name}
            </h1>
            <p className="mt-4 text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
              معايير دقيقة وريادة مستحقة في استيراد وتصنيع وتوزيع قطع غيار الدراجات النارية عبر
              شبكة واسعة من الوكلاء ومراكز الجملة في عموم المحافظات، مع ضمان التوفر المستمر وسرعة
              الشحن.
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-zinc-200 dark:border-white/[0.08] flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate(isLoggedIn ? 'customer-store' : 'open-store')}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-[#C8102E] hover:bg-[#A60D26] text-white font-display font-bold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Store className="w-4 h-4" />
              <span>{isLoggedIn ? 'تصفح متجر العميل' : 'تصفح المتجر المفتوح'}</span>
            </button>
            <a
              href={`https://wa.me/${directory.whatsapp.replace(/\D/g, '')}`}
              target="_blank"
              rel="noreferrer"
              className="min-h-[48px] px-6 py-3 rounded-xl bg-zinc-100 dark:bg-white/[0.06] hover:bg-zinc-200 dark:hover:bg-white/[0.1] text-zinc-900 dark:text-white font-semibold text-sm inline-flex items-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-emerald-500" />
              <span>تواصل مباشر عبر واتساب</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-6 relative rounded-2xl overflow-hidden min-h-[280px] border border-zinc-200 dark:border-white/[0.08]">
          <ResilientImage
            src={ASSET_IMAGES.hero}
            alt="مستودع ومعرض مجموعة الوكالة التجارية لقطع غيار الدراجات النارية"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent flex items-end p-6 sm:p-8">
            <div className="grid grid-cols-3 gap-6 w-full text-white">
              <div>
                <div className="font-mono-num text-2xl font-bold text-[#E5C17B]">4</div>
                <div className="text-xs text-zinc-300 mt-0.5">علامات تجارية حصرية</div>
              </div>
              <div>
                <div className="font-mono-num text-2xl font-bold text-[#E5C17B]">+1,200</div>
                <div className="text-xs text-zinc-300 mt-0.5">صنف معتمد بالمستودعات</div>
              </div>
              <div>
                <div className="font-mono-num text-2xl font-bold text-[#E5C17B]">24h</div>
                <div className="text-xs text-zinc-300 mt-0.5">تجهيز وشحن طلبات الجملة</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Four Exclusive Brands */}
      <section>
        <div className="mb-6">
          <h2 className="font-display text-2xl font-extrabold text-zinc-900 dark:text-white">
            العلامات التجارية المعتمدة للمجموعة
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
            أربع فئات جودة مدروسة تغطي احتياجات الوكلاء والورش من فئة النخبة حتى الفئة الاقتصادية.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {BRAND_TIERS.map((brand, idx) => (
            <div
              key={brand.code}
              className="bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-6 flex flex-col justify-between"
            >
              <div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                  0{idx + 1}. {brand.tier}
                </div>
                <div className="mt-2 flex items-baseline justify-between gap-2">
                  <h3 className="font-mono-num text-xl font-bold text-[#C8102E] dark:text-[#F05252]">
                    {brand.code}
                  </h3>
                  <span className="font-display font-bold text-zinc-900 dark:text-white">
                    {brand.nameAr}
                  </span>
                </div>
                <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  {brand.tagline}
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-zinc-100 dark:border-white/[0.06] text-xs text-zinc-500 dark:text-zinc-400">
                {brand.origin}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Official Contact Directory */}
      <section className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-zinc-900 dark:text-white">
              أرقام التواصل والإدارات المعتمدة
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
              اتصال مباشر أو مراسلة فورية عبر واتساب مع فرق المبيعات والإدارة والعلاقات.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            {directory.contacts.map((group) => (
              <div
                key={group.dept}
                className="bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-5"
              >
                <h3 className="font-display font-bold text-base text-zinc-900 dark:text-white pb-3 border-b border-zinc-100 dark:border-white/[0.06]">
                  {group.dept}
                </h3>
                <div className="mt-3 divide-y divide-zinc-100 dark:divide-white/[0.06]">
                  {group.phones.map((phone) => (
                    <div
                      key={phone}
                      className="py-2.5 flex items-center justify-between gap-2"
                    >
                      <span
                        dir="ltr"
                        className="font-mono-num text-sm font-semibold text-zinc-800 dark:text-zinc-200"
                      >
                        +{phone}
                      </span>
                      <div className="flex items-center gap-1">
                        <a
                          href={`tel:+${phone}`}
                          aria-label={`اتصال على ${phone}`}
                          className="min-w-[36px] min-h-[36px] rounded-lg hover:bg-zinc-100 dark:hover:bg-white/[0.08] flex items-center justify-center text-[#C9A255]"
                        >
                          <Phone className="w-4 h-4" />
                        </a>
                        <a
                          href={`https://wa.me/${phone}`}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`واتساب ${phone}`}
                          className="min-w-[36px] min-h-[36px] rounded-lg hover:bg-zinc-100 dark:hover:bg-white/[0.08] flex items-center justify-center text-emerald-500"
                        >
                          <MessageCircle className="w-4 h-4" />
                        </a>
                        <button
                          type="button"
                          onClick={() => handleCopy(phone)}
                          aria-label={`نسخ الرقم ${phone}`}
                          className="min-w-[36px] min-h-[36px] rounded-lg hover:bg-zinc-100 dark:hover:bg-white/[0.08] flex items-center justify-center text-zinc-500 dark:text-zinc-400"
                        >
                          {copiedPhone === phone ? (
                            <Check className="w-4 h-4 text-emerald-500" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Location & Operations Card */}
        <div className="lg:col-span-4 bg-white dark:bg-[#14161D] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-6 space-y-5">
          <h3 className="font-display font-bold text-lg text-zinc-900 dark:text-white">
            المركز الرئيسي والخدمات اللوجستية
          </h3>

          <div className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#C8102E] mt-1 shrink-0" />
              <div>
                <div className="text-zinc-500 dark:text-zinc-400 text-xs">العنوان</div>
                <div className="text-zinc-900 dark:text-zinc-100 font-medium mt-0.5">
                  {directory.address}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#C8102E] mt-1 shrink-0" />
              <div>
                <div className="text-zinc-500 dark:text-zinc-400 text-xs">البريد الرسمي</div>
                <a
                  href={`mailto:${directory.email}`}
                  className="font-mono-num text-zinc-900 dark:text-zinc-100 hover:text-[#C8102E] mt-0.5 block"
                >
                  {directory.email}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Globe className="w-4 h-4 text-[#C8102E] mt-1 shrink-0" />
              <div>
                <div className="text-zinc-500 dark:text-zinc-400 text-xs">البوابة السحابية</div>
                <a
                  href={directory.website}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono-num text-zinc-900 dark:text-zinc-100 hover:text-[#C8102E] mt-0.5 block"
                >
                  alwakalh-group.com
                </a>
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-100 dark:border-white/[0.06] space-y-2.5 text-xs text-zinc-600 dark:text-zinc-400">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#C9A255] shrink-0" />
                <span>جميع المستندات والفواتير موثّقة بالتوقيع الرقمي</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#C9A255] shrink-0" />
                <span>شحن يومي مباشر إلى كافة محافظات الجمهورية</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
