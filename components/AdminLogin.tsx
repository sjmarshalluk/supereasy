"use client";

import { useState } from "react";

export function AdminLogin() {
  const [pass, setPass] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pass }),
    });
    if (res.ok) {
      window.location.reload();
    } else {
      setError("Wrong passcode.");
    }
  }

  return (
    <form className="admin-login" onSubmit={submit}>
      <input
        type="password"
        value={pass}
        onChange={(e) => setPass(e.target.value)}
        placeholder="Admin passcode"
      />
      <button type="submit" className="primary">
        Sign in
      </button>
      {error ? <p className="form-error">{error}</p> : null}
    </form>
  );
}
