'use client';

import { useEffect } from 'react';
import { useLanguage } from '../../../../../lib/i18n/LanguageContext';
import styles from './reto.module.css';

type Lang = 'es' | 'en';

export function RetoLanguage({ lang, explicit }: { lang: Lang; explicit: boolean }) {
  const { locale, setLocale } = useLanguage();

  useEffect(() => {
    if (explicit) {
      if (locale !== lang) setLocale(lang);
      return;
    }
    if (locale === 'en' && lang === 'es') {
      const target = new URL(window.location.href);
      target.searchParams.set('lang', 'en');
      window.location.replace(target.href);
    }
  }, [explicit, lang, locale, setLocale]);

  return (
    <div className={styles.localeNav} role="group" aria-label={lang === 'en' ? 'Language' : 'Idioma'}>
      <a href="?lang=es" lang="es" hrefLang="es" aria-label="Español" aria-current={lang === 'es' ? 'true' : undefined}>ES</a>
      <span aria-hidden="true">/</span>
      <a href="?lang=en" lang="en" hrefLang="en" aria-label="English" aria-current={lang === 'en' ? 'true' : undefined}>EN</a>
    </div>
  );
}
