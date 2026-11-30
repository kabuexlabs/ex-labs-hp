// メール送信（学内代表の応募・サイト内フォームの自動返信と、運営への通知）。
// リポジトリ直下の src/lib/yoyaku.ts の sendMail と同じ方式：
//   1) SMTP（SMTP_USER / SMTP_PASS。Google アカウントなら「アプリパスワード」）
//   2) Resend（RESEND_API_KEY。SMTP が無い・失敗したときの予備）
// どちらも未設定のときは送らずに false を返す（応募の保存は別なので、応募そのものは受け付けられる）。

export function readEnv(name: string): string | undefined {
  const v = (import.meta.env as Record<string, string | undefined>)[name] ?? process.env[name];
  return v?.trim() || undefined;
}

// メールアドレスとして受け付ける形。引用符・括弧・<>・;・, を含む宛先は、送信ライブラリの宛先解析で
// 別のアドレスにすり替えられる既知の不具合があるため通さない（直下の SAFE_EMAIL_RE と同じ）。
export const SAFE_EMAIL_RE = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;
export function validEmail(email: string): boolean {
  return email.length <= 254 && SAFE_EMAIL_RE.test(email);
}

export const smtpConfigured = () => !!readEnv('SMTP_USER') && !!readEnv('SMTP_PASS');
export const mailConfigured = () => smtpConfigured() || !!readEnv('RESEND_API_KEY');

const cleanName = (s: string) => s.replace(/[<>"\r\n]/g, '').trim();

async function sendViaSmtp(to: string, subject: string, text: string, fromName: string, replyTo?: string): Promise<boolean> {
  const user = readEnv('SMTP_USER');
  const pass = readEnv('SMTP_PASS');
  if (!user || !pass) return false;
  try {
    const nodemailer = (await import('nodemailer')).default;
    const port = Number(readEnv('SMTP_PORT') ?? 465);
    const transporter = nodemailer.createTransport({
      host: readEnv('SMTP_HOST') ?? 'smtp.gmail.com',
      port,
      secure: readEnv('SMTP_SECURE') === 'false' ? false : port === 465,
      auth: { user, pass: pass.replace(/\s+/g, '') },
    });
    await transporter.sendMail({ from: `${fromName} <${user}>`, to, subject, text, ...(replyTo ? { replyTo } : {}) });
    return true;
  } catch (e) {
    console.error('[mail] smtp send failed:', e);
    return false;
  }
}

/** プレーンテキストのメールを送る。送れたら true。未設定・失敗は false（例外にしない）。 */
export async function sendMail(to: string, subject: string, text: string, opts: { fromName: string; replyTo?: string }): Promise<boolean> {
  if (!validEmail(to)) return false;
  const fromName = cleanName(opts.fromName);
  const replyTo = opts.replyTo && validEmail(opts.replyTo) ? opts.replyTo : undefined;
  if (smtpConfigured() && (await sendViaSmtp(to, subject, text, fromName, replyTo))) return true;
  const apiKey = readEnv('RESEND_API_KEY');
  const fromAddr = readEnv('MAIL_FROM_ADDRESS');
  if (!apiKey || !fromAddr || !validEmail(fromAddr)) {
    if (!smtpConfigured()) console.warn('[mail] SMTP/RESEND とも未設定のため送信しない:', subject);
    return false;
  }
  try {
    const res = await fetch(`${readEnv('RESEND_API_BASE') ?? 'https://api.resend.com'}/emails`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: `${fromName} <${fromAddr}>`, to: [to], subject, text, ...(replyTo ? { reply_to: replyTo } : {}) }),
    });
    if (!res.ok) console.error('[mail] resend failed:', res.status, (await res.text()).slice(0, 200));
    return res.ok;
  } catch (e) {
    console.error('[mail] resend failed:', e);
    return false;
  }
}
