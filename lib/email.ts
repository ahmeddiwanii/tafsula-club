import nodemailer from "nodemailer"

function appUrl() {
  return (
    process.env.NEXTAUTH_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3000"
  ).replace(/\/$/, "")
}

function getTransporter() {
  const smtpHost = process.env.SMTP_HOST
  const smtpPort = process.env.SMTP_PORT
  const smtpUser = process.env.SMTP_USER
  const smtpPass = process.env.SMTP_PASS

  if (!smtpHost || !smtpPort || !smtpUser || !smtpPass) {
    return null
  }

  const port = Number(smtpPort)
  // Antivirus / corporate SSL inspection often breaks Node's cert chain check.
  // Set SMTP_TLS_INSECURE=false to enforce strict TLS in production.
  const insecureTls =
    process.env.SMTP_TLS_INSECURE === "true" ||
    process.env.SMTP_TLS_INSECURE !== "false"

  return nodemailer.createTransport({
    host: smtpHost,
    port,
    secure: port === 465,
    requireTLS: port === 587,
    auth: { user: smtpUser, pass: smtpPass },
    tls: {
      minVersion: "TLSv1.2",
      rejectUnauthorized: !insecureTls,
    },
  })
}

export async function sendInviteEmail({ to, password }: { to: string; password: string }) {
  const loginUrl = `${appUrl()}/auth/login`
  const transporter = getTransporter()

  if (!transporter) {
    if (process.env.NODE_ENV === "development") {
      console.log("[email:dev] invite would be sent to:", to)
    }
    return { messageId: "dev-mode-" + Date.now() }
  }

  const info = await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject: "Welcome to Tafsula — your club account",
    text: `Welcome to Tafsula!\n\nEmail: ${to}\nTemporary password: ${password}\n\nLog in: ${loginUrl}\nPlease change your password after signing in.\n\n— Tafsula`,
    html: `<p>Welcome to <b>Tafsula</b>!</p><p>Your club account is ready.</p><ul><li><b>Email:</b> ${to}</li><li><b>Temporary password:</b> ${password}</li></ul><p><a href="${loginUrl}">Log in</a> and change your password.</p><p>— Tafsula</p>`,
  })

  return info
}

/** Invite someone with a link — they sign in or create an account, then join the club. */
export async function sendClubInviteLinkEmail({
  to,
  organizationName,
  inviteUrl,
  invitedByName,
}: {
  to: string
  organizationName: string
  inviteUrl: string
  invitedByName?: string | null
}) {
  const transporter = getTransporter()
  const fromWho = invitedByName ? `${invitedByName} at ${organizationName}` : organizationName

  if (!transporter) {
    if (process.env.NODE_ENV === "development") {
      console.log("[email:dev] club invite link for", to, inviteUrl)
    }
    return { messageId: "dev-mode-" + Date.now(), inviteUrl }
  }

  return transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject: `You’re invited to join ${organizationName} on Tafsula`,
    text: `Hi,\n\n${fromWho} invited you to join ${organizationName} on Tafsula.\n\nOpen this link:\n${inviteUrl}\n\n• Already have an account? Sign in, then accept.\n• New here? Create an account from the invite page.\n\nAfter you accept, the club still needs to approve you. Then you can switch clubs from Organizations in the top bar.\n\n— Tafsula`,
    html: `<p>Hi,</p>
<p><b>${fromWho}</b> invited you to join <b>${organizationName}</b> on Tafsula.</p>
<p><a href="${inviteUrl}" style="display:inline-block;padding:12px 20px;background:#9C1C28;color:#F7F3EA;border-radius:999px;text-decoration:none;font-weight:600">Open invite</a></p>
<p style="color:#555;font-size:14px">Already have an account? Sign in, then accept.<br/>New here? Create an account from the invite page.</p>
<p style="color:#555;font-size:14px">After approval, switch clubs anytime from <b>Organizations</b> in the top bar.</p>
<p>— Tafsula</p>`,
  })
}

