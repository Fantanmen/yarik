(function (root) {
  function ageFactor(year, currentYear = 2026) {
    const diff = currentYear - Number(year) - 1;
    if (diff < 1) return 1;
    if (diff > 15) return 15;
    return diff;
  }

  function auctionFee(price, auction) {
    const p = Number(price) || 0;
    if (auction === "copart") return Math.round(520 + p * 0.08);
    if (auction === "manheim") return Math.round(450 + p * 0.05);
    return Math.round(500 + p * 0.08);
  }

  function calculateFull(data, currentYear = 2026) {
    const price = Math.max(0, Number(data.price) || 0);
    const year = Number(data.year) || 2020;
    const fuel = data.fuel || "petrol";
    const volumeLiters = Math.max(0.1, Number(data.volume) || 2);
    const battery = Math.max(1, Number(data.battery) || 60);
    const port = data.port || "klaipeda";

    const aucFee = auctionFee(price, data.auction || "iaai");
    const usaDelivery = port === "eu" ? 0 : (Number(data.usaDelivery) || 0);
    const docsFee = Number(data.docsFee) || 0;

    let seaDelivery = 950;
    let portUnload = 400;
    let euTruck = 900;
    let customsDelivery = 80;

    if (port === "bremerhaven") {
      seaDelivery = 850;
      portUnload = 350;
      euTruck = 1050;
    } else if (port === "eu") {
      seaDelivery = 0;
      portUnload = 0;
      euTruck = 750;
    }

    const borderFee = 110;
    const brokerFee = 250;
    const commissionFee = 600;

    const customsValue = price + aucFee + usaDelivery + Math.round(seaDelivery * 0.45);
    const duty = fuel === "electric" ? 0 : Math.round(customsValue * 0.10);

    let excise = 0;
    const kAge = ageFactor(year, currentYear);
    if (fuel === "petrol") {
      const rate = volumeLiters <= 3.0 ? 55 : 110;
      excise = Math.round(rate * volumeLiters * kAge);
    } else if (fuel === "diesel") {
      const rate = volumeLiters <= 3.5 ? 82 : 165;
      excise = Math.round(rate * volumeLiters * kAge);
    } else if (fuel === "hybrid") {
      excise = 110;
    } else if (fuel === "electric") {
      excise = Math.round(battery * 1.1);
    }

    const vat = Math.round((customsValue + duty + excise) * 0.20);

    const insuranceFee = data.insurance ? 37 : 0;
    const swiftFee = data.swift ? 37 : 0;
    const discountPlus = data.discount ? 300 : 0;
    const customsDiscountPlus = data.customsDiscount ? 1000 : 0;

    const total =
      price +
      aucFee +
      usaDelivery +
      docsFee +
      seaDelivery +
      portUnload +
      euTruck +
      customsDelivery +
      borderFee +
      excise +
      duty +
      vat +
      brokerFee +
      commissionFee +
      insuranceFee +
      swiftFee +
      discountPlus +
      customsDiscountPlus;

    return {
      price,
      aucFee,
      usaDelivery,
      docsFee,
      seaDelivery,
      portUnload,
      euTruck,
      customsDelivery,
      borderFee,
      excise,
      duty,
      vat,
      brokerFee,
      commissionFee,
      insuranceFee,
      swiftFee,
      discountPlus,
      customsDiscountPlus,
      total: Math.round(total)
    };
  }

  const api = { ageFactor, auctionFee, calculateFull };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.AutoCalc = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
