/**
 * partner.js — форма добавления точки продаж, сохранение в localStorage
 */

document.addEventListener('DOMContentLoaded', () => {
  const submitBtn = document.getElementById('submitPartner');
  const formBlock = document.getElementById('partnerFormBlock');
  const successBlock = document.getElementById('partnerSuccess');

  // Маска телефона
  const phoneInput = document.getElementById('partnerPhone');
  if (phoneInput) {
    phoneInput.addEventListener('input', (e) => {
      let val = e.target.value.replace(/\D/g, '');
      if (val.length === 0) { e.target.value = ''; return; }
      if (val[0] === '8') val = '7' + val.slice(1);
      if (val[0] !== '7') val = '7' + val;

      let formatted = '+7';
      if (val.length > 1) formatted += ' (' + val.slice(1, 4);
      if (val.length > 4) formatted += ') ' + val.slice(4, 7);
      if (val.length > 7) formatted += '-' + val.slice(7, 9);
      if (val.length > 9) formatted += '-' + val.slice(9, 11);

      e.target.value = formatted;
    });
  }

  if (!submitBtn) return;

  submitBtn.addEventListener('click', () => {
    const nameEl = document.getElementById('partnerName');
    const cityEl = document.getElementById('partnerCity');
    const regionEl = document.getElementById('partnerRegion');
    const addressEl = document.getElementById('partnerAddress');
    const phoneEl = document.getElementById('partnerPhone');
    const hoursEl = document.getElementById('partnerHours');

    const fields = [nameEl, cityEl, addressEl, phoneEl, hoursEl];

    // Сброс ошибок
    fields.forEach(el => el.classList.remove('error'));

    // Валидация
    let valid = true;

    if (!nameEl.value.trim()) { nameEl.classList.add('error'); valid = false; }
    if (!cityEl.value.trim()) { cityEl.classList.add('error'); valid = false; }
    if (!addressEl.value.trim()) { addressEl.classList.add('error'); valid = false; }
    if (!phoneEl.value.trim()) { phoneEl.classList.add('error'); valid = false; }
    if (!hoursEl.value.trim()) { hoursEl.classList.add('error'); valid = false; }

    if (!valid) return;

    // Примерные координаты по городу (для демо)
    const cityCoords = {
      'махачкала':        { lat: 42.98, lng: 47.50 },
      'дербент':          { lat: 42.06, lng: 48.29 },
      'каспийск':         { lat: 42.88, lng: 47.63 },
      'хасавюрт':         { lat: 43.25, lng: 46.59 },
      'кизляр':           { lat: 43.85, lng: 46.71 },
      'москва':           { lat: 55.75, lng: 37.62 },
      'санкт-петербург':   { lat: 59.93, lng: 30.32 },
      'краснодар':        { lat: 45.04, lng: 38.98 }
    };

    const cityKey = cityEl.value.trim().toLowerCase();
    const coords = cityCoords[cityKey] || {
      lat: 42.98 + (Math.random() - 0.5) * 0.1,
      lng: 47.50 + (Math.random() - 0.5) * 0.1
    };

    // Небольшой сдвиг чтобы не накладывались метки
    const store = {
      name: nameEl.value.trim(),
      city: cityEl.value.trim(),
      region: regionEl.value.trim() || cityEl.value.trim(),
      address: addressEl.value.trim(),
      phone: phoneEl.value.trim(),
      hours: hoursEl.value.trim(),
      lat: coords.lat + (Math.random() - 0.5) * 0.01,
      lng: coords.lng + (Math.random() - 0.5) * 0.01
    };

    // Сохранение
    const localStores = getLocalStores();
    store.id = Date.now();
    store.inStock = true;
    localStores.push(store);
    localStorage.setItem('bodrish_partner_stores', JSON.stringify(localStores));

    // Показать успех
    formBlock.style.display = 'none';
    successBlock.classList.add('show');
  });

  function getLocalStores() {
    try {
      const data = localStorage.getItem('bodrish_partner_stores');
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }
});
