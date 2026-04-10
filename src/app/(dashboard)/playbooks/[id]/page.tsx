import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { getPlaybook } from "@/actions/playbooks";
import { PlaybookDetail } from "@/components/playbooks/playbook-detail";

type Params = Promise<{ id: string }>;

export default async function PlaybookPage({ params }: { params: Params }) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session?.user?.id) redirect("/sign-in");

  const { id } = await params;
  const playbook = await getPlaybook(id);
  if (!playbook) redirect("/playbooks");

  return <PlaybookDetail playbook={playbook} />;
}
