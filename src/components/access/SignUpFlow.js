"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AccessPage, Title } from "@/components/access/Access";
import { Button } from "@/components/ui/Button";
import { MOCK_SESSION } from "@/lib/data/mock";
import { usePantry } from "@/lib/store/PantryStore";
import { cn } from "@/lib/cn";
import { IS_DEMO, DEMO_SIGNUP } from "@/lib/mode";

// Criação de conta em 3 passos: nome, email e senha, e a casa (Set up your home).
// Ainda sem conta de verdade: o nome fica no navegador e o email de exemplo da demo conta como "já usado".
const NAME_KEY = "pantori:signup-name";

function FlowField({ label, error, className, ...props }) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-2 block text-sm font-semibold text-neutral-700">{label}</span>
      <input
        {...props}
        className="h-[58px] w-full rounded-[18px] border-2 border-transparent bg-surface px-4 text-base font-medium text-fg outline-none placeholder:font-normal placeholder:text-neutral-400 focus-visible:border-brand"
      />
      {error && <span className="mt-1.5 block text-[13px] text-red-600">{error}</span>}
    </label>
  );
}

export function SignUpNameScreen() {
  const router = useRouter();
  const { actions } = usePantry();
  const [name, setName] = useState("");
  const [error, setError] = useState(null);

  useEffect(() => {
    setName(sessionStorage.getItem(NAME_KEY) ?? (IS_DEMO ? DEMO_SIGNUP.name : "")); // eslint-disable-line react-hooks/set-state-in-effect
  }, []);

  function submit(e) {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) return setError("Enter your name.");
    sessionStorage.setItem(NAME_KEY, clean);
    actions.setUserName(clean);
    router.push("/signup/account");
  }

  return (
    <AccessPage progress={1}>
      <form onSubmit={submit} noValidate className="flex flex-1 flex-col lg:flex-none">
        <Title className="tracking-[-0.03em]!" title="What should we call you?" text="Your name shows next to what you add, so everyone at home knows who it was." />
        <FlowField
          className="mt-5"
          label="Your name"
          autoComplete="given-name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError(null);
          }}
          error={error}
        />
        <div className="mt-auto pt-8">
          <Button type="submit">Continue</Button>
        </div>
      </form>
    </AccessPage>
  );
}

const RULES = [
  { text: "At least 8 characters", ok: (p) => p.length >= 8 },
  {
    text: "Not the same as your email",
    ok: (p, email) => {
      const e = email.trim().toLowerCase();
      const v = p.toLowerCase();
      return p.length > 0 && v !== e && v !== e.split("@")[0];
    },
  },
];

export function SignUpAccountScreen() {
  const router = useRouter();
  const { actions } = usePantry();
  const [email, setEmail] = useState(IS_DEMO ? DEMO_SIGNUP.email : "");
  const [password, setPassword] = useState(IS_DEMO ? DEMO_SIGNUP.password : "");
  const [tried, setTried] = useState(false);
  const [emailError, setEmailError] = useState(null); // "format" | "taken"

  const results = RULES.map((r) => r.ok(password, email));

  function submit(e) {
    e.preventDefault();
    setTried(true);
    const clean = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(clean)) return setEmailError("format");
    if (clean === MOCK_SESSION.user.email.toLowerCase()) return setEmailError("taken");
    if (!results.every(Boolean)) return;
    actions.setUserEmail(clean);
    router.push("/signup/home");
  }

  return (
    <AccessPage progress={2}>
      <form onSubmit={submit} noValidate className="flex flex-1 flex-col lg:flex-none">
        <Title title="Create your account" text="You'll use it to sign in on any device." />
        <FlowField
          className="mt-5"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setEmailError(null);
          }}
          error={emailError === "format" ? "Enter an email like name@example.com." : null}
        />
        <FlowField
          className="mt-5"
          label="Password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {emailError === "taken" ? (
          <p className="enter-rise mt-5 text-[13px] text-red-600">
            This email already has an account.{" "}
            <Link href="/signin" className="font-semibold text-brand">
              Sign in instead
            </Link>
          </p>
        ) : (
          <ul className="mt-5 space-y-2" aria-label="Password rules">
            {RULES.map((r, n) => (
              <li
                key={r.text}
                className={cn(
                  "flex items-center gap-2 text-[13px] transition-colors duration-[280ms]",
                  results[n] ? "text-fg" : tried ? "text-red-600" : "text-neutral-700",
                )}
              >
                <span
                  aria-hidden
                  className={cn("size-4 rounded-full transition-colors duration-[280ms]", results[n] ? "check-pop bg-brand" : "bg-powder-200")}
                />
                {r.text}
                <span className="sr-only">{results[n] ? "(done)" : "(not yet)"}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-auto pt-8">
          <Button type="submit">Create account</Button>
        </div>
      </form>
    </AccessPage>
  );
}
