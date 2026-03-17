import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarRange,
  CheckCircle2,
  CreditCard,
  KeyRound,
  LockKeyhole,
  Plus,
  ReceiptText,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import Layout from "../components/Layout";
import { useAppContext } from "../context/AppContext";

function digitsOnly(value) {
  return String(value || "").replace(/\D/g, "");
}

function formatCardNumber(raw) {
  return raw.replace(/(\d{4})(?=\d)/g, "$1 ");
}

function formatExpiry(raw) {
  const cleaned = digitsOnly(raw).slice(0, 4);
  if (cleaned.length <= 2) return cleaned;
  return `${cleaned.slice(0, 2)}/${cleaned.slice(2)}`;
}

function detectCardType(number) {
  const digits = digitsOnly(number);

  if (/^4/.test(digits)) return "Visa";
  if (/^(5[1-5]|2[2-7])/.test(digits)) return "Mastercard";
  if (/^3[47]/.test(digits)) return "Amex";
  return "";
}

function validateExpiry(rawExpiry) {
  const cleaned = digitsOnly(rawExpiry);
  if (cleaned.length !== 4) return false;

  const mm = Number(cleaned.slice(0, 2));
  const yy = Number(cleaned.slice(2, 4));

  if (mm < 1 || mm > 12) return false;

  const now = new Date();
  const currentYear = now.getFullYear() % 100;
  const currentMonth = now.getMonth() + 1;

  if (yy < currentYear) return false;
  if (yy === currentYear && mm < currentMonth) return false;

  return true;
}

function maskCard(last4) {
  if (!last4) return "••••";
  return `•••• ${last4}`;
}

function PaymentInputField({
  label,
  value,
  onChange,
  placeholder,
  icon: Icon,
  helper,
  error,
  maxLength,
  inputMode,
  autoComplete,
}) {
  return (
    <div className="space-y-2">
      <label className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.22em] text-neutral-500 dark:text-neutral-400">
        {Icon ? <Icon className="h-4 w-4" /> : null}
        <span>{label}</span>
      </label>

      <input
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        maxLength={maxLength}
        inputMode={inputMode}
        autoComplete={autoComplete}
        spellCheck={false}
        className={`h-14 w-full rounded-2xl border bg-[#fcfbf9] px-4 text-[15px] text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:bg-white dark:bg-[#18191b] dark:text-white dark:placeholder:text-neutral-500 dark:focus:bg-[#202123] ${
          error
            ? "border-red-400 focus:border-red-500"
            : "border-black/10 focus:border-black/25 dark:border-white/10 dark:focus:border-white/25"
        }`}
      />

      {error ? (
        <p className="text-xs text-red-500">{error}</p>
      ) : helper ? (
        <p className="text-xs text-neutral-400 dark:text-neutral-500">
          {helper}
        </p>
      ) : (
        <p className="text-xs opacity-0">.</p>
      )}
    </div>
  );
}

