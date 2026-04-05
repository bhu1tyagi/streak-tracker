"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import {
  Command,
  CommandInput,
  CommandList,
  CommandItem,
  CommandEmpty,
  CommandGroup,
} from "@/components/ui/command";
import { searchFoods } from "@/actions/nutrition";

interface FoodResult {
  name: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  serving_size_g: number;
  serving_unit: string;
}

interface FoodSearchProps {
  onSelect: (food: FoodResult) => void;
}

export function FoodSearch({ onSelect }: FoodSearchProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<FoodResult[]>([]);
  const [loading, setLoading] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const handleSearch = useCallback(
    (value: string) => {
      setQuery(value);

      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }

      if (value.trim().length < 2) {
        setResults([]);
        return;
      }

      timerRef.current = setTimeout(async () => {
        setLoading(true);
        try {
          const data = await searchFoods(value.trim());
          setResults(data);
        } catch {
          setResults([]);
        } finally {
          setLoading(false);
        }
      }, 300);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  return (
    <Command className="rounded-lg border" shouldFilter={false}>
      <CommandInput
        placeholder="Search foods (e.g. '1 chicken breast')..."
        value={query}
        onValueChange={handleSearch}
      />
      <CommandList>
        {loading && (
          <div className="flex items-center justify-center py-6">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <span className="ml-2 text-sm text-muted-foreground">
              Searching...
            </span>
          </div>
        )}
        {!loading && query.trim().length >= 2 && results.length === 0 && (
          <CommandEmpty>No foods found. Try a different search.</CommandEmpty>
        )}
        {!loading && results.length > 0 && (
          <CommandGroup heading="Results">
            {results.map((food, index) => (
              <CommandItem
                key={`${food.name}-${index}`}
                value={food.name}
                onSelect={() => {
                  onSelect(food);
                  setQuery("");
                  setResults([]);
                }}
                className="cursor-pointer"
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <div className="flex flex-col">
                    <span className="font-medium capitalize">{food.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {food.serving_size_g}
                      {food.serving_unit} per serving
                    </span>
                  </div>
                  <div className="flex gap-3 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">
                      {food.calories} kcal
                    </span>
                    <span>P: {food.protein_g}g</span>
                    <span>C: {food.carbs_g}g</span>
                    <span>F: {food.fat_g}g</span>
                  </div>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </Command>
  );
}
