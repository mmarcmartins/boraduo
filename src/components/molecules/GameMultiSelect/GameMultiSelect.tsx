import { useId, useRef, useState, type KeyboardEvent } from "react";
import { GameChip } from "@atoms/GameChip";
import { SearchIcon } from "@atoms/Icons";
import { FieldShell } from "@molecules/FormFields";
import { useI18n } from "@i18n";
import type { GameItem } from "@/types";
import { cn } from "@utils/cn";
import { filterGames } from "@utils/home";

const INPUT_CLASS =
  "w-full min-h-[46px] py-[10px] px-[14px] border-none bg-transparent text-white font-ui text-sm font-medium outline-none placeholder:text-muted placeholder:font-normal disabled:cursor-not-allowed";

export interface GameMultiSelectProps {
  id?: string;
  games: readonly GameItem[];
  selected: readonly GameItem[];
  onChange: (next: GameItem[]) => void;
  error?: string;
  disabled?: boolean;
  className?: string;
}

export function GameMultiSelect({
  id: providedId,
  games,
  selected,
  onChange,
  error,
  disabled = false,
  className,
}: GameMultiSelectProps) {
  const { t } = useI18n();
  const generatedId = useId();
  const id = providedId ?? generatedId;
  const listboxId = `${id}-listbox`;

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedIds = new Set(selected.map((game) => game.id));
  const filtered = filterGames(games, query, selectedIds);
  const safeActiveIndex =
    filtered.length > 0 ? Math.min(activeIndex, filtered.length - 1) : 0;

  const selectGame = (game: GameItem) => {
    onChange([...selected, game]);
    setQuery("");
    setActiveIndex(0);
    setOpen(false);
  };

  const removeGame = (gameId: string) => {
    onChange(selected.filter((item) => item.id !== gameId));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((prev) =>
        filtered.length > 0 ? (prev + 1) % filtered.length : 0,
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((prev) =>
        filtered.length > 0
          ? (prev - 1 + filtered.length) % filtered.length
          : 0,
      );
    } else if (event.key === "Enter" && open && filtered[safeActiveIndex]) {
      event.preventDefault();
      selectGame(filtered[safeActiveIndex]);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className={cn("relative flex w-full flex-col gap-3", className)}
      onBlur={(event) => {
        if (!containerRef.current?.contains(event.relatedTarget as Node | null)) {
          setOpen(false);
        }
      }}
    >
      <div className="relative w-full">
        <FieldShell
          id={id}
          error={error}
          disabled={disabled}
          leadingIcon={<SearchIcon size={18} />}
        >
          {(ariaProps) => (
            <input
              type="text"
              role="combobox"
              aria-label={t.forms.searchPlaceholder}
              aria-expanded={open}
              aria-controls={listboxId}
              aria-autocomplete="list"
              className={INPUT_CLASS}
              value={query}
              placeholder={t.forms.searchPlaceholder}
              onFocus={() => setOpen(true)}
              onChange={(event) => {
                setQuery(event.target.value);
                setActiveIndex(0);
                setOpen(true);
              }}
              onKeyDown={handleKeyDown}
              {...ariaProps}
            />
          )}
        </FieldShell>

        {open &&
          !disabled &&
          (filtered.length === 0 ? (
            <div
              id={listboxId}
              role="status"
              className="absolute left-0 right-0 top-[calc(100%+6px)] z-[var(--z-dropdown)] rounded-lg border border-blob bg-surface p-3 text-center font-ui text-xs text-muted shadow-calm"
            >
              {t.forms.noResults}
            </div>
          ) : (
            <ul
              id={listboxId}
              role="listbox"
              className="absolute left-0 right-0 top-[calc(100%+6px)] z-[var(--z-dropdown)] m-0 max-h-[240px] list-none overflow-y-auto rounded-lg border border-blob bg-surface p-1 shadow-calm"
            >
              {filtered.map((game, idx) => (
                <li
                  key={game.id}
                  role="option"
                  aria-selected={idx === safeActiveIndex}
                >
                  <button
                    type="button"
                    className={cn(
                      "flex min-h-[44px] w-full cursor-pointer items-center justify-between rounded-md border-none px-3 py-2 text-left font-ui text-sm text-white transition-[background-color] duration-[140ms] ease-[ease] hover:bg-button-bg",
                      idx === safeActiveIndex ? "bg-button-bg" : "bg-transparent",
                    )}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => selectGame(game)}
                  >
                    <span>{game.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          ))}
      </div>

      <div className="flex flex-col gap-2">
        <span className="font-ui text-xs font-medium text-muted-light">
          {t.home.selectedGamesLabel.replace("{count}", String(selected.length))}
        </span>
        {selected.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {selected.map((game) => (
              <GameChip
                key={game.id}
                label={game.name}
                variant="pink-outline"
                removable={!disabled}
                onRemove={() => removeGame(game.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
