'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Onest } from 'next/font/google';
import {
  ArrowRight,
  BarChart3,
  Check,
  ChevronDown,
  CalendarCheck,
  Eye,
  EyeOff,
  Globe2,
  GraduationCap,
  Instagram,
  Layers,
  Phone,
  Send,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../ui/Toast/Toast';
import { useLanguage, Language } from '../../hooks/useLanguage';
import { LANDING_TEXT } from './landingText';
import { Scene } from './Scene';
import styles from './LandingPage.module.css';

// Served from our own domain; Cyrillic is downloaded only when Russian is on the screen
const font = Onest({ subsets: ['latin'], display: 'swap' });

interface LandingPageProps {
  initialLoginOpen?: boolean;
}

const FEATURE_ICONS = [Users, Layers, CalendarCheck, Wallet, BarChart3, Sparkles, GraduationCap, Globe2];

const TELEGRAM_URL = 'https://t.me/Olimjon_Otabekovich';
const INSTAGRAM_URL = 'https://instagram.com/murtazoyev0limjon';
const PHONE_TEL = 'tel:+998885790309';
const PHONE_TEXT = '+998 88 579 03 09';

const SKIES = ['morning', 'day', 'evening', 'night'] as const;

/** Picks the sky by the visitor's clock before the first paint, so the colours never jump. */
const SKY_SCRIPT =
  "(function(){var h=new Date().getHours();document.documentElement.setAttribute('data-sky',h<5||h>19?'night':h<10?'morning':h<17?'day':'evening')})()";

export const LandingPage: React.FC<LandingPageProps> = ({ initialLoginOpen = false }) => {
  const router = useRouter();
  const { loginWithCredentials, isAuthenticated, user } = useAuth();
  const { success, error, info } = useToast();
  const { lang, setLang } = useLanguage();
  const tx = LANDING_TEXT[lang as keyof typeof LANDING_TEXT] || LANDING_TEXT.uz;

  const [loginInput, setLoginInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const loginRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Same rule as SKY_SCRIPT: inline scripts do not run when the page is opened by in-app navigation
    const h = new Date().getHours();
    document.documentElement.setAttribute('data-sky', h < 5 || h > 19 ? 'night' : h < 10 ? 'morning' : h < 17 ? 'day' : 'evening');

    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (initialLoginOpen) loginRef.current?.focus();
  }, [initialLoginOpen]);

  const goDashboard = () => router.push(user?.role === 'TEACHER' ? '/teacher' : '/dashboard');

  const focusLogin = () => {
    document.getElementById('kirish')?.scrollIntoView({ block: 'center' });
    loginRef.current?.focus({ preventScroll: true });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginInput || !passwordInput) {
      error(tx.form.enter);
      return;
    }
    setIsLoading(true);
    try {
      const loggedUser = await loginWithCredentials(loginInput, passwordInput);
      success(tx.form.ok);
      router.push(loggedUser?.role === 'TEACHER' ? '/teacher' : '/dashboard');
    } catch (err: any) {
      if (!err.response) error(tx.form.noServer);
      else if (err.response.status === 401) error(tx.form.wrong);
      else error(err.response.data?.message || tx.form.failed);
    } finally {
      setIsLoading(false);
    }
  };

  const NAV = [
    { id: 'imkoniyatlar', label: tx.nav.features },
    { id: 'rollar', label: tx.nav.roles },
    { id: 'boshlash', label: tx.nav.how },
    { id: 'savollar', label: tx.nav.faq },
    { id: 'aloqa', label: tx.nav.contact },
  ];

  return (
    <div className={`${styles.page} ${font.className}`}>
      <script dangerouslySetInnerHTML={{ __html: SKY_SCRIPT }} />

      <header className={`${styles.nav} ${scrolled ? styles.navScrolled : ''}`}>
        <div className={styles.navInner}>
          <a className={styles.brand} href="#yuqori">
            <img src="/crm-logo-small.png" alt="" width={40} height={40} />
            EDU CRM
          </a>

          <nav className={styles.navLinks}>
            {NAV.map((n) => (
              <a key={n.id} href={`#${n.id}`}>{n.label}</a>
            ))}
          </nav>

          <div className={styles.navRight}>
            <div className={styles.langSwitch}>
              {(['uz', 'en', 'ru'] as Language[]).map((l) => (
                <button key={l} type="button" onClick={() => setLang(l)} aria-pressed={lang === l}>
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
            <button type="button" className={styles.navCta} onClick={isAuthenticated ? goDashboard : focusLogin}>
              {isAuthenticated ? tx.nav.open : tx.nav.login}
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* HERO */}
        <section className={styles.hero} id="yuqori">
          <Scene />
          <div className={`${styles.heroInner} ${initialLoginOpen ? styles.loginFirst : ''}`}>
            <div className={styles.heroCopy}>
              <p className={styles.greeting}>
                {SKIES.map((s, i) => (
                  <span key={s} className={styles[s]}>{tx.hero.greetings[i]}</span>
                ))}
              </p>
              <h1>
                {tx.hero.title1}
                <br />
                {tx.hero.title2}
              </h1>
              <p className={styles.lead}>{tx.hero.sub}</p>
              <div className={styles.heroActions}>
                <a className={styles.primaryBtn} href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
                  <Send size={18} />
                  {tx.hero.contactCta}
                </a>
                <a className={styles.phoneLink} href={PHONE_TEL}>
                  <Phone size={18} />
                  {PHONE_TEXT}
                </a>
              </div>
            </div>

            <div className={styles.loginCard} id="kirish">
              <h2>{tx.form.title}</h2>
              {isAuthenticated ? (
                <>
                  <p className={styles.loginSub}>{tx.form.already}{user?.fullName ? `: ${user.fullName}` : ''}</p>
                  <button type="button" className={styles.submitBtn} onClick={goDashboard}>
                    {tx.nav.open}
                    <ArrowRight size={18} />
                  </button>
                </>
              ) : (
                <>
                  <p className={styles.loginSub}>{tx.form.sub}</p>
                  <form onSubmit={handleLogin} autoComplete="off">
                    <label htmlFor="landing-login">{tx.form.login}</label>
                    <input
                      id="landing-login"
                      ref={loginRef}
                      type="text"
                      required
                      value={loginInput}
                      onChange={(e) => setLoginInput(e.target.value)}
                      placeholder={tx.form.loginPh}
                      autoCapitalize="none"
                      autoCorrect="off"
                    />

                    <label htmlFor="landing-password">{tx.form.password}</label>
                    <div className={styles.passwordBox}>
                      <input
                        id="landing-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? tx.form.hide : tx.form.show}
                      >
                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                      </button>
                    </div>

                    <button type="submit" className={styles.submitBtn} disabled={isLoading}>
                      {isLoading ? tx.form.checking : (<>{tx.form.submit}<ArrowRight size={18} /></>)}
                    </button>
                    <button type="button" className={styles.forgotBtn} onClick={() => info(tx.form.forgotInfo)}>
                      {tx.form.forgot}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </section>

        {/* FEATURES */}
        <section className={styles.section} id="imkoniyatlar">
          <div className={styles.inner}>
            <h2>{tx.featuresTitle}</h2>
            <p className={styles.sectionSub}>{tx.featuresSub}</p>
            <div className={styles.featureGrid}>
              {tx.features.map((f, i) => {
                const Icon = FEATURE_ICONS[i];
                return (
                  <article key={f.t}>
                    <span className={styles.featureIcon}><Icon size={24} /></span>
                    <h3>{f.t}</h3>
                    <p>{f.d}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* PRODUCT PREVIEW on tiles */}
        <section className={styles.tileBand}>
          <div className={styles.inner}>
            <div className={styles.preview}>
              <aside className={styles.previewSide}>
                <b>EDU CRM</b>
                {tx.preview.menu.map((m) => <span key={m}>{m}</span>)}
              </aside>
              <div className={styles.previewMain}>
                <div className={styles.previewStats}>
                  <div><small>{tx.preview.students}</small><b>1 248</b></div>
                  <div><small>{tx.preview.attendance}</small><b>92%</b></div>
                  <div><small>{tx.preview.revenue}</small><b>186 400 000</b></div>
                  <div className={styles.previewWarn}><small>{tx.preview.debtors}</small><b>37</b></div>
                </div>
                <div className={styles.previewChart}>
                  <small>{tx.preview.chart}</small>
                  <div className={styles.bars}>
                    {tx.preview.days.map((d, i) => {
                      const value = [88, 91, 86, 94, 90, 92][i];
                      return (
                        <div key={d}>
                          <b>{value}%</b>
                          <i style={{ height: `${(value - 70) * 4.2}px` }} />
                          <span>{d}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <p className={styles.previewNote}>{tx.preview.sample}</p>
              </div>
            </div>
          </div>
        </section>

        {/* ROLES */}
        <section className={styles.section} id="rollar">
          <div className={styles.inner}>
            <h2>{tx.rolesTitle}</h2>
            <div className={styles.roleGrid}>
              {tx.roles.map((r) => (
                <article key={r.t}>
                  <h3>{r.t}</h3>
                  <ul>
                    {r.items.map((it) => (
                      <li key={it}><Check size={20} />{it}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* HOW */}
        <section className={`${styles.section} ${styles.howBand}`} id="boshlash">
          <div className={styles.inner}>
            <h2>{tx.howTitle}</h2>
            <ol className={styles.steps}>
              {tx.how.map((s, i) => (
                <li key={s.t}>
                  <span>{i + 1}</span>
                  <h3>{s.t}</h3>
                  <p>{s.d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* FAQ */}
        <section className={styles.section} id="savollar">
          <div className={`${styles.inner} ${styles.faqLayout}`}>
            <h2>{tx.faqTitle}</h2>
            <div>
              {tx.faq.map((f, i) => (
                <details key={i} open={i === 0}>
                  <summary>{f.q}<ChevronDown size={22} /></summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* CONTACT */}
        <section className={`${styles.section} ${styles.contact}`} id="aloqa">
          <div className={styles.inner}>
            <h2>{tx.contactTitle}</h2>
            <p className={styles.sectionSub}>{tx.contactSub}</p>
            <div className={styles.contactGrid}>
              <a href={PHONE_TEL}>
                <Phone size={24} />
                <span><small>{tx.phone}</small><b>{PHONE_TEXT}</b></span>
              </a>
              <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
                <Send size={24} />
                <span><small>{tx.telegram}</small><b>@Olimjon_Otabekovich</b></span>
              </a>
              <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
                <Instagram size={24} />
                <span><small>{tx.instagram}</small><b>murtazoyev0limjon</b></span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.inner}>
          <span>© {new Date().getFullYear()} EDU CRM. {tx.footer}</span>
          <span>{tx.developer}: Olimjon Murtazoyev</span>
        </div>
      </footer>
    </div>
  );
};
