import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { getNotebooks } from "@/actions/notebooks";
import { NotebookList } from "@/components/notebook/notebook-list";
import { NotebookSearch } from "@/components/notebook/notebook-search";
import { Button } from "@/components/ui/button";

type SearchParams = Promise<{ search?: string }>;

export default async function NotebookPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session?.user?.id) redirect("/sign-in");

  const params = await searchParams;
  const notebooks = await getNotebooks(params.search);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Notebook</h1>
          <p className="mt-1 text-muted-foreground">
            Capture trading ideas, strategies, and research notes.
          </p>
        </div>
        <Button render={<Link href="/notebook/new" />}>New Note</Button>
      </div>

      <NotebookSearch defaultValue={params.search} />

      <NotebookList notebooks={notebooks} />
    </div>
  );
}
