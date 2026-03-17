export default function CartChoiceModal({
  isOpen,
  onClose,
  onContinueShopping,
  onViewCart,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
        <h3 className="text-xl font-semibold text-neutral-900">
          Added to cart
        </h3>

        <p className="mt-2 text-sm text-neutral-600">
          Your item has been added successfully.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onContinueShopping}
            className="rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-sm font-medium text-neutral-900 transition hover:bg-neutral-50"
          >
            Continue
          </button>

          <button
            type="button"
            onClick={onViewCart}
            className="rounded-2xl bg-black px-4 py-3 text-sm font-medium text-white transition hover:bg-neutral-800"
          >
            View Cart
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full text-sm text-neutral-500 hover:text-neutral-800"
        >
          Close
        </button>
      </div>
    </div>
  );
}
// export default function CartChoiceModal({
//   isOpen,
//   onClose,
//   onContinueShopping,
//   onViewCart,
// }) {
//   if (!isOpen) return null;

//   return (
//     <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-4">
//       <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl dark:bg-neutral-900">
//         <h3 className="text-xl font-semibold text-neutral-900 dark:text-white">
//           Added to cart
//         </h3>

//         <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-300">
//           Your item has been added successfully.
//         </p>

//         <div className="mt-6 grid grid-cols-2 gap-3">
//           <button
//             type="button"
//             onClick={onContinueShopping}
//             className="rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-sm font-medium text-neutral-900 transition hover:bg-neutral-50 dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
//           >
//             Continue
//           </button>

//           <button
//             type="button"
//             onClick={onViewCart}
//             className="rounded-2xl bg-black px-4 py-3 text-sm font-medium text-white transition hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200"
//           >
//             View Cart
//           </button>
//         </div>

//         <button
//           type="button"
//           onClick={onClose}
//           className="mt-4 w-full text-sm text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-white"
//         >
//           Close
//         </button>
//       </div>
//     </div>
//   );
// }
// // import { Link, useNavigate } from "react-router-dom";
// // import { useAppContext } from "../context/AppContext";

// // export default function CartChoiceModal({
// //   isOpen,
// //   onClose,
// //   onContinueAsGuest,
// // }) {
// //   const { language } = useAppContext();
// //   const navigate = useNavigate();

// //   const text = {
// //     en: {
// //       title: "Continue your purchase",
// //       desc: "Choose how you want to continue.",
// //       login: "Login",
// //       signup: "Sign Up",
// //       guest: "Continue as Guest",
// //       close: "Close",
// //     },
// //     tr: {
// //       title: "Satın alma işlemine devam et",
// //       desc: "Nasıl devam etmek istediğinizi seçin.",
// //       login: "Giriş Yap",
// //       signup: "Kayıt Ol",
// //       guest: "Misafir Olarak Devam Et",
// //       close: "Kapat",
// //     },
// //   };

// //   const ui = text[language] || text.en;

// //   if (!isOpen) return null;

// //   return (
// //     <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 px-4">
// //       <div className="w-full max-w-md rounded-[28px] bg-white p-6 shadow-2xl dark:bg-neutral-900">
// //         <div className="mb-5">
// //           <h2 className="text-2xl font-semibold text-neutral-950 dark:text-white">
// //             {ui.title}
// //           </h2>
// //           <p className="mt-2 text-sm leading-7 text-neutral-600 dark:text-neutral-300">
// //             {ui.desc}
// //           </p>
// //         </div>

// //         <div className="grid gap-3">
// //           <Link
// //             to="/login"
// //             className="rounded-2xl bg-black px-5 py-4 text-center text-sm font-medium text-white transition hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200"
// //           >
// //             {ui.login}
// //           </Link>

// //           <Link
// //             to="/signup"
// //             className="rounded-2xl border border-neutral-900/10 bg-white px-5 py-4 text-center text-sm font-medium text-neutral-900 transition hover:bg-neutral-50 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
// //           >
// //             {ui.signup}
// //           </Link>

// //           <button
// //             onClick={() => {
// //               if (onContinueAsGuest) onContinueAsGuest();
// //               onClose();
// //               navigate("/cart");
// //             }}
// //             className="rounded-2xl border border-neutral-900/10 bg-[#f7f7f7] px-5 py-4 text-sm font-medium text-neutral-900 transition hover:bg-neutral-100 dark:border-white/10 dark:bg-neutral-800 dark:text-white dark:hover:bg-neutral-700"
// //           >
// //             {ui.guest}
// //           </button>
// //         </div>

// //         <button
// //           onClick={onClose}
// //           className="mt-4 w-full text-sm text-neutral-500 transition hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
// //         >
// //           {ui.close}
// //         </button>
// //       </div>
// //     </div>
// //   );
// // }
