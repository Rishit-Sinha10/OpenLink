import { cn } from "@/app/docs/utils";
import { GoogleSignInButton } from "@/component/ui/google-button";
import { GithubSignInButton } from "@/component/ui/github-button";
import { Button } from "@/component/ui/button";
import { MessageSquareCheck } from "lucide-react";
export default function LoginPage() {
  return <Magic_EmailForm />;
}
export function Magic_EmailForm({
  from,
  className,
  ...props
}: React.ComponentProps<"div"> & { from?: string }) {
  return (
    <div
      className={cn(
        "min-h-screen w-full bg-background lg:grid lg:grid-cols-2",
        className,
      )}
      {...props}
    >
      {/* Left Auth */}
      <div className="flex min-h-screen items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 text-center">
            <MessageSquareCheck
              className="mx-auto mb-4 h-10 w-10"
              aria-hidden="true"
            />
            <h1 className="font-display text-2xl font-medium tracking-tight">
              Check your email
            </h1>
            <p className="mt-3 px-3 text-sm leading-relaxed text-muted-foreground">
              We've sent you a sign-in link. Open the email and click the link
              to securely access your OpenLink account.
            </p>
          </div>
          <div className="space-y-4 text-center">
            <p className="text-sm font-semibold">Didn't receive the email?</p>
            <p className="text-sm text-muted-foreground">
              Check your spam folder or request a new sign-in link.
            </p>
            <button
              type="button"
              className="w-full rounded-lg bg-black px-4 py-3
      font-medium text-white transition hover:bg-gray-800
      focus-visible:outline-none focus-visible:ring-2
      focus-visible:ring-gray-400 focus-visible:ring-offset-2"
            >
              Resend sign-in link
            </button>
          </div>
        </div>
      </div>
      <div className="relative hidden min-h-screen overflow-hidden bg-muted lg:block">
        {" "}
        <img
          src="/image.png"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute bottom-10 left-10 max-w-lg text-white">
          <p className="font-display text-4xl leading-tight tracking-tight">
            One Interface For
            <br />
            <span className="italic">Every AI Provider</span>
          </p>
        </div>
      </div>
    </div>
  );
}
function EmailForm(arg0: any, arg1: number) {
  throw new Error("Function not implemented.");
}
