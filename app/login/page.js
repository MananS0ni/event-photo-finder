"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { post } from "@/lib/client";
import { DemoButton, Logo, btnLine, input } from "@/components/ui";

export default function Login() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    try { await post("/api/login", { email: f.get("email"), password: f.get("password") }); router.push("/dashboard"); }
    catch (err) { setError(err.message); }
  }

  return (
    <main className="mx-auto w-full max-w-sm flex-1 px-5 py-12">
      <Logo />
      <h1 className="mt-10 font-display text-4xl font-semibold">Photographer login</h1>
      <p className="mt-1 text-muted">Golden Hour Studio (demo)</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <input name="email" type="email" required defaultValue="studio@goldenhour.demo" className={input} aria-label="Email" />
        <input name="password" type="password" required defaultValue="demo1234" className={input} aria-label="Password" />
        {error && <p className="text-red-300" role="alert">{error}</p>}
        <button className={`${btnLine} w-full py-3`}>Log in</button>
      </form>
      <p className="my-6 text-center text-sm text-muted">or</p>
      <DemoButton className="w-full py-3">One-click demo login</DemoButton>
    </main>
  );
}
