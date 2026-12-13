// lib/email.ts
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'Gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

export async function sendCredentialsEmail(params: {
  email: string;
  password: string;
  name: string;
  role: string;
}) {
  const mailOptions = {
    from: `"IntervNow Admin" <${process.env.EMAIL_FROM}>`,
    to: params.email,
    subject: `Vos identifiants de compte ${params.role}`,
    html: `
      <div style="font-family: Arial, sans-serif;">
        <h2>Bienvenue sur IntervNow !</h2>
        <p>Bonjour ${params.name},</p>
        <p>Votre compte ${params.role} a été créé avec succès.</p>
        
        <div style="background: #f5f5f5; padding: 15px; margin: 15px 0;">
          <p><strong>Email :</strong> ${params.email}</p>
          <p><strong>Mot de passe temporaire :</strong> ${params.password}</p>
        </div>
        
        <p>Veuillez changer votre mot de passe après votre première connexion.</p>
        <a href="${process.env.NEXTAUTH_URL}/" 
           style="background: #2563eb; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
          Se connecter maintenant
        </a>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
}