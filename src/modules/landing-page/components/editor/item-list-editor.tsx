"use client";

import { Plus, Trash2 } from "lucide-react";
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
        <div key={index} className="space-y-3 rounded-lg border border-stone-200 bg-white p-3 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-stone-500">
              {itemLabel} {index + 1}
            </span>
            <button
              type="button"
              onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}
              aria-label={`Remove ${itemLabel} ${index + 1}`}
              className="rounded-md p-1 text-stone-400 transition-colors hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="size-4" />
            </button>
          </div>
          {renderItem(item, (patch) => onChange(items.map((current, itemIndex) => (itemIndex === index ? { ...current, ...patch } : current))))}
        </div>
      ))}
      <Button type="button" variant="secondary" size="sm" disabled={items.length >= maxItems} onClick={() => onChange([...items, createItem()])} leftIcon={<Plus className="size-4" />}>
        {addLabel}
      </Button>
    </div>
  );
}
