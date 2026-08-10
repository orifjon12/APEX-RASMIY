"use client";

import { useEffect, useState } from "react";

// Sticky qobiq. Faqat bitta vazifasi bor: sahifa pastga aylanganda
// navbarga soya va chegara qo'shish.
export default function NavShell({ children }) {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    function onScroll() {
      setIsScrolled(window.scrollY > 8);
    }

    onScroll(); // sahifa o'rtasidan ochilgan bo'lsa ham to'g'ri holat
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 bg-white transition-shadow duration-200 ${
        isScrolled ? "border-b border-slate-200 shadow-sm" : "border-b border-transparent"
      }`}
    >
      {children}
    </header>
  );
}
