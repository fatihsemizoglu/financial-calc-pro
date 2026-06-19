// Dynamic import for optional 'resend' email service
let resendInstance: any = null;

async function getResend() {
  if (resendInstance) return resendInstance;
  try {
    // @ts-expect-error - resend is an optional dependency
    const { Resend } = await import('resend');
    resendInstance = new Resend(process.env.RESEND_API_KEY);
    return resendInstance;
  } catch {
    console.warn('⚠️ resend package not installed, email sending disabled');
    return null;
  }
}

const SITE_NAME = process.env.SITE_NAME || 'FinancialCalcPro';
const SITE_EMAIL = process.env.SITE_EMAIL || 'onboarding@resend.dev';
const FRONTEND_URL = process.env.FRONTEND_URL || 'https://financialcalcpro.vercel.app';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL;

if (!ADMIN_EMAIL) {
  console.warn('⚠️ ADMIN_EMAIL not set in environment variables');
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: EmailOptions) {
  const resend = await getResend();
  if (!resend) {
    console.warn('⚠️ Email service not available, skipping email to:', to);
    return null;
  }
  try {
    const data = await resend.emails.send({
      from: `${SITE_NAME} <${SITE_EMAIL}>`,
      to,
      subject,
      html,
    });
    console.log('✅ Email sent:', data);
    return data;
  } catch (error) {
    console.error('❌ Email error:', error);
    throw error;
  }
}

export async function sendContactNotification(feedback: {
  name: string;
  email: string;
  phone?: string | null;
  subject: string;
  message: string;
}) {
  if (!ADMIN_EMAIL) {
    console.warn('⚠️ ADMIN_EMAIL not configured, skipping contact notification');
    return null;
  }

  const phoneLine = feedback.phone
    ? `<p><strong>📞 Telefon:</strong> ${escapeHtml(feedback.phone)}</p>`
    : '';
  const emailLine = feedback.email
    ? `<p><strong>📧 E-posta:</strong> ${escapeHtml(feedback.email)}</p>`
    : '<p><strong>📧 E-posta:</strong> <em>Belirtilmedi</em></p>';

  return sendEmail({
    to: ADMIN_EMAIL,
    subject: `📬 Yeni İletişim Formu: ${feedback.subject}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1e293b;">📬 Yeni İletişim Formu Mesajı</h2>

        <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p><strong>👤 Ad Soyad:</strong> ${escapeHtml(feedback.name)}</p>
          ${phoneLine}
          ${emailLine}
          <p><strong>📝 Konu:</strong> ${escapeHtml(feedback.subject)}</p>
        </div>

        <div style="background: #f0fdf4; padding: 20px; border-radius: 8px; border-left: 4px solid #22c55e;">
          <h3 style="margin-top: 0; color: #166534;">Mesaj:</h3>
          <p style="white-space: pre-wrap; line-height: 1.6;">${escapeHtml(feedback.message)}</p>
        </div>

        <p style="color: #64748b; font-size: 12px; margin-top: 30px;">
          Bu e-posta FinancialCalcPro iletişim formundan gönderildi.
        </p>
      </div>
    `,
  });
}

export async function sendWelcomeEmail(email: string, name: string) {
  return sendEmail({
    to: email,
    subject: `🎉 Hoş Geldiniz! - ${SITE_NAME}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1e293b;">🎉 Hoş Geldiniz, ${escapeHtml(name)}!</h2>
        
        <p>FinancialCalcPro ailesine hoş geldiniz!</p>
        
        <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin-top: 0;">💡 Neler Yapabilirsiniz?</h3>
          <ul>
            <li>Finansal hesaplamalar yapın</li>
            <li>Blog yazılarımızı okuyun</li>
            <li>İletişim formu ile bizimle iletişime geçin</li>
          </ul>
        </div>
        
        <a href="${FRONTEND_URL}" style="display: inline-block; background: linear-gradient(135deg, #22c55e, #16a34a); color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold;">
          Siteye Git
        </a>
        
        <p style="color: #64748b; font-size: 12px; margin-top: 30px;">
          © ${new Date().getFullYear()} ${SITE_NAME}. Tüm hakları saklıdır.
        </p>
      </div>
    `,
  });
}

export async function sendPasswordResetEmail(email: string, resetToken: string) {
  const resetUrl = `${FRONTEND_URL}/sifre-sifirla?token=${resetToken}`;

  return sendEmail({
    to: email,
    subject: `🔐 Şifre Sıfırlama - ${SITE_NAME}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1e293b;">🔐 Şifre Sıfırlama İsteği</h2>
        
        <p>Şifrenizi sıfırlamak için aşağıdaki linke tıklayın:</p>
        
        <a href="${resetUrl}" style="display: inline-block; background: linear-gradient(135deg, #ef4444, #dc2626); color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; margin: 20px 0;">
          Şifremi Sıfırla
        </a>
        
        <p style="color: #64748b;">Bu link 1 saat geçerlidir.</p>
        
        <p style="color: #94a3b8; font-size: 12px; margin-top: 30px;">
          Eğer bu isteği siz yapmadıysanız, bu e-postayı görmezden gelin.
        </p>
      </div>
    `,
  });
}

export async function sendNewsletterConfirmation(email: string) {
  return sendEmail({
    to: email,
    subject: `✅ Bülten Aboneliği - ${SITE_NAME}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1e293b;">✅ Aboneliğiniz Onaylandı!</h2>
        
        <p>Artık bültenimize abonesiniz. En güncel hesaplama araçları ve blog yazılarından haberdar olacaksınız.</p>
        
        <p style="color: #64748b; font-size: 12px; margin-top: 30px;">
          © ${new Date().getFullYear()} ${SITE_NAME}. Tüm hakları saklıdır.<br>
          Aboneliğinizi iptal etmek için her zaman iletişime geçebilirsiniz.
        </p>
      </div>
    `,
  });
}
