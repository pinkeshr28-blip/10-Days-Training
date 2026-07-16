"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { requestInviteOtp, verifyInviteOtp } from "@/lib/actions/auth";

export function AcceptInviteForm({ token, email }: { token: string; email: string }) {
  const router = useRouter();
  const [step, setStep] = useState<"start" | "code">("start");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSendCode() {
    setError(null);
    setPending(true);
    const result = await requestInviteOtp(token);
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
    const result = await verifyInviteOtp(token, code);
    setPending(false);
    if (!result.ok) {
      setError(result.error ?? "Something went wrong.");
      return;
    }
    router.push(result.redirectTo ?? "/login");
    router.refresh();
  }

  if (step === "start") {
    return (
      <div className="space-y-4">
        <p className="text-sm text-sage-grey">
          Confirm <span className="text-ink">{email}</span> to set up your account.
        </p>
        {error && <p className="text-sm text-attention-clay">{error}</p>}
        <button
          onClick={handleSendCode}
          disabled={pending}
          className="w-full border border-ink rounded-sm px-4 py-2 hover:bg-ink hover:text-paper transition-colors disabled:opacity-50"
        >
          {pending ? "Sending…" : "Send verification code"}
        </button>
      </div>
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
        {pending ? "Verifying…" : "Verify & activate account"}
      </button>
    </form>
  );
}
