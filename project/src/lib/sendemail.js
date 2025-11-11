import emailjs from '@emailjs/browser';

// Initialize EmailJS with your public key
emailjs.init(import.meta.env.VITE_EMAILJS_PUBLIC_KEY);

export const sendEmail = async (subject, html, recipient) => {
  try {
    recipient = recipient || import.meta.env.VITE_EMAIL_PEDIDOS;
    const templateParams = {
      to_email: recipient,
      subject: subject,
      message: html,
    };

    const result = await emailjs.send(
      import.meta.env.VITE_EMAILJS_SERVICE_ID,
      import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
      templateParams
    );
    return result;
  } catch (error) {
    console.error('Error sending email: ', error);
    throw error;
  }
};



