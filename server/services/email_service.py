import os, smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

def send_otp_email(email: str, otp: str):
    if os.getenv('DEV_LOG_OTP', 'true').lower() == 'true':
        print(f'\n{"="*40}')
        print(f'  OTP for {email}: {otp}')
        print(f'{"="*40}\n')
        return

    try:
        host = os.getenv('EMAIL_HOST', 'smtp.gmail.com')
        port = int(os.getenv('EMAIL_PORT', 587))
        user = os.getenv('EMAIL_USER')
        pwd  = os.getenv('EMAIL_PASS')

        msg = MIMEMultipart('alternative')
        msg['Subject'] = 'Your SkillSwap Verification Code'
        msg['From']    = os.getenv('EMAIL_FROM', f'SkillSwap <{user}>')
        msg['To']      = email

        html = f"""
        <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:32px">
          <h2 style="color:#1e3a5f">SkillSwap</h2>
          <p>Your verification code is:</p>
          <div style="font-size:40px;font-weight:bold;letter-spacing:12px;
                      color:#2563eb;padding:20px 0">{otp}</div>
          <p style="color:#555">This code expires in <strong>10 minutes</strong>.</p>
          <hr style="border:none;border-top:1px solid #eee;margin:24px 0">
          <p style="color:#aaa;font-size:12px">
            If you didn't create a SkillSwap account, ignore this email.
          </p>
        </div>
        """
        msg.attach(MIMEText(html, 'html'))

        with smtplib.SMTP(host, port) as server:
            server.ehlo()
            server.starttls()
            server.login(user, pwd)
            server.sendmail(user, email, msg.as_string())
    except Exception as e:
        print(f'[Email Error] {e}')
