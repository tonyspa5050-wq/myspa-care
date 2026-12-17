import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ChevronLeft, Plus, Search, X } from "lucide-react";
import { LECHAT_SHADES, USA_SHADES, type Shade } from "@/data/shades";
import { FINISHES, polishLine, type Finish, type PolishPick } from "@/lib/polish";

type BrandTab = "Products USA" | "LeChat";

type ColorPickerProps = {
  picks: PolishPick[];
  onChange: (picks: PolishPick[]) => void;
};

export function ColorPicker({ picks, onChange }: ColorPickerProps) {
  const [open, setOpen] = useState(false);
  const [brand, setBrand] = useState<BrandTab>("Products USA");
  const [query, setQuery] = useState("");
  const [pending, setPending] = useState<Shade | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const searchId = useId();

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        setPending(null);
      }
    }
    function onPointer(event: MouseEvent) {
      if (!panelRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setPending(null);
      }
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, [open]);

  const shades = brand === "Products USA" ? USA_SHADES : LECHAT_SHADES;
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return shades;
    const digits = q.replace(/\D/g, "");
    return shades.filter((shade) => {
      const code = shade.code.toLowerCase();
      if (code.includes(q)) return true;
      if (shade.name?.toLowerCase().includes(q)) return true;
      if (digits && shade.code.replace(/\D/g, "").includes(digits)) return true;
      return false;
    });
  }, [query, shades]);

  function addFinish(finish: Finish) {
    if (!pending) return;
    const next: PolishPick = {
      id: `${pending.brand}-${pending.code}-${finish}`,
      brand: pending.brand,
      code: pending.code,
      src: pending.src,
      finish,
    };
    if (!picks.some((pick) => pick.id === next.id)) {
      onChange([...picks, next]);
    }
    setPending(null);
    setOpen(false);
    setQuery("");
  }

  return (
    <div ref={panelRef} className="relative">
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <span className="text-sm font-medium">Polish colors</span>
        <span className="text-xs text-muted">Chart number, then finish</span>
      </div>

      {picks.length > 0 && (
        <ul className="mb-3 flex flex-col gap-2">
          {picks.map((pick) => (
            <li
              key={pick.id}
              className="flex items-center gap-3 rounded-xl border border-line bg-blush/60 px-2 py-2"
            >
              <img
                src={pick.src}
                alt=""
                className="h-10 w-8 shrink-0 object-contain"
              />
              <span className="min-w-0 flex-1 text-sm leading-snug">{polishLine(pick)}</span>
              <button
                type="button"
                className="grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-card hover:text-ink"
                aria-label={`Remove ${polishLine(pick)}`}
                onClick={() => onChange(picks.filter((item) => item.id !== pick.id))}
              >
                <X className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-rose/40 bg-card px-3 py-3 text-sm font-medium text-rose hover:bg-blush"
        aria-expanded={open}
        onClick={() => {
          setOpen((value) => !value);
          setPending(null);
        }}
      >
        <Plus className="size-4" />
        Add a color
      </button>

      {open && (
        <div className="absolute z-20 mt-2 w-full overflow-hidden rounded-2xl border border-line bg-card shadow-lg">
          {pending ? (
            <div className="p-3">
              <button
                type="button"
                className="mb-3 flex min-h-11 items-center gap-1 text-sm text-muted hover:text-ink"
                onClick={() => setPending(null)}
              >
                <ChevronLeft className="size-4" />
                All colors
              </button>
              <div className="mb-3 flex items-center gap-3">
                <img src={pending.src} alt="" className="h-16 w-12 object-contain" />
                <div>
                  <p className="font-display text-lg leading-none">{pending.code}</p>
                  <p className="mt-1 text-sm text-muted">{pending.brand}</p>
                </div>
              </div>
              <p className="mb-2 text-sm font-medium">How should we apply it?</p>
              <div className="flex flex-col gap-2">
                {FINISHES.map((finish) => (
                  <button
                    key={finish}
                    type="button"
                    className="min-h-11 rounded-xl border border-line px-3 text-left text-sm font-medium hover:border-rose hover:bg-blush"
                    onClick={() => addFinish(finish)}
                  >
                    {finish}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-3">
              <div className="mb-2 grid grid-cols-2 gap-1 rounded-xl bg-paper p-1">
                {(["Products USA", "LeChat"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    className={
                      "min-h-11 rounded-lg px-2 text-sm font-medium " +
                      (brand === tab ? "bg-rose text-card" : "text-muted hover:text-ink")
                    }
                    onClick={() => {
                      setBrand(tab);
                      setQuery("");
                    }}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <label className="mb-2 flex min-h-11 items-center gap-2 rounded-xl border border-line px-3" htmlFor={searchId}>
                <Search className="size-4 shrink-0 text-muted" />
                <input
                  id={searchId}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={brand === "LeChat" ? "Search PROD014" : "Search 001"}
                  className="w-full bg-transparent text-sm outline-none placeholder:text-muted"
                  autoComplete="off"
                />
              </label>
              <p className="mb-2 text-xs text-muted">
                {brand === "Products USA" ? "001–216" : "PROD001–PROD088"}
              </p>
              <div className="max-h-72 overflow-y-auto pr-1">
                {filtered.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted">No color with that number.</p>
                ) : (
                  <ul className="grid grid-cols-6 gap-1">
                    {filtered.map((shade) => (
                      <li key={shade.code}>
                        <button
                          type="button"
                          className="flex w-full flex-col items-center rounded-lg px-0.5 py-1 hover:bg-blush"
                          aria-label={`${shade.brand} ${shade.code}${shade.name ? `, ${shade.name}` : ""}`}
                          onClick={() => setPending(shade)}
                        >
                          <img src={shade.src} alt="" className="h-10 w-8 object-contain" />
                          <span className="mt-0.5 text-center text-xs leading-tight text-muted">
                            {shade.brand === "LeChat" ? (
                              <>
                                PROD
                                <br />
                                {shade.code.slice(4)}
                              </>
                            ) : (
                              shade.code
                            )}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
