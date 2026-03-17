import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { City, State } from "country-state-city";
import {
  ArrowLeft,
  MapPin,
  Phone,
  User,
  Home,
  PencilLine,
  Trash2,
  Save,
  Star,
  ChevronDown,
  Building2,
  MapPinned,
  LocateFixed,
  MapPlus,
} from "lucide-react";
import Layout from "../components/Layout";
import { useAppContext } from "../context/AppContext";

const COUNTRY_CODE = "TR";
const COUNTRY_NAME = "Turkey";

const emptyForm = {
  id: "",
  userId: "",
  addressTitle: "",
  fullName: "",
  phone: "+90",
  neighborhood: "",
  street: "",
  buildingNo: "",
  apartmentNo: "",
  district: "",
  state: "",
  postalCode: "",
  country: COUNTRY_NAME,
  isPrimary: false,
};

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

export default function AddressForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const { language = "en" } = useAppContext?.() || {};

  const t = {
    en: {
      back: "Back to Addresses",
      badgeAdd: "Add New Address",
      badgeEdit: "Edit Address",
      titleAdd: "Add delivery address",
      titleEdit: "Update delivery address",
      subtitle:
        "Create a complete and professional delivery address for smoother checkout and order handling.",
      previewTitle: "Address preview",
      previewText:
        "This is how your address will appear in your account and at checkout.",
      formTitle: "Address information",
      formText: "Structured delivery details with clean validation.",
      preferences: "Address preferences",
      preferencesText: "Choose how this address should behave in your account.",
      setPrimary: "Set as primary address",
      setPrimaryText: "This address will be prioritized during checkout.",
      actions: "Actions",
      actionsText: "Save the address or remove it from your account.",
      loginFirst: "Please log in first",
      loginText: "Sign in to manage your saved addresses.",
      loginButton: "Go to Login",
      addButton: "Add Address",
      saveButton: "Save Changes",
      deleteButton: "Delete Address",
      cancel: "Cancel",
      primary: "Primary",
      country: "Country",
      city: "City / Province",
      district: "District / Ilce",
      neighborhood: "Neighborhood",
      street: "Street Address",
      buildingNo: "Building No",
      apartmentNo: "Apartment No",
      fullName: "Full Name",
      phone: "Phone Number",
      postalCode: "Postal Code",
      addressTitle: "Address Title",
      countryPlaceholder: "Country",
      cityPlaceholder: "Select city / province",
      districtPlaceholder: "Select district / ilce",
      districtFirst: "Select city first",
      neighborhoodPlaceholder: "Mahalle / Neighborhood",
      streetPlaceholder: "Street, avenue, site, building entrance",
      buildingPlaceholder: "Building no",
      apartmentPlaceholder: "Apartment / unit",
      fullNamePlaceholder: "Recipient full name",
      phonePlaceholder: "+90 5xx xxx xx xx",
      postalPlaceholder: "5-digit postal code",
      addressTitlePlaceholder: "Home, Office, Apartment...",
      required: "Required field",
      phoneHelp:
        "Required field • starts with +90 and uses real TR mobile format",
      postalHelp: "5 digits only",
      postalSuggested: "Suggested from selected city",
      useSuggestion: "Use suggestion",
      titleRequired: "Address title is required.",
      fullNameRequired: "Full name is required.",
      phoneInvalid: "Enter a valid Turkish mobile number.",
      cityRequired: "Please select a city / province.",
      districtRequired: "Please select a district / ilce.",
      neighborhoodRequired: "Neighborhood is required.",
      streetRequired: "Street address is required.",
      postalInvalid: "Postal code must be 5 digits.",
      countryFixed: "Country fixed: Turkey",
      previewFallback: "Your structured address preview will appear here.",
      recipient: "Recipient",
    },
    tr: {
      back: "Adreslere Dön",
      badgeAdd: "Yeni Adres Ekle",
      badgeEdit: "Adresi Düzenle",
      titleAdd: "Teslimat adresi ekle",
      titleEdit: "Teslimat adresini güncelle",
      subtitle:
        "Daha akıcı ödeme ve sipariş süreci için eksiksiz ve profesyonel bir teslimat adresi oluştur.",
      previewTitle: "Adres önizlemesi",
      previewText: "Adresin hesabında ve ödeme sırasında bu şekilde görünecek.",
      formTitle: "Adres bilgileri",
      formText: "Düzenli alanlar ve temiz doğrulama ile teslimat bilgileri.",
      preferences: "Adres tercihleri",
      preferencesText: "Bu adresin hesabında nasıl kullanılacağını seç.",
      setPrimary: "Birincil adres yap",
      setPrimaryText: "Bu adres ödeme sırasında öncelikli kullanılacaktır.",
      actions: "İşlemler",
      actionsText: "Adresi kaydet veya hesabından kaldır.",
      loginFirst: "Lütfen önce giriş yap",
      loginText: "Kayıtlı adreslerini yönetmek için giriş yap.",
      loginButton: "Girişe Git",
      addButton: "Adresi Ekle",
      saveButton: "Değişiklikleri Kaydet",
      deleteButton: "Adresi Sil",
      cancel: "İptal",
      primary: "Birincil",
      country: "Ülke",
      city: "İl",
      district: "İlçe",
      neighborhood: "Mahalle",
      street: "Açık Adres",
      buildingNo: "Bina No",
      apartmentNo: "Daire No",
      fullName: "Ad Soyad",
      phone: "Telefon Numarası",
      postalCode: "Posta Kodu",
      addressTitle: "Adres Başlığı",
      countryPlaceholder: "Ülke",
      cityPlaceholder: "İl seçin",
      districtPlaceholder: "İlçe seçin",
      districtFirst: "Önce il seçin",
      neighborhoodPlaceholder: "Mahalle",
      streetPlaceholder: "Cadde, sokak, site, bina girişi",
      buildingPlaceholder: "Bina no",
      apartmentPlaceholder: "Daire / birim",
      fullNamePlaceholder: "Teslim alacak kişi adı",
      phonePlaceholder: "+90 5xx xxx xx xx",
      postalPlaceholder: "5 haneli posta kodu",
      addressTitlePlaceholder: "Ev, Ofis, Apartman...",
      required: "Zorunlu alan",
      phoneHelp: "Zorunlu alan • +90 ile başlayan geçerli TR mobil formatı",
      postalHelp: "Sadece 5 rakam",
      postalSuggested: "Seçilen ilden öneri",
      useSuggestion: "Öneriyi kullan",
      titleRequired: "Adres başlığı zorunludur.",
      fullNameRequired: "Ad soyad zorunludur.",
      phoneInvalid: "Geçerli bir Türkiye cep telefonu girin.",
      cityRequired: "Lütfen bir il seçin.",
      districtRequired: "Lütfen bir ilçe seçin.",
      neighborhoodRequired: "Mahalle zorunludur.",
      streetRequired: "Açık adres zorunludur.",
      postalInvalid: "Posta kodu 5 haneli olmalıdır.",
      countryFixed: "Sabit ülke: Türkiye",
      previewFallback: "Adres önizlemesi burada görünecek.",
      recipient: "Teslim alacak kişi",
    },
  }[language === "tr" ? "tr" : "en"];

  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  }, []);

  const allAddresses = useMemo(() => {
    try {
      const raw = JSON.parse(localStorage.getItem("savedAddresses") || "[]");
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  }, []);

  const userAddresses = useMemo(() => {
    if (!user?.id) return [];
    return allAddresses.filter((item) => item.userId === user.id);
  }, [allAddresses, user?.id]);

  const existingAddress = useMemo(() => {
    if (!isEditMode) return null;
    return userAddresses.find((item) => String(item.id) === String(id)) || null;
  }, [id, isEditMode, userAddresses]);

  const states = useMemo(
    () => State.getStatesOfCountry(COUNTRY_CODE) || [],
    [],
  );
  const [selectedStateCode, setSelectedStateCode] = useState("");

  const cities = useMemo(() => {
    if (!selectedStateCode) return [];
    return City.getCitiesOfState(COUNTRY_CODE, selectedStateCode) || [];
  }, [selectedStateCode]);

  const [form, setForm] = useState(() => ({
    ...emptyForm,
    id:
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}`,
    userId: user?.id || "",
    fullName: user?.name || "",
    country: COUNTRY_NAME,
  }));

  const [errors, setErrors] = useState({});

  const suggestedPostalCode = useMemo(() => {
    return getPostalSuggestionFromStateCode(selectedStateCode);
  }, [selectedStateCode]);

  useEffect(() => {
    if (!user) return;

    if (existingAddress) {
      const matchedState =
        states.find((item) => item.name === existingAddress.state) || null;

      const nextStateCode = matchedState?.isoCode || "";
      setSelectedStateCode(nextStateCode);

      setForm({
        ...emptyForm,
        ...existingAddress,
        id: existingAddress.id || `${Date.now()}`,
        userId: user.id,
        fullName: existingAddress.fullName || user.name || "",
        phone: normalizePhone(existingAddress.phone || "+90"),
        country: COUNTRY_NAME,
        state: existingAddress.state || "",
        district: existingAddress.district || "",
        postalCode: String(existingAddress.postalCode || "")
          .replace(/\D/g, "")
          .slice(0, 5),
        isPrimary: Boolean(existingAddress.isPrimary),
      });
      return;
    }

    if (!isEditMode) {
      setSelectedStateCode("");
      setForm((prev) => ({
        ...prev,
        id:
          prev.id ||
          (typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `${Date.now()}`),
        userId: user.id,
        fullName: user.name || "",
        phone: normalizePhone(prev.phone || "+90"),
        country: COUNTRY_NAME,
      }));
    }
  }, [existingAddress, isEditMode, states, user]);

  useEffect(() => {
    if (!form.postalCode && suggestedPostalCode) {
      setForm((prev) => ({
        ...prev,
        postalCode: suggestedPostalCode,
      }));
    }
  }, [suggestedPostalCode, form.postalCode]);

  const updateField = (name, value) => {
    if (name === "phone") {
      setForm((prev) => ({ ...prev, phone: normalizePhone(value) }));
    } else if (name === "postalCode") {
      const cleaned = String(value || "")
        .replace(/\D/g, "")
        .slice(0, 5);
      setForm((prev) => ({ ...prev, postalCode: cleaned }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleStateChange = (e) => {
    const isoCode = e.target.value;
    const foundState = states.find((item) => item.isoCode === isoCode);

    setSelectedStateCode(isoCode);
    setForm((prev) => ({
      ...prev,
      state: foundState?.name || "",
      district: "",
      country: COUNTRY_NAME,
      postalCode:
        prev.postalCode && prev.postalCode.length === 5
          ? prev.postalCode
          : getPostalSuggestionFromStateCode(isoCode),
    }));

    setErrors((prev) => ({
      ...prev,
      state: "",
      district: "",
      postalCode: "",
    }));
  };

  const handleCityChange = (e) => {
    updateField("district", e.target.value);
  };

  const validate = () => {
    const nextErrors = {};

    if (!form.state.trim()) nextErrors.state = t.cityRequired;
    if (!form.district.trim()) nextErrors.district = t.districtRequired;
    if (!form.neighborhood.trim())
      nextErrors.neighborhood = t.neighborhoodRequired;
    if (!form.street.trim()) nextErrors.street = t.streetRequired;
    if (!form.fullName.trim()) nextErrors.fullName = t.fullNameRequired;
    if (!isValidTurkeyPhone(form.phone)) nextErrors.phone = t.phoneInvalid;
    if (!/^\d{5}$/.test(form.postalCode.trim()))
      nextErrors.postalCode = t.postalInvalid;
    if (!form.addressTitle.trim()) nextErrors.addressTitle = t.titleRequired;

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;

    const normalized = {
      ...form,
      id:
        form.id ||
        (typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}`),
      userId: user.id,
      addressTitle: form.addressTitle.trim(),
      fullName: form.fullName.trim(),
      phone: normalizePhone(form.phone),
      neighborhood: form.neighborhood.trim(),
      street: form.street.trim(),
      buildingNo: form.buildingNo.trim(),
      apartmentNo: form.apartmentNo.trim(),
      district: form.district.trim(),
      state: form.state.trim(),
      postalCode: form.postalCode.trim(),
      country: COUNTRY_NAME,
      isPrimary: Boolean(form.isPrimary),
    };

    let next = [...allAddresses];
    const currentIndex = next.findIndex(
      (item) => String(item.id) === String(normalized.id),
    );

    if (normalized.isPrimary) {
      next = next.map((item) =>
        item.userId === user.id ? { ...item, isPrimary: false } : item,
      );
    }

    if (!normalized.isPrimary && userAddresses.length === 0) {
      normalized.isPrimary = true;
    }

    if (currentIndex >= 0) {
      next[currentIndex] = normalized;
    } else {
      if (!userAddresses.some((item) => item.isPrimary)) {
        normalized.isPrimary = true;
      }
      next.push(normalized);
    }

    localStorage.setItem("savedAddresses", JSON.stringify(next));
    navigate("/addresses");
  };

  const handleDelete = () => {
    if (!existingAddress) return;

    const filtered = allAddresses.filter(
      (item) => String(item.id) !== String(existingAddress.id),
    );

    const userRemaining = filtered.filter((item) => item.userId === user.id);

    if (existingAddress.isPrimary && userRemaining.length > 0) {
      const newPrimaryId = userRemaining[0].id;
      const patched = filtered.map((item) =>
        item.userId === user.id
          ? { ...item, isPrimary: String(item.id) === String(newPrimaryId) }
          : item,
      );
      localStorage.setItem("savedAddresses", JSON.stringify(patched));
    } else {
      localStorage.setItem("savedAddresses", JSON.stringify(filtered));
    }

    navigate("/addresses");
  };

  const InputField = ({
    label,
    name,
    icon: Icon,
    placeholder,
    value,
    maxLength,
    required = false,
    readOnly = false,
  }) => (
    <div className="space-y-2">
      <label className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.22em] text-neutral-500 dark:text-neutral-400">
        {Icon ? <Icon className="h-4 w-4" /> : null}
        <span>{label}</span>
      </label>

      <input
        name={name}
        value={value}
        maxLength={maxLength}
        readOnly={readOnly}
        onChange={(e) => updateField(name, e.target.value)}
        placeholder={placeholder}
        className={`h-14 w-full rounded-2xl border bg-[#fcfbf9] px-4 text-[15px] text-black outline-none transition placeholder:text-neutral-400 focus:bg-white dark:bg-[#151618] dark:text-white dark:placeholder:text-neutral-500 dark:focus:bg-[#18191b] ${
          readOnly ? "cursor-default" : ""
        } ${
          errors[name]
            ? "border-red-400 focus:border-red-500"
            : "border-black/10 focus:border-black/25 dark:border-white/10 dark:focus:border-white/25"
        }`}
      />

      {errors[name] ? (
        <p className="text-xs text-red-500">{errors[name]}</p>
      ) : required ? (
        <p className="text-xs text-neutral-400 dark:text-neutral-500">
          {t.required}
        </p>
      ) : (
        <p className="text-xs opacity-0">.</p>
      )}
    </div>
  );

  const SelectField = ({
    label,
    icon: Icon,
    value,
    onChange,
    children,
    error,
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
          className={`h-14 w-full appearance-none rounded-2xl border bg-[#fcfbf9] px-4 pr-12 text-[15px] text-black outline-none transition focus:bg-white dark:bg-[#151618] dark:text-white dark:focus:bg-[#18191b] ${
            error
              ? "border-red-400 focus:border-red-500"
              : "border-black/10 focus:border-black/25 dark:border-white/10 dark:focus:border-white/25"
          }`}
        >
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
      </div>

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

  if (!user) {
    return (
      <Layout>
        <div className="min-h-screen bg-[#f7f4ee] dark:bg-[#0b0b0c]">
          <div className="mx-auto flex min-h-[70vh] max-w-3xl items-center justify-center px-4">
            <div className="w-full rounded-[32px] border border-black/8 bg-white/95 p-8 text-center shadow-[0_20px_60px_rgba(0,0,0,0.05)] dark:border-white/10 dark:bg-[#111214]">
              <h1 className="text-3xl font-semibold tracking-[-0.04em] text-black dark:text-white">
                {t.loginFirst}
              </h1>
              <p className="mt-3 text-sm text-neutral-500 dark:text-neutral-400">
                {t.loginText}
              </p>
              <button
                type="button"
                onClick={() => navigate("/login")}
                className="mt-6 inline-flex h-11 items-center justify-center rounded-2xl bg-black px-6 text-sm font-medium text-white transition hover:opacity-90 dark:bg-white dark:text-black"
              >
                {t.loginButton}
              </button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-[#f7f4ee] dark:bg-[#0b0b0c]">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="overflow-hidden rounded-[34px] border border-black/8 bg-[linear-gradient(135deg,rgba(255,255,255,0.98)_0%,rgba(245,242,236,0.98)_55%,rgba(239,234,227,0.98)_100%)] shadow-[0_24px_70px_rgba(0,0,0,0.04)] dark:border-white/10 dark:bg-[linear-gradient(135deg,rgba(18,18,20,1)_0%,rgba(12,12,14,1)_100%)]"
          >
            <div className="grid grid-cols-1 gap-8 px-5 py-6 sm:px-7 sm:py-8 lg:grid-cols-[1.08fr_0.92fr] lg:px-10">
              <div>
                <button
                  type="button"
                  onClick={() => navigate("/addresses")}
                  className="mb-5 inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/80 px-4 py-2 text-sm font-medium text-black transition hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
                >
                  <ArrowLeft className="h-4 w-4" />
                  {t.back}
                </button>

                <div className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/70 px-4 py-2 text-[11px] uppercase tracking-[0.24em] text-neutral-700 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300">
                  {isEditMode ? (
                    <PencilLine className="h-4 w-4" />
                  ) : (
                    <MapPlus className="h-4 w-4" />
                  )}
                  {isEditMode ? t.badgeEdit : t.badgeAdd}
                </div>

                <h1 className="mt-5 text-[2.2rem] font-semibold leading-[0.95] tracking-[-0.05em] text-black dark:text-white sm:text-[3rem] lg:text-[3.7rem]">
                  {isEditMode ? t.titleEdit : t.titleAdd}
                </h1>

                <p className="mt-4 max-w-xl text-sm leading-7 text-neutral-600 dark:text-neutral-300 sm:text-base">
                  {t.subtitle}
                </p>
              </div>

              <div className="flex items-end">
                <div className="w-full rounded-[28px] border border-black/8 bg-white/82 p-5 shadow-[0_12px_30px_rgba(0,0,0,0.03)] dark:border-white/10 dark:bg-white/[0.04]">
                  <div className="flex items-start gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-black/10 bg-white dark:border-white/10 dark:bg-[#18191b]">
                      <LocateFixed className="h-5 w-5 text-black dark:text-white" />
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold tracking-[-0.03em] text-black dark:text-white">
                        {t.previewTitle}
                      </h3>
                      <p className="mt-1 text-sm leading-6 text-neutral-500 dark:text-neutral-400">
                        {t.previewText}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 rounded-[24px] border border-black/8 bg-[#faf9f7] p-4 dark:border-white/10 dark:bg-[#151618]">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-black dark:text-white">
                        {form.addressTitle || t.addressTitlePlaceholder}
                      </p>

                      {form.isPrimary ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-black/10 px-3 py-1 text-xs font-medium dark:border-white/10">
                          <Star className="h-3.5 w-3.5" />
                          {t.primary}
                        </span>
                      ) : null}
                    </div>

                    <p className="mt-3 text-sm text-neutral-700 dark:text-neutral-300">
                      {form.fullName || user.name || t.recipient}
                    </p>

                    <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                      {formatPhoneForInput(form.phone)}
                    </p>

                    <p className="mt-4 text-sm leading-7 text-neutral-600 dark:text-neutral-300">
                      {[
                        form.country,
                        form.state,
                        form.district,
                        form.neighborhood,
                        form.street,
                        form.buildingNo ? `No: ${form.buildingNo}` : "",
                        form.apartmentNo ? `D: ${form.apartmentNo}` : "",
                        form.postalCode,
                      ]
                        .filter(Boolean)
                        .join(", ") || t.previewFallback}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1.22fr_0.78fr]">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.05 }}
              className="rounded-[32px] border border-black/8 bg-white/95 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.04)] dark:border-white/10 dark:bg-[#111214] sm:p-6"
            >
              <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="text-[1.5rem] font-semibold tracking-[-0.03em] text-black dark:text-white">
                    {t.formTitle}
                  </h2>
                  <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                    {t.formText}
                  </p>
                </div>

                <div className="rounded-full border border-black/10 bg-[#faf9f7] px-4 py-2 text-xs font-medium text-neutral-600 dark:border-white/10 dark:bg-[#151618] dark:text-neutral-300">
                  {t.countryFixed}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <InputField
                    label={t.country}
                    name="country"
                    icon={LocateFixed}
                    placeholder={t.countryPlaceholder}
                    value={t.countryFixedValue}
                    readOnly
                  />
                </div>

                <SelectField
                  label={t.city}
                  icon={MapPinned}
                  value={selectedStateCode}
                  onChange={handleStateChange}
                  error={errors.state}
                  helper={t.required}
                >
                  <option value="">{t.cityPlaceholder}</option>
                  {states.map((state) => (
                    <option key={state.isoCode} value={state.isoCode}>
                      {state.name}
                    </option>
                  ))}
                </SelectField>

                <SelectField
                  label={t.district}
                  icon={MapPin}
                  value={form.district}
                  onChange={handleCityChange}
                  error={errors.district}
                  helper={selectedStateCode ? t.required : t.districtFirst}
                >
                  <option value="">
                    {selectedStateCode
                      ? t.districtPlaceholder
                      : t.districtFirst}
                  </option>
                  {cities.map((city) => (
                    <option key={city.name} value={city.name}>
                      {city.name}
                    </option>
                  ))}
                </SelectField>

                <InputField
                  label={t.neighborhood}
                  name="neighborhood"
                  icon={Building2}
                  placeholder={t.neighborhoodPlaceholder}
                  value={form.neighborhood}
                  required
                />

                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.22em] text-neutral-500 dark:text-neutral-400">
                    <MapPinned className="h-4 w-4" />
                    <span>{t.postalCode}</span>
                  </label>

                  <input
                    name="postalCode"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    value={form.postalCode}
                    onChange={(e) => updateField("postalCode", e.target.value)}
                    placeholder={t.postalPlaceholder}
                    className={`h-14 w-full rounded-2xl border bg-[#fcfbf9] px-4 text-[15px] text-black outline-none transition placeholder:text-neutral-400 focus:bg-white dark:bg-[#151618] dark:text-white dark:placeholder:text-neutral-500 dark:focus:bg-[#18191b] ${
                      errors.postalCode
                        ? "border-red-400 focus:border-red-500"
                        : "border-black/10 focus:border-black/25 dark:border-white/10 dark:focus:border-white/25"
                    }`}
                  />

                  {suggestedPostalCode ? (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="text-xs text-neutral-500 dark:text-neutral-400">
                        {t.postalSuggested}:
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          updateField("postalCode", suggestedPostalCode)
                        }
                        className="inline-flex items-center rounded-full border border-black/10 bg-white px-3 py-1 text-xs font-medium text-black transition hover:bg-black/5 dark:border-white/10 dark:bg-[#18191b] dark:text-white dark:hover:bg-white/5"
                      >
                        {suggestedPostalCode}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          updateField("postalCode", suggestedPostalCode)
                        }
                        className="text-xs text-neutral-500 underline underline-offset-4 dark:text-neutral-400"
                      >
                        {t.useSuggestion}
                      </button>
                    </div>
                  ) : null}

                  {errors.postalCode ? (
                    <p className="text-xs text-red-500">{errors.postalCode}</p>
                  ) : (
                    <p className="text-xs text-neutral-400 dark:text-neutral-500">
                      {t.postalHelp}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <InputField
                    label={t.street}
                    name="street"
                    icon={MapPin}
                    placeholder={t.streetPlaceholder}
                    value={form.street}
                    required
                  />
                </div>

                <InputField
                  label={t.buildingNo}
                  name="buildingNo"
                  placeholder={t.buildingPlaceholder}
                  value={form.buildingNo}
                />

                <InputField
                  label={t.apartmentNo}
                  name="apartmentNo"
                  placeholder={t.apartmentPlaceholder}
                  value={form.apartmentNo}
                />

                <InputField
                  label={t.fullName}
                  name="fullName"
                  icon={User}
                  placeholder={t.fullNamePlaceholder}
                  value={form.fullName}
                  required
                />

                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.22em] text-neutral-500 dark:text-neutral-400">
                    <Phone className="h-4 w-4" />
                    <span>{t.phone}</span>
                  </label>

                  <input
                    name="phone"
                    value={formatPhoneForInput(form.phone)}
                    onChange={(e) => updateField("phone", e.target.value)}
                    placeholder={t.phonePlaceholder}
                    className={`h-14 w-full rounded-2xl border bg-[#fcfbf9] px-4 text-[15px] text-black outline-none transition placeholder:text-neutral-400 focus:bg-white dark:bg-[#151618] dark:text-white dark:placeholder:text-neutral-500 dark:focus:bg-[#18191b] ${
                      errors.phone
                        ? "border-red-400 focus:border-red-500"
                        : "border-black/10 focus:border-black/25 dark:border-white/10 dark:focus:border-white/25"
                    }`}
                  />

                  {errors.phone ? (
                    <p className="text-xs text-red-500">{errors.phone}</p>
                  ) : (
                    <p className="text-xs text-neutral-400 dark:text-neutral-500">
                      {t.phoneHelp}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <InputField
                    label={t.addressTitle}
                    name="addressTitle"
                    icon={Home}
                    placeholder={t.addressTitlePlaceholder}
                    value={form.addressTitle}
                    required
                  />
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.08 }}
              className="space-y-6"
            >
              <div className="rounded-[32px] border border-black/8 bg-white/95 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.04)] dark:border-white/10 dark:bg-[#111214] sm:p-6">
                <h3 className="text-[1.35rem] font-semibold tracking-[-0.03em] text-black dark:text-white">
                  {t.preferences}
                </h3>
                <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                  {t.preferencesText}
                </p>

                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({ ...prev, isPrimary: !prev.isPrimary }))
                  }
                  className={`mt-5 flex w-full items-center justify-between rounded-2xl border px-4 py-4 text-left transition ${
                    form.isPrimary
                      ? "border-black bg-black text-white dark:border-white dark:bg-white dark:text-black"
                      : "border-black/10 bg-[#fcfbf9] text-black hover:bg-black/5 dark:border-white/10 dark:bg-[#151618] dark:text-white dark:hover:bg-white/5"
                  }`}
                >
                  <div>
                    <p className="text-sm font-medium">{t.setPrimary}</p>
                    <p
                      className={`mt-1 text-xs ${
                        form.isPrimary
                          ? "text-white/75 dark:text-black/70"
                          : "text-neutral-500 dark:text-neutral-400"
                      }`}
                    >
                      {t.setPrimaryText}
                    </p>
                  </div>

                  <div
                    className={`flex h-6 w-11 items-center rounded-full px-1 transition ${
                      form.isPrimary
                        ? "bg-white/20 dark:bg-black/10"
                        : "bg-black/10 dark:bg-white/10"
                    }`}
                  >
                    <div
                      className={`h-4 w-4 rounded-full bg-white transition ${
                        form.isPrimary
                          ? "translate-x-5 dark:bg-black"
                          : "translate-x-0 dark:bg-white"
                      }`}
                    />
                  </div>
                </button>
              </div>

              <div className="rounded-[32px] border border-black/8 bg-white/95 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.04)] dark:border-white/10 dark:bg-[#111214] sm:p-6">
                <h3 className="text-[1.35rem] font-semibold tracking-[-0.03em] text-black dark:text-white">
                  {t.actions}
                </h3>
                <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                  {t.actionsText}
                </p>

                <div className="mt-5 flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={handleSave}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-black px-5 text-sm font-medium text-white transition hover:opacity-90 dark:bg-white dark:text-black"
                  >
                    <Save className="h-4 w-4" />
                    {isEditMode ? t.saveButton : t.addButton}
                  </button>

                  {isEditMode && existingAddress ? (
                    <button
                      type="button"
                      onClick={handleDelete}
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-5 text-sm font-medium text-red-600 transition hover:bg-red-100 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300 dark:hover:bg-red-500/15"
                    >
                      <Trash2 className="h-4 w-4" />
                      {t.deleteButton}
                    </button>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => navigate("/addresses")}
                    className="inline-flex h-12 items-center justify-center rounded-2xl border border-black/10 bg-[#fcfbf9] px-5 text-sm font-medium text-black transition hover:bg-black/5 dark:border-white/10 dark:bg-[#151618] dark:text-white dark:hover:bg-white/5"
                  >
                    {t.cancel}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
