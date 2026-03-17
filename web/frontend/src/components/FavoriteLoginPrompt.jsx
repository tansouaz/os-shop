import { useNavigate } from "react-router-dom";

export default function FavoriteLoginPrompt({
  isOpen,
  onClose,
  title = "Save to favorites?",
  description = "You need to log in or sign up to save items to favorites.",
}) {
  const navigate = useNavigate();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 px-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
        <h3 className="text-xl font-semibold text-neutral-900">{title}</h3>

        <p className="mt-2 text-sm leading-6 text-neutral-600">{description}</p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="rounded-2xl bg-black px-4 py-3 text-sm font-medium text-white transition hover:bg-neutral-800"
          >
            Login
          </button>

          <button
            type="button"
            onClick={() => navigate("/signup")}
            className="rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-sm font-medium text-neutral-900 transition hover:bg-neutral-50"
          >
            Sign Up
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full text-sm text-neutral-500 transition hover:text-neutral-800"
        >
          Continue without saving
        </button>
      </div>
    </div>
  );
}
