import { AnimatePresence, motion } from "framer-motion";

export default function CheckoutAuthModal({
  isOpen,
  onClose,
  onGuestCheckout,
  onLogin,
  language = "en",
}) {
  const labels = {
    en: {
      title: "How would you like to continue?",
      desc: "You can continue as a guest or sign in to use your saved account details.",
      guest: "Continue as Guest",
      login: "Login / Sign Up",
      cancel: "Cancel",
    },
    tr: {
      title: "Nasıl devam etmek istersin?",
      desc: "Misafir olarak devam edebilir veya kayıtlı hesap bilgilerinle giriş yapabilirsin.",
      guest: "Misafir Olarak Devam Et",
      login: "Giriş Yap / Kayıt Ol",
      cancel: "İptal",
    },
  };

  const ui = labels[language] || labels.en;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[140] flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[28px] border border-black/10 bg-[#f8f6f2] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.14)] dark:border-white/10 dark:bg-[#111214]"
          >
            <h2 className="text-2xl font-semibold tracking-[-0.03em] text-neutral-950 dark:text-white">
              {ui.title}
            </h2>

            <p className="mt-3 text-sm leading-7 text-neutral-600 dark:text-neutral-300">
              {ui.desc}
            </p>

            <div className="mt-6 grid grid-cols-1 gap-3">
              <button
                type="button"
                onClick={onGuestCheckout}
                className="inline-flex h-12 items-center justify-center rounded-2xl bg-black px-5 text-sm font-medium text-white transition hover:opacity-90 dark:bg-white dark:text-black"
              >
                {ui.guest}
              </button>

              <button
                type="button"
                onClick={onLogin}
                className="inline-flex h-12 items-center justify-center rounded-2xl border border-black/10 bg-white px-5 text-sm font-medium text-neutral-900 transition hover:bg-black/5 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
              >
                {ui.login}
              </button>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-11 items-center justify-center rounded-2xl text-sm font-medium text-neutral-600 transition hover:text-black dark:text-neutral-300 dark:hover:text-white"
              >
                {ui.cancel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
