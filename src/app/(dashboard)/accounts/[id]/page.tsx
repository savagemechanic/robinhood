import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { getAccount } from "@/actions/accounts";
import { AccountForm } from "@/components/accounts/account-form";

export default async function EditAccountPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/login");

  const { id } = await params;
  const account = await getAccount(id);

  if (!account) redirect("/accounts");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Edit Account</h1>
        <p className="text-muted-foreground mt-1">
          Update your trading account details.
        </p>
      </div>

      <AccountForm account={account} />
    </div>
  );
}
