"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";

export interface SelectOption<TValue extends string = string> {
  value: TValue;
  label: string;
  disabled?: boolean;
}

interface Position {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
}

export interface SelectDropdownProps<TValue extends string = string> {
  label: string;
  value: TValue;
  options: readonly SelectOption<TValue>[];
  onChange: (value: TValue) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  maxHeight?: number;
  usePortal?: boolean;
  renderSelected?: (option: SelectOption<TValue> | undefined) => React.ReactNode;
}

export default function SelectDropdown<TValue extends string = string>({
  label,
  value,
  options,
  onChange,
  placeholder = "Choose an option",
  disabled = false,
  className = "",
  maxHeight = 280,
  usePortal = true,
  renderSelected,
}: SelectDropdownProps<TValue>) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<Position | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const selectedOption = options.find((option) => option.value === value);

  const focusEnabledOption = (direction: "first" | "last" | "next" | "previous") => {
    const buttons = Array.from(
      menuRef.current?.querySelectorAll<HTMLButtonElement>('button[role="option"]:not(:disabled)') || [],
    );
    if (!buttons.length) return;

    const activeIndex = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const selectedIndex = buttons.findIndex((button) => button.getAttribute("aria-selected") === "true");
    const currentIndex = activeIndex >= 0 ? activeIndex : selectedIndex;
    const nextIndex = direction === "first"
      ? 0
      : direction === "last"
        ? buttons.length - 1
        : direction === "next"
          ? currentIndex < 0 ? 0 : Math.min(currentIndex + 1, buttons.length - 1)
          : currentIndex < 0 ? buttons.length - 1 : Math.max(currentIndex - 1, 0);

    buttons[nextIndex].focus();
  };

  useEffect(() => {
    if (!open) return;

    const updatePosition = () => {
      const trigger = triggerRef.current;
      const rect = trigger?.getBoundingClientRect();
      if (!trigger || !rect) return;

      const width = Math.min(Math.max(rect.width, 220), window.innerWidth - 16);
      const left = Math.min(Math.max(8, rect.left), window.innerWidth - width - 8);
      const roomBelow = window.innerHeight - rect.bottom - 12;
      const roomAbove = rect.top - 12;
      const placeBelow = roomBelow >= Math.min(maxHeight, roomAbove) || roomBelow >= 150;
      const calculatedMaxHeight = Math.max(100, Math.min(maxHeight, placeBelow ? roomBelow : roomAbove));
      const top = placeBelow ? rect.bottom + 8 : Math.max(8, rect.top - calculatedMaxHeight - 8);
      const parentRect = usePortal ? null : trigger.parentElement?.getBoundingClientRect();

      setPosition({
        top: top - (parentRect?.top ?? 0),
        left: left - (parentRect?.left ?? 0),
        width,
        maxHeight: calculatedMaxHeight,
      });
    };

    const closeOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (!triggerRef.current?.contains(target) && !menuRef.current?.contains(target)) {
        setOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    updatePosition();
    document.addEventListener("mousedown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      document.removeEventListener("mousedown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, maxHeight, usePortal]);

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled || (event.key !== "ArrowDown" && event.key !== "ArrowUp")) return;
    event.preventDefault();
    const direction = event.key === "ArrowDown" ? "next" : "previous";
    if (!open) {
      setOpen(true);
      window.requestAnimationFrame(() => focusEnabledOption(direction));
      return;
    }
    focusEnabledOption(direction);
  };

  const handleMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const directions: Record<string, "first" | "last" | "next" | "previous"> = {
      ArrowDown: "next",
      ArrowUp: "previous",
      Home: "first",
      End: "last",
    };
    const direction = directions[event.key];
    if (!direction) return;
    event.preventDefault();
    focusEnabledOption(direction);
  };

  const dropdownMenu = (
    <div
      ref={menuRef}
      id={id}
      role="listbox"
      aria-label={`${label} options`}
      onKeyDown={handleMenuKeyDown}
      className="z-[100] overflow-y-auto rounded-xl border border-[#e7ddcc] bg-[#fffdf8] p-1.5 shadow-xl shadow-stone-900/10"
      style={{
        position: usePortal ? "fixed" : "absolute",
        top: position?.top,
        left: position?.left,
        width: position?.width,
        maxHeight: position?.maxHeight,
      }}
    >
      {options.map((option) => {
        const isSelected = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            role="option"
            aria-selected={isSelected}
            disabled={option.disabled}
            onClick={() => {
              if (option.disabled) return;
              onChange(option.value);
              setOpen(false);
              triggerRef.current?.focus();
            }}
            className={`flex w-full items-center justify-between gap-3 rounded-lg px-3.5 py-2.5 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:text-stone-400 ${
              isSelected
                ? "bg-orange-50 font-semibold text-orange-900"
                : "text-stone-700 hover:bg-[#f7f1e6] hover:text-stone-900"
            }`}
          >
            <span>{option.label}</span>
            {isSelected && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="relative">
      <span className="sr-only">{label}</span>
      <button
        ref={triggerRef}
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={id}
        disabled={disabled}
        onClick={() => !disabled && setOpen((current) => !current)}
        onKeyDown={handleTriggerKeyDown}
        className={`inline-flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border bg-white px-4 py-2.5 text-left text-sm text-stone-800 outline-none transition focus-visible:ring-2 focus-visible:ring-orange-200 disabled:cursor-not-allowed disabled:opacity-50 ${className} ${
          open
            ? "border-orange-600 ring-2 ring-orange-100 shadow-sm"
            : "border-[#e8dcc8] hover:border-orange-400"
        }`}
      >
        <span className="min-w-0 flex-1 truncate">
          {renderSelected
            ? renderSelected(selectedOption)
            : <span className={selectedOption ? "text-stone-800" : "text-stone-500"}>{selectedOption?.label || placeholder}</span>}
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-stone-500 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      {open && position && (usePortal ? createPortal(dropdownMenu, document.body) : dropdownMenu)}
    </div>
  );
}
