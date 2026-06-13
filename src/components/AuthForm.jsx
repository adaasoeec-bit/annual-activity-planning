import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import astuLogo from "@/assets/astu-logo.png";

export default function AuthForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setErr("");
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
    } catch (e) {
      setErr(e?.message || "Sign in failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", padding:"2rem", background:"var(--color-background-secondary)" }}>
      <div style={{ width:"100%", maxWidth:380, background:"var(--color-background-primary)", border:"0.5px solid var(--color-border-tertiary)", borderRadius:"var(--border-radius-lg)", padding:"1.75rem" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:14 }}>
          <img src={astuLogo} alt="ASTU Logo" style={{ width:32, height:32, objectFit:"contain", borderRadius:4 }} />
          <div>
            <div style={{ fontSize:14, fontWeight:600 }}>Activity Plan</div>
            <div style={{ fontSize:11, color:"var(--color-text-secondary)" }}>University Annual Plan System</div>
          </div>
        </div>

        <div style={{ fontSize:11, padding:"8px 10px", background:"#E6F1FB", color:"#0C447C", borderRadius:"var(--border-radius-md)", marginBottom:12 }}>
          Sign in with the credentials your System Admin provided.
        </div>

        <form onSubmit={submit} style={{ display:"flex", flexDirection:"column", gap:10 }}>
          <label style={{ fontSize:11, color:"var(--color-text-secondary)" }}>
            Email
            <input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" style={inp} />
          </label>
          <label style={{ fontSize:11, color:"var(--color-text-secondary)" }}>
            Password
            <input type="password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Your password" style={inp} />
          </label>

          {err && <div style={{ fontSize:11, color:"#791F1F", background:"#FCEBEB", padding:"6px 10px", borderRadius:"var(--border-radius-md)" }}>{err}</div>}

          <button disabled={busy} type="submit" style={{ fontSize:12, padding:"9px 16px", border:"none", borderRadius:"var(--border-radius-md)", background:"#185FA5", color:"#fff", cursor:"pointer", fontWeight:500, marginTop:4 }}>
            {busy ? "Please wait…" : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}

const inp = {
  display:"block",
  width:"100%",
  marginTop:4,
  padding:"8px 10px",
  fontSize:12,
  border:"0.5px solid var(--color-border-secondary)",
  borderRadius:"var(--border-radius-md)",
  background:"var(--color-background-primary)",
  color:"var(--color-text-primary)",
  boxSizing:"border-box",
};
