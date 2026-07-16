import { Wordmark } from "@/components/Wordmark";
import { LoginForm } from "@/components/auth/LoginForm";

export default function LoginPage() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Wordmark height={32} />
        </div>
        <div className="border border-tooth-amber/40 bg-paper-warm rounded-lg p-6 card-accent shadow-sm">
          <h1 className="font-display text-xl text-ink mb-1">Sign in</h1>
          <p className="text-sm text-sage-grey mb-6">
            Enter your email to receive a one-time code.
          </p>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
