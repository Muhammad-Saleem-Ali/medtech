"use client";

import { Check, ChevronDown, Search } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";

export type AddressOption = { value: string; label: string; code?: string };

function searchText(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

export function AddressSelect({ id, label, options, value, onChange, placeholder, searchLabel, optional = false, disabled = false }: {
  id: string;
  label: string;
  options: AddressOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  searchLabel: string;
  optional?: boolean;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlighted, setHighlighted] = useState(0);
  const trigger = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const activeOption = useRef<HTMLButtonElement>(null);
  const listId = `${id}-options`;
  const selected = options.find((option) => option.value === value);
  const term = searchText(query);
  const matches = options.filter((option) => searchText(`${option.label} ${option.code ?? ""}`).includes(term));
  const activeIndex = Math.min(highlighted, matches.length - 1);

  useEffect(() => {
    if (open && !disabled) search.current?.focus();
  }, [open, disabled]);

  useEffect(() => {
    if (open && !disabled) activeOption.current?.scrollIntoView({ block: "nearest" });
  }, [open, disabled, activeIndex]);

  function show() {
    setQuery("");
    setHighlighted(Math.max(0, options.findIndex((option) => option.value === value)));
    setOpen(true);
  }

  function close() {
    setOpen(false);
    trigger.current?.focus();
  }

  function select(option: AddressOption) {
    onChange(option.value);
    close();
  }

  function navigate(event: KeyboardEvent<HTMLInputElement>) {
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp":
        event.preventDefault();
        if (matches.length) {
          const direction = event.key === "ArrowDown" ? 1 : -1;
          setHighlighted((activeIndex + direction + matches.length) % matches.length);
        }
        break;
      case "Enter":
        event.preventDefault();
        if (matches[activeIndex]) select(matches[activeIndex]);
        break;
      case "Escape":
        event.preventDefault();
        close();
        break;
    }
  }

  return (
    <div className="field" onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <label id={`${id}-label`} htmlFor={id}>
        {label}{optional ? <span> (optional)</span> : <><span className="required-mark" aria-hidden="true"> *</span><span className="sr-only"> (required)</span></>}
      </label>
      <div className="address-select">
        <button ref={trigger} type="button" id={id} className="address-select-trigger" disabled={disabled}
          aria-labelledby={`${id}-label ${id}-value`} aria-haspopup="dialog" aria-expanded={open && !disabled}
          aria-controls={open && !disabled ? `${id}-popup` : undefined} onClick={() => open ? setOpen(false) : show()}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              show();
            }
          }}>
          <span id={`${id}-value`}>{value && selected ? selected.label : placeholder}</span><ChevronDown size={15} aria-hidden="true" />
        </button>
        <input type="hidden" name={id} value={value} disabled={disabled} />
        {open && !disabled && (
          <div className="address-select-popup" id={`${id}-popup`} role="dialog" aria-labelledby={`${id}-label`}>
            <div className="address-select-search">
              <Search size={15} aria-hidden="true" />
              <input ref={search} type="search" role="combobox" aria-label={searchLabel} placeholder={searchLabel}
                autoComplete="off" aria-autocomplete="list" aria-expanded="true" aria-controls={listId}
                aria-activedescendant={activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined} value={query}
                onChange={(event) => { setQuery(event.target.value); setHighlighted(0); }} onKeyDown={navigate} />
            </div>
            <ul className="address-select-options" id={listId} role="listbox" aria-label={label}>
              {matches.map((option, index) => (
                <li key={option.value} role="presentation">
                  <button ref={index === activeIndex ? activeOption : undefined} type="button" role="option" tabIndex={-1}
                    id={`${listId}-${index}`} aria-selected={option.value === value} data-active={index === activeIndex}
                    onClick={() => select(option)}>
                    <span>{option.label}</span>{option.value === value && <Check size={15} aria-hidden="true" />}
                  </button>
                </li>
              ))}
            </ul>
            {!matches.length && <p className="shop-note address-select-empty" role="status">No matches.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
