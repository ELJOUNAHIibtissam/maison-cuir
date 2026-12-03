import { Skeleton } from "../ui";

export function FormSkeleton() {
  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_22rem]" aria-busy="true" aria-label="Chargement du formulaire">
      <div className="space-y-6">
        <Skeleton className="h-96 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
      <div className="space-y-6">
        <Skeleton className="h-40 rounded-2xl" />
        <Skeleton className="h-56 rounded-2xl" />
      </div>
    </div>
  );
}
