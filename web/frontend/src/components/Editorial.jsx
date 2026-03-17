import { useAppContext } from "../context/AppContext";

export default function Editorial() {
  const { t } = useAppContext();

  return (
    <section className="relative my-20">
      <img src="/editorial.jpg" className="h-[600px] w-full object-cover" />

      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center text-white">
          <h2 className="text-5xl font-semibold mb-6">{t.minimalCollection}</h2>

          <p className="mb-6 text-lg">{t.editorialText}</p>

          <button className="bg-white text-black px-8 py-4 rounded-xl">
            {t.primaryCta}
          </button>
        </div>
      </div>
    </section>
  );
}