function SavedCardItem({ card, selected, onSelect, ui }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full rounded-[24px] border p-4 text-left transition ${
        selected
          ? "border-black bg-black text-white dark:border-white dark:bg-white dark:text-black"
          : "border-black/8 bg-[#fcfbf9] hover:bg-white dark:border-white/10 dark:bg-[#151618] dark:text-white dark:hover:bg-[#1a1b1d]"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold">
            {card.brand || "Card"} {maskCard(card.last4)}
          </p>
          <p
            className={`mt-1 text-xs ${
              selected
                ? "text-white/75 dark:text-black/70"
                : "text-neutral-500 dark:text-neutral-400"
            }`}
          >
            {card.cardName || "—"} • {card.expiry || "—"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {card.isPrimary ? (
            <span
              className={`rounded-full border px-3 py-1 text-[11px] font-medium ${
                selected
                  ? "border-white/25 text-white dark:border-black/15 dark:text-black"
                  : "border-black/10 text-black dark:border-white/10 dark:text-white"
              }`}
            >
              {ui.primary}
            </span>
          ) : null}

          {selected ? <CheckCircle2 className="h-5 w-5" /> : null}
        </div>
      </div>
    </button>
  );
}

export default function Payment() {
  const navigate = useNavigate();
  const { language } = useAppContext();

  const checkoutDraft = JSON.parse(
    localStorage.getItem("checkoutDraft") || "null",
  );
  const storedUser = JSON.parse(localStorage.getItem("user") || "null");

  const [form, setForm] = useState({
    cardName: "",
    cardNumberRaw: "",
    expiryRaw: "",
    cvvRaw: "",
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [saveCardForLater, setSaveCardForLater] = useState(true);

  const ui = {
    en: {
      badge: "Payment",
      title: "Complete Payment",
      subtitle: "Enter your payment details to finalize the order securely.",
      paymentInfo: "Payment Information",
      paymentInfoSub: "Your card details are used only to complete this order.",
      secureChip: "Encrypted checkout",
      trusted: "Protected by secure order flow",
      savedCards: "Saved Cards",
      savedCardsSub:
        "Choose a previously used card or continue with a new one.",
      useSavedCard: "Use saved card",
      useNewCard: "Use new card",
      noSavedCards: "No saved cards found.",
      saveCard: "Save this card for next time",
      saveCardHint:
        "Only brand, last 4 digits, expiry, and cardholder are saved locally.",
      cardName: "Cardholder Name",
      cardNumber: "Card Number",
      expiry: "Expiry Date",
      cvv: "CVV",
      cardNamePh: "Name as written on card",
      cardNumberPh: "1234 5678 9012 3456",
      expiryPh: "MM/YY",
      cvvPh: "123",
      cardNameError: "Cardholder name is required.",
      cardNumberError: "Card number must be 16 digits.",
      expiryError: "Enter a valid expiry date.",
      cvvError: "CVV must be 3 digits.",
      backCheckout: "Back to Checkout",
      payNow: "Pay Now",
      processing: "Processing...",
      orderSummary: "Order Summary",
      orderSummarySub: "Review the final amount before confirming payment.",
      subtotal: "Subtotal",
      shipping: "Shipping",
      total: "Total",
      free: "Free",
      size: "size",
      qty: "qty",
      noDraft: "No checkout data found.",
      backHome: "Back Home",
      serverError: "Server error",
      orderFailed: "Order failed",
      paymentPreview: "Payment Preview",
      paymentPreviewSub:
        "A quick summary of your payment choice before submission.",
      paymentMethod: "Payment Method",
      cardholder: "Cardholder",
      noCardYet: "Your payment preview will appear here.",
      primary: "Primary",
      selected: "Selected",
      savedCardReady: "Saved card selected for payment.",
    },
    tr: {
      badge: "Ödeme",
      title: "Ödemeyi Tamamla",
      subtitle:
        "Siparişi güvenli şekilde tamamlamak için ödeme bilgilerini gir.",
      paymentInfo: "Ödeme Bilgileri",
      paymentInfoSub:
        "Kart bilgilerin yalnızca bu siparişi tamamlamak için kullanılır.",
      secureChip: "Şifreli ödeme",
      trusted: "Güvenli sipariş akışı ile korunur",
      savedCards: "Kayıtlı Kartlar",
      savedCardsSub:
        "Önceden kullanılan kartını seç veya yeni kart ile devam et.",
      useSavedCard: "Kayıtlı kartı kullan",
      useNewCard: "Yeni kart kullan",
      noSavedCards: "Kayıtlı kart bulunamadı.",
      saveCard: "Bu kartı sonraki kullanım için kaydet",
      saveCardHint:
        "Sadece marka, son 4 hane, son kullanma ve kart sahibi adı lokal olarak saklanır.",
      cardName: "Kart Üzerindeki İsim",
      cardNumber: "Kart Numarası",
      expiry: "Son Kullanma",
      cvv: "CVV",
      cardNamePh: "Kart üzerindeki isim",
      cardNumberPh: "1234 5678 9012 3456",
      expiryPh: "AA/YY",
      cvvPh: "123",
      cardNameError: "Kart sahibi adı zorunludur.",
      cardNumberError: "Kart numarası 16 hane olmalıdır.",
      expiryError: "Geçerli bir son kullanma tarihi girin.",
      cvvError: "CVV 3 hane olmalıdır.",
      backCheckout: "Checkout'a Dön",
      payNow: "Şimdi Öde",
      processing: "İşleniyor...",
      orderSummary: "Sipariş Özeti",
      orderSummarySub: "Ödemeyi onaylamadan önce toplam tutarı kontrol et.",
      subtotal: "Ara Toplam",
      shipping: "Kargo",
      total: "Toplam",
      free: "Ücretsiz",
      size: "beden",
      qty: "adet",
      noDraft: "Checkout verisi bulunamadı.",
      backHome: "Ana Sayfa",
      serverError: "Sunucu hatası",
      orderFailed: "Sipariş oluşturulamadı",
      paymentPreview: "Ödeme Önizlemesi",
      paymentPreviewSub: "Göndermeden önce ödeme seçiminin kısa özeti.",
      paymentMethod: "Ödeme Yöntemi",
      cardholder: "Kart Sahibi",
      noCardYet: "Ödeme önizlemesi burada görünecek.",
      primary: "Birincil",
      selected: "Seçildi",
      savedCardReady: "Kayıtlı kart ödeme için seçildi.",
    },
  }[language] || {
    badge: "Payment",
    title: "Complete Payment",
    subtitle: "Enter your payment details to finalize the order securely.",
  };

  const total = useMemo(
    () => Number(checkoutDraft?.total || 0),
    [checkoutDraft],
  );
  const subtotal = useMemo(
    () => Number(checkoutDraft?.subtotal || 0),
    [checkoutDraft],
  );
  const shippingFee = useMemo(
    () => Number(checkoutDraft?.shippingFee || 0),
    [checkoutDraft],
  );

  const savedCards = useMemo(() => {
    if (!storedUser?.id) return [];
    try {
      const raw = JSON.parse(localStorage.getItem("savedPaymentCards") || "[]");
      return raw.filter((item) => item.userId === storedUser.id);
    } catch {
      return [];
    }
  }, [storedUser?.id]);

  const defaultSavedCardId = useMemo(() => {
    const primary = savedCards.find((item) => item.isPrimary) || savedCards[0];
    return primary?.id || "";
  }, [savedCards]);

  const [paymentMode, setPaymentMode] = useState(
    storedUser?.id && savedCards.length > 0 ? "saved" : "new",
  );
  const [selectedSavedCardId, setSelectedSavedCardId] =
    useState(defaultSavedCardId);

  useEffect(() => {
    if (storedUser?.id && savedCards.length > 0) {
      setPaymentMode("saved");
      setSelectedSavedCardId(defaultSavedCardId);
    } else {
      setPaymentMode("new");
      setSelectedSavedCardId("");
    }
  }, [storedUser?.id, savedCards.length, defaultSavedCardId]);

  const selectedSavedCard = useMemo(() => {
    return (
      savedCards.find(
        (item) => String(item.id) === String(selectedSavedCardId),
      ) || null
    );
  }, [savedCards, selectedSavedCardId]);

  const cardType = useMemo(
    () => detectCardType(form.cardNumberRaw),
    [form.cardNumberRaw],
  );
  const displayedCardNumber = useMemo(
    () => formatCardNumber(form.cardNumberRaw),
    [form.cardNumberRaw],
  );
  const displayedExpiry = useMemo(
    () => formatExpiry(form.expiryRaw),
    [form.expiryRaw],
  );

  const validateForm = () => {
    if (paymentMode === "saved" && selectedSavedCard) {
      setErrors({});
      return true;
    }

    const nextErrors = {};

    if (!form.cardName.trim()) nextErrors.cardName = ui.cardNameError;
    if (form.cardNumberRaw.length !== 16)
      nextErrors.cardNumber = ui.cardNumberError;
    if (!validateExpiry(form.expiryRaw)) nextErrors.expiry = ui.expiryError;
    if (form.cvvRaw.length !== 3) nextErrors.cvv = ui.cvvError;

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleCardNameChange = (e) => {
    const value = e.target.value;
    setForm((prev) => ({ ...prev, cardName: value }));
    if (errors.cardName) setErrors((prev) => ({ ...prev, cardName: "" }));
  };

  const handleCardNumberChange = (e) => {
    const raw = digitsOnly(e.target.value).slice(0, 16);
    setForm((prev) => ({ ...prev, cardNumberRaw: raw }));
    if (errors.cardNumber) setErrors((prev) => ({ ...prev, cardNumber: "" }));
  };

  const handleExpiryChange = (e) => {
    const raw = digitsOnly(e.target.value).slice(0, 4);
    setForm((prev) => ({ ...prev, expiryRaw: raw }));
    if (errors.expiry) setErrors((prev) => ({ ...prev, expiry: "" }));
  };

  const handleCvvChange = (e) => {
    const raw = digitsOnly(e.target.value).slice(0, 3);
    setForm((prev) => ({ ...prev, cvvRaw: raw }));
    if (errors.cvv) setErrors((prev) => ({ ...prev, cvv: "" }));
  };

  const saveCardMetaIfNeeded = () => {
    if (!storedUser?.id) return;
    if (paymentMode !== "new") return;
    if (!saveCardForLater) return;
    if (!form.cardNumberRaw || form.cardNumberRaw.length !== 16) return;

    const allSavedCards = JSON.parse(
      localStorage.getItem("savedPaymentCards") || "[]",
    );
    const userCards = allSavedCards.filter(
      (item) => item.userId === storedUser.id,
    );

    const brand = detectCardType(form.cardNumberRaw);
    const last4 = form.cardNumberRaw.slice(-4);
    const expiry = formatExpiry(form.expiryRaw);

    const duplicate = userCards.find(
      (item) =>
        item.last4 === last4 &&
        item.expiry === expiry &&
        item.cardName === form.cardName &&
        item.brand === brand,
    );

    if (duplicate) return;

    const newCard = {
      id:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}`,
      userId: storedUser.id,
      cardName: form.cardName.trim(),
      brand,
      last4,
      expiry,
      isPrimary: userCards.length === 0,
      createdAt: new Date().toISOString(),
    };

    localStorage.setItem(
      "savedPaymentCards",
      JSON.stringify([newCard, ...allSavedCards]),
    );
  };

  const handlePayment = async () => {
    if (!checkoutDraft) return;
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const response = await fetch(
        "http://127.0.0.1:5001/api/orders/checkout",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            user_id: checkoutDraft.userId || null,
            guest_id: checkoutDraft.guestId || null,
            customer_name: checkoutDraft.customer.fullName,
            customer_email: checkoutDraft.customer.email,
            customer_phone: checkoutDraft.customer.phone,
            shipping_address: `${checkoutDraft.shippingAddress.addressTitle || ""}, ${checkoutDraft.shippingAddress.neighborhood || ""}, ${checkoutDraft.shippingAddress.street || ""}, No: ${checkoutDraft.shippingAddress.buildingNo || ""}, Daire: ${checkoutDraft.shippingAddress.apartmentNo || ""}, ${checkoutDraft.shippingAddress.district || ""}, ${checkoutDraft.shippingAddress.state || ""}, ${checkoutDraft.shippingAddress.postalCode || ""}, ${checkoutDraft.shippingAddress.country || ""}`,
            items: checkoutDraft.items,
            subtotal: checkoutDraft.subtotal,
            shipping_fee: checkoutDraft.shippingFee,
            total: checkoutDraft.total,
          }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        alert(result.error || ui.orderFailed);
        setIsSubmitting(false);
        return;
      }

      saveCardMetaIfNeeded();

      localStorage.setItem("cart", JSON.stringify([]));
      localStorage.removeItem("checkoutDraft");
      window.dispatchEvent(new Event("cartUpdated"));

      const successOrder = {
        orderNumber: result.order_number,
        trackingNumber: result.tracking_number,
        customer: checkoutDraft.customer,
        shippingAddress: checkoutDraft.shippingAddress,
        items: checkoutDraft.items,
        total: checkoutDraft.total,
      };

      navigate(`/order-success/${result.order_number}`, {
        state: { order: successOrder },
      });
    } catch (error) {
      console.error(error);
      alert(ui.serverError);
      setIsSubmitting(false);
    }
  };

  if (!checkoutDraft) {
    return (
      <Layout>
        <div className="min-h-screen bg-[#f8f6f2] text-neutral-950 dark:bg-[#0b0b0c] dark:text-white">
          <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
            <div className="rounded-[30px] border border-black/8 bg-white/95 p-8 text-center shadow-[0_18px_46px_rgba(0,0,0,0.05)] dark:border-white/10 dark:bg-[#111214]/95">
              <h1 className="text-3xl font-semibold">{ui.noDraft}</h1>
              <button
                type="button"
                onClick={() => navigate("/")}
                className="mt-6 inline-flex h-12 items-center justify-center rounded-2xl bg-black px-6 text-sm font-medium text-white transition hover:opacity-90 dark:bg-white dark:text-black"
              >
                {ui.backHome}
              </button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  const previewBrand =
    paymentMode === "saved" ? selectedSavedCard?.brand : cardType || "Card";
  const previewCardholder =
    paymentMode === "saved" ? selectedSavedCard?.cardName : form.cardName;
  const previewExpiry =
    paymentMode === "saved" ? selectedSavedCard?.expiry : displayedExpiry;
  const previewMasked =
    paymentMode === "saved"
      ? maskCard(selectedSavedCard?.last4)
      : maskCard(form.cardNumberRaw);

  return (
    <Layout>
      <div className="min-h-screen bg-[#f8f6f2] text-neutral-950 dark:bg-[#0b0b0c] dark:text-white">
        <div className="mx-auto max-w-7xl px-4 pb-10 pt-3 sm:px-6 lg:px-6">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="mb-6"
          >
            <div className="rounded-[34px] border border-black/8 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.96)_0%,rgba(248,246,242,0.98)_46%,rgba(240,236,229,0.92)_100%)] px-5 py-6 shadow-[0_20px_55px_rgba(0,0,0,0.035)] dark:border-white/10 dark:bg-[radial-gradient(circle_at_top_left,rgba(24,24,26,1)_0%,rgba(15,15,17,1)_50%,rgba(11,11,12,1)_100%)] sm:px-7 sm:py-8 lg:px-10 lg:py-10">
              <div className="mb-5 inline-flex items-center gap-3 rounded-full border border-black/10 bg-white/70 px-4 py-2 text-[11px] uppercase tracking-[0.28em] text-neutral-700 backdrop-blur-xl dark:border-white/10 dark:bg-white/5 dark:text-neutral-300">
                <LockKeyhole className="h-4 w-4" />
                {ui.badge}
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
                <h1 className="text-4xl font-semibold leading-tight tracking-[-0.04em] sm:text-5xl lg:text-6xl">
                  {ui.title}
                </h1>

                <div>
                  <p className="max-w-xl text-sm leading-7 text-neutral-600 dark:text-neutral-300 sm:text-base">
                    {ui.subtitle}
                  </p>

                  <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/80 px-4 py-2 text-xs font-medium text-neutral-700 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300">
                    <ShieldCheck className="h-4 w-4" />
                    {ui.trusted}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.08fr_0.92fr]">
            <div className="space-y-6">
              {storedUser?.id ? (
                <div className="rounded-[30px] border border-black/8 bg-white/95 p-6 shadow-[0_18px_46px_rgba(0,0,0,0.05)] dark:border-white/10 dark:bg-[#111214]/95 sm:p-7">
                  <div className="mb-6 flex items-start gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full border border-black/10 bg-white dark:border-white/10 dark:bg-[#18191b]">
                      <BadgeCheck className="h-5 w-5" />
                    </div>

                    <div>
                      <h2 className="text-[1.55rem] font-semibold tracking-[-0.03em]">
                        {ui.savedCards}
                      </h2>
                      <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                        {ui.savedCardsSub}
                      </p>
                    </div>
                  </div>

                  <div className="mb-5 flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => setPaymentMode("saved")}
                      disabled={savedCards.length === 0}
                      className={`inline-flex h-11 items-center justify-center rounded-2xl px-5 text-sm font-medium transition ${
                        paymentMode === "saved"
                          ? "bg-black text-white dark:bg-white dark:text-black"
                          : "border border-black/10 bg-[#fcfbf9] text-black hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:bg-[#151618] dark:text-white dark:hover:bg-white/5"
                      }`}
                    >
                      {ui.useSavedCard}
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMode("new")}
                      className={`inline-flex h-11 items-center justify-center gap-2 rounded-2xl px-5 text-sm font-medium transition ${
                        paymentMode === "new"
                          ? "bg-black text-white dark:bg-white dark:text-black"
                          : "border border-black/10 bg-[#fcfbf9] text-black hover:bg-black/5 dark:border-white/10 dark:bg-[#151618] dark:text-white dark:hover:bg-white/5"
                      }`}
                    >
                      <Plus className="h-4 w-4" />
                      {ui.useNewCard}
                    </button>
                  </div>

                  {paymentMode === "saved" ? (
                    savedCards.length === 0 ? (
                      <div className="rounded-[24px] border border-dashed border-black/10 bg-[#faf9f7] px-5 py-8 text-sm text-neutral-500 dark:border-white/10 dark:bg-[#151618] dark:text-neutral-400">
                        {ui.noSavedCards}
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {savedCards.map((card) => (
                          <SavedCardItem
                            key={card.id}
                            card={card}
                            selected={
                              String(card.id) === String(selectedSavedCardId)
                            }
                            onSelect={() => setSelectedSavedCardId(card.id)}
                            ui={ui}
                          />
                        ))}
                      </div>
                    )
                  ) : null}
                </div>
              ) : null}

              <div className="rounded-[30px] border border-black/8 bg-white/95 p-6 shadow-[0_18px_46px_rgba(0,0,0,0.05)] dark:border-white/10 dark:bg-[#111214]/95 sm:p-7">
                <div className="mb-6 flex items-start gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full border border-black/10 bg-white dark:border-white/10 dark:bg-[#18191b]">
                    <CreditCard className="h-5 w-5" />
                  </div>

                  <div>
                    <h2 className="text-[1.55rem] font-semibold tracking-[-0.03em]">
                      {ui.paymentInfo}
                    </h2>
                    <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                      {ui.paymentInfoSub}
                    </p>
                  </div>
                </div>

                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
                  <ShieldCheck className="h-4 w-4" />
                  {ui.secureChip}
                </div>

                {paymentMode === "saved" && selectedSavedCard ? (
                  <div className="rounded-[24px] border border-black/8 bg-[#faf9f7] p-5 dark:border-white/10 dark:bg-[#151618]">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold">
                          {selectedSavedCard.brand || "Card"}{" "}
                          {maskCard(selectedSavedCard.last4)}
                        </p>
                        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                          {selectedSavedCard.cardName || "—"} •{" "}
                          {selectedSavedCard.expiry || "—"}
                        </p>
                      </div>

                      <span className="rounded-full border border-black/10 px-3 py-1 text-xs font-medium dark:border-white/10">
                        {ui.selected}
                      </span>
                    </div>

                    <p className="mt-4 text-sm text-neutral-500 dark:text-neutral-400">
                      {ui.savedCardReady}
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 gap-5">
                      <PaymentInputField
                        label={ui.cardName}
                        value={form.cardName}
                        onChange={handleCardNameChange}
                        placeholder={ui.cardNamePh}
                        icon={UserRound}
                        error={errors.cardName}
                        autoComplete="cc-name"
                      />

                      <PaymentInputField
                        label={ui.cardNumber}
                        value={displayedCardNumber}
                        onChange={handleCardNumberChange}
                        placeholder={ui.cardNumberPh}
                        icon={CreditCard}
                        helper={cardType || undefined}
                        error={errors.cardNumber}
                        maxLength={19}
                        inputMode="numeric"
                        autoComplete="cc-number"
                      />

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <PaymentInputField
                          label={ui.expiry}
                          value={displayedExpiry}
                          onChange={handleExpiryChange}
                          placeholder={ui.expiryPh}
                          icon={CalendarRange}
                          error={errors.expiry}
                          maxLength={5}
                          inputMode="numeric"
                          autoComplete="cc-exp"
                        />

                        <PaymentInputField
                          label={ui.cvv}
                          value={form.cvvRaw}
                          onChange={handleCvvChange}
                          placeholder={ui.cvvPh}
                          icon={KeyRound}
                          error={errors.cvv}
                          maxLength={3}
                          inputMode="numeric"
                          autoComplete="cc-csc"
                        />
                      </div>
                    </div>

                    {storedUser?.id ? (
                      <div className="mt-5 rounded-[22px] border border-black/8 bg-[#faf9f7] p-4 dark:border-white/10 dark:bg-[#151618]">
                        <label className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={saveCardForLater}
                            onChange={(e) =>
                              setSaveCardForLater(e.target.checked)
                            }
                            className="mt-1 h-4 w-4 rounded border-black/20"
                          />
                          <div>
                            <p className="text-sm font-medium">{ui.saveCard}</p>
                            <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                              {ui.saveCardHint}
                            </p>
                          </div>
                        </label>
                      </div>
                    ) : null}
                  </>
                )}

                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-black/10 bg-white px-5 text-sm font-medium text-neutral-900 transition hover:bg-black/5 dark:border-white/10 dark:bg-[#18191b] dark:text-white dark:hover:bg-white/5"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    {ui.backCheckout}
                  </button>

                  <button
                    type="button"
                    onClick={handlePayment}
                    disabled={isSubmitting}
                    className="inline-flex h-12 flex-1 items-center justify-center rounded-2xl bg-black px-5 text-sm font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-white dark:text-black"
                  >
                    {isSubmitting ? ui.processing : ui.payNow}
                  </button>
                </div>
              </div>

              <div className="rounded-[30px] border border-black/8 bg-white/95 p-6 shadow-[0_18px_46px_rgba(0,0,0,0.05)] dark:border-white/10 dark:bg-[#111214]/95 sm:p-7">
                <div className="mb-5 flex items-start gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full border border-black/10 bg-white dark:border-white/10 dark:bg-[#18191b]">
                    <ReceiptText className="h-5 w-5" />
                  </div>

                  <div>
                    <h2 className="text-[1.55rem] font-semibold tracking-[-0.03em]">
                      {ui.paymentPreview}
                    </h2>
                    <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                      {ui.paymentPreviewSub}
                    </p>
                  </div>
                </div>

                <div className="rounded-[24px] border border-black/8 bg-[#faf9f7] p-5 dark:border-white/10 dark:bg-[#151618]">
                  {previewCardholder || previewMasked || previewExpiry ? (
                    <>
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-[11px] uppercase tracking-[0.22em] text-neutral-500 dark:text-neutral-400">
                            {ui.paymentMethod}
                          </p>
                          <p className="mt-2 text-base font-semibold">
                            {previewBrand || "Card"}
                          </p>
                        </div>

                        <div className="rounded-full border border-black/10 px-3 py-1 text-xs font-medium dark:border-white/10">
                          {previewMasked}
                        </div>
                      </div>

                      <div className="mt-5 grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-[11px] uppercase tracking-[0.22em] text-neutral-500 dark:text-neutral-400">
                            {ui.cardholder}
                          </p>
                          <p className="mt-2 text-sm font-medium">
                            {previewCardholder || "—"}
                          </p>
                        </div>

                        <div>
                          <p className="text-[11px] uppercase tracking-[0.22em] text-neutral-500 dark:text-neutral-400">
                            {ui.expiry}
                          </p>
                          <p className="mt-2 text-sm font-medium">
                            {previewExpiry || "—"}
                          </p>
                        </div>
                      </div>
                    </>
                  ) : (
                    <p className="text-sm text-neutral-500 dark:text-neutral-400">
                      {ui.noCardYet}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div>
              <div className="sticky top-[110px] rounded-[30px] border border-black/8 bg-white/95 p-6 shadow-[0_18px_46px_rgba(0,0,0,0.05)] dark:border-white/10 dark:bg-[#111214]/95 sm:p-7">
                <h2 className="text-[2rem] font-semibold tracking-[-0.03em]">
                  {ui.orderSummary}
                </h2>
                <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                  {ui.orderSummarySub}
                </p>

                <div className="mt-6 space-y-4">
                  {checkoutDraft.items?.map((item, index) => (
                    <div
                      key={`${item.id}-${index}`}
                      className="flex items-center justify-between gap-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-medium">{item.title}</p>
                        <p className="text-neutral-500 dark:text-neutral-400">
                          {ui.size}: {item.size} • {ui.qty}: {item.quantity}
                        </p>
                      </div>

                      <span className="font-medium">
                        $
                        {(
                          Number(item.price || 0) * Number(item.quantity || 1)
                        ).toFixed(2)}
                      </span>
                    </div>
                  ))}

                  <div className="h-px bg-black/8 dark:bg-white/10" />

                  <div className="flex items-center justify-between text-sm text-neutral-600 dark:text-neutral-300">
                    <span>{ui.subtotal}</span>
                    <span className="font-medium text-neutral-950 dark:text-white">
                      ${subtotal.toFixed(2)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-sm text-neutral-600 dark:text-neutral-300">
                    <span>{ui.shipping}</span>
                    <span className="font-medium text-neutral-950 dark:text-white">
                      {shippingFee > 0 ? `$${shippingFee.toFixed(2)}` : ui.free}
                    </span>
                  </div>

                  <div className="h-px bg-black/8 dark:bg-white/10" />

                  <div className="flex items-center justify-between">
                    <span className="text-base font-medium">{ui.total}</span>
                    <span className="text-2xl font-semibold tracking-[-0.03em]">
                      ${total.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
