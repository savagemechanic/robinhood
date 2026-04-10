import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { getPlaybook } from "@/actions/playbooks";
import { PlaybookForm } from "@/components/playbooks/playbook-form";

type Params = Promise<{ id: string }>;

export default async function EditPlaybookPage({
  params,
}: {
  params: Params;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session?.user?.id) redirect("/sign-in");

  const { id } = await params;
  const playbook = await getPlaybook(id);
  if (!playbook) redirect("/playbooks");

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Edit Playbook</h1>
        <p className="text-muted-foreground mt-1">
          Update your trading strategy playbook.
        </p>
      </div>
      <PlaybookForm playbook={playbook} />
    </div>
  );
}
