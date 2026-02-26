/**
 * app.js — общая инициализация, бургер-меню, fade-in, главная страница
 */

document.addEventListener('DOMContentLoaded', () => {
  initBurger();
  initFadeIn();

  // Главная страница — загрузка точек и карты
  if (document.getElementById('map')) {
    initMainPage();
  }
});

/* ===== Бургер-меню ===== */
function initBurger() {
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');
  const overlay = document.getElementById('navOverlay');

  if (!burger || !nav) return;

  burger.addEventListener('click', () => {
    burger.classList.toggle('active');
    nav.classList.toggle('open');
    if (overlay) overlay.classList.toggle('show');
  });

  if (overlay) {
    overlay.addEventListener('click', () => {
      burger.classList.remove('active');
      nav.classList.remove('open');
      overlay.classList.remove('show');
    });
  }
}

/* ===== Fade-in при скролле ===== */
function initFadeIn() {
  const elements = document.querySelectorAll('.fade-in');

  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  elements.forEach(el => observer.observe(el));
}

/* ===== Главная страница ===== */
async function initMainPage() {
  const searchInput = document.getElementById('searchCity');
  const searchBtn = document.getElementById('searchBtn');
  const geoBtn = document.getElementById('geoBtn');
  const storesGrid = document.getElementById('storesGrid');
  const storesCount = document.getElementById('storesCount');
  const filtersContainer = document.getElementById('filters');

  // 1. Загрузка точек
  const stores = await StoresModule.loadStores();

  // 2. Инициализация карты
  await MapModule.init();

  // 3. Отрисовать всё
  renderStores(stores);
  MapModule.setMarkers(stores);
  renderFilters();

  // Поиск по городу
  searchBtn.addEventListener('click', () => {
    performSearch(searchInput.value);
  });

  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') performSearch(searchInput.value);
  });

  // Геолокация
  geoBtn.addEventListener('click', async () => {
    geoBtn.textContent = '⏳';
    try {
      const pos = await MapModule.detectLocation();
      MapModule.centerOnCoords(pos.lat, pos.lng, 12);

      const city = StoresModule.guessCityByCoords(pos.lat, pos.lng);
      if (city) {
        searchInput.value = city;
        performSearch(city);
      } else {
        const nearest = StoresModule.findNearest(pos.lat, pos.lng, 50);
        renderStores(nearest);
        MapModule.setMarkers(nearest);
      }
    } catch (err) {
      console.warn('Геолокация:', err.message);
      alert('Не удалось определить местоположение. Разрешите доступ к геолокации.');
    }
    geoBtn.textContent = '📍';
  });

  function performSearch(query) {
    const results = StoresModule.search(query);
    renderStores(results);
    MapModule.setMarkers(results);

    if (query.trim()) {
      MapModule.centerOnCity(query.trim());
    }

    // Обновить активный фильтр
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.city === 'all' && !query.trim());
    });
  }

  function renderFilters() {
    const cities = StoresModule.getCities();
    let html = '<button class="filter-btn active" data-city="all">Все города</button>';
    cities.forEach(city => {
      html += `<button class="filter-btn" data-city="${escapeAttr(city)}">${escapeHtml(city)}</button>`;
    });
    filtersContainer.innerHTML = html;

    filtersContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;

      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const city = btn.dataset.city;
      const filtered = StoresModule.filterByCity(city);
      renderStores(filtered);
      MapModule.setMarkers(filtered);

      if (city !== 'all') {
        MapModule.centerOnCity(city);
        searchInput.value = city;
      } else {
        searchInput.value = '';
      }
    });
  }

  function renderStores(stores) {
    if (!stores.length) {
      storesGrid.innerHTML = `
        <div class="empty-state">
          <div class="icon">🔍</div>
          <h3>Точки не найдены</h3>
          <p>Попробуйте другой город или проверьте написание</p>
        </div>
      `;
      storesCount.textContent = '';
      return;
    }

    storesCount.textContent = `Найдено: ${stores.length}`;

    storesGrid.innerHTML = stores.map(store => `
      <div class="store-card">
        <div class="store-card-city">${escapeHtml(store.city)}, ${escapeHtml(store.region)}</div>
        <div class="store-card-header">
          <h3>${escapeHtml(store.name)}</h3>
          <span class="stock-badge ${store.inStock ? 'in-stock' : 'out-of-stock'}">
            ${store.inStock ? 'В наличии' : 'Нет в наличии'}
          </span>
        </div>
        <div class="store-card-info">
          <div class="info-row">
            <span class="icon">📍</span>
            <span>${escapeHtml(store.address)}</span>
          </div>
          <div class="info-row">
            <span class="icon">🕐</span>
            <span>${escapeHtml(store.hours)}</span>
          </div>
          <div class="info-row">
            <span class="icon">📞</span>
            <span>${escapeHtml(store.phone)}</span>
          </div>
          ${store.distance !== undefined ? `
            <div class="info-row">
              <span class="icon">📏</span>
              <span>${store.distance.toFixed(1)} км</span>
            </div>
          ` : ''}
        </div>
      </div>
    `).join('');

    // Запуск анимации появления карточек
    requestAnimationFrame(() => {
      storesGrid.querySelectorAll('.store-card').forEach(card => {
        card.classList.add('appeared');
      });
    });
  }
}

/* ===== Утилиты ===== */
function escapeHtml(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function escapeAttr(str) {
  if (!str) return '';
  return str.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
