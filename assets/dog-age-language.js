(() => {
  const preferenceKey = 'pawsmartmate-dog-age-language';
  const dismissalKey = 'pawsmartmate-dog-age-language-dismissed';
  const choices = {
    'fr-CA': {
      href: '/fr-ca/calculateur-age-chien/',
      link: 'Calculateur d’âge du chien en français',
      close: 'Fermer la suggestion de langue',
    },
    'hi-IN': {
      href: '/hi-in/dog-age-calculator/',
      link: 'कुत्ते की उम्र का कैलकुलेटर हिन्दी में देखें',
      close: 'भाषा सुझाव बंद करें',
    },
  };

  function remember(locale) {
    try {
      localStorage.setItem(preferenceKey, locale);
    } catch {
      // The language links still work when storage is blocked.
    }
  }

  for (const link of document.querySelectorAll('[data-dog-age-language]')) {
    link.addEventListener('click', () => remember(link.dataset.dogAgeLanguage));
  }

  const suggestion = document.querySelector('[data-dog-age-language-suggestion]');
  if (!suggestion) return;

  let preference;
  let dismissed;
  try {
    preference = localStorage.getItem(preferenceKey);
    dismissed = sessionStorage.getItem(dismissalKey);
  } catch {
    // Suggestions can still use the browser language or request country.
  }
  if (preference === 'en') return;

  function showSuggestion(locale) {
    if (!Object.hasOwn(choices, locale) || locale === dismissed) return;
    const choice = choices[locale];

    const link = document.createElement('a');
    link.href = choice.href;
    link.textContent = choice.link;
    link.hreflang = locale;
    link.addEventListener('click', () => remember(locale));

    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = '×';
    close.setAttribute('aria-label', choice.close);
    close.addEventListener('click', () => {
      suggestion.hidden = true;
      try {
        sessionStorage.setItem(dismissalKey, locale);
      } catch {
        // Dismiss for this page visit if storage is blocked.
      }
    });

    suggestion.lang = locale;
    suggestion.replaceChildren(link, close);
    suggestion.hidden = false;
  }

  const browserLanguage = (navigator.languages?.[0] || navigator.language || '').split('-')[0].toLowerCase();
  const browserLocale = browserLanguage === 'fr' ? 'fr-CA' : browserLanguage === 'hi' ? 'hi-IN' : null;
  const preferredLocale = Object.hasOwn(choices, preference) ? preference : browserLocale;

  if (preferredLocale) {
    showSuggestion(preferredLocale);
    return;
  }

  fetch('/api/dog-age-locale')
    .then(response => response.ok ? response.json() : null)
    .then(result => showSuggestion(result?.locale))
    .catch(() => {}); // The permanent language links are available independently.
})();
