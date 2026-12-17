import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { LoaderCircle, LocateFixed, MapPin, Search } from "lucide-react";
import { useEffect, useId, useState, type KeyboardEvent } from "react";

import { searchAddresses, type AddressHit } from "@/lib/address-search";
import { cn } from "@/lib/utils";

const MIN_LENGTH = 3;

interface AddressSearchProps {
  onSelect: (hit: AddressHit) => void;
  onLocate: () => void;
  locating: boolean;
  clearSignal?: number;
  isAerial?: boolean;
}

export function AddressSearch({
  onSelect,
  onLocate,
  locating,
  clearSignal = 0,
  isAerial = false,
}: AddressSearchProps) {
  const [term, setTerm] = useState("");
  const [debounced, setDebounced] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const listId = useId();

  useEffect(() => {
    if (clearSignal > 0) {
      setTerm("");
      setDebounced("");
      setOpen(false);
    }
  }, [clearSignal]);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(term.trim()), 250);
    return () => clearTimeout(timer);
  }, [term]);

  const enabled = debounced.length >= MIN_LENGTH;
  const query = useQuery({
    queryKey: ["adresser", debounced],
    queryFn: ({ signal }) => searchAddresses(debounced, signal),
    enabled,
    staleTime: 5 * 60_000,
    placeholderData: keepPreviousData,
  });
  const results = enabled ? (query.data ?? []) : [];
  const showList = open && term.trim().length >= MIN_LENGTH;

  const choose = (hit: AddressHit) => {
    setTerm(hit.label);
    setOpen(false);
    onSelect(hit);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      setOpen(false);
      return;
    }
    if (!showList || results.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => (index - 1 + results.length) % results.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const hit = results[activeIndex] ?? results[0];
      if (hit) choose(hit);
    }
  };

  return (
    <div className="relative">
      <div
        className={cn(
          "relative flex h-12 w-full items-center rounded-full border shadow-float backdrop-blur-xl transition-colors duration-600 ease-in-out focus-within:border-primary focus-within:ring-3 focus-within:ring-ring/40 lg:border-border lg:bg-card lg:shadow-card",
          isAerial
            ? "border-white/80 bg-white/80 focus-within:bg-white/90"
            : "border-white/50 bg-white/45 focus-within:bg-white/75",
        )}
      >
        <Search
          className="pointer-events-none ml-4 size-5 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          type="search"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-label="Søk på sted eller adresse"
          autoComplete="off"
          enterKeyHint="search"
          placeholder="Søk på sted eller adresse…"
          value={term}
          onChange={(event) => {
            setTerm(event.target.value);
            setActiveIndex(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
          className="h-full min-w-0 flex-1 appearance-none border-0 bg-transparent pl-3 pr-2 text-base outline-hidden placeholder:text-muted-foreground"
        />
        <button
          type="button"
          onClick={onLocate}
          disabled={locating}
          aria-label="Finn nær meg"
          title="Finn nær meg"
          className="mr-1.5 flex size-9 shrink-0 items-center justify-center rounded-full text-primary transition-colors hover:bg-white/60 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40 disabled:opacity-60 lg:hover:bg-secondary"
        >
          {locating ? (
            <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
          ) : (
            <LocateFixed className="size-5" aria-hidden="true" />
          )}
        </button>
      </div>

      <div
        id={listId}
        role="listbox"
        aria-label="Adresseforslag"
        className={cn(
          "absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border text-popover-foreground shadow-float backdrop-blur-xl transition-colors duration-600 ease-in-out lg:border-border lg:bg-popover",
          isAerial ? "border-white/80 bg-white/90" : "border-white/60 bg-white/80",
          !showList && "hidden",
        )}
      >
        {results.map((hit, index) => (
          <div
            key={hit.id}
            role="option"
            tabIndex={-1}
            aria-selected={index === activeIndex}
            onMouseDown={(event) => event.preventDefault()}
            onMouseEnter={() => setActiveIndex(index)}
            onClick={() => choose(hit)}
            onKeyDown={(event) => {
              if (event.key === "Enter") choose(hit);
            }}
            className={cn(
              "grid min-h-12 cursor-pointer grid-cols-[auto_minmax(0,1fr)] items-center gap-3 border-b border-black/5 px-4 py-2 last:border-b-0",
              index === activeIndex && "bg-white/60",
            )}
          >
            <MapPin className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium">{hit.label}</span>
              <span className="block truncate text-xs text-muted-foreground">{hit.detail}</span>
            </span>
          </div>
        ))}
        {results.length === 0 && (
          <p className="px-4 py-3 text-sm text-muted-foreground">
            {query.isError
              ? "Adressesøket svarer ikke akkurat nå. Prøv igjen om litt."
              : query.isFetching || debounced !== term.trim()
                ? "Søker…"
                : "Ingen adresser funnet. Prøv gatenavn og husnummer."}
          </p>
        )}
      </div>
    </div>
  );
}
