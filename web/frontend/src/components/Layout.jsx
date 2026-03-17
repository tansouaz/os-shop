import Navbar from "./Navbar";

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-[#f8f6f2] text-neutral-900 transition-colors duration-300 dark:bg-[#0b0b0c] dark:text-white">
      <Navbar />
      <main className="pt-[92px]">{children}</main>
    </div>
  );
}
