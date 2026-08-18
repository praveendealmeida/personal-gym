import { redirect } from "next/navigation";
import { getClientSession } from "@/lib/auth/session";

export default async function Home() {
  const session = await getClientSession();
  redirect(session ? "/dashboard" : "/login");
}
