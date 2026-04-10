import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { NotebookForm } from "@/components/notebook/notebook-form";

export default async function NewNotebookPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session?.user?.id) redirect("/sign-in");

  return <NotebookForm />;
}