export async function sendAcceptanceEmail({ to, name }: { to: string; name?: string | null }) {
  const dashboardUrl = `${appUrl()}/dashboard/member/home`
  const transporter = getTransporter()
  const hello = name ? `Hi ${name.split(" ")[0]},` : "Hi,"

  if (!transporter) {
    if (process.env.NODE_ENV === "development") {
      console.log("[email:dev] acceptance would be sent to:", to)
    }
    return { messageId: "dev-mode-" + Date.now() }
  }

  return transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject: "You’re approved — welcome to the club",
    text: `${hello}\n\nGreat news — your club approved your request.\nOpen your dashboard: ${dashboardUrl}\n\n— Tafsula`,
    html: `<p>${hello}</p><p>Great news — your club approved your request.</p><p><a href="${dashboardUrl}">Open your dashboard</a></p><p>— Tafsula</p>`,
  })
}

export async function sendRejectionEmail({ to }: { to: string }) {
  const transporter = getTransporter()

  if (!transporter) {
    if (process.env.NODE_ENV === "development") {
      console.log("[email:dev] rejection would be sent to:", to)
    }
    return { messageId: "dev-mode-" + Date.now() }
  }

  return transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject: "Update on your Tafsula club application",
    text: `Hello,\n\nThank you for your interest. At this time we will not be moving forward.\n\n— Tafsula`,
    html: `<p>Hello,</p><p>Thank you for your interest. At this time we will not be moving forward.</p><p>— Tafsula</p>`,
  })
}

export async function sendEventRegistrationEmail({
  to,
  name,
  eventTitle,
  eventUrl,
  awaitingApproval,
}: {
  to: string
  name?: string | null
  eventTitle: string
  eventUrl: string
  awaitingApproval?: boolean
}) {
  const transporter = getTransporter()
  const hello = name ? `Hi ${name.split(" ")[0]},` : "Hi,"
  const body = awaitingApproval
    ? `Your registration for "${eventTitle}" was received. The club will confirm your spot soon.`
  : `You're registered for "${eventTitle}". See you there!`

  if (!transporter) {
    if (process.env.NODE_ENV === "development") {
      console.log("[email:dev] event registration for", to, eventTitle)
    }
    return { messageId: "dev-mode-" + Date.now() }
  }

  return transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject: awaitingApproval
      ? `Registration received — ${eventTitle}`
      : `You're in — ${eventTitle}`,
    text: `${hello}\n\n${body}\n\nView event: ${eventUrl}\n\n— Tafsula`,
    html: `<p>${hello}</p><p>${body}</p><p><a href="${eventUrl}">View event</a></p><p>— Tafsula</p>`,
  })
}

/** Notify club HR when someone registers for a public event. */
export async function sendEventRegistrationHrNotice({
  to,
  registrantName,
  eventTitle,
  manageUrl,
}: {
  to: string
  registrantName: string
  eventTitle: string
  manageUrl: string
}) {
  const transporter = getTransporter()

  if (!transporter) {
    if (process.env.NODE_ENV === "development") {
      console.log("[email:dev] HR event registration notice for", to, eventTitle)
    }
    return { messageId: "dev-mode-" + Date.now() }
  }

  return transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject: `New registration — ${eventTitle}`,
    text: `${registrantName} registered for "${eventTitle}".\n\nReview: ${manageUrl}\n\n— Tafsula`,
    html: `<p><b>${registrantName}</b> registered for <b>${eventTitle}</b>.</p><p><a href="${manageUrl}">Review registrations</a></p><p>— Tafsula</p>`,
  })
}

export async function sendPasswordResetEmail({ to, resetUrl }: { to: string; resetUrl: string }) {
  const transporter = getTransporter()

  if (!transporter) {
    if (process.env.NODE_ENV === "development") {
      console.log("[email:dev] password reset link for", to, resetUrl)
    }
    return { messageId: "dev-mode-" + Date.now(), resetUrl }
  }

  return transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject: "Reset your Tafsula password",
    text: `Reset your password: ${resetUrl}\n\nIf you did not request this, ignore this email.`,
    html: `<p><a href="${resetUrl}">Reset your password</a></p><p>If you did not request this, ignore this email.</p>`,
  })
}
