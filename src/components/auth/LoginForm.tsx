"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { requestLoginOtp, verifyLoginOtp } from "@/lib/actions/auth";

export function LoginForm() {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSendCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const result = await requestLoginOtp(email);
    setPending(false);
    if (!result.ok) {
      setError(result.error ?? "Something went wrong.");
      return;
    }
    setStep("code");
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const result = await verifyLoginOtp(email, code);
    setPending(false);
    if (!result.ok) {
      setError(result.error ?? "Something went wrong.");
      return;
    }
    router.push(result.redirectTo ?? "/login");
    router.refresh();
  }

  if (step === "email") {
    return (
      <form onSubmit={handleSendCode} className="space-y-4">
        <label className="flex flex-col gap-1">
          <span className="font-mono text-[11px] uppercase tracking-wider text-sage-grey">
            Email address
          </span>
          <input
            type="email"
            required
            autoFocus
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border border-line rounded-sm px-3 py-2 bg-paper"
            placeholder="you@example.com"
          />
        </label>
        {error && <p className="text-sm text-attention-clay">{error}</p>}
        <button
          type="submit"
          disabled={pending}
          className="w-full border border-ink rounded-sm px-4 py-2 hover:bg-ink hover:text-paper transition-colors disabled:opacity-50"
        >
          {pending ? "Sending…" : "Send sign-in code"}
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleVerify} className="space-y-4">
      <p className="text-sm text-sage-grey">
        We sent a 6-digit code to <span className="text-ink">{email}</span>.
      </p>
      <label className="flex flex-col gap-1">
        <span className="font-mono text-[11px] uppercase tracking-wider text-sage-grey">
          Code
        </span>
        <input
          type="text"
          inputMode="numeric"
          required
          autoFocus
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="border border-line rounded-sm px-3 py-2 bg-paper font-mono text-lg tracking-widest"
          placeholder="000000"
          maxLength={6}
        />
      </label>
      {error && <p className="text-sm text-attention-clay">{error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-full border border-ink rounded-sm px-4 py-2 hover:bg-ink hover:text-paper transition-colors disabled:opacity-50"
      >
        {pending ? "Verifying…" : "Verify & sign in"}
      </button>
      <button
        type="button"
        onClick={() => setStep("email")}
        className="w-full text-sm text-sage-grey hover:text-ink"
      >
        Use a different email
      </button>
    </form>
  );
}
