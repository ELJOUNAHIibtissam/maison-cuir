import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth/dal";
import { AdminShell } from "@/components/admin/shell";
import { Skeleton } from "@/components/admin/ui";

/**
 * Every page under this layout requires an administrator.
 * The check here protects the UI; each page's queries and every Server Action
 * check again on their own (layouts are not re-run on client navigation).
 */
export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<PanelSkeleton />}>
      <Panel>{children}</Panel>
    </Suspense>
  );
}

async function Panel({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  return <AdminShell user={user}>{children}</AdminShell>;
}

function PanelSkeleton() {
  return (
    <div className="min-h-dvh bg-[#f4efe7] lg:grid lg:grid-cols-[17rem_1fr]" aria-busy="true">
      <div className="leather-dark hidden h-dvh lg:block" />
      <div>
        <div className="h-16 border-b border-espresso/[0.08]" />
        <div className="mx-auto max-w-[1400px] space-y-6 px-4 py-10 sm:px-8">
          <Skeleton className="h-10 w-64" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-32 rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
