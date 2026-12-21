
import { useState } from "react";
import { Link } from "react-router-dom";
import { Check } from "lucide-react";

import darkLogo from "../../assets/dark.svg";

import Input from "../../components/ui/Input";
import PasswordInput from "../../components/ui/PasswordInput";
import Button from "../../components/ui/Button";

const RegisterPage = () => {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [confirmError, setConfirmError] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setConfirmError("");

    if (password !== confirmPassword) {
      setConfirmError("Passwords do not match.");
      return;
    }

    // Registration API integration will come later.
    console.log({
      fullName,
      email,
      password,
    });
  };

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      {/* Left: Registration form */}
      <main className="flex min-h-screen flex-col justify-between bg-white p-6 sm:p-10 lg:p-14">
        {/* Header */}
        <header className="flex items-center justify-between">
          <Link to="/login" className="flex items-center gap-2.5">
            <img src={darkLogo} alt="Deskly logo" />

            <span className="font-heading text-xl font-bold text-primary">
              Deskly
            </span>
          </Link>

          <Link
            to="/login"
            className="text-xs font-semibold text-secondary transition-colors hover:text-primary"
          >
            Sign in instead
          </Link>
        </header>

        {/* Registration content */}
        <div className="mx-auto my-8 w-full max-w-md">
          <div className="mb-7">
            <h1 className="mb-2 font-heading text-2xl font-bold text-text-primary">
              Create your Deskly account
            </h1>

            <p className="text-sm leading-6 text-text-secondary">
              Submit support requests, track progress in real time, and
              collaborate directly with our team.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Full name */}
            <Input
              label="Full name"
              id="fullName"
              name="fullName"
              type="text"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Elena Vance"
              autoComplete="name"
              required
            />

            {/* Work email */}
            <Input
              label="Work email"
              id="email"
              name="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="elena.vance@northstarlabs.io"
              autoComplete="email"
              required
            />

            {/* Password */}
            <PasswordInput
              label="Password"
              name="password"
              value={password}
              onChange={setPassword}
              placeholder="Minimum 8 characters"
              autoComplete="new-password"
              required
              minLength={8}
            />

            {/* Confirm password */}
            <PasswordInput
              label="Confirm password"
              name="confirmPassword"
              value={confirmPassword}
              onChange={(value) => {
                setConfirmPassword(value);
                setConfirmError("");
              }}
              placeholder="Re-enter your password"
              autoComplete="new-password"
              required
              error={confirmError}
            />

            {/* Submit */}
            <Button
              type="submit"
              variant="primary"
              className="mt-2 w-full rounded-sm py-2.5 text-sm font-semibold"
            >
              Create account
            </Button>
          </form>

          {/* Sign in link */}
          <p className="mt-5 text-center text-xs text-text-secondary">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-primary transition-colors hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>

        {/* Footer */}
        <footer className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-secondary">
          <span>© 2026 Deskly Inc.</span>
          <span>Every issue deserves a resolution.</span>
        </footer>
      </main>

      {/* Right: Brand panel */}
      <aside className="hidden flex-col justify-between border-l border-secondary bg-primary p-10 text-white lg:flex lg:p-14">
        {/* Badge */}
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-2 text-xs font-semibold">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            Customer Support Portal
          </span>
        </div>

        {/* Introduction and benefits */}
        <div className="flex max-w-lg flex-col gap-6">
          <h2 className="font-heading text-4xl font-bold leading-tight">
            Transparent support from first message to resolution.
          </h2>

          <ul className="flex flex-col gap-5">
            <li className="flex items-start gap-3">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-secondary">
                <Check size={16} className="text-accent" />
              </span>

              <div>
                <p className="text-sm font-semibold">
                  Structured ticket intake
                </p>

                <p className="mt-1 text-xs leading-6 text-indigo-200">
                  Categorize and prioritize requests so the right specialist
                  responds immediately.
                </p>
              </div>
            </li>

            <li className="flex items-start gap-3">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-secondary">
                <Check size={16} className="text-accent" />
              </span>

              <div>
                <p className="text-sm font-semibold">
                  Live conversation history
                </p>

                <p className="mt-1 text-xs leading-6 text-indigo-200">
                  Every reply, status change, and resolution note stays in one
                  clear thread.
                </p>
              </div>
            </li>
          </ul>
        </div>

        {/* Trust statement */}
        <div className="border-t border-secondary pt-6">
          <p className="text-xs text-indigo-200">
            Trusted by 1,400+ product and operations teams.
          </p>
        </div>
      </aside>
    </div>
  );
};

export default RegisterPage;
