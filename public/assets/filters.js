(() => {
  const filters = document.querySelector('.filters');
  const status = document.querySelector('#status-filter');
  const buttons = [...filters.querySelectorAll('[data-category]')];
  const groups = [...document.querySelectorAll('[data-project-group]')].map(group => ({
    group,
    cards: [...group.querySelectorAll('[data-status]')].map(card => ({
      card,
      categories: card.dataset.categories.split('|'),
      status: card.dataset.status
    }))
  }));
  const count = document.querySelector('#results-count');
  const empty = document.querySelector('#empty-state');
  let category = '';

  function applyFilters() {
    let matches = 0;
    for (const { group, cards } of groups) {
      let groupMatches = 0;
      for (const item of cards) {
        const show = (!category || item.categories.includes(category))
          && (!status.value || item.status === status.value);
        item.card.hidden = !show;
        groupMatches += Number(show);
      }
      group.hidden = groupMatches === 0;
      matches += groupMatches;
    }
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(category === button.dataset.category));
    }
    count.textContent = `프로젝트 ${matches}개`;
    empty.hidden = matches !== 0;
  }

  function readUrl() {
    const params = new URLSearchParams(window.location.search);
    const requestedCategory = params.get('category');
    const requestedStatus = params.get('status');
    category = buttons.find(button => button.dataset.category === requestedCategory)?.dataset.category ?? '';
    status.value = [...status.options].some(option => option.value === requestedStatus) ? requestedStatus : '';
    applyFilters();
  }

  function updateUrl() {
    const url = new URL(window.location.href);
    for (const [key, value] of [['category', category], ['status', status.value]]) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    if (url.href !== window.location.href) history.pushState(null, '', url);
    applyFilters();
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      category = button.dataset.category;
      updateUrl();
    });
  }
  status.addEventListener('change', updateUrl);
  document.querySelector('#reset-filters').addEventListener('click', () => {
    category = '';
    status.value = '';
    updateUrl();
    buttons[0].focus();
  });
  window.addEventListener('popstate', readUrl);
  readUrl();
  filters.hidden = false;
})();
