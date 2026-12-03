"use client";

import Image from "next/image";
import { useRef, useState, type Dispatch, type SetStateAction } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, Star, Trash2, UploadCloud } from "lucide-react";
import { cn } from "@/lib/format";
import { discardCatalogImage, uploadCatalogImage, validateImageFile } from "@/lib/admin/upload";
import { useToast } from "../toast";

export type ImageItem = {
  key: string;
  id?: string;
  storage_path: string | null;
  image_url: string;
  alt: string;
  is_primary: boolean;
  /** Local object URL shown while the upload is in progress. */
  preview?: string;
  uploading?: boolean;
  /** Uploaded during this editing session (not saved yet). */
  isNew?: boolean;
};

const MAX_IMAGES = 20;

type Props = {
  images: ImageItem[];
  setImages: Dispatch<SetStateAction<ImageItem[]>>;
  productName: string;
  error?: string;
};

export function ImageManager({ images, setImages, productName, error }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const toast = useToast();

  const ensurePrimary = (list: ImageItem[]) =>
    list.length && !list.some((i) => i.is_primary) ? list.map((img, i) => ({ ...img, is_primary: i === 0 })) : list;

  const addFiles = async (files: FileList | File[]) => {
    const room = MAX_IMAGES - images.length;
    const selected = Array.from(files);
    if (selected.length > room) toast(`${MAX_IMAGES} images maximum par produit.`, "error");

    const accepted: { file: File; item: ImageItem }[] = [];
    for (const file of selected.slice(0, Math.max(0, room))) {
      const problem = validateImageFile(file);
      if (problem) {
        toast(problem, "error");
        continue;
      }
      accepted.push({
        file,
        item: {
          key: crypto.randomUUID(),
          storage_path: null,
          image_url: "",
          alt: "",
          is_primary: false,
          preview: URL.createObjectURL(file),
          uploading: true,
          isNew: true,
        },
      });
    }
    if (!accepted.length) return;

    setImages((prev) => ensurePrimary([...prev, ...accepted.map((a) => a.item)]));

    await Promise.all(
      accepted.map(async ({ file, item }) => {
        try {
          const { path, url } = await uploadCatalogImage(file, "products");
          setImages((prev) => prev.map((img) => (img.key === item.key ? { ...img, storage_path: path, image_url: url, uploading: false } : img)));
        } catch (e) {
          toast(e instanceof Error ? e.message : "Échec de l'envoi.", "error");
          setImages((prev) => ensurePrimary(prev.filter((img) => img.key !== item.key)));
          if (item.preview) URL.revokeObjectURL(item.preview);
        }
      }),
    );
  };

  const remove = (item: ImageItem) => {
    setImages((prev) => ensurePrimary(prev.filter((img) => img.key !== item.key)));
    // Files uploaded in this session and never saved can go right away.
    // Saved images are deleted from Storage by the server when the product is saved.
    if (item.isNew && item.storage_path) void discardCatalogImage(item.storage_path).catch(() => {});
    if (item.preview) URL.revokeObjectURL(item.preview);
  };

  const move = (from: number, to: number) => {
    if (to < 0 || to >= images.length || from === to) return;
    setImages((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  const setPrimary = (key: string) => setImages((prev) => prev.map((img) => ({ ...img, is_primary: img.key === key })));
  const setAlt = (key: string, alt: string) => setImages((prev) => prev.map((img) => (img.key === key ? { ...img, alt } : img)));

  return (
    <div>
      {/* Drop zone */}
      <div
        onDragOver={(e) => {
          if (dragIndex !== null) return;
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          if (dragIndex !== null) return;
          e.preventDefault();
          setDragOver(false);
          if (e.dataTransfer.files.length) void addFiles(e.dataTransfer.files);
        }}
        className={cn(
          "flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors",
          dragOver ? "border-caramel bg-[#fbf4ea]" : error ? "border-[#b3392e]/40 bg-[#fbeeec]/50" : "border-espresso/15 bg-cream/40",
        )}
      >
        <span className="flex size-11 items-center justify-center rounded-full bg-white text-cognac shadow-sm">
          <UploadCloud className="size-5" strokeWidth={1.5} />
        </span>
        <p className="mt-3 text-sm text-espresso">
          Glissez vos photos ici ou{" "}
          <button type="button" onClick={() => inputRef.current?.click()} className="font-medium text-cognac underline-offset-4 hover:underline">
            parcourez vos fichiers
          </button>
        </p>
        <p className="mt-1 text-xs text-espresso/50">JPG, PNG, WebP ou AVIF · 5 Mo max · format portrait 4:5 recommandé</p>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple
          className="sr-only"
          onChange={(e) => {
            if (e.target.files?.length) void addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
      {error && (
        <p className="mt-2 text-xs text-[#b3392e]" role="alert">
          {error}
        </p>
      )}

      {images.length > 0 && (
        <>
          <ul className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
            {images.map((img, index) => (
              <li
                key={img.key}
                draggable={!img.uploading}
                onDragStart={(e) => {
                  setDragIndex(index);
                  e.dataTransfer.effectAllowed = "move";
                }}
                onDragOver={(e) => {
                  if (dragIndex === null) return;
                  e.preventDefault();
                  if (dragIndex !== index) {
                    move(dragIndex, index);
                    setDragIndex(index);
                  }
                }}
                onDragEnd={() => setDragIndex(null)}
                className={cn("group flex flex-col gap-2 transition-opacity", dragIndex === index && "opacity-40")}
              >
                <div
                  className={cn(
                    "relative aspect-[4/5] cursor-grab overflow-hidden rounded-xl bg-parchment ring-offset-2 ring-offset-white active:cursor-grabbing",
                    img.is_primary ? "ring-2 ring-caramel" : "ring-1 ring-espresso/10",
                  )}
                >
                  {img.preview || img.image_url ? (
                    img.preview ? (
                      // eslint-disable-next-line @next/next/no-img-element -- local blob preview
                      <img src={img.preview} alt="" className="absolute inset-0 size-full object-cover" />
                    ) : (
                      <Image src={img.image_url} alt={img.alt} fill sizes="240px" quality={70} className="object-cover" />
                    )
                  ) : null}

                  {img.uploading && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-espresso/45 text-xs font-medium text-cream backdrop-blur-[1px]">
                      <Loader2 className="size-5 animate-spin" /> Envoi…
                    </div>
                  )}

                  {img.is_primary && (
                    <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-caramel px-2 py-0.5 text-[0.65rem] font-semibold text-cream shadow">
                      <Star className="size-3 fill-current" /> Principale
                    </span>
                  )}

                  <div className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
                    <div className="flex gap-1">
                      <TileButton label="Déplacer vers la gauche" onClick={() => move(index, index - 1)} disabled={index === 0}>
                        <ArrowLeft className="size-3.5" />
                      </TileButton>
                      <TileButton label="Déplacer vers la droite" onClick={() => move(index, index + 1)} disabled={index === images.length - 1}>
                        <ArrowRight className="size-3.5" />
                      </TileButton>
                    </div>
                    <div className="flex gap-1">
                      {!img.is_primary && (
                        <TileButton label="Définir comme image principale" onClick={() => setPrimary(img.key)} disabled={img.uploading}>
                          <Star className="size-3.5" />
                        </TileButton>
                      )}
                      <TileButton label="Supprimer l'image" onClick={() => remove(img)} danger>
                        <Trash2 className="size-3.5" />
                      </TileButton>
                    </div>
                  </div>
                </div>
                <input
                  value={img.alt}
                  onChange={(e) => setAlt(img.key, e.target.value)}
                  maxLength={200}
                  placeholder={`Texte alternatif (${productName || "description"})`}
                  aria-label={`Texte alternatif de l'image ${index + 1}`}
                  className="h-8 w-full rounded-md border border-transparent bg-transparent px-1.5 text-xs text-espresso/70 placeholder:text-espresso/35 hover:border-espresso/10 focus:border-caramel focus:bg-white focus:outline-none"
                />
              </li>
            ))}
            {images.length < MAX_IMAGES && (
              <li>
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="flex aspect-[4/5] w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-espresso/20 text-xs text-espresso/50 transition-colors hover:border-caramel hover:bg-cream/50 hover:text-cognac"
                >
                  <ImagePlus className="size-5" strokeWidth={1.5} /> Ajouter
                </button>
              </li>
            )}
          </ul>
          <p className="mt-3 text-xs text-espresso/45">Glissez les vignettes pour changer l&apos;ordre. L&apos;image principale apparaît en premier sur la boutique.</p>
        </>
      )}
    </div>
  );
}

function TileButton({ label, onClick, disabled, danger, children }: { label: string; onClick: () => void; disabled?: boolean; danger?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cn(
        "flex size-7 items-center justify-center rounded-full bg-white/95 text-espresso shadow-sm backdrop-blur transition-colors disabled:pointer-events-none disabled:opacity-30",
        danger ? "hover:bg-[#9b2c22] hover:text-white" : "hover:bg-espresso hover:text-cream",
      )}
    >
      {children}
    </button>
  );
}
