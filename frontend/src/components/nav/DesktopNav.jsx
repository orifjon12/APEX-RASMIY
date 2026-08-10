"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import MegaPanel from "./MegaPanel";
import { ChevronDown } from "./icons";

// Sichqoncha menyudan chiqqanda darrov yopmaymiz — foydalanuvchi
// tugmadan panelgacha borishga ulgursin.
const CLOSE_DELAY = 150;

export default function DesktopNav({ nav }) {
  const [openId, setOpenId] = useState(null);
  const closeTimer = useRef(null);
  const containerRef = useRef(null);
  const buttonRefs = useRef({});
  const pathname = usePathname();

  // Kechikkan yopishni bekor qilish
  const cancelClose = useCallback(() => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  const openMenu = useCallback(
    (id) => {
      cancelClose();
      setOpenId(id);
    },
    [cancelClose]
  );

  // 150ms kechikish bilan yopish
  const scheduleClose = useCallback(() => {
    cancelClose();
    closeTimer.current = setTimeout(() => setOpenId(null), CLOSE_DELAY);
  }, [cancelClose]);

  const closeNow = useCallback(() => {
    cancelClose();
    setOpenId(null);
  }, [cancelClose]);

  // Komponent o'chganda taymer osilib qolmasin
  useEffect(() => cancelClose, [cancelClose]);

  // Sahifa almashsa menyu yopilsin
  useEffect(() => {
    closeNow();
  }, [pathname, closeNow]);

  // Tashqariga bosilganda yopish
  useEffect(() => {
    if (!openId) return;

    function onPointerDown(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        closeNow();
      }
    }

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);

    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
    };
  }, [openId, closeNow]);

  // Esc bosilganda yopish va fokusni tugmaga qaytarish
  useEffect(() => {
    if (!openId) return;

    function onKeyDown(e) {
      if (e.key === "Escape") {
        e.preventDefault();
        const btn = buttonRefs.current[openId];
        closeNow();
        btn?.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [openId, closeNow]);

  // Tab bilan menyudan butunlay chiqib ketilsa — yopamiz
  function handleBlur(e) {
    if (containerRef.current && !containerRef.current.contains(e.relatedTarget)) {
      closeNow();
    }
  }

  function handleButtonKeyDown(e, id) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setOpenId((current) => (current === id ? null : id));
    }

    // Pastga o'q bilan ham ochilsin — bu odatiy xatti-harakat
    if (e.key === "ArrowDown") {
      e.preventDefault();
      openMenu(id);
    }
  }

  // Ochiq menyu ma'lumoti — panel bitta joyda, butun guruh ostida chiziladi
  const openItem = nav.find((item) => item.id === openId && item.type === "mega");

  return (
    <div
      ref={containerRef}
      onBlur={handleBlur}
      className="relative hidden items-center gap-1 lg:flex"
      onMouseLeave={scheduleClose}
    >
      {nav.map((item) => {
        // Oddiy havola — mega-menyusiz
        if (item.type === "link") {
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.id}
              href={item.href}
              onMouseEnter={scheduleClose}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                isActive
                  ? "bg-slate-100 text-slate-900"
                  : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              {item.label}
            </Link>
          );
        }

        const isOpen = openId === item.id;

        return (
          <button
            key={item.id}
            type="button"
            ref={(el) => {
              buttonRefs.current[item.id] = el;
            }}
            aria-expanded={isOpen}
            aria-haspopup="true"
            aria-controls="mega-panel"
            onMouseEnter={() => openMenu(item.id)}
            onKeyDown={(e) => handleButtonKeyDown(e, item.id)}
            onClick={() => setOpenId((current) => (current === item.id ? null : item.id))}
            className={`flex items-center gap-1 rounded-full px-4 py-2 text-sm font-medium transition ${
              isOpen
                ? "bg-slate-100 text-slate-900"
                : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            {item.label}
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
              aria-hidden="true"
            />
          </button>
        );
      })}

      {/* Panel bitta — butun menyu guruhi ostida markazlashadi.
          Shu tufayli chekkadagi bandlarda ham ekrandan chiqib ketmaydi. */}
      {openItem && (
        <div
          id="mega-panel"
          role="menu"
          aria-label={openItem.label}
          onMouseEnter={cancelClose}
          onClick={closeNow}
          className={`animate-mega-center absolute left-1/2 top-full z-50 mt-3 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/10 ${
            openItem.width === "wide" ? "w-[68rem]" : "w-[44rem]"
          }`}
        >
          <MegaPanel item={openItem} />
        </div>
      )}
    </div>
  );
}
