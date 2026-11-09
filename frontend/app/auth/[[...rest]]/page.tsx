import { cn } from "@/app/docs/utils";
import { GoogleSignInButton } from "@/component/ui/google-button";
import { GithubSignInButton } from "@/component/ui/github-button";
import { Button } from "@/component/ui/button";
export default function LoginPage() {
  return <LoginForm />;
}
export function LoginForm({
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
          <div className="mb-10 text-center">
            <h1 className="font-display text-2xl font-medium tracking-tight">
              OpenLink
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Login in to continue to your account.
            </p>
          </div>
          <div className="grid gap-3">
            <GoogleSignInButton
              redirectTo={from}
              className="h-12 w-full rounded-md"
            />
            <GithubSignInButton
              redirectTo={from}
              className="h-12 w-full rounded-md"
            />
          </div>
          <p className="text-center text-lg leading-relaxed text-muted-foreground px-3 py-3">
            Or
          </p>

          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            autoComplete="email"
            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-black focus:ring-2 focus:ring-gray-200"
          />

          <Button
            type="submit"
            variant="outline"
            size="lg"
            className="mt-8 flex justify-center px-8 mx-auto"
          >
            Continue with email
          </Button>

          <p className="mt-8 text-center text-xs leading-relaxed text-muted-foreground">
            By continuing, you agree to{" "}
            <p className="text-subtle underline decoration-line-strong underline-offset-2 transition-colors hover:text-foreground">
              OpenLink&apos;s terms and privacy policy.
            </p>
          </p>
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
