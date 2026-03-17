import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  BadgeCheck,
  Building2,
  ChevronDown,
  ChevronLeft,
  Home,
  LocateFixed,
  LockKeyhole,
  Mail,
  MapPin,
  MapPinned,
  Phone,
  Plus,
  ReceiptText,
  UserRound,
} from "lucide-react";
import { State, City } from "country-state-city";
import Layout from "../components/Layout";
import { useAppContext } from "../context/AppContext";

const TURKEY_CODE = "TR";
const COUNTRY_NAME = "Turkey";

function normalizePhone(value) {
  let cleaned = String(value || "").replace(/[^\d+]/g, "");

  if (!cleaned.startsWith("+90")) {
    cleaned = cleaned.replace(/^\+?90?/, "");
    cleaned = `+90${cleaned}`;
  }

  const digits = cleaned.replace("+90", "").replace(/\D/g, "").slice(0, 10);
  return `+90${digits}`;
}

function formatPhoneForInput(value) {
  const normalized = normalizePhone(value);
  const raw = normalized.replace("+90", "");

  const p1 = raw.slice(0, 3);
  const p2 = raw.slice(3, 6);
  const p3 = raw.slice(6, 8);
  const p4 = raw.slice(8, 10);

  return ["+90", p1, p2, p3, p4].filter(Boolean).join(" ");
}

function isValidTurkeyPhone(value) {
  const digits = normalizePhone(value).replace("+90", "");
  return digits.length === 10 && digits.startsWith("5");
}

function getPostalSuggestionFromStateCode(stateIsoCode) {
  const code = String(stateIsoCode || "").trim();
  if (!/^\d+$/.test(code)) return "";
  return `${code.padStart(2, "0")}000`;
}

