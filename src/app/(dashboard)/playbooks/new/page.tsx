import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { PlaybookForm } from "@/components/playbooks/playbook-form";

export default async function NewPlaybookPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session?.user?.id) redirect("/sign-in");

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">New Playbook</h1>
        <p className="text-muted-foreground mt-1">
          Create a new trading strategy playbook.
        </p>
      </div>
      <PlaybookForm />
    </div>
  );
}
