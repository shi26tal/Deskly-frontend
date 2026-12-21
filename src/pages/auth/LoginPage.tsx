import { useState } from "react";
import { Mail, AlertCircle } from "lucide-react";

import darkLogo from "../../assets/dark.svg";

import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import PasswordInput from "../../components/ui/PasswordInput";

import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import axios from "axios";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const successMessage = location.state?.registrationSuccess
    ? "Account created successfully. Please sign in."
    : "";

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setIsSubmitting(true);

    try {
      const user = await login({
        email: email.trim(),
        password,
        remember_me: rememberMe,
      });

      const dashboardRoutes = {
        customer: "/customer/dashboard",
        agent: "/agent/dashboard",
        admin: "/admin/dashboard",
      };

      navigate(dashboardRoutes[user.role], { replace: true });
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const responseData = error.response?.data;

        setError(
          responseData?.error ||
            responseData?.errors?.join(", ") ||
            "Unable to sign in. Please check your credentials.",
        );
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      {/* Left: Login form */}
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
            to="/register"
            className="text-xs font-semibold text-secondary transition-colors hover:text-primary"
          >
            Create account
          </Link>
        </header>

        {/* Login content */}
        <div className="mx-auto my-10 w-full max-w-md">
          <div className="mb-8">
            <h1 className="mb-2 font-heading text-2xl font-bold text-text-primary">
              Welcome back
            </h1>

            <p className="text-sm leading-6 text-text-secondary">
              Sign in to your Deskly workspace to manage support tickets and
              customer conversations.
            </p>
          </div>

          {successMessage && (
            <div
              role="status"
              className="mb-5 rounded-md border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-700"
            >
              {successMessage}
            </div>
          )}

          {/* Error message */}
          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-md border border-danger bg-red-50 p-3.5 text-sm text-danger"
            >
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <div>{error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {/* Email */}
            <div className="relative">
              <Mail
                size={18}
                className="absolute left-3 top-9 z-10 text-text-secondary"
              />

              <Input
                label="Email"
                id="email"
                name="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@company.com"
                autoComplete="email"
                required
                className="rounded-sm py-2.5 pl-10"
              />
            </div>

            {/* Password */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-sm font-medium text-text-primary">
                  Password
                </span>

                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-secondary transition-colors hover:text-primary"
                >
                  Forgot password?
                </Link>
              </div>

              <PasswordInput
                label=""
                name="password"
                value={password}
                onChange={setPassword}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />
            </div>

            {/* Remember me */}
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(event) => setRememberMe(event.target.checked)}
                className="h-4 w-4 rounded-sm border-border accent-primary focus:ring-primary"
              />

              <span className="text-xs text-text-secondary">
                Remember me for 30 days
              </span>
            </label>

            {/* Submit */}
            <Button
              type="submit"
              variant="primary"
              disabled={isSubmitting}
              className="w-full rounded-sm py-2.5 text-sm font-semibold"
            >
              {isSubmitting ? "Signing in..." : "Sign in to Deskly"}
            </Button>
          </form>
        </div>

        {/* Footer */}
        <footer className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-secondary">
          <span>© 2026 Deskly Inc.</span>
          <span>Every issue deserves a resolution.</span>
        </footer>
      </main>

      {/* Right: Brand panel */}
      <aside className="hidden flex-col justify-between border-l border-secondary bg-primary p-10 text-white lg:flex lg:p-14">
        <div className="flex items-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-2 text-xs font-semibold">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            Support Operations Platform
          </span>
        </div>

        <div className="mx-auto flex w-full max-w-lg flex-col gap-8">
          {/* Brand introduction */}
          <div className="flex flex-col gap-4">
            <h2 className="font-heading text-4xl font-bold leading-tight">
              Every issue deserves a resolution.
            </h2>

            <p className="text-sm leading-7 text-indigo-200">
              Calm, structured ticket management that connects customers,
              support engineers, and operations leads in one shared workspace.
            </p>
          </div>

          {/* Product preview */}
          <div className="flex flex-col gap-4 rounded-md border border-indigo-400/20 bg-secondary p-6">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-accent">
                #DSK-1042 · Urgent
              </span>

              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-900">
                Resolved in 18m
              </span>
            </div>

            <h3 className="font-heading text-base font-semibold">
              SSO login loop on Safari 18
            </h3>

            <p className="text-xs leading-6 text-indigo-200">
              “Maya identified the SameSite cookie flag within minutes and
              pushed the patch before our morning standup.”
            </p>

            <div className="flex items-center justify-between border-t border-indigo-300/20 pt-3 text-xs">
              <span className="font-semibold">
                Elena Vance · Northstar Labs
              </span>

              <span className="text-indigo-200">CSAT 5.0 / 5</span>
            </div>
          </div>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-3 gap-4 border-t border-secondary pt-6">
          <div>
            <p className="font-heading text-xl font-bold">14m</p>
            <p className="mt-1 text-xs text-indigo-200">Median first reply</p>
          </div>

          <div>
            <p className="font-heading text-xl font-bold">98.4%</p>
            <p className="mt-1 text-xs text-indigo-200">SLA attainment</p>
          </div>

          <div>
            <p className="font-heading text-xl font-bold">4.9 / 5</p>
            <p className="mt-1 text-xs text-indigo-200">Customer rating</p>
          </div>
        </div>
      </aside>
    </div>
  );
};

export default LoginPage;
