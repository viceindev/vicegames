import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  KeyRound,
  Lock,
  Mail,
  PackageCheck,
  ShieldCheck,
  User,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { VICE_CAMPAIGN_BANNER_ART } from '../components/home/ViceComicArtwork';
import { Breadcrumb, Button } from '../components/ui';
import { useTheme } from '../context/ThemeContext';
import { useTranslation, type ViceDictionary } from '../i18n';
import { Link } from '../router';

type AuthTab = 'login' | 'register' | 'recovery';

interface AuthErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateAuthForm(
  tab: AuthTab,
  values: { name: string; email: string; password: string; confirmPassword: string },
  validationDict: ViceDictionary['validation'],
): AuthErrors {
  const errors: AuthErrors = {};

  if (!values.email.trim()) {
    errors.email = validationDict.emailRequired;
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = validationDict.emailInvalid;
  }

  if (tab === 'register') {
    if (!values.name.trim() || values.name.trim().length < 2) {
      errors.name = validationDict.nameMinLength;
    }
    if (!values.password) {
      errors.password = validationDict.passwordRequired;
    } else if (values.password.length < 8) {
      errors.password = validationDict.passwordMinLength;
    }
    if (values.confirmPassword !== values.password) {
      errors.confirmPassword = validationDict.passwordsMismatch;
    }
  }

  if (tab === 'login') {
    if (!values.password) {
      errors.password = validationDict.passwordRequired;
    } else if (values.password.length < 6) {
      errors.password = validationDict.passwordTooShort;
    }
  }

  return errors;
}

