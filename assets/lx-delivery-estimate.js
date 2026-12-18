/**
 * LX — Délai de livraison estimé (<lx-delivery-estimate>).
 *
 * Calcule une fourchette de dates de livraison à partir :
 *   - d'un délai min/max en JOURS OUVRÉS (metafield custom.delai_livraison) ;
 *   - de l'heure limite d'expédition (heure de Paris) : passé cette heure, ou un
 *     jour non ouvré, la commande part le jour ouvré suivant ;
 *   - des week-ends et, si activé, des 11 jours fériés français (dont Pâques,
 *     Ascension et Pentecôte, calculés pour l'année en cours).
 *
 * Le texte de secours rendu par Liquid reste affiché si le script échoue.
 */
if (!customElements.get('lx-delivery-estimate')) {
  const PARIS_TZ = 'Europe/Paris';

  /** Date « civile » de Paris (année, mois, jour, heure, minute), indépendante du fuseau du visiteur. */
  function parisNow() {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: PARIS_TZ,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(new Date());
    const get = (type) => parseInt(parts.find((p) => p.type === type).value, 10);
    return { y: get('year'), m: get('month'), d: get('day'), h: get('hour'), min: get('minute') };
  }

  /** Dimanche de Pâques (algorithme grégorien anonyme / Meeus). */
  function easterSunday(year) {
    const a = year % 19;
    const b = Math.floor(year / 100);
    const c = year % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31);
    const day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(Date.UTC(year, month - 1, day));
  }

  const key = (date) => date.toISOString().slice(0, 10);
  const addDays = (date, n) => new Date(date.getTime() + n * 86400000);

  const holidayCache = {};
  function frenchHolidays(year) {
    if (holidayCache[year]) return holidayCache[year];
    const fixed = ['01-01', '05-01', '05-08', '07-14', '08-15', '11-01', '11-11', '12-25'].map(
      (md) => `${year}-${md}`
    );
    const easter = easterSunday(year);
    const movable = [addDays(easter, 1), addDays(easter, 39), addDays(easter, 50)].map(key); // lundi de Pâques, Ascension, Pentecôte
    holidayCache[year] = new Set([...fixed, ...movable]);
    return holidayCache[year];
  }

  class LxDeliveryEstimate extends HTMLElement {
    connectedCallback() {
      try {
        this.strings = JSON.parse(document.getElementById('LxDeliveryStrings')?.textContent || '{}');
      } catch (e) {
        this.strings = {};
      }
      this.render();
      // Le compte à rebours est rafraîchi chaque minute (sans coût si l'onglet est masqué).
      if (this.dataset.countdown === 'true') {
        this.timer = setInterval(() => this.render(), 60000);
      }
    }

    disconnectedCallback() {
      clearInterval(this.timer);
    }

    isBusinessDay(date) {
      const day = date.getUTCDay();
      if (day === 0 || day === 6) return false;
      if (this.dataset.holidays === 'true' && frenchHolidays(date.getUTCFullYear()).has(key(date))) return false;
      return true;
    }

    /** Ajoute n jours ouvrés à une date (n = 0 → la date elle-même si ouvrée). */
    addBusinessDays(date, n) {
      let current = date;
      let added = 0;
      while (added < n) {
        current = addDays(current, 1);
        if (this.isBusinessDay(current)) added += 1;
      }
      return current;
    }

    render() {
      const min = parseInt(this.dataset.min, 10);
      const max = parseInt(this.dataset.max, 10);
      const cutoff = parseInt(this.dataset.cutoff, 10);
      if (!min || !max) return;

      const now = parisNow();
      const today = new Date(Date.UTC(now.y, now.m - 1, now.d));

      // Jour d'expédition : aujourd'hui si ouvré et avant l'heure limite, sinon le prochain jour ouvré.
      const beforeCutoff = now.h < cutoff;
      let shipDay = today;
      const shipsToday = this.isBusinessDay(today) && beforeCutoff;
      if (!shipsToday) shipDay = this.addBusinessDays(today, 1);

      const from = this.addBusinessDays(shipDay, min);
      const to = this.addBusinessDays(shipDay, max);

      const locale = this.dataset.locale || document.documentElement.lang || 'fr';
      const fmt = new Intl.DateTimeFormat(locale, {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        timeZone: 'UTC',
      });

      const main = this.querySelector('[data-delivery-main]');
      const sub = this.querySelector('[data-delivery-sub]');
      const strong = (date) => `<strong>${fmt.format(date)}</strong>`;

      if (main && this.strings.between) {
        main.innerHTML =
          key(from) === key(to)
            ? this.strings.on.replace('[date]', strong(from))
            : this.strings.between.replace('[from]', strong(from)).replace('[to]', strong(to));
      }

      if (!sub || this.dataset.countdown !== 'true') return;

      if (shipsToday) {
        const minutesLeft = cutoff * 60 - (now.h * 60 + now.min);
        const hours = Math.floor(minutesLeft / 60);
        const minutes = minutesLeft % 60;
        const time = hours > 0 ? `${hours} h ${String(minutes).padStart(2, '0')} min` : `${minutes} min`;
        sub.textContent = this.strings.countdown.replace('[time]', time);
      } else {
        sub.textContent = this.strings.shipsNext.replace(
          '[date]',
          new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' }).format(shipDay)
        );
      }
      sub.hidden = false;
    }
  }

  customElements.define('lx-delivery-estimate', LxDeliveryEstimate);
}
