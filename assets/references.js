const referenceSection = document.querySelector('#references');

async function loadReferences() {
  const status = referenceSection.querySelectorAll('[data-reference-status]');
  try {
    const response = await fetch('assets/references.json');
    if (!response.ok) throw new Error('Unable to load references');
    const entries = await response.json();
    const category = referenceSection.dataset.category;
    const list = referenceSection.querySelector('.reference-list');
    const previewObserver = new ResizeObserver(entries => {
      for (const { target: quote } of entries) {
        const button = quote.nextElementSibling;
        if (quote.classList.contains('reference-preview')) {
          button.hidden = quote.scrollHeight <= quote.clientHeight;
        }
      }
    });

    for (const entry of entries.filter(entry => entry && (category === 'all' || entry.type === category)
      && Number.isInteger(entry.stars) && entry.stars >= 1 && entry.stars <= 5
      && typeof entry.date === 'string' && typeof entry.name === 'string' && typeof entry.text === 'string')
      .sort((a, b) => b.date.localeCompare(a.date))) {
      const card = document.createElement('article');
      card.className = 'reference-card';

      const rating = document.createElement('div');
      rating.className = 'reference-rating';
      for (const lang of ['de', 'en']) {
        const label = document.createElement('span');
        label.classList.add(lang);
        label.classList.toggle('hidden', document.documentElement.lang !== lang);
        label.textContent = '★'.repeat(entry.stars) + '☆'.repeat(5 - entry.stars);
        label.setAttribute('role', 'img');
        label.setAttribute('aria-label', lang === 'de' ? `${entry.stars} von 5 Sternen` : `${entry.stars} out of 5 stars`);
        rating.append(label);
      }

      const quote = document.createElement('blockquote');
      quote.id = `reference-quote-${list.children.length + 1}`;
      quote.className = 'reference-preview';
      quote.textContent = entry.text;

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'reference-toggle';
      button.hidden = true;
      button.setAttribute('aria-controls', quote.id);
      button.setAttribute('aria-expanded', 'false');
      const germanLabel = document.createElement('span');
      germanLabel.className = 'de';
      germanLabel.classList.toggle('hidden', document.documentElement.lang !== 'de');
      germanLabel.textContent = 'Mehr';
      const englishLabel = document.createElement('span');
      englishLabel.className = 'en';
      englishLabel.classList.toggle('hidden', document.documentElement.lang !== 'en');
      englishLabel.textContent = 'More';
      button.append(germanLabel, englishLabel);
      button.addEventListener('click', () => {
        const expanded = !quote.classList.toggle('reference-preview');
        button.setAttribute('aria-expanded', String(expanded));
        germanLabel.textContent = expanded ? 'Weniger' : 'Mehr';
        englishLabel.textContent = expanded ? 'Less' : 'More';
        if (!expanded) button.hidden = quote.scrollHeight <= quote.clientHeight;
      });

      const meta = document.createElement('div');
      meta.className = 'reference-meta';
      const date = document.createElement('time');
      date.dateTime = entry.date;
      date.textContent = entry.date;
      meta.append(entry.name + ' · ', date);
      card.append(rating, quote, button, meta);
      list.append(card);
      previewObserver.observe(quote);
    }

    if (list.children.length) status.forEach(message => { message.hidden = true; });
  } catch {
    status[0].textContent = 'Kundenstimmen konnten nicht geladen werden.';
    status[1].textContent = 'Customer testimonials could not be loaded.';
  }
}

loadReferences();
