"use client";

import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";

interface ItemListEditorProps<T> {
  items: T[];
  onChange: (items: T[]) => void;
  createItem: () => T;
  renderItem: (item: T, update: (patch: Partial<T>) => void) => ReactNode;
  addLabel: string;
  itemLabel: string;
  maxItems?: number;
}

/** Generic add / edit / remove list used by schedule, speakers, sponsors, FAQs and highlights. */
export function ItemListEditor<T>({ items, onChange, createItem, renderItem, addLabel, itemLabel, maxItems = 30 }: ItemListEditorProps<T>) {
  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <div key={index} className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              {itemLabel} {index + 1}
            </span>
            <button
              type="button"
              onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}
              className="text-xs font-medium text-red-600 hover:underline"
            >
              Remove
            </button>
          </div>
          {renderItem(item, (patch) => onChange(items.map((current, itemIndex) => (itemIndex === index ? { ...current, ...patch } : current))))}
        </div>
      ))}
      <Button type="button" variant="secondary" disabled={items.length >= maxItems} onClick={() => onChange([...items, createItem()])}>
        + {addLabel}
      </Button>
    </div>
  );
}
