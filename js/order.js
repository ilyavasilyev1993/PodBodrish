/**
 * order.js — форма заказа, имитация калькулятора СДЭК
 */

document.addEventListener('DOMContentLoaded', () => {
  const qtyInput = document.getElementById('qtyInput');
  const qtyMinus = document.getElementById('qtyMinus');
  const qtyPlus = document.getElementById('qtyPlus');
  const orderCity = document.getElementById('orderCity');
  const orderDelivery = document.getElementById('orderDelivery');
  const deliveryCalc = document.getElementById('deliveryCalc');
  const submitOrder = document.getElementById('submitOrder');
  const orderForm = document.getElementById('orderForm');
  const productCard = document.getElementById('productCard');
  const successMessage = document.getElementById('successMessage');

  const PRICE_PER_ITEM = 89;

  // Фейковая таблица стоимости доставки СДЭК
  const DELIVERY_PRICES = {
    'Махачкала':       { pvz: 0,   courier: 150,  days: '1–2 дня' },
    'Дербент':         { pvz: 0,   courier: 150,  days: '1–2 дня' },
    'Каспийск':        { pvz: 0,   courier: 150,  days: '1–2 дня' },
    'Хасавюрт':        { pvz: 100, courier: 200,  days: '2–3 дня' },
    'Кизляр':          { pvz: 100, courier: 200,  days: '2–3 дня' },
    'Москва':          { pvz: 350, courier: 500,  days: '3–5 дней' },
    'Санкт-Петербург':  { pvz: 380, courier: 530,  days: '4–6 дней' },
    'Краснодар':       { pvz: 250, courier: 400,  days: '2–4 дня' },
    'Ростов-на-Дону':  { pvz: 280, courier: 420,  days: '2–4 дня' },
    'Казань':          { pvz: 400, courier: 550,  days: '4–6 дней' },
    'Новосибирск':     { pvz: 500, courier: 700,  days: '5–8 дней' },
    'Екатеринбург':    { pvz: 450, courier: 650,  days: '4–7 дней' }
  };

  // Количество
  if (qtyMinus && qtyPlus && qtyInput) {
    qtyMinus.addEventListener('click', () => {
      let val = parseInt(qtyInput.value) || 1;
      if (val > 1) qtyInput.value = val - 1;
      updateCalc();
    });

    qtyPlus.addEventListener('click', () => {
      let val = parseInt(qtyInput.value) || 1;
      if (val < 100) qtyInput.value = val + 1;
      updateCalc();
    });
  }

  // Пересчёт при смене города/способа
  if (orderCity) orderCity.addEventListener('change', updateCalc);
  if (orderDelivery) orderDelivery.addEventListener('change', updateCalc);

  function updateCalc() {
    const city = orderCity.value;
    const type = orderDelivery.value;
    const qty = parseInt(qtyInput.value) || 1;

    if (!city || !DELIVERY_PRICES[city]) {
      deliveryCalc.style.display = 'none';
      return;
    }

    const info = DELIVERY_PRICES[city];
    const productTotal = qty * PRICE_PER_ITEM;
    const deliveryCost = info[type];
    const total = productTotal + deliveryCost;

    document.getElementById('calcProduct').textContent = `${qty} x ${PRICE_PER_ITEM} ₽ = ${productTotal} ₽`;
    document.getElementById('calcCityName').textContent = city;
    document.getElementById('calcDelivery').textContent = deliveryCost === 0 ? 'Бесплатно' : `${deliveryCost} ₽`;
    document.getElementById('calcDays').textContent = info.days;
    document.getElementById('calcTotal').textContent = `${total} ₽`;

    deliveryCalc.style.display = 'block';
  }

  // Маска телефона
  const phoneInput = document.getElementById('orderPhone');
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

  // Отправка заказа
  if (submitOrder) {
    submitOrder.addEventListener('click', () => {
      // Валидация
      const name = document.getElementById('orderName');
      const phone = document.getElementById('orderPhone');
      const city = document.getElementById('orderCity');
      const address = document.getElementById('orderAddress');

      let valid = true;

      [name, phone, city, address].forEach(el => {
        el.classList.remove('error');
      });

      if (!name.value.trim()) { name.classList.add('error'); valid = false; }
      if (phone.value.replace(/\D/g, '').length < 11) { phone.classList.add('error'); valid = false; }
      if (!city.value) { city.classList.add('error'); valid = false; }
      if (!address.value.trim()) { address.classList.add('error'); valid = false; }

      if (!valid) return;

      // Генерируем фейковый номер заказа
      const orderNum = 'BDR-' + Date.now().toString(36).toUpperCase();
      document.getElementById('orderNumber').textContent = orderNum;

      /*
        === ЗАГОТОВКА: реальный API СДЭК ===
        const orderData = {
          type: 1, // интернет-магазин
          number: orderNum,
          tariff_code: city.value === 'Москва' ? 136 : 139,
          sender: { ... },
          recipient: {
            name: name.value,
            phones: [{ number: phone.value.replace(/\D/g, '') }]
          },
          from_location: { code: 44 }, // Махачкала
          to_location: { address: address.value, city: city.value },
          packages: [{
            number: "1",
            weight: qty * 500, // граммы
            length: 20, width: 15, height: 10 * qty
          }]
        };
        // POST https://api.cdek.ru/v2/orders с Bearer-токеном
      */

      // Показываем успех
      orderForm.style.display = 'none';
      productCard.style.display = 'none';
      successMessage.classList.add('show');
    });
  }
});
