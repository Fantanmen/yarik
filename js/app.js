document.addEventListener("DOMContentLoaded", () => {
  const cfg = window.SITE_CONFIG || {};
  document.querySelectorAll("[data-brand]").forEach(el => el.textContent = cfg.brandName || "Пригін Авто");
  document.querySelectorAll("[data-phone]").forEach(el => { if (cfg.phone) el.textContent = cfg.phone; });
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const burger = document.getElementById("burger");
  const nav = document.getElementById("nav");
  if (burger && nav) {
    burger.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", String(open));
    });
  }

  const carsGrid = document.getElementById("cars");
  const carSelect = document.querySelector('#calcForm select[name="car"]');
  const fuelLabels = { petrol: "Бензин", diesel: "Дизель", hybrid: "Гібрид", electric: "Електро" };

  function renderCatalog(filter = "all") {
    if (!carsGrid) return;
    const list = (cfg.cars || []).filter(c => filter === "all" || c.fuel === filter);
    carsGrid.innerHTML = list.map(c => `
      <article class="card">
        <h3>${c.title}</h3>
        <p class="car__meta">${c.year} · ${fuelLabels[c.fuel] || c.fuel} · ${c.fuel === "electric" ? c.battery + " кВт·год" : c.volume + " л"}</p>
        <div class="car__price">${c.price.toLocaleString("uk-UA")} $</div>
        <div class="car__actions">
          <button type="button" class="btn btn--small" data-pick="${c.id}">Порахувати</button>
          <a href="#contact" class="btn btn--small btn--ghost" data-order="${c.title} (${c.year})">Замовити</a>
        </div>
      </article>
    `).join("");
  }

  if (carSelect && cfg.cars) {
    cfg.cars.forEach(c => {
      const opt = document.createElement("option");
      opt.value = c.id;
      opt.textContent = `${c.title} (${c.year}) — ${c.price}$`;
      carSelect.appendChild(opt);
    });
  }

  renderCatalog();

  document.querySelectorAll("#filters .chip").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#filters .chip").forEach(b => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      renderCatalog(btn.dataset.filter);
    });
  });

  const form = document.getElementById("calcForm");
  const toggleDiscount = document.getElementById("toggleDiscount");
  const pillDiscount = document.getElementById("pillDiscount");
  const pillDiscountInput = document.getElementById("pillDiscountInput");
  const toggleCustomsDiscount = document.getElementById("toggleCustomsDiscount");
  const pillCustomsDiscount = document.getElementById("pillCustomsDiscount");
  const pillCustomsDiscountInput = document.getElementById("pillCustomsDiscountInput");
  const toggleInsurance = document.getElementById("toggleInsurance");
  const pillSwift = document.getElementById("pillSwift");

  function fmt(n) {
    return `${Math.round(n).toLocaleString("uk-UA")}$`;
  }

  function syncFuelFields() {
    if (!form) return;
    const isElectric = form.fuel.value === "electric";
    form.querySelector('[data-for="engine"]').hidden = isElectric;
    form.querySelector('[data-for="electric"]').hidden = !isElectric;
  }

  function syncDiscountState(checked) {
    if (toggleDiscount) toggleDiscount.checked = checked;
    if (pillDiscountInput) pillDiscountInput.checked = checked;
    if (pillDiscount) pillDiscount.classList.toggle("is-checked", checked);
    const badge = document.getElementById("valDiscount");
    if (badge) badge.textContent = checked ? "+300$" : "300$";
  }

  function syncCustomsDiscountState(checked) {
    if (toggleCustomsDiscount) toggleCustomsDiscount.checked = checked;
    if (pillCustomsDiscountInput) pillCustomsDiscountInput.checked = checked;
    if (pillCustomsDiscount) pillCustomsDiscount.classList.toggle("is-checked", checked);
    const badge = document.getElementById("valCustomsDiscount");
    if (badge) badge.textContent = "1000$";
  }

  function updateCalc() {
    if (!form || !window.AutoCalc) return;
    syncFuelFields();

    const swiftChecked = form.swift ? form.swift.checked : true;
    if (pillSwift) pillSwift.classList.toggle("is-checked", swiftChecked);

    const res = window.AutoCalc.calculateFull({
      price: form.price.value,
      year: form.year.value,
      fuel: form.fuel.value,
      volume: form.volume.value,
      battery: form.battery.value,
      port: form.port.value,
      auction: form.auction.value,
      usaDelivery: form.usaLocation.value,
      docsFee: form.docsType.value,
      insurance: toggleInsurance ? toggleInsurance.checked : true,
      swift: swiftChecked,
      discount: toggleDiscount ? toggleDiscount.checked : false,
      customsDiscount: toggleCustomsDiscount ? toggleCustomsDiscount.checked : false
    });

    document.getElementById("valAuction").textContent = fmt(res.aucFee);
    document.getElementById("valUsaDelivery").textContent = fmt(res.usaDelivery);
    document.getElementById("valDocs").textContent = fmt(res.docsFee);
    document.getElementById("valSeaDelivery").textContent = fmt(res.seaDelivery);
    document.getElementById("valPortUnload").textContent = fmt(res.portUnload);
    document.getElementById("valEuTruck").textContent = fmt(res.euTruck);
    document.getElementById("valCustomsDelivery").textContent = fmt(res.customsDelivery);

    document.getElementById("valBorder").textContent = fmt(res.borderFee);
    document.getElementById("valExcise").textContent = fmt(res.excise);
    document.getElementById("valDuty").textContent = fmt(res.duty);
    document.getElementById("valVat").textContent = fmt(res.vat);
    document.getElementById("valBroker").textContent = fmt(res.brokerFee);
    document.getElementById("valCommission").textContent = fmt(res.commissionFee);
    document.getElementById("valInsurance").textContent = toggleInsurance && toggleInsurance.checked ? "37$" : "0$";
    document.getElementById("valSwift").textContent = swiftChecked ? "37$" : "0$";

    document.getElementById("totalPriceBox").textContent = fmt(res.total);
  }

  if (toggleDiscount) {
    toggleDiscount.addEventListener("change", () => {
      syncDiscountState(toggleDiscount.checked);
      updateCalc();
    });
  }

  if (pillDiscountInput) {
    pillDiscountInput.addEventListener("change", () => {
      syncDiscountState(pillDiscountInput.checked);
      updateCalc();
    });
  }

  if (toggleCustomsDiscount) {
    toggleCustomsDiscount.addEventListener("change", () => {
      syncCustomsDiscountState(toggleCustomsDiscount.checked);
      updateCalc();
    });
  }

  if (pillCustomsDiscountInput) {
    pillCustomsDiscountInput.addEventListener("change", () => {
      syncCustomsDiscountState(pillCustomsDiscountInput.checked);
      updateCalc();
    });
  }

  if (form) {
    form.addEventListener("input", updateCalc);
    form.addEventListener("change", updateCalc);
  }

  if (carSelect) {
    carSelect.addEventListener("change", () => {
      const car = (cfg.cars || []).find(c => c.id === carSelect.value);
      if (!car || !form) return;
      form.price.value = car.price;
      form.year.value = car.year;
      form.fuel.value = car.fuel;
      if (car.volume) form.volume.value = car.volume;
      if (car.battery) form.battery.value = car.battery;
      if (car.port) form.port.value = car.port;
      if (car.body) form.body.value = car.body;
      updateCalc();
    });
  }

  document.addEventListener("click", e => {
    const pickBtn = e.target.closest("[data-pick]");
    if (pickBtn && carSelect) {
      carSelect.value = pickBtn.dataset.pick;
      carSelect.dispatchEvent(new Event("change"));
      document.getElementById("calc")?.scrollIntoView({ behavior: "smooth" });
    }
    const orderBtn = e.target.closest("[data-order]");
    if (orderBtn) {
      const wish = document.getElementById("wish");
      if (wish) wish.value = `Цікавить авто: ${orderBtn.dataset.order}`;
    }
  });

  document.getElementById("btnRecalc")?.addEventListener("click", updateCalc);
  document.getElementById("btnClear")?.addEventListener("click", () => {
    if (!form) return;
    form.reset();
    if (toggleInsurance) toggleInsurance.checked = true;
    if (form.swift) form.swift.checked = true;
    syncDiscountState(false);
    syncCustomsDiscountState(false);
    updateCalc();
  });

  document.getElementById("btnWantCar")?.addEventListener("click", () => {
    const wish = document.getElementById("wish");
    const total = document.getElementById("totalPriceBox")?.textContent || "";
    const fuel = fuelLabels[form?.fuel?.value] || "";
    const year = form?.year?.value || "";
    const vol = form?.fuel?.value === "electric" ? `${form?.battery?.value} кВт·год` : `${form?.volume?.value} л`;
    const extras = [];
    if (toggleDiscount?.checked) extras.push("знижка +300$");
    if (toggleCustomsDiscount?.checked) extras.push("знижка на розмитнення 1000$");
    const extraStr = extras.length ? ` (${extras.join(", ")})` : "";
    if (wish) {
      wish.value = `Розрахунок з калькулятора: ${year} р., ${fuel}, ${vol}, ставка ${form?.price?.value}$. Підсумок під ключ: ${total}${extraStr}.`;
    }
  });

  const leadForm = document.getElementById("leadForm");
  if (leadForm) {
    leadForm.addEventListener("submit", e => {
      e.preventDefault();
      const fd = new FormData(leadForm);
      const subject = encodeURIComponent(`Заявка на авто від ${fd.get("name")}`);
      const body = encodeURIComponent(`Ім'я: ${fd.get("name")}
Телефон: ${fd.get("phone")}
Побажання:
${fd.get("wish")}`);
      window.location.href = `mailto:${cfg.email || "info@example.com"}?subject=${subject}&body=${body}`;
    });
  }

  const contactsEl = document.getElementById("contacts");
  if (contactsEl && cfg.phone) {
    contactsEl.innerHTML = `<p class="muted">Телефон: <b>${cfg.phone}</b> · Пошта: <b>${cfg.email}</b></p>`;
  }

  syncDiscountState(false);
  syncCustomsDiscountState(false);
  updateCalc();
});
