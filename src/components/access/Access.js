"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, Copy, Plus, Sparkles, Users } from "lucide-react";
import { Symbol } from "@/components/brand/Symbol";
import { Screen } from "@/components/add/FlowHeader";
import { Button } from "@/components/ui/Button";
import { NotchedShape } from "@/components/ui/NotchedShape";
import { MOCK_SESSION } from "@/lib/data/mock";
import { usePantry } from "@/lib/store/PantryStore";
import { cn } from "@/lib/cn";
import { IS_DEMO, DEMO_SIGNIN, DEMO_SIGNUP } from "@/lib/mode";

// Telas de acesso e casa. Ainda sem conta de verdade: os botões só levam à próxima tela.
// O login próprio com email e senha (e o banco) entra quando a Karol confirmar.

export const formatCode = (c) => `${c.slice(0, 3)} ${c.slice(3)}`;

function BackButton() {
  const router = useRouter();
  return (
    <button type="button" onClick={() => router.back()} aria-label="Back" className="flex size-11 items-center justify-center rounded-full bg-surface text-fg">
      <ChevronLeft size={20} strokeWidth={2} aria-hidden />
    </button>
  );
}

// Coluna de celular; no desktop, painel ultramar à esquerda e o conteúdo à direita.
export function AccessPage({ children, back = true, panel = true, progress }) {
  return (
    <div className="min-h-dvh lg:flex lg:gap-10 lg:p-5">
      {panel && <BrandPanel className="hidden lg:flex" />}
      <Screen>
        <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col px-5 pt-12 pb-8 lg:min-h-0 lg:max-w-[420px] lg:justify-center lg:py-10">
          {(back || progress) && (
            <div className="relative mb-7 flex h-11 items-center lg:mb-8">
              {back && <BackButton />}
              {progress && <Progress step={progress} />}
            </div>
          )}
          {children}
        </div>
      </Screen>
    </div>
  );
}

// Progresso da criação de conta (3 passos). O passo novo se preenche ao chegar.
export function Progress({ step, total = 3 }) {
  return (
    <div className="absolute left-1/2 flex -translate-x-1/2 gap-1.5" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={step} aria-label={`Step ${step} of ${total}`}>
      {Array.from({ length: total }, (_, n) => (
        <span key={n} className="h-1 w-7 overflow-hidden rounded-full bg-powder-200">
          {n < step && <span className={cn("block h-full rounded-full bg-brand", n === step - 1 && "bar-fill")} />}
        </span>
      ))}
    </div>
  );
}

function BrandPanel({ className }) {
  return (
    <aside className={cn("relative h-[calc(100dvh-40px)] w-[45%] max-w-[620px] shrink-0 flex-col justify-between overflow-hidden rounded-[28px] bg-brand p-12 text-white", className)}>
      <span aria-hidden className="absolute -top-24 -right-24 size-[420px] rounded-full bg-ultramar-500" />
      <span aria-hidden className="absolute top-[45%] -right-28 size-[360px] rounded-full bg-ultramar-400" />
      <span aria-hidden className="absolute -bottom-32 -left-24 size-[340px] rounded-full bg-ultramar-700" />
      <span className="relative flex size-[72px] items-center justify-center rounded-[20px] bg-surface">
        <Symbol className="h-10 w-auto" />
      </span>
      <div className="relative max-w-md">
        <p className="text-[44px] leading-[50px] font-semibold tracking-[-0.02em]">
          Know what&apos;s at home.
          <br />
          Waste less.
        </p>
        <p className="mt-5 text-base leading-6 text-white/90">One shared pantry for your home. Scan a receipt, see what expires first, cook with it.</p>
      </div>
    </aside>
  );
}

export function Title({ title, text, className }) {
  return (
    <>
      <h1 className={cn("text-[30px] leading-9 font-semibold tracking-[-0.02em]", className)}>{title}</h1>
      {text && <p className="mt-2 text-[15px] leading-[22px] text-neutral-600">{text}</p>}
    </>
  );
}

function Field({ label, error, hint, ...props }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium">{label}</span>
      <input
        {...props}
        className={cn(
          "h-13 w-full rounded-[16px] border-2 bg-surface px-4 text-base outline-none focus-visible:border-brand focus-visible:outline-none!",
          error ? "border-red-600" : "border-transparent",
        )}
      />
      {error && <span className="mt-1.5 block text-[13px] text-red-600">{error}</span>}
      {!error && hint && <span className="mt-1.5 block text-[13px] text-neutral-500">{hint}</span>}
    </label>
  );
}

export function DemoLink({ className }) {
  return (
    <Link href="/" className={cn("flex items-center justify-center gap-1.5 text-sm font-semibold text-brand", className)}>
      <Sparkles size={14} strokeWidth={2} aria-hidden /> Try the demo, no account needed
    </Link>
  );
}