export function AccountPage() {
  const { effectiveReducedMotion } = useTheme();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<AuthTab>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [feedbackTab, setFeedbackTab] = useState<AuthTab | null>(null);

  useEffect(() => {
    document.title = t.account.documentTitle;
  }, [t.account.documentTitle]);

  const errors = useMemo(
    () =>
      validateAuthForm(
        activeTab,
        { name, email, password, confirmPassword },
        t.validation,
      ),
    [activeTab, confirmPassword, email, name, password, t.validation],
  );

  const switchTab = (tab: AuthTab) => {
    setActiveTab(tab);
    setTouched({});
    setFeedbackTab(null);
  };

  const handleBlur = (field: keyof AuthErrors) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const validation = validateAuthForm(
      activeTab,
      { name, email, password, confirmPassword },
      t.validation,
    );

    setTouched({
      name: true,
      email: true,
      password: true,
      confirmPassword: true,
    });

    if (Object.keys(validation).length > 0) {
      setFeedbackTab(null);
      return;
    }

    // Seguridad: nunca simulamos sesiones falsas ni guardamos credenciales en localStorage.
    setFeedbackTab(activeTab);
  };

  const feedbackMessage =
    feedbackTab === 'login'
      ? t.account.feedbackLogin
      : feedbackTab === 'register'
        ? t.account.feedbackRegister
        : feedbackTab === 'recovery'
          ? t.account.feedbackRecovery
          : null;

  return (
    <div className="bg-[var(--vice-bg)] pb-20 text-[var(--vice-text)]">
      <div className="mx-auto max-w-[1280px] px-4 pt-8 sm:px-6 lg:px-8">
        <Breadcrumb
          items={[
            { label: t.navigation.home, to: '/' },
            { label: t.navigation.account },
          ]}
          className="mb-6"
        />

        {/* Layout dividido atmosférico: izquierda narrativa + seguimiento / derecha acceso limpio */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Panel izquierdo: atmósfera ilustrada VICE + seguimiento en 3 estados */}
          <section
            aria-labelledby="account-heading"
            className="vice-surface-navy relative flex flex-col justify-between overflow-hidden rounded-[24px] border border-[var(--vice-border)] bg-[#0E1428] p-6 text-[#F4F2FA] shadow-[var(--vice-shadow-lg)] sm:p-8 lg:col-span-6 lg:p-10"
          >
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <img
                src={VICE_CAMPAIGN_BANNER_ART}
                alt=""
                decoding="sync"
                className="h-full w-full object-cover object-right opacity-[0.22]"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(155deg, rgba(10, 14, 28, 0.94) 10%, rgba(18, 22, 48, 0.86) 58%, rgba(28, 18, 56, 0.95) 100%)',
                }}
              />
            </div>

            <div className="relative z-10 space-y-6">
              <div className="space-y-3">
                <h1
                  id="account-heading"
                  className="vice-font-comic text-[2.45rem] text-[#F4F2FA] sm:text-[3.1rem]"
                >
                  {t.account.heading}
                </h1>
                <p className="max-w-lg text-sm leading-relaxed text-[#C6C9DE]">
                  {t.account.intro}
                </p>
                <p className="inline-flex items-center gap-2 pt-1 text-xs font-semibold text-[#9BA6C4]">
                  <PackageCheck className="h-4 w-4 text-[#2FD4E0]" aria-hidden="true" />
                  <span>{t.account.eyebrow}</span>
                </p>
              </div>

              <ol className="space-y-3">
                {t.account.orderPillars.map((item) => (
                  <li
                    key={item.code}
                    className="flex items-start gap-3.5 rounded-[14px] border border-[rgba(244,242,250,0.12)] bg-[rgba(10,14,28,0.68)] p-4 backdrop-blur-sm"
                  >
                    <span className="vice-tabular inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-[#F7C948] text-xs font-extrabold text-[#141B34]">
                      {item.code}
                    </span>
                    <div className="space-y-0.5">
                      <h2 className="text-sm font-extrabold text-[#F4F2FA]">{item.title}</h2>
                      <p className="text-xs leading-relaxed text-[#C6C9DE]">{item.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="relative z-10 mt-8 flex flex-col gap-3 border-t border-[rgba(244,242,250,0.14)] pt-6 text-xs text-[#C6C9DE]">
              <div className="flex items-start gap-2.5">
                <KeyRound
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#B89CE8]"
                  aria-hidden="true"
                />
                <p>
                  <strong className="text-[#F4F2FA]">{t.account.protectedCodesLead}</strong>{' '}
                  {t.account.protectedCodesBody}
                </p>
              </div>
              <div className="flex items-center gap-2 font-bold text-[#F7C948]">
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t.account.neverAskPassword}</span>
              </div>
            </div>
          </section>

          {/* Panel derecho: formulario limpio sin accesos externos ni sesiones simuladas */}
          <section
            aria-label={t.account.formSectionAria}
            className="vice-panel-elevated flex flex-col justify-between rounded-[24px] p-6 sm:p-8 lg:col-span-6 lg:p-10"
          >
            <div className="space-y-6">
              {/* Banner operativo claro */}
              <div
                role="note"
                className="flex items-start gap-2.5 rounded-[12px] border border-[var(--vice-border)] bg-[var(--vice-sky-tint)] px-4 py-3 text-xs leading-relaxed text-[var(--vice-text-soft)]"
              >
                <Info
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--vice-text-accent-sky)]"
                  aria-hidden="true"
                />
                <p>
                  <strong className="text-[var(--vice-text)]">
                    {t.account.accessNotEnabledLead}
                  </strong>{' '}
                  {t.account.accessNotEnabledBody}
                </p>
              </div>

              {/* Pestañas con indicador animado */}
              <div
                role="tablist"
                aria-label={t.account.tabsAria}
                className="grid grid-cols-3 gap-1 rounded-[14px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] p-1.5"
              >
                {(
                  [
                    { id: 'login', label: t.account.tabLogin },
                    { id: 'register', label: t.account.tabRegister },
                    { id: 'recovery', label: t.account.tabRecovery },
                  ] as const
                ).map((tab) => {
                  const selected = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => switchTab(tab.id)}
                      className={`relative z-10 cursor-pointer rounded-[10px] px-2.5 py-2.5 text-xs font-extrabold transition-colors sm:text-sm ${
                        selected
                          ? 'text-[var(--vice-control-active-text)]'
                          : 'text-[var(--vice-text-soft)] hover:text-[var(--vice-text)]'
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="vice-account-tab"
                          aria-hidden="true"
                          transition={
                            effectiveReducedMotion
                              ? { duration: 0.01 }
                              : { type: 'spring', stiffness: 420, damping: 34 }
                          }
                          className="absolute inset-0 -z-10 rounded-[10px] bg-[var(--vice-control-active-bg)] shadow-[var(--vice-shadow-xs)]"
                        />
                      )}
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {activeTab === 'register' && (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="auth-name"
                      className="block text-xs font-bold uppercase tracking-[0.07em] text-[var(--vice-text-soft)]"
                    >
                      {t.account.nameLabel}
                    </label>
                    <div className="relative">
                      <User
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--vice-text-muted)]"
                        aria-hidden="true"
                      />
                      <input
                        id="auth-name"
                        type="text"
                        autoComplete="name"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          setFeedbackTab(null);
                        }}
                        onBlur={() => handleBlur('name')}
                        aria-invalid={Boolean(touched.name && errors.name)}
                        aria-describedby={touched.name && errors.name ? 'auth-name-error' : undefined}
                        placeholder={t.account.namePlaceholder}
                        className="vice-input pl-10"
                      />
                    </div>
                    {touched.name && errors.name && (
                      <p
                        id="auth-name-error"
                        role="alert"
                        className="flex items-center gap-1.5 text-xs font-bold text-[var(--vice-error)]"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.name}</span>
                      </p>
                    )}
                  </div>
                )}

                <div className="space-y-1.5">
                  <label
                    htmlFor="auth-email"
                    className="block text-xs font-bold uppercase tracking-[0.07em] text-[var(--vice-text-soft)]"
                  >
                    {t.account.emailLabel}
                  </label>
                  <div className="relative">
                    <Mail
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--vice-text-muted)]"
                      aria-hidden="true"
                    />
                    <input
                      id="auth-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setFeedbackTab(null);
                      }}
                      onBlur={() => handleBlur('email')}
                      aria-invalid={Boolean(touched.email && errors.email)}
                      aria-describedby={touched.email && errors.email ? 'auth-email-error' : undefined}
                      placeholder={t.account.emailPlaceholder}
                      className="vice-input pl-10"
                    />
                  </div>
                  {touched.email && errors.email && (
                    <p
                      id="auth-email-error"
                      role="alert"
                      className="flex items-center gap-1.5 text-xs font-bold text-[var(--vice-error)]"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.email}</span>
                    </p>
                  )}
                </div>

                {activeTab !== 'recovery' && (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="auth-password"
                      className="block text-xs font-bold uppercase tracking-[0.07em] text-[var(--vice-text-soft)]"
                    >
                      {t.account.passwordLabel}
                    </label>
                    <div className="relative">
                      <Lock
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--vice-text-muted)]"
                        aria-hidden="true"
                      />
                      <input
                        id="auth-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={
                          activeTab === 'login' ? 'current-password' : 'new-password'
                        }
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setFeedbackTab(null);
                        }}
                        onBlur={() => handleBlur('password')}
                        aria-invalid={Boolean(touched.password && errors.password)}
                        aria-describedby={
                          touched.password && errors.password ? 'auth-password-error' : undefined
                        }
                        placeholder={
                          activeTab === 'register'
                            ? t.account.passwordPlaceholderRegister
                            : t.account.passwordPlaceholderLogin
                        }
                        className="vice-input pl-10 pr-11"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword ? t.account.hidePasswordAria : t.account.showPasswordAria
                        }
                        className="absolute right-2.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[8px] text-[var(--vice-text-muted)] hover:bg-[var(--vice-surface-subtle)] hover:text-[var(--vice-text)]"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                    {touched.password && errors.password && (
                      <p
                        id="auth-password-error"
                        role="alert"
                        className="flex items-center gap-1.5 text-xs font-bold text-[var(--vice-error)]"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.password}</span>
                      </p>
                    )}
                  </div>
                )}

                {activeTab === 'register' && (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="auth-confirm-password"
                      className="block text-xs font-bold uppercase tracking-[0.07em] text-[var(--vice-text-soft)]"
                    >
                      {t.account.confirmPasswordLabel}
                    </label>
                    <div className="relative">
                      <Lock
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--vice-text-muted)]"
                        aria-hidden="true"
                      />
                      <input
                        id="auth-confirm-password"
                        type={showConfirmPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => {
                          setConfirmPassword(e.target.value);
                          setFeedbackTab(null);
                        }}
                        onBlur={() => handleBlur('confirmPassword')}
                        aria-invalid={Boolean(
                          touched.confirmPassword && errors.confirmPassword,
                        )}
                        aria-describedby={
                          touched.confirmPassword && errors.confirmPassword
                            ? 'auth-confirm-error'
                            : undefined
                        }
                        placeholder={t.account.confirmPasswordPlaceholder}
                        className="vice-input pl-10 pr-11"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        aria-label={
                          showConfirmPassword
                            ? t.account.hideConfirmAria
                            : t.account.showConfirmAria
                        }
                        className="absolute right-2.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[8px] text-[var(--vice-text-muted)] hover:bg-[var(--vice-surface-subtle)] hover:text-[var(--vice-text)]"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                    {touched.confirmPassword && errors.confirmPassword && (
                      <p
                        id="auth-confirm-error"
                        role="alert"
                        className="flex items-center gap-1.5 text-xs font-bold text-[var(--vice-error)]"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.confirmPassword}</span>
                      </p>
                    )}
                  </div>
                )}

                <Button type="submit" variant="yellow" size="lg" fullWidth>
                  {activeTab === 'login'
                    ? t.account.submitLogin
                    : activeTab === 'register'
                      ? t.account.submitRegister
                      : t.account.submitRecovery}
                </Button>
              </form>

              {feedbackMessage && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 rounded-[14px] border border-[rgba(52,211,153,0.32)] bg-[var(--vice-success-tint)] p-4 text-xs font-semibold leading-relaxed text-[var(--vice-text)]"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--vice-success)]"
                    aria-hidden="true"
                  />
                  <p>{feedbackMessage}</p>
                </div>
              )}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--vice-border-subtle)] pt-5 text-xs text-[var(--vice-text-muted)]">
              <span>{t.account.helpPrompt}</span>
              <Link
                to="/ayuda"
                className="font-bold text-[var(--vice-text-accent-cyan)] underline-offset-4 hover:underline"
              >
                {t.account.helpLink}
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
