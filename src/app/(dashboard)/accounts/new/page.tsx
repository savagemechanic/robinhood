import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { AccountForm } from "@/components/accounts/account-form";

export default async function NewAccountPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/login");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">New Account</h1>
        <p className="text-muted-foreground mt-1">
          Add a new trading account to track.
        </p>
      </div>

      <AccountForm />
    </div>
  );
}
