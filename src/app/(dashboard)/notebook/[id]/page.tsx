import { headers } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { getNotebook } from "@/actions/notebooks";
import { NotebookForm } from "@/components/notebook/notebook-form";

type Params = Promise<{ id: string }>;

export default async function EditNotebookPage({
  params,
}: {
  params: Params;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session?.user?.id) redirect("/sign-in");

  const { id } = await params;
  const notebook = await getNotebook(id);

  if (!notebook) notFound();

  return (
    <NotebookForm
      notebook={{
        id: notebook.id,
        title: notebook.title,
        content: notebook.content,
        tags: notebook.tags,
      }}
    />
  );
}
