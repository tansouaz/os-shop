import ProductCard from "./ProductCard";
import { useAppContext } from "../context/AppContext";

export default function NewArrivals() {
  const { t } = useAppContext();

  const products = [
    { image: "/p1.jpg", name: "Minimal Jacket", price: 120 },
    { image: "/p2.jpg", name: "Relaxed Shirt", price: 70 },
    { image: "/p3.jpg", name: "Cotton T-Shirt", price: 35 },
    { image: "/p4.jpg", name: "Wide Pants", price: 90 },
  ];

  return (
    <section className="mx-auto max-w-7xl px-6 py-20">
      <div className="mb-10 flex justify-between">
        <h2 className="text-3xl font-semibold">{t.newArrivals}</h2>

        <button className="text-sm underline">{t.viewAll}</button>
      </div>

      <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
        {products.map((p, i) => (
          <ProductCard key={i} {...p} />
        ))}
      </div>
    </section>
  );
}
