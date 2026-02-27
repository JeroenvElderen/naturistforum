"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

type Post = {
  id: string;
  title: string;
  type: "text" | "image" | "link";
  created_at: string;
};

export default function FeedPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(true);

  const router = useRouter();

  useEffect(() => {
    (async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        router.push("/");
        return;
      }

      const uid = sessionData.session.user.id;

      const { data: v } = await supabase
        .from("verification")
        .select("status")
        .eq("user_id", uid)
        .maybeSingle();

      setVerified(v?.status === "verified");

      const { data: p, error } = await supabase
        .from("posts")
        .select("id,title,type,created_at")
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) alert(error.message);
      setPosts((p ?? []) as Post[]);
      setLoading(false);
    })();
  }, [router]);

  const signOut = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  if (loading) return <main style={{ padding: 16 }}>Loading…</main>;

  return (
    <main style={{ maxWidth: 900, margin: "20px auto", padding: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <h2 style={{ fontSize: 24, fontWeight: 800 }}>Feed</h2>
        <button onClick={signOut} style={{ padding: "10px 12px", border: "1px solid #333", borderRadius: 10 }}>
          Sign out
        </button>
      </div>

      <p style={{ marginTop: 8, opacity: 0.85 }}>
        Verification: {verified ? "✅ Verified (images viewable)" : "🔒 Not verified (images hidden)"}
      </p>

      <div style={{ marginTop: 16, display: "grid", gap: 12 }}>
        {posts.map((post) => (
          <div key={post.id} style={{ border: "1px solid #ddd", borderRadius: 12, padding: 12 }}>
            <div style={{ fontWeight: 700 }}>{post.title}</div>

            {post.type === "image" && (
              <div style={{ marginTop: 10 }}>
                {!verified ? (
                  <div style={{ padding: 12, border: "1px dashed #aaa", borderRadius: 10, opacity: 0.85 }}>
                    🔒 Image hidden. Verify 18+ to view.
                  </div>
                ) : (
                  <div style={{ padding: 12, border: "1px dashed #aaa", borderRadius: 10 }}>
                    ✅ Verified: image view will go here (next step: signed URL).
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </main>
  );
}