// Email e senha, com conferência simples antes de seguir.
function AccountForm({ mode }) {
  const router = useRouter();
  const signup = mode === "signup";
  const demo = IS_DEMO ? (signup ? DEMO_SIGNUP : DEMO_SIGNIN) : null;
  const [email, setEmail] = useState(demo?.email ?? "");
  const [password, setPassword] = useState(demo?.password ?? "");
  const [errors, setErrors] = useState({});
  const [forgot, setForgot] = useState(false);

  function submit(e) {
    e.preventDefault();
    const next = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) next.email = "Enter an email like name@example.com.";
    if (signup && password.length < 8) next.password = "Use at least 8 characters.";
    if (!signup && !password) next.password = "Enter your password.";
    setErrors(next);
    if (Object.keys(next).length) return;
    router.push(signup ? "/home/setup" : "/");
  }

  return (
    <form onSubmit={submit} noValidate className="mt-7 flex flex-col gap-5">
      <Field label="Email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
      <Field
        label="Password"
        type="password"
        autoComplete={signup ? "new-password" : "current-password"}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={errors.password}
        hint={signup ? "At least 8 characters." : undefined}
      />
      {!signup && (
        <div className="-mt-2">
          <button type="button" onClick={() => setForgot(true)} className="text-sm font-semibold text-brand">
            Forgot password?
          </button>
          {forgot && <p className="mt-1 text-[13px] text-neutral-600">Password reset comes with real accounts, in a next step.</p>}
        </div>
      )}
      <Button type="submit">{signup ? "Create account" : "Sign in"}</Button>
    </form>
  );
}

export function SignInScreen() {
  return (
    <AccessPage>
      <Title title="Welcome back" text="Sign in to see your home's pantry." />
      <AccountForm mode="signin" />
      <p className="mt-6 text-center text-sm text-neutral-600 lg:text-left">
        New here?{" "}
        <Link href="/signup" className="font-semibold text-brand">
          Create account
        </Link>
      </p>
      <div className="mt-6 hidden border-t border-neutral-200 pt-6 lg:block">
        <DemoLink className="justify-start" />
      </div>
      <div className="mt-auto pt-8 lg:hidden">
        <DemoLink />
      </div>
    </AccessPage>
  );
}

// Welcome: no celular é a tela de abertura; no desktop vira o painel + Sign in.
export function WelcomeScreen() {
  return (
    <>
      <div className="relative flex min-h-dvh flex-col overflow-hidden px-5 pt-12 pb-8 lg:hidden">
        <span aria-hidden className="absolute -top-16 -left-20 size-72 rounded-full bg-powder-50" />
        <span aria-hidden className="absolute top-10 -right-24 size-80 rounded-full bg-neutral-100" />
        <span aria-hidden className="absolute top-60 -left-10 size-44 rounded-full bg-powder-50" />
        <div className="relative mt-20 flex justify-center">
          <Symbol className="h-[150px] w-auto" />
        </div>
        <div className="relative mt-12 text-center">
          <h1 className="text-[30px] leading-9 font-semibold tracking-[-0.02em]">
            Know what&apos;s at home.
            <br />
            Waste less.
          </h1>
          <p className="mx-auto mt-3 max-w-80 text-[15px] leading-[22px] text-neutral-600">
            One shared pantry for your home. Scan a receipt, see what expires first, cook with it.
          </p>
        </div>
        <div className="relative mt-auto flex flex-col gap-2.5 pt-10">
          <Button as={Link} href="/signup">
            Create account
          </Button>
          <Button as={Link} href="/signin" variant="secondary">
            Sign in
          </Button>
          <DemoLink className="mt-3" />
        </div>
      </div>
      <div className="hidden lg:block">
        <AccessPage back={false}>
          <Title title="Welcome back" text="Sign in to see your home's pantry." />
          <AccountForm mode="signin" />
          <p className="mt-6 text-sm text-neutral-600">
            New here?{" "}
            <Link href="/signup" className="font-semibold text-brand">
              Create account
            </Link>
          </p>
          <div className="mt-6 border-t border-neutral-200 pt-6">
            <DemoLink className="justify-start" />
          </div>
        </AccessPage>
      </div>
    </>
  );
}

export function SetUpHomeScreen({ step }) {
  return (
    <AccessPage progress={step}>
      <Title title="Set up your home" text="Pantori is shared with the people you live with. Everyone sees the same pantry and list." />
      <Link href="/home/new" className="relative mt-7 block h-[236px] text-white">
        <NotchedShape variant="hero" initial={{ w: 350, h: 236 }} />
        <div className="relative p-[22px] pr-20">
          <p className="text-sm font-medium text-powder-200">New here</p>
          <p className="mt-2 text-[28px] leading-8 font-semibold tracking-[-0.01em]">Create a home</p>
          <p className="mt-2 text-[15px] leading-[21px] text-white/90">
            Start a new pantry and
            <br />
            invite the others.
          </p>
        </div>
        <span className="absolute right-0 bottom-0 flex size-[62px] items-center justify-center rounded-full bg-surface text-brand">
          <Plus size={24} strokeWidth={2} aria-hidden />
        </span>
      </Link>
      <Link href="/home/join" className="relative mt-2 block overflow-hidden rounded-card bg-surface p-5">
        <span aria-hidden className="absolute -right-8 -bottom-14 size-28 rounded-full bg-powder-50" />
        <span className="relative flex size-11 items-center justify-center rounded-[14px] bg-powder-50 text-fg">
          <Users size={20} strokeWidth={2} aria-hidden />
        </span>
        <p className="relative mt-5 text-lg font-semibold">Join a home</p>
        <p className="relative text-sm text-neutral-600">Use the code someone sent you</p>
      </Link>
    </AccessPage>
  );
}