function parsePrice(price) {
  if (typeof price === "number") return Number.isFinite(price) ? price : 0;
  if (typeof price === "string") {
    const cleaned = price.replace(/[^0-9.,-]/g, "").replace(",", ".");
    const parsed = parseFloat(cleaned);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

function parseQty(qty) {
  const parsed = Number(qty);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

const emptyAddressForm = {
  fullName: "",
  email: "",
  phone: "+90",
  postalCode: "",
  neighborhood: "",
  street: "",
  buildingNo: "",
  apartmentNo: "",
  addressTitle: "",
  addressDescription: "",
};

export default function CheckoutFormPage({ mode = "user" }) {
  const { language } = useAppContext();

  const storedUser =
    mode === "user" ? JSON.parse(localStorage.getItem("user") || "null") : null;

  const cartItems = JSON.parse(localStorage.getItem("cart") || "[]");

  const labels = {
    en: {
      badge: mode === "guest" ? "Guest Checkout" : "Secure Checkout",
      title: mode === "guest" ? "Continue as Guest" : "Complete Your Order",
      subtitle:
        mode === "guest"
          ? "Finish your order without creating an account."
          : "Review your details, choose an existing address or add a new one, then continue securely to payment.",
      customerInfo: "Customer Information",
      customerInfoSub: "Your contact details for order updates and delivery.",
      shippingInfo: "Shipping Address",
      shippingInfoSub: "Use a saved address or enter a new one for this order.",
      savedAddresses: "Saved Addresses",
      savedAddressesSub:
        "Select one of your existing addresses or continue with a new address.",
      useSavedAddress: "Use saved address",
      useNewAddress: "Enter new address",
      selected: "Selected",
      orderSummary: "Order Summary",
      fullName: "Full Name",
      email: "Email",
      phone: "Phone Number",
      phoneHint:
        "Required field • starts with +90 and uses real TR mobile format",
      country: "Country",
      state: "City / Province",
      district: "District / Ilce",
      postalCode: "Postal Code",
      neighborhood: "Neighborhood",
      street: "Street Address",
      buildingNo: "Building No",
      apartmentNo: "Apartment No",
      addressTitle: "Address Title",
      addressDescription: "Address Description",
      countryFixed: "Turkey",
      countryFixedChip: "Country fixed: Turkey",
      selectState: "Select city / province",
      selectDistrict: "Select district / ilce",
      selectDistrictFirst: "Select city first",
      addressTitlePlaceholder: "Home / Work / Office",
      addressDescriptionPlaceholder:
        "Delivery note, floor, entrance, nearby landmark...",
      streetPlaceholder: "Street, avenue, site, building entrance",
      neighborhoodPlaceholder: "Neighborhood / Area",
      buildingPlaceholder: "Building no",
      apartmentPlaceholder: "Apartment / unit",
      fullNamePlaceholder: "Recipient full name",
      phonePlaceholder: "+90 5xx xxx xx xx",
      postalPlaceholder: "5-digit postal code",
      subtotal: "Subtotal",
      shipping: "Shipping",
      total: "Total",
      free: "Free",
      continuePayment: "Continue to Payment",
      requiredError: "Please fill in all required fields correctly.",
      emptyCart: "Your cart is empty.",
      backToCart: "Back to Cart",
      size: "size",
      qty: "qty",
      saveAddressHint:
        "If you are signed in, this address can be reused later from your account.",
      guestNotice:
        "As a guest, your order will be trackable with your order number.",
      userNotice:
        "After successful payment, your order will appear in your account.",
      paymentStep: "Next step: payment",
      postalSuggested: "Suggested from selected city",
      useSuggestion: "Use suggestion",
      postalHelp: "5 digits only",
      previewTitle: "Delivery Preview",
      previewText:
        "This is how your delivery information will appear before payment.",
      previewFallback: "Your delivery preview will appear here.",
      recipient: "Recipient",
      customerVerified: "Verified account",
      required: "Required field",
      noSavedAddress: "No saved address found.",
      primary: "Primary",
      addNewAddressCta: "Add new address for this order",
      selectedAddressTitle: "Selected Address",
    },
    tr: {
      badge: mode === "guest" ? "Misafir Ödeme" : "Güvenli Ödeme",
      title:
        mode === "guest" ? "Misafir Olarak Devam Et" : "Siparişini Tamamla",
      subtitle:
        mode === "guest"
          ? "Hesap oluşturmadan siparişini tamamlayabilirsin."
          : "Bilgilerini kontrol et, kayıtlı adresini seç veya yeni adres ekle, ardından güvenli şekilde ödeme adımına geç.",
      customerInfo: "Müşteri Bilgileri",
      customerInfoSub:
        "Sipariş güncellemeleri ve teslimat için iletişim bilgilerin.",
      shippingInfo: "Teslimat Adresi",
      shippingInfoSub:
        "Bu sipariş için kayıtlı adresini seç veya yeni bir adres gir.",
      savedAddresses: "Kayıtlı Adresler",
      savedAddressesSub:
        "Mevcut adreslerinden birini seç veya yeni adres ile devam et.",
      useSavedAddress: "Kayıtlı adresi kullan",
      useNewAddress: "Yeni adres gir",
      selected: "Seçildi",
      orderSummary: "Sipariş Özeti",
      fullName: "Ad Soyad",
      email: "E-posta",
      phone: "Telefon Numarası",
      phoneHint: "Zorunlu alan • +90 ile başlayan geçerli TR mobil formatı",
      country: "Ülke",
      state: "İl",
      district: "İlçe",
      postalCode: "Posta Kodu",
      neighborhood: "Mahalle",
      street: "Açık Adres",
      buildingNo: "Bina No",
      apartmentNo: "Daire No",
      addressTitle: "Adres Başlığı",
      addressDescription: "Adres Tarifi",
      countryFixed: "Türkiye",
      countryFixedChip: "Sabit ülke: Türkiye",
      selectState: "İl seçiniz",
      selectDistrict: "İlçe seçiniz",
      selectDistrictFirst: "Önce il seçin",
      addressTitlePlaceholder: "Ev / İş / Ofis",
      addressDescriptionPlaceholder:
        "Teslimat notu, kat, giriş, yakın bir nokta...",
      streetPlaceholder: "Cadde, sokak, site, bina girişi",
      neighborhoodPlaceholder: "Mahalle",
      buildingPlaceholder: "Bina no",
      apartmentPlaceholder: "Daire / birim",
      fullNamePlaceholder: "Teslim alacak kişi adı",
      phonePlaceholder: "+90 5xx xxx xx xx",
      postalPlaceholder: "5 haneli posta kodu",
      subtotal: "Ara Toplam",
      shipping: "Kargo",
      total: "Toplam",
      free: "Ücretsiz",
      continuePayment: "Ödemeye Devam Et",
      requiredError: "Lütfen zorunlu alanları doğru şekilde doldurun.",
      emptyCart: "Sepetin boş.",
      backToCart: "Sepete Dön",
      size: "beden",
      qty: "adet",
      saveAddressHint:
        "Giriş yaptıysan bu adres daha sonra hesabından tekrar kullanılabilir.",
      guestNotice:
        "Misafir olarak verdiğin siparişi sipariş numarası ile takip edebilirsin.",
      userNotice:
        "Ödeme başarılı olduktan sonra siparişin hesabında görünecek.",
      paymentStep: "Sıradaki adım ödeme",
      postalSuggested: "Seçilen ilden öneri",
      useSuggestion: "Öneriyi kullan",
      postalHelp: "Sadece 5 rakam",
      previewTitle: "Teslimat Önizlemesi",
      previewText: "Ödemeden önce teslimat bilgilerinin bu şekilde görünecek.",
      previewFallback: "Teslimat önizlemesi burada görünecek.",
      recipient: "Teslim alacak kişi",
      customerVerified: "Doğrulanmış hesap",
      required: "Zorunlu alan",
      noSavedAddress: "Kayıtlı adres bulunamadı.",
      primary: "Birincil",
      addNewAddressCta: "Bu sipariş için yeni adres ekle",
      selectedAddressTitle: "Seçilen Adres",
    },
  };

  const ui = labels[language] || labels.en;

  const savedAddressesForUser = useMemo(() => {
    if (!storedUser?.id) return [];
    try {
      const saved = JSON.parse(localStorage.getItem("savedAddresses") || "[]");
      return saved.filter((item) => item.userId === storedUser.id);
    } catch {
      return [];
    }
  }, [storedUser?.id]);

  const defaultSelectedAddressId = useMemo(() => {
    const primary =
      savedAddressesForUser.find((item) => item.isPrimary) ||
      savedAddressesForUser[0];
    return primary?.id || "";
  }, [savedAddressesForUser]);

  const [addressMode, setAddressMode] = useState(
    savedAddressesForUser.length > 0 ? "saved" : "new",
  );
  const [selectedSavedAddressId, setSelectedSavedAddressId] = useState(
    defaultSelectedAddressId,
  );

  const states = useMemo(() => State.getStatesOfCountry(TURKEY_CODE) || [], []);
  const [selectedStateCode, setSelectedStateCode] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [error, setError] = useState("");

  const districts = useMemo(() => {
    if (!selectedStateCode) return [];
    return City.getCitiesOfState(TURKEY_CODE, selectedStateCode) || [];
  }, [selectedStateCode]);

  const selectedState = states.find(
    (item) => item.isoCode === selectedStateCode,
  );

  const [form, setForm] = useState({
    ...emptyAddressForm,
    fullName: storedUser?.name || "",
    email: storedUser?.email || "",
  });

  useEffect(() => {
    setSelectedSavedAddressId(defaultSelectedAddressId);
    setAddressMode(savedAddressesForUser.length > 0 ? "saved" : "new");
  }, [defaultSelectedAddressId, savedAddressesForUser.length]);

  const selectedSavedAddress = useMemo(() => {
    return (
      savedAddressesForUser.find(
        (item) => String(item.id) === String(selectedSavedAddressId),
      ) || null
    );
  }, [savedAddressesForUser, selectedSavedAddressId]);

  useEffect(() => {
    if (addressMode !== "saved") return;

    if (!selectedSavedAddress) {
      setForm({
        ...emptyAddressForm,
        fullName: storedUser?.name || "",
        email: storedUser?.email || "",
      });
      setSelectedStateCode("");
      setSelectedDistrict("");
      return;
    }

    setForm({
      fullName:
        selectedSavedAddress.fullName ||
        storedUser?.name ||
        emptyAddressForm.fullName,
      email:
        selectedSavedAddress.email ||
        storedUser?.email ||
        emptyAddressForm.email,
      phone: normalizePhone(selectedSavedAddress.phone || "+90"),
      postalCode: String(selectedSavedAddress.postalCode || "")
        .replace(/\D/g, "")
        .slice(0, 5),
      neighborhood: selectedSavedAddress.neighborhood || "",
      street: selectedSavedAddress.street || "",
      buildingNo: selectedSavedAddress.buildingNo || "",
      apartmentNo: selectedSavedAddress.apartmentNo || "",
      addressTitle: selectedSavedAddress.addressTitle || "",
      addressDescription: selectedSavedAddress.addressDescription || "",
    });

    const matchedState =
      states.find((item) => item.name === selectedSavedAddress.state) || null;

    setSelectedStateCode(
      selectedSavedAddress.stateCode || matchedState?.isoCode || "",
    );
    setSelectedDistrict(selectedSavedAddress.district || "");
  }, [addressMode, selectedSavedAddress, states, storedUser]);

  useEffect(() => {
    if (addressMode !== "new") return;

    setForm({
      ...emptyAddressForm,
      fullName: storedUser?.name || "",
      email: storedUser?.email || "",
      phone: "+90",
    });
    setSelectedStateCode("");
    setSelectedDistrict("");
  }, [addressMode, storedUser]);

  const suggestedPostalCode = useMemo(() => {
    return getPostalSuggestionFromStateCode(selectedStateCode);
  }, [selectedStateCode]);

  useEffect(() => {
    if (addressMode !== "new") return;
    if (!form.postalCode && suggestedPostalCode) {
      setForm((prev) => ({
        ...prev,
        postalCode: suggestedPostalCode,
      }));
    }
  }, [suggestedPostalCode, form.postalCode, addressMode]);

  const normalizedItems = useMemo(() => {
    return cartItems.map((item) => {
      const unitPrice = parsePrice(item.price);
      const quantity = parseQty(item.quantity);

      return {
        ...item,
        unitPrice,
        quantity,
        lineTotal: unitPrice * quantity,
      };
    });
  }, [cartItems]);

  const subtotal = useMemo(() => {
    return normalizedItems.reduce((sum, item) => sum + item.lineTotal, 0);
  }, [normalizedItems]);

  const shippingFee = 0;
  const total = subtotal + shippingFee;

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "phone") {
      setForm((prev) => ({
        ...prev,
        phone: normalizePhone(value),
      }));
      return;
    }

    if (name === "postalCode") {
      const cleaned = String(value || "")
        .replace(/\D/g, "")
        .slice(0, 5);
      setForm((prev) => ({
        ...prev,
        postalCode: cleaned,
      }));
      return;
    }

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleStateChange = (e) => {
    const nextCode = e.target.value;
    setSelectedStateCode(nextCode);
    setSelectedDistrict("");

    setForm((prev) => ({
      ...prev,
      postalCode:
        prev.postalCode && prev.postalCode.length === 5
          ? prev.postalCode
          : getPostalSuggestionFromStateCode(nextCode),
    }));
  };

  const validateForm = () => {
    const requiredFields = [
      form.fullName,
      form.email,
      form.phone,
      selectedStateCode,
      selectedDistrict,
      form.postalCode,
      form.neighborhood,
      form.street,
      form.buildingNo,
      form.addressTitle,
      form.addressDescription,
    ];

    const allFilled = requiredFields.every(
      (field) => String(field || "").trim() !== "",
    );

    if (!allFilled) return false;
    if (!isValidTurkeyPhone(form.phone)) return false;
    if (!/^\d{5}$/.test(form.postalCode)) return false;

    return true;
  };

  const persistUserAddress = () => {
    if (!storedUser?.id) return;

    if (addressMode === "saved" && selectedSavedAddress) {
      return;
    }

    const savedAddresses = JSON.parse(
      localStorage.getItem("savedAddresses") || "[]",
    );

    const existingForUser = savedAddresses.filter(
      (item) => item.userId === storedUser.id,
    );

    const normalizedAddress = {
      id:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}`,
      userId: storedUser.id,
      fullName: form.fullName,
      email: form.email,
      phone: normalizePhone(form.phone),
      country: COUNTRY_NAME,
      countryCode: TURKEY_CODE,
      state: selectedState?.name || "",
      stateCode: selectedStateCode,
      district: selectedDistrict,
      postalCode: form.postalCode,
      neighborhood: form.neighborhood,
      street: form.street,
      buildingNo: form.buildingNo,
      apartmentNo: form.apartmentNo,
      addressTitle: form.addressTitle,
      addressDescription: form.addressDescription,
      isPrimary: existingForUser.length === 0 ? true : false,
      updatedAt: new Date().toISOString(),
    };

    localStorage.setItem(
      "savedAddresses",
      JSON.stringify([normalizedAddress, ...savedAddresses]),
    );
  };

  const getActiveShippingAddress = () => {
    if (addressMode === "saved" && selectedSavedAddress) {
      return {
        country: COUNTRY_NAME,
        countryCode: TURKEY_CODE,
        state: selectedSavedAddress.state || "",
        stateCode:
          selectedSavedAddress.stateCode ||
          states.find((item) => item.name === selectedSavedAddress.state)
            ?.isoCode ||
          "",
        district: selectedSavedAddress.district || "",
        postalCode: String(selectedSavedAddress.postalCode || ""),
        neighborhood: selectedSavedAddress.neighborhood || "",
        street: selectedSavedAddress.street || "",
        buildingNo: selectedSavedAddress.buildingNo || "",
        apartmentNo: selectedSavedAddress.apartmentNo || "",
        addressTitle: selectedSavedAddress.addressTitle || "",
        addressDescription: selectedSavedAddress.addressDescription || "",
      };
    }

    return {
      country: COUNTRY_NAME,
      countryCode: TURKEY_CODE,
      state: selectedState?.name || "",
      stateCode: selectedStateCode,
      district: selectedDistrict,
      postalCode: form.postalCode,
      neighborhood: form.neighborhood,
      street: form.street,
      buildingNo: form.buildingNo,
      apartmentNo: form.apartmentNo,
      addressTitle: form.addressTitle,
      addressDescription: form.addressDescription,
    };
  };

  const handleContinueToPayment = () => {
    setError("");

    if (normalizedItems.length === 0) {
      setError(ui.emptyCart);
      return;
    }

    if (!validateForm()) {
      setError(ui.requiredError);
      return;
    }

    persistUserAddress();

    let guestId = localStorage.getItem("guest_id");

    if (!storedUser?.id && !guestId) {
      guestId = `guest_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      localStorage.setItem("guest_id", guestId);
    }

    const activeShippingAddress = getActiveShippingAddress();

    const checkoutDraft = {
      checkoutType: mode,
      userId: storedUser?.id || null,
      guestId: !storedUser?.id ? guestId : null,
      customer: {
        fullName: form.fullName,
        email: form.email,
        phone: normalizePhone(form.phone),
      },
      shippingAddress: activeShippingAddress,
      items: normalizedItems.map((item) => ({
        id: item.id,
        title: item.title,
        size: item.size,
        quantity: item.quantity,
        price: item.unitPrice,
        image: item.image || "",
        category: item.category || "",
        color: item.color || null,
      })),
      subtotal,
      shippingFee,
      total,
      createdAt: new Date().toISOString(),
    };

    localStorage.setItem("checkoutDraft", JSON.stringify(checkoutDraft));
    window.location.assign("/payment");
  };

  const handleBackToCart = () => {
    window.location.assign("/cart");
  };

  const sectionClass =
    "rounded-[32px] border border-black/8 bg-white/95 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.04)] dark:border-white/10 dark:bg-[#111214] sm:p-6";

  const InputField = ({
    label,
    name,
    value,
    onChange,
    placeholder,
    icon: Icon,
    readOnly = false,
    type = "text",
    maxLength,
    helper,
  }) => (
    <div className="space-y-2">
      <label className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.22em] text-neutral-500 dark:text-neutral-400">
        {Icon ? <Icon className="h-4 w-4" /> : null}
        <span>{label}</span>
      </label>

      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        readOnly={readOnly}
        maxLength={maxLength}
        placeholder={placeholder}
        className={`h-14 w-full rounded-2xl border border-black/10 bg-[#fcfbf9] px-4 text-[15px] text-black outline-none transition placeholder:text-neutral-400 focus:border-black/25 focus:bg-white dark:border-white/10 dark:bg-[#151618] dark:text-white dark:placeholder:text-neutral-500 dark:focus:border-white/25 dark:focus:bg-[#18191b] ${
          readOnly ? "cursor-default" : ""
        }`}
      />

      {helper ? (
        <p className="text-xs text-neutral-400 dark:text-neutral-500">
          {helper}
        </p>
      ) : (
        <p className="text-xs opacity-0">.</p>
      )}
    </div>
  );

  const SelectField = ({
    label,
    value,
    onChange,
    children,
    icon: Icon,
    disabled = false,
    helper,
  }) => (
    <div className="space-y-2">
      <label className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.22em] text-neutral-500 dark:text-neutral-400">
        {Icon ? <Icon className="h-4 w-4" /> : null}
        <span>{label}</span>
      </label>

      <div className="relative">
        <select
          value={value}
          onChange={onChange}
          disabled={disabled}
          className="h-14 w-full appearance-none rounded-2xl border border-black/10 bg-[#fcfbf9] px-4 pr-12 text-[15px] text-black outline-none transition focus:border-black/25 focus:bg-white disabled:cursor-not-allowed disabled:opacity-80 dark:border-white/10 dark:bg-[#151618] dark:text-white dark:focus:border-white/25 dark:focus:bg-[#18191b]"
        >
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
      </div>

      {helper ? (
        <p className="text-xs text-neutral-400 dark:text-neutral-500">
          {helper}
        </p>
      ) : (
        <p className="text-xs opacity-0">.</p>
      )}
    </div>
  );

  if (normalizedItems.length === 0) {
    return (
      <Layout>
        <div className="min-h-screen bg-[#f8f6f2] text-neutral-950 dark:bg-[#0b0b0c] dark:text-white">
          <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
            <div className="rounded-[32px] border border-black/8 bg-white/95 p-8 text-center shadow-[0_20px_60px_rgba(0,0,0,0.05)] dark:border-white/10 dark:bg-[#111214]">
              <h1 className="text-3xl font-semibold">{ui.emptyCart}</h1>
              <button
                type="button"
                onClick={handleBackToCart}
                className="mt-6 inline-flex h-12 items-center justify-center rounded-2xl bg-black px-6 text-sm font-medium text-white transition hover:opacity-90 dark:bg-white dark:text-black"
              >
                {ui.backToCart}
              </button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  const previewAddress = getActiveShippingAddress();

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
                <div>
                  <h1 className="text-4xl font-semibold leading-tight tracking-[-0.04em] sm:text-5xl lg:text-6xl">
                    {ui.title}
                  </h1>
                </div>

                <div>
                  <p className="max-w-xl text-sm leading-7 text-neutral-600 dark:text-neutral-300 sm:text-base">
                    {ui.subtitle}
                  </p>
                  <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/80 px-4 py-2 text-xs font-medium text-neutral-700 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300">
                    <ReceiptText className="h-4 w-4" />
                    {ui.paymentStep}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.18fr_0.82fr]">
            <div className="space-y-6">
              <div className={sectionClass}>
                <div className="mb-6 flex items-start gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full border border-black/10 bg-white dark:border-white/10 dark:bg-[#18191b]">
                    <UserRound className="h-5 w-5" />
                  </div>

                  <div>
                    <h2 className="text-[1.5rem] font-semibold tracking-[-0.03em]">
                      {ui.customerInfo}
                    </h2>
                    <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                      {ui.customerInfoSub}
                    </p>
                  </div>
                </div>

                {storedUser?.id ? (
                  <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
                    <BadgeCheck className="h-4 w-4" />
                    {ui.customerVerified}
                  </div>
                ) : null}

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <InputField
                    label={ui.fullName}
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    placeholder={ui.fullNamePlaceholder}
                    icon={UserRound}
                    helper={ui.required}
                  />

                  <InputField
                    label={ui.email}
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder={ui.email}
                    icon={Mail}
                    helper={ui.required}
                  />

                  <div className="sm:col-span-2">
                    <InputField
                      label={ui.phone}
                      name="phone"
                      value={formatPhoneForInput(form.phone)}
                      onChange={handleChange}
                      placeholder={ui.phonePlaceholder}
                      icon={Phone}
                      helper={ui.phoneHint}
                    />
                  </div>
                </div>
              </div>

              {storedUser?.id ? (
                <div className={sectionClass}>
                  <div className="mb-6 flex items-start gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full border border-black/10 bg-white dark:border-white/10 dark:bg-[#18191b]">
                      <MapPinned className="h-5 w-5" />
                    </div>

                    <div>
                      <h2 className="text-[1.5rem] font-semibold tracking-[-0.03em]">
                        {ui.savedAddresses}
                      </h2>
                      <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                        {ui.savedAddressesSub}
                      </p>
                    </div>
                  </div>

                  <div className="mb-5 flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => setAddressMode("saved")}
                      className={`inline-flex h-11 items-center justify-center rounded-2xl px-5 text-sm font-medium transition ${
                        addressMode === "saved"
                          ? "bg-black text-white dark:bg-white dark:text-black"
                          : "border border-black/10 bg-[#fcfbf9] text-black hover:bg-black/5 dark:border-white/10 dark:bg-[#151618] dark:text-white dark:hover:bg-white/5"
                      }`}
                    >
                      {ui.useSavedAddress}
                    </button>

                    <button
                      type="button"
                      onClick={() => setAddressMode("new")}
                      className={`inline-flex h-11 items-center justify-center gap-2 rounded-2xl px-5 text-sm font-medium transition ${
                        addressMode === "new"
                          ? "bg-black text-white dark:bg-white dark:text-black"
                          : "border border-black/10 bg-[#fcfbf9] text-black hover:bg-black/5 dark:border-white/10 dark:bg-[#151618] dark:text-white dark:hover:bg-white/5"
                      }`}
                    >
                      <Plus className="h-4 w-4" />
                      {ui.useNewAddress}
                    </button>
                  </div>

                  {addressMode === "saved" ? (
                    savedAddressesForUser.length === 0 ? (
                      <div className="rounded-[24px] border border-dashed border-black/10 bg-[#faf9f7] px-5 py-8 text-sm text-neutral-500 dark:border-white/10 dark:bg-[#151618] dark:text-neutral-400">
                        {ui.noSavedAddress}
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {savedAddressesForUser.map((address, index) => {
                          const isSelected =
                            String(address.id) ===
                            String(selectedSavedAddressId);
                          const isPrimary =
                            Boolean(address.isPrimary) ||
                            (!savedAddressesForUser.some((x) => x.isPrimary) &&
                              index === 0);

                          return (
                            <button
                              key={address.id || index}
                              type="button"
                              onClick={() =>
                                setSelectedSavedAddressId(address.id)
                              }
                              className={`w-full rounded-[24px] border p-5 text-left transition ${
                                isSelected
                                  ? "border-black bg-black text-white dark:border-white dark:bg-white dark:text-black"
                                  : "border-black/8 bg-[#fcfbf9] hover:bg-white dark:border-white/10 dark:bg-[#151618] dark:text-white dark:hover:bg-[#1a1b1d]"
                              }`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-sm font-semibold">
                                    {address.addressTitle ||
                                      ui.selectedAddressTitle}
                                  </span>

                                  {isPrimary ? (
                                    <span
                                      className={`rounded-full border px-3 py-1 text-xs font-medium ${
                                        isSelected
                                          ? "border-white/25 text-white dark:border-black/15 dark:text-black"
                                          : "border-black/10 text-black dark:border-white/10 dark:text-white"
                                      }`}
                                    >
                                      {ui.primary}
                                    </span>
                                  ) : null}
                                </div>

                                {isSelected ? (
                                  <span
                                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                                      isSelected
                                        ? "bg-white/15 text-white dark:bg-black/10 dark:text-black"
                                        : ""
                                    }`}
                                  >
                                    {ui.selected}
                                  </span>
                                ) : null}
                              </div>

                              <p
                                className={`mt-3 text-sm leading-7 ${
                                  isSelected
                                    ? "text-white/85 dark:text-black/80"
                                    : "text-neutral-600 dark:text-neutral-300"
                                }`}
                              >
                                {[
                                  address.country || COUNTRY_NAME,
                                  address.state,
                                  address.district,
                                  address.neighborhood,
                                  address.street,
                                  address.buildingNo
                                    ? `No: ${address.buildingNo}`
                                    : "",
                                  address.apartmentNo
                                    ? `D: ${address.apartmentNo}`
                                    : "",
                                  address.postalCode,
                                ]
                                  .filter(Boolean)
                                  .join(", ")}
                              </p>

                              <p
                                className={`mt-3 text-sm ${
                                  isSelected
                                    ? "text-white/75 dark:text-black/70"
                                    : "text-neutral-500 dark:text-neutral-400"
                                }`}
                              >
                                {address.fullName || form.fullName} •{" "}
                                {formatPhoneForInput(address.phone || "+90")}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    )
                  ) : (
                    <div className="rounded-[24px] border border-black/8 bg-[#faf9f7] px-5 py-5 text-sm text-neutral-600 dark:border-white/10 dark:bg-[#151618] dark:text-neutral-300">
                      {ui.addNewAddressCta}
                    </div>
                  )}
                </div>
              ) : null}

              <div className={sectionClass}>
                <div className="mb-6 flex items-start gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full border border-black/10 bg-white dark:border-white/10 dark:bg-[#18191b]">
                    <MapPinned className="h-5 w-5" />
                  </div>

                  <div>
                    <h2 className="text-[1.5rem] font-semibold tracking-[-0.03em]">
                      {ui.shippingInfo}
                    </h2>
                    <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                      {ui.shippingInfoSub}
                    </p>
                  </div>
                </div>

                <div className="mb-5 inline-flex items-center rounded-full border border-black/10 bg-[#faf9f7] px-4 py-2 text-xs font-medium text-neutral-600 dark:border-white/10 dark:bg-[#151618] dark:text-neutral-300">
                  {ui.countryFixedChip}
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <InputField
                    label={ui.country}
                    value={ui.countryFixed}
                    readOnly
                    icon={LocateFixed}
                  />

                  <SelectField
                    label={ui.state}
                    value={selectedStateCode}
                    onChange={handleStateChange}
                    icon={MapPinned}
                    helper={ui.required}
                  >
                    <option value="">{ui.selectState}</option>
                    {states.map((item) => (
                      <option key={item.isoCode} value={item.isoCode}>
                        {item.name}
                      </option>
                    ))}
                  </SelectField>

                  <SelectField
                    label={ui.district}
                    value={selectedDistrict}
                    onChange={(e) => setSelectedDistrict(e.target.value)}
                    disabled={!selectedStateCode}
                    icon={MapPin}
                    helper={
                      selectedStateCode ? ui.required : ui.selectDistrictFirst
                    }
                  >
                    <option value="">
                      {selectedStateCode
                        ? ui.selectDistrict
                        : ui.selectDistrictFirst}
                    </option>
                    {districts.map((item) => (
                      <option key={item.name} value={item.name}>
                        {item.name}
                      </option>
                    ))}
                  </SelectField>

                  <div className="space-y-2">
                    <label className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.22em] text-neutral-500 dark:text-neutral-400">
                      <MapPinned className="h-4 w-4" />
                      <span>{ui.postalCode}</span>
                    </label>

                    <input
                      name="postalCode"
                      inputMode="numeric"
                      autoComplete="postal-code"
                      value={form.postalCode}
                      onChange={handleChange}
                      placeholder={ui.postalPlaceholder}
                      className="h-14 w-full rounded-2xl border border-black/10 bg-[#fcfbf9] px-4 text-[15px] text-black outline-none transition placeholder:text-neutral-400 focus:border-black/25 focus:bg-white dark:border-white/10 dark:bg-[#151618] dark:text-white dark:placeholder:text-neutral-500 dark:focus:border-white/25 dark:focus:bg-[#18191b]"
                    />

                    {addressMode === "new" && suggestedPostalCode ? (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <span className="text-xs text-neutral-500 dark:text-neutral-400">
                          {ui.postalSuggested}:
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              postalCode: suggestedPostalCode,
                            }))
                          }
                          className="inline-flex items-center rounded-full border border-black/10 bg-white px-3 py-1 text-xs font-medium text-black transition hover:bg-black/5 dark:border-white/10 dark:bg-[#18191b] dark:text-white dark:hover:bg-white/5"
                        >
                          {suggestedPostalCode}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              postalCode: suggestedPostalCode,
                            }))
                          }
                          className="text-xs text-neutral-500 underline underline-offset-4 dark:text-neutral-400"
                        >
                          {ui.useSuggestion}
                        </button>
                      </div>
                    ) : null}

                    <p className="text-xs text-neutral-400 dark:text-neutral-500">
                      {ui.postalHelp}
                    </p>
                  </div>

                  <InputField
                    label={ui.neighborhood}
                    name="neighborhood"
                    value={form.neighborhood}
                    onChange={handleChange}
                    placeholder={ui.neighborhoodPlaceholder}
                    icon={Building2}
                    helper={ui.required}
                  />

                  <div className="sm:col-span-2">
                    <InputField
                      label={ui.street}
                      name="street"
                      value={form.street}
                      onChange={handleChange}
                      placeholder={ui.streetPlaceholder}
                      icon={MapPin}
                      helper={ui.required}
                    />
                  </div>

                  <InputField
                    label={ui.buildingNo}
                    name="buildingNo"
                    value={form.buildingNo}
                    onChange={handleChange}
                    placeholder={ui.buildingPlaceholder}
                    icon={Home}
                    helper={ui.required}
                  />

                  <InputField
                    label={ui.apartmentNo}
                    name="apartmentNo"
                    value={form.apartmentNo}
                    onChange={handleChange}
                    placeholder={ui.apartmentPlaceholder}
                    icon={Home}
                  />

                  <InputField
                    label={ui.addressTitle}
                    name="addressTitle"
                    value={form.addressTitle}
                    onChange={handleChange}
                    placeholder={ui.addressTitlePlaceholder}
                    icon={Home}
                    helper={ui.required}
                  />

                  <div className="sm:col-span-2 space-y-2">
                    <label className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.22em] text-neutral-500 dark:text-neutral-400">
                      <MapPin className="h-4 w-4" />
                      <span>{ui.addressDescription}</span>
                    </label>

                    <textarea
                      name="addressDescription"
                      value={form.addressDescription}
                      onChange={handleChange}
                      placeholder={ui.addressDescriptionPlaceholder}
                      className="min-h-[130px] w-full rounded-2xl border border-black/10 bg-[#fcfbf9] px-4 py-3 text-[15px] text-black outline-none transition placeholder:text-neutral-400 focus:border-black/25 focus:bg-white dark:border-white/10 dark:bg-[#151618] dark:text-white dark:placeholder:text-neutral-500 dark:focus:border-white/25 dark:focus:bg-[#18191b]"
                    />

                    <p className="text-xs text-neutral-400 dark:text-neutral-500">
                      {ui.saveAddressHint}
                    </p>
                  </div>
                </div>
              </div>

              <div className={sectionClass}>
                <div className="mb-5 flex items-start gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full border border-black/10 bg-white dark:border-white/10 dark:bg-[#18191b]">
                    <LocateFixed className="h-5 w-5" />
                  </div>

                  <div>
                    <h2 className="text-[1.5rem] font-semibold tracking-[-0.03em]">
                      {ui.previewTitle}
                    </h2>
                    <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                      {ui.previewText}
                    </p>
                  </div>
                </div>

                <div className="rounded-[24px] border border-black/8 bg-[#faf9f7] p-5 dark:border-white/10 dark:bg-[#151618]">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-black dark:text-white">
                      {previewAddress.addressTitle ||
                        ui.addressTitlePlaceholder}
                    </p>
                  </div>

                  <p className="mt-3 text-sm text-neutral-700 dark:text-neutral-300">
                    {form.fullName || ui.recipient}
                  </p>

                  <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                    {formatPhoneForInput(form.phone)}
                  </p>

                  <p className="mt-4 text-sm leading-7 text-neutral-600 dark:text-neutral-300">
                    {[
                      ui.countryFixed,
                      previewAddress.state,
                      previewAddress.district,
                      previewAddress.neighborhood,
                      previewAddress.street,
                      previewAddress.buildingNo
                        ? `No: ${previewAddress.buildingNo}`
                        : "",
                      previewAddress.apartmentNo
                        ? `D: ${previewAddress.apartmentNo}`
                        : "",
                      previewAddress.postalCode,
                    ]
                      .filter(Boolean)
                      .join(", ") || ui.previewFallback}
                  </p>
                </div>
              </div>
            </div>

            <div className="relative z-[60]">
              <div className="sticky top-[110px] pointer-events-auto rounded-[32px] border border-black/8 bg-white/95 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.04)] dark:border-white/10 dark:bg-[#111214] sm:p-7">
                <h2 className="text-[2rem] font-semibold tracking-[-0.03em]">
                  {ui.orderSummary}
                </h2>

                <div className="mt-6 space-y-4">
                  {normalizedItems.map((item, index) => (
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
                        ${item.lineTotal.toFixed(2)}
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
                      {ui.free}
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

                {error && (
                  <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
                    {error}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleContinueToPayment}
                  className="relative z-[70] mt-7 inline-flex w-full cursor-pointer items-center justify-center rounded-2xl bg-black px-5 py-3.5 text-sm font-medium text-white transition hover:opacity-90 dark:bg-white dark:text-black"
                >
                  {ui.continuePayment}
                </button>

                <div className="mt-4 rounded-2xl border border-black/8 bg-white px-4 py-4 text-sm text-neutral-600 dark:border-white/10 dark:bg-[#18191b] dark:text-neutral-300">
                  {storedUser?.id ? ui.userNotice : ui.guestNotice}
                </div>

                <button
                  type="button"
                  onClick={handleBackToCart}
                  className="relative z-[70] mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-black/10 bg-white px-5 py-3 text-sm font-medium text-neutral-900 transition hover:bg-black/5 dark:border-white/10 dark:bg-[#18191b] dark:text-white dark:hover:bg-white/5"
                >
                  <ChevronLeft className="h-4 w-4" />
                  {ui.backToCart}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
