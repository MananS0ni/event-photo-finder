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
    <main className="grid flex-1 lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-night lg:block">
        <img src="/sample/12153966.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-85" />
        <p className="absolute bottom-8 left-8 font-display text-3xl text-ivory italic">Riya & Kabir, Ahmedabad</p>
      </div>
      <div className="mx-auto w-full max-w-sm px-5 py-12 lg:self-center">
        <Logo />
        <h1 className="mt-12 font-display text-5xl font-medium">Welcome back</h1>
        <p className="mt-1 text-stone">Golden Hour Studio (demo)</p>
        <form onSubmit={submit} className="mt-8 space-y-3">
          <input name="email" type="email" required defaultValue="studio@goldenhour.demo" className={input} aria-label="Email" />
          <input name="password" type="password" required defaultValue="demo1234" className={input} aria-label="Password" />
          {error && <p className="text-red-700" role="alert">{error}</p>}
          <button className={`${btnLine} w-full py-3`}>Log in</button>
        </form>
        <p className="my-6 text-center text-sm text-stone">or</p>
        <DemoButton className="w-full py-3">One-click demo login</DemoButton>
      </div>
    </main>
  );
}
