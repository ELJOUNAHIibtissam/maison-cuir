"use client";

import { useState, type Dispatch, type SetStateAction } from "react";
import { Layers, Plus, Sparkles, Trash2 } from "lucide-react";
import { cn } from "@/lib/format";
import { LEATHER_COLORS, SIZE_AXES, SIZE_PRESETS, hexForColor } from "@/lib/admin/presets";
import { Button, Field, Input, inputStyles } from "../ui";

export type VariantItem = {
  key: string;
  id?: string;
  color: string;
  color_hex: string;
  size: string;
  sku: string;
  stock_quantity: string;
};

export function newVariant(patch: Partial<VariantItem> = {}): VariantItem {
  return { key: crypto.randomUUID(), color: "", color_hex: "#8c5428", size: "", sku: "", stock_quantity: "0", ...patch };
}

type Props = {
  variants: VariantItem[];
  setVariants: Dispatch<SetStateAction<VariantItem[]>>;
  sizeLabel: string;
  setSizeLabel: (v: string) => void;
  baseSku: string;
  errors: Record<string, string>;
};

export function VariantEditor({ variants, setVariants, sizeLabel, setSizeLabel, baseSku, errors }: Props) {
  const [generatorOpen, setGeneratorOpen] = useState(false);
  const totalStock = variants.reduce((sum, v) => sum + (Number.parseInt(v.stock_quantity, 10) || 0), 0);

  const update = (key: string, patch: Partial<VariantItem>) => setVariants((prev) => prev.map((v) => (v.key === key ? { ...v, ...patch } : v)));
  const remove = (key: string) => setVariants((prev) => prev.filter((v) => v.key !== key));

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Libellé de la taille"
          htmlFor="size_label"
          hint="Ex. « Pointure » pour des chaussures. Laissez vide si le produit n'a pas de taille."
          error={errors.size_label}
        >
          <Input id="size_label" list="size-axes" value={sizeLabel} onChange={(e) => setSizeLabel(e.target.value)} placeholder="Taille, Pointure…" maxLength={40} />
          <datalist id="size-axes">
            {SIZE_AXES.map((a) => (
              <option key={a} value={a} />
            ))}
          </datalist>
        </Field>
        <div className="flex items-end gap-2">
          <Button variant="secondary" onClick={() => setGeneratorOpen((o) => !o)} aria-expanded={generatorOpen} className="flex-1">
            <Sparkles className="size-4" /> Générer des combinaisons
          </Button>
          <Button variant="secondary" onClick={() => setVariants((prev) => [...prev, newVariant()])}>
            <Plus className="size-4" /> Variante
          </Button>
        </div>
      </div>

      {generatorOpen && (
        <Generator
          onClose={() => setGeneratorOpen(false)}
          onGenerate={(colors, sizes, axis) => {
            if (axis && !sizeLabel) setSizeLabel(axis);
            setVariants((prev) => {
              const exists = (c: string, s: string) => prev.some((v) => v.color.toLowerCase() === c.toLowerCase() && v.size.toLowerCase() === s.toLowerCase());
              const added: VariantItem[] = [];
              for (const c of colors.length ? colors : [""]) {
                for (const s of sizes.length ? sizes : [""]) {
                  if (!c && !s) continue;
                  if (exists(c, s) || added.some((v) => v.color === c && v.size === s)) continue;
                  added.push(newVariant({ color: c, color_hex: hexForColor(c) ?? "#8c5428", size: s }));
                }
              }
              return [...prev, ...added];
            });
            setGeneratorOpen(false);
          }}
        />
      )}

      {errors.variants && (
        <p className="text-xs text-[#b3392e]" role="alert">
          {errors.variants}
        </p>
      )}

      {variants.length === 0 ? (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-espresso/15 px-6 py-10 text-center">
          <Layers className="size-6 text-espresso/30" strokeWidth={1.25} />
          <p className="mt-3 text-sm text-espresso/70">Aucune variante</p>
          <p className="mt-1 max-w-sm text-xs text-espresso/50">
            Ajoutez une ligne par coloris (et par taille si besoin) pour proposer le choix au client et suivre le stock.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-espresso/[0.08]">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-cream/60 text-left text-xs text-espresso/50">
              <tr>
                <th className="px-3 py-2.5 font-medium">Couleur</th>
                <th className="px-3 py-2.5 font-medium">{sizeLabel || "Taille"}</th>
                <th className="px-3 py-2.5 font-medium">Référence</th>
                <th className="w-28 px-3 py-2.5 font-medium">Stock</th>
                <th className="w-12 px-3 py-2.5">
                  <span className="sr-only">Supprimer</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-espresso/[0.06] bg-white">
              {variants.map((v, i) => {
                const rowError = errors[`variants.${i}.color`] || errors[`variants.${i}.size`] || errors[`variants.${i}.sku`] || errors[`variants.${i}.stock_quantity`] || errors[`variants.${i}.color_hex`];
                return (
                  <tr key={v.key} className="align-top">
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        <label className="relative size-9 shrink-0 cursor-pointer overflow-hidden rounded-lg ring-1 ring-espresso/15" title="Teinte affichée sur la boutique">
                          <span className="absolute inset-0" style={{ backgroundColor: v.color_hex }} />
                          <input
                            type="color"
                            value={v.color_hex}
                            onChange={(e) => update(v.key, { color_hex: e.target.value })}
                            className="absolute inset-0 cursor-pointer opacity-0"
                            aria-label={`Teinte de la variante ${i + 1}`}
                          />
                        </label>
                        <input
                          list="leather-colors"
                          value={v.color}
                          onChange={(e) => {
                            const color = e.target.value;
                            const hex = hexForColor(color);
                            update(v.key, hex ? { color, color_hex: hex } : { color });
                          }}
                          placeholder="Cognac"
                          maxLength={60}
                          aria-label={`Couleur de la variante ${i + 1}`}
                          aria-invalid={Boolean(errors[`variants.${i}.color`])}
                          className={cn(inputStyles, "h-9")}
                        />
                      </div>
                      {rowError && <p className="mt-1 text-xs text-[#b3392e]">{rowError}</p>}
                    </td>
                    <td className="px-3 py-2">
                      <input
                        value={v.size}
                        onChange={(e) => update(v.key, { size: e.target.value })}
                        placeholder="—"
                        maxLength={40}
                        aria-label={`Taille de la variante ${i + 1}`}
                        className={cn(inputStyles, "h-9")}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        value={v.sku}
                        onChange={(e) => update(v.key, { sku: e.target.value })}
                        placeholder={baseSku ? `${baseSku}-…` : "Optionnelle"}
                        maxLength={60}
                        aria-label={`Référence de la variante ${i + 1}`}
                        className={cn(inputStyles, "h-9")}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        step={1}
                        value={v.stock_quantity}
                        onChange={(e) => update(v.key, { stock_quantity: e.target.value })}
                        aria-label={`Stock de la variante ${i + 1}`}
                        aria-invalid={Boolean(errors[`variants.${i}.stock_quantity`])}
                        className={cn(inputStyles, "h-9 tabular-nums")}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        onClick={() => remove(v.key)}
                        aria-label={`Supprimer la variante ${i + 1}`}
                        className="flex size-9 items-center justify-center rounded-lg text-espresso/40 transition-colors hover:bg-[#fbeeec] hover:text-[#9b2c22]"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="border-t border-espresso/[0.08] bg-cream/40 text-xs text-espresso/60">
              <tr>
                <td colSpan={3} className="px-3 py-2.5">
                  {variants.length} variante{variants.length > 1 ? "s" : ""}
                </td>
                <td colSpan={2} className="px-3 py-2.5 font-medium tabular-nums text-espresso">
                  {totalStock} en stock
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      <datalist id="leather-colors">
        {LEATHER_COLORS.map((c) => (
          <option key={c.name} value={c.name} />
        ))}
      </datalist>
    </div>
  );
}

function Generator({ onGenerate, onClose }: { onGenerate: (colors: string[], sizes: string[], axis?: string) => void; onClose: () => void }) {
  const [colors, setColors] = useState("");
  const [sizes, setSizes] = useState("");
  const [axis, setAxis] = useState<string>();
  const split = (s: string) => [...new Set(s.split(/[,;\n]/).map((x) => x.trim()).filter(Boolean))];
  const colorList = split(colors);
  const sizeList = split(sizes);
  const count = Math.max(colorList.length, 1) * Math.max(sizeList.length, 1) * (colorList.length || sizeList.length ? 1 : 0);

  return (
    <div className="rounded-xl border border-caramel/25 bg-[#fbf4ea] p-4 sm:p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Coloris" htmlFor="gen-colors" hint="Séparés par des virgules">
          <Input id="gen-colors" value={colors} onChange={(e) => setColors(e.target.value)} placeholder="Cognac, Noir, Havane" />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {LEATHER_COLORS.slice(0, 8).map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => setColors((prev) => (split(prev).includes(c.name) ? prev : [...split(prev), c.name].join(", ")))}
                className="inline-flex items-center gap-1.5 rounded-full border border-espresso/10 bg-white px-2 py-0.5 text-xs text-espresso/70 hover:border-espresso/30"
              >
                <span className="size-2.5 rounded-full" style={{ backgroundColor: c.hex }} />
                {c.name}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Tailles" htmlFor="gen-sizes" hint="Optionnel — séparées par des virgules">
          <Input id="gen-sizes" value={sizes} onChange={(e) => setSizes(e.target.value)} placeholder="39, 40, 41 ou S, M, L" />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {SIZE_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setSizes(p.values.join(", "));
                  setAxis(p.axis);
                }}
                className="rounded-full border border-espresso/10 bg-white px-2 py-0.5 text-xs text-espresso/70 hover:border-espresso/30"
              >
                {p.label}
              </button>
            ))}
          </div>
        </Field>
      </div>
      <div className="mt-4 flex items-center justify-end gap-2">
        <Button variant="ghost" size="sm" onClick={onClose}>
          Annuler
        </Button>
        <Button size="sm" disabled={!count} onClick={() => onGenerate(colorList, sizeList, sizeList.length ? axis : undefined)}>
          Créer {count || ""} variante{count > 1 ? "s" : ""}
        </Button>
      </div>
    </div>
  );
}
