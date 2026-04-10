import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getJournalList } from "@/db/queries/journal";
import { JournalList } from "@/components/journal/journal-list";

type SearchParams = Promise<{ year?: string; month?: string }>;

export default async function JournalPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session?.user?.id) redirect("/sign-in");

  const params = await searchParams;
  const now = new Date();
  const year = params.year ? parseInt(params.year, 10) : now.getFullYear();
  const month = params.month ? parseInt(params.month, 10) : now.getMonth() + 1;

  const entries = await getJournalList(session.user.id, year, month);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Journal</h1>
        <p className="text-muted-foreground mt-1">
          Reflect on your trading day. Track your mindset, mistakes, and growth.
        </p>
      </div>
      <JournalList entries={entries} year={year} month={month} />
    </div>
  );
}
