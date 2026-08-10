"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { login } from "@/app/admin/login/actions";

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button type="submit" className="btn-primary w-full" disabled={pending}>
      {pending ? "Tekshirilmoqda..." : "Kirish"}
    </button>
  );
}

export default function LoginForm({ next }) {
  const [state, formAction] = useActionState(login, null);

  return (
    <form action={formAction} className="space-y-5">
      {/* Kirishdan keyin qaytish manzili */}
      <input type="hidden" name="next" value={next || ""} />

      {state?.message && (
        <div
          role="alert"
          className="rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          {state.message}
        </div>
      )}

      <div>
        <label htmlFor="username" className="label">
          Login
        </label>
        <input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          autoFocus
          required
          className="field"
        />
      </div>

      <div>
        <label htmlFor="password" className="label">
          Parol
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="field"
        />
      </div>

      <SubmitButton />
    </form>
  );
}
