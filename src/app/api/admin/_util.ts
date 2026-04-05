export function requirePin(pin: string | undefined) {
  const expected = process.env.ADMIN_PIN;
  if (!expected) return { ok: false, status: 500, message: "ADMIN_PIN fehlt im Server-Env" };
  if (!pin) return { ok: false, status: 401, message: "PIN fehlt" };
  if (pin !== expected) return { ok: false, status: 403, message: "Falscher PIN" };
  return { ok: true as const };
}
