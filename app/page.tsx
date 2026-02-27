import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  if (!data.user) redirect("/login");

  return (
    <main style={{ maxWidth: 720, margin: "80px auto", padding: 16 }}>
      <h1 style={{ fontSize: 28, fontWeight: 700 }}>You’re logged in</h1>
      <p>User: {data.user.email}</p>
    </main>
  );
}