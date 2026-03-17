import { useAppContext } from "../context/AppContext";

export default function Categories() {
  const { t } = useAppContext();

  return (
    <section className="mx-auto max-w-7xl px-6 py-20">
      <h2 className="mb-12 text-3xl font-semibold">{t.categories}</h2>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="group relative overflow-hidden rounded-3xl">
          <img
            src="/cat1.jpg"
            className="h-[420px] w-full object-cover transition duration-700 group-hover:scale-105"
          />
          <div className="absolute bottom-6 left-6 text-white text-xl font-semibold">
            {t.menCategory}
          </div>
        </div>

        <div className="group relative overflow-hidden rounded-3xl">
          <img
            src="/cat2.jpg"
            className="h-[420px] w-full object-cover transition duration-700 group-hover:scale-105"
          />
          <div className="absolute bottom-6 left-6 text-white text-xl font-semibold">
            New
          </div>
        </div>

        <div className="group relative overflow-hidden rounded-3xl">
          <img
            src="/cat3.jpg"
            className="h-[420px] w-full object-cover transition duration-700 group-hover:scale-105"
          />
          <div className="absolute bottom-6 left-6 text-white text-xl font-semibold">
            Essentials
          </div>
        </div>
      </div>
    </section>
  );
}
