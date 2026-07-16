import { Wordmark } from "@/components/Wordmark";
import { AcceptInviteForm } from "@/components/auth/AcceptInviteForm";
import { prisma } from "@/lib/prisma";

export default async function AcceptInvitePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  const invite = token
    ? await prisma.invite.findUnique({ where: { token } })
    : null;

  const isValid = invite && !invite.acceptedAt && invite.expiresAt > new Date();

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Wordmark height={32} />
        </div>
        <div className="border border-tooth-amber/40 bg-paper-warm rounded-lg p-6 card-accent shadow-sm">
          {isValid ? (
            <>
              <h1 className="font-display text-xl text-ink mb-1">
                Welcome, {invite.name}
              </h1>
              <p className="text-sm text-sage-grey mb-6">
                Set up your {invite.role.toLowerCase()} account for Sage Academy.
              </p>
              <AcceptInviteForm token={invite.token} email={invite.email} />
            </>
          ) : (
            <>
              <h1 className="font-display text-xl text-ink mb-1">Invite not valid</h1>
              <p className="text-sm text-sage-grey">
                This invite link is invalid, expired, or has already been used. Ask your
                admin to send a new one.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
