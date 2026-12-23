import { LoginPanel } from "@/app/login/login-panel";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  const query = await searchParams;
  const raw = Array.isArray(query.error) ? query.error[0] : query.error;
  const error = raw && /^[a-z_]{1,32}$/.test(raw) ? raw : raw ? "server" : "";

  return (
    <div data-testid="login-page" className="w-full max-w-[430px]">
      <p className="text-[11px] font-medium tracking-[0.16em] text-muted uppercase">Beverage program</p>
      <h1
        className="mt-3 text-[2.7rem] leading-none tracking-tight text-ink"
        style={{
          fontFamily: "var(--font-instrument), ui-serif, Georgia, serif",
          fontWeight: 400,
        }}
      >
        Madira
      </h1>
      <p className="mt-4 text-sm leading-6 text-muted">
        Sign in with Google. Menus, lists, inventory, and the sommelier stay available if you skip this.
      </p>
      <LoginPanel error={error} />
    </div>
  );
}
