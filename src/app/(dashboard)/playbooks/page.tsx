import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Plus } from "lucide-react";

import { auth } from "@/lib/auth";
import { getPlaybooks } from "@/actions/playbooks";
import { PlaybookList } from "@/components/playbooks/playbook-list";
import { Button } from "@/components/ui/button";

export default async function PlaybooksPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session?.user?.id) redirect("/sign-in");

  const playbooks = await getPlaybooks();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Playbooks</h1>
          <p className="text-muted-foreground mt-1">
            Document your trading strategies and track their performance.
          </p>
        </div>
        <Button render={<Link href="/playbooks/new" />}>
          <Plus />
          New Playbook
        </Button>
      </div>
      <PlaybookList playbooks={playbooks} />
    </div>
  );
}