export function NameHomeScreen() {
  const router = useRouter();
  const { actions } = usePantry();
  const [name, setName] = useState(IS_DEMO ? MOCK_SESSION.home.name : "");
  const [error, setError] = useState(null);
  function submit(e) {
    e.preventDefault();
    if (!name.trim()) return setError("Give your home a name.");
    actions.setHomeName(name.trim());
    router.push("/home/invite");
  }
  return (
    <AccessPage>
      <Title title="Name your home" text="Everyone you invite will see this name." />
      <form onSubmit={submit} noValidate className="mt-7 flex flex-1 flex-col">
        <Field label="Home name" placeholder="Ana & Lucas" value={name} onChange={(e) => setName(e.target.value)} error={error} hint="You can change it later in Settings." autoFocus />
        <Button type="submit" className="mt-auto lg:mt-8">
          Create home
        </Button>
      </form>
    </AccessPage>
  );
}

export function CopyButton({ text, className, children = "Copy code", copiedLabel = "Copied" }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          setCopied(false);
        }
      }}
      className={className}
    >
      {copied ? copiedLabel : children}
    </button>
  );
}

export function InviteCard({ homeName, code, text = "Works for anyone you share it with.", size = "md" }) {
  return (
    <div className="relative">
      <div className={cn("relative text-white", size === "lg" ? "h-[220px]" : "h-[236px]")}>
        <NotchedShape variant="hero" initial={{ w: 350, h: 236 }} />
        <div className="relative p-[22px] pr-20">
          <p className="text-sm font-medium text-powder-200">{homeName ? `${homeName} · invite code` : "Invite code"}</p>
          <p className="mt-4 text-[48px] leading-[52px] font-semibold tracking-[-0.01em]">{formatCode(code)}</p>
          <p className="mt-4 text-[13px] text-white/90">{text}</p>
        </div>
        <span className="absolute right-0 bottom-0 flex size-[62px] items-center justify-center rounded-full bg-surface text-brand">
          <CopyButton text={code} className="flex size-full items-center justify-center rounded-full" copiedLabel={<span className="text-xs font-semibold">Copied</span>}>
            <Copy size={22} strokeWidth={2} aria-label="Copy code" />
          </CopyButton>
        </span>
      </div>
      <p className="mt-2 pr-1 text-right text-[13px] font-medium text-brand">Copy code</p>
    </div>
  );
}

export function InviteScreen() {
  const { settings } = usePantry();
  return (
    <AccessPage>
      <Title title="Invite your home" text="Send this code to the people you live with. They tap “Join a home” and type it in." />
      <div className="mt-7">
        <InviteCard homeName={settings.homeName || MOCK_SESSION.home.name} code={MOCK_SESSION.home.code} />
      </div>
      <Button as={Link} href="/pantry" className="mt-auto lg:mt-8">
        Continue to the pantry
      </Button>
    </AccessPage>
  );
}

export function JoinScreen() {
  const router = useRouter();
  const [code, setCode] = useState(IS_DEMO ? MOCK_SESSION.home.code : "");
  const [error, setError] = useState(null);
  const clean = code.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
  function submit(e) {
    e.preventDefault();
    if (clean.length < 6) return setError("The code has 6 letters and numbers.");
    // Sem contas reais ainda: só o código da casa de exemplo existe.
    if (clean !== MOCK_SESSION.home.code) return setError("No home uses this code. Check it with the person who sent it.");
    router.push("/");
  }
  return (
    <AccessPage>
      <Title title="Join a home" text="Type the code someone in your home sent you." />
      <form onSubmit={submit} noValidate className="mt-7 flex flex-1 flex-col">
        <label className="relative block">
          <span className="sr-only">Invite code</span>
          <input
            value={clean}
            onChange={(e) => {
              setCode(e.target.value);
              setError(null);
            }}
            autoFocus
            autoCapitalize="characters"
            autoComplete="one-time-code"
            className="absolute inset-0 z-10 opacity-0"
            maxLength={7}
          />
          <div className="flex items-center gap-2" aria-hidden>
            {Array.from({ length: 6 }, (_, n) => (
              <span
                key={n}
                className={cn(
                  "flex h-14 flex-1 items-center justify-center rounded-[14px] border-2 bg-surface text-xl font-semibold",
                  n === 3 && "ml-2",
                  n === Math.min(clean.length, 5) ? "border-brand" : "border-transparent",
                )}
              >
                {clean[n] ?? ""}
              </span>
            ))}
          </div>
        </label>
        <p className={cn("mt-3 text-[13px]", error ? "text-red-600" : "text-neutral-500")}>{error ?? "Anyone in the home can find it in Settings."}</p>
        <Button type="submit" className="mt-auto lg:mt-8">
          Join home
        </Button>
      </form>
    </AccessPage>
  );
}
