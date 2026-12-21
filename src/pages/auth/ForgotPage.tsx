
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, MailCheck } from "lucide-react";

import darkLogo from "../../assets/dark.svg";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import PasswordInput from "../../components/ui/PasswordInput";

type ResetStep = "request" | "reset";

const ForgotPage = () => {
  const [step, setStep] = useState<ResetStep>("request");

  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [confirmError, setConfirmError] = useState("");
  const [message, setMessage] = useState("");

  const handleRequestSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // TODO: Connect to the Rails password reset API.
    setMessage(
      "Password reset requests will be available once the backend is connected."
    );
  };

  const handleResetSubmit = (e : React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setConfirmError("");
    setMessage("");

    if (newPassword !== confirmPassword) {
      setConfirmError("Passwords do not match.");
      return;
    }

    // TODO: Connect to the Rails password update API.
    setMessage(
      "Password update will be available once the backend is connected."
    );
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      {/* Left section */}
      <main className="bg-surface flex flex-col justify-between p-6 sm:p-10 lg:p-14">
        <header className="flex items-center justify-between">
          <Link to="/login" className="inline-flex items-center gap-2.5">
            <img src={darkLogo} alt="Deskly" className="w-8 h-8" />
            <span className="font-heading text-xl font-bold text-primary">
              Deskly
            </span>
          </Link>

          <Link
            to="/login"
            className="inline-flex items-center gap-1 text-sm font-medium text-secondary hover:text-primary"
          >
            <ArrowLeft size={16} />
            Back to sign in
          </Link>
        </header>

        <div className="w-full max-w-md mx-auto my-10">
          {step === "request" ? (
            <>
              <div className="mb-7">
                <h1 className="font-heading text-2xl font-bold text-text-primary mb-2">
                  Forgot your password?
                </h1>

                <p className="text-sm text-text-secondary leading-relaxed">
                  Enter the email associated with your Deskly account and we
                  will send a secure reset link.
                </p>
              </div>

              <form
                onSubmit={handleRequestSubmit}
                className="flex flex-col gap-5"
              >
                <Input
                  label="Work email"
                  name="email"
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setMessage("");
                  }}
                  placeholder="you@company.com"
                  required
                  autoComplete="email"
                  className="rounded-sm py-2.5"
                />

                <Button
                  type="submit"
                  className="w-full rounded-sm py-2.5 text-sm font-semibold"
                >
                  Send reset link
                </Button>
              </form>

              {message && (
                <p className="mt-4 rounded-sm bg-background border border-border p-3 text-sm text-text-secondary">
                  {message}
                </p>
              )}

              <div className="mt-6 pt-5 border-t border-border flex items-center justify-between gap-3">
                <span className="text-xs text-text-secondary">
                  Already have a reset token?
                </span>

                <button
                  type="button"
                  onClick={() => {
                    setStep("reset");
                    setMessage("");
                  }}
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Enter new password
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="mb-6 flex items-start gap-2.5 rounded-md border border-success bg-success/10 p-3.5">
                <MailCheck
                  size={18}
                  className="mt-0.5 shrink-0 text-success"
                />
                <p className="text-sm text-text-primary">
                  Enter your new password below. Password reset token
                  verification will be handled by the backend.
                </p>
              </div>

              <div className="mb-6">
                <h1 className="font-heading text-2xl font-bold text-text-primary mb-2">
                  Set a new password
                </h1>

                <p className="text-sm text-text-secondary">
                  Choose a strong password you have not used previously.
                </p>
              </div>

              <form
                onSubmit={handleResetSubmit}
                className="flex flex-col gap-4"
              >
                <PasswordInput
                  label="New password"
                  name="newPassword"
                  value={newPassword}
                  onChange={(value) => {
                    setNewPassword(value);
                    setConfirmError("");
                    setMessage("");
                  }}
                  placeholder="Minimum 8 characters"
                  autoComplete="new-password"
                  required
                  minLength={8}
                />

                <PasswordInput
                  label="Confirm new password"
                  name="confirmPassword"
                  value={confirmPassword}
                  onChange={(value) => {
                    setConfirmPassword(value);
                    setConfirmError("");
                    setMessage("");
                  }}
                  placeholder="Re-enter new password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  error={confirmError}
                />

                <Button
                  type="submit"
                  className="w-full rounded-sm py-2.5 text-sm font-semibold mt-2"
                >
                  Update password
                </Button>
              </form>

              {message && (
                <p className="mt-4 rounded-sm bg-background border border-border p-3 text-sm text-text-secondary">
                  {message}
                </p>
              )}

              <button
                type="button"
                onClick={() => {
                  setStep("request");
                  setMessage("");
                  setConfirmError("");
                }}
                className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
              >
                <ArrowLeft size={16} />
                Back to email request
              </button>
            </>
          )}
        </div>

        <footer className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-text-secondary">
          <span>© 2026 Deskly Inc.</span>
          <span>Every issue deserves a resolution.</span>
        </footer>
      </main>

      {/* Right section */}
      <aside className="hidden lg:flex bg-primary text-white flex-col justify-between p-14 border-l border-secondary">
        <div>
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-white">
            <span className="w-1.5 h-1.5 rounded-full bg-accent" />
            <span className="text-xs font-semibold">
              Account Recovery
            </span>
          </span>
        </div>

        <div className="max-w-lg flex flex-col gap-4">
          <h2 className="font-heading text-4xl font-bold leading-tight">
            Back in your workspace in seconds.
          </h2>

          <p className="text-base leading-relaxed text-white/70">
            Reset links expire after 15 minutes and invalidate previous
            sessions automatically to keep customer conversations protected.
          </p>
        </div>

        <div className="pt-6 border-t border-secondary">
          <p className="text-sm text-white/70">
            Need help? Contact security@deskly.io
          </p>
        </div>
      </aside>
    </div>
  );
};

export default ForgotPage;
