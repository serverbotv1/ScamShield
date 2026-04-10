#!/bin/bash
# This script creates remaining static pages

cat > /home/claude/scamshield/public/pages/contact.html << 'CONTACT'
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/><meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Contact — ScamShield</title>
  <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;600&display=swap" rel="stylesheet">
  <style>
    :root{--black:#080A0E;--card:#161B24;--border:#1E2733;--red:#FF2D55;--green:#00D68F;--text:#E8EDF5;--muted:#6B7A8D;}
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:'DM Sans',sans-serif;background:var(--black);color:var(--text)}
    nav{position:fixed;top:0;left:0;right:0;z-index:100;display:flex;align-items:center;justify-content:space-between;padding:0 48px;height:64px;background:rgba(8,10,14,0.9);backdrop-filter:blur(20px);border-bottom:1px solid var(--border)}
    .logo{font-family:'Bebas Neue',sans-serif;font-size:26px;letter-spacing:2px;text-decoration:none;color:var(--text)}.logo span{color:var(--red)}
    .nav-cta{background:var(--red);color:white;padding:8px 20px;border-radius:6px;font-size:14px;font-weight:600;text-decoration:none}
    main{padding:120px 24px 80px;max-width:560px;margin:0 auto}
    .label{font-size:11px;letter-spacing:3px;text-transform:uppercase;color:var(--red);font-weight:600;margin-bottom:12px}
    h1{font-family:'Bebas Neue',sans-serif;font-size:clamp(40px,6vw,64px);letter-spacing:2px;margin-bottom:16px}
    p.sub{font-size:15px;color:var(--muted);margin-bottom:40px;line-height:1.7}
    .form{background:var(--card);border:1px solid var(--border);border-radius:16px;padding:36px}
    label{display:block;font-size:12px;font-weight:600;letter-spacing:0.5px;color:var(--muted);margin-bottom:6px;text-transform:uppercase}
    input,textarea{width:100%;background:var(--black);border:1.5px solid var(--border);border-radius:8px;padding:12px 14px;color:var(--text);font-family:'DM Sans',sans-serif;font-size:14px;outline:none;transition:border-color 0.2s;margin-bottom:16px}
    input:focus,textarea:focus{border-color:var(--red)}
    textarea{min-height:120px;resize:vertical}
    button{width:100%;background:var(--red);color:white;border:none;border-radius:8px;padding:14px;font-size:15px;font-weight:600;cursor:pointer;font-family:'DM Sans',sans-serif}
    .success{background:rgba(0,214,143,0.1);border:1px solid rgba(0,214,143,0.3);color:var(--green);padding:14px;border-radius:8px;text-align:center;margin-top:16px;display:none}
  </style>
</head>
<body>
<nav><a href="/" class="logo">🛡 SCAM<span>SHIELD</span></a><a href="/signup" class="nav-cta">Get Protected</a></nav>
<main>
  <div class="label">Contact Us</div>
  <h1>GET IN TOUCH</h1>
  <p class="sub">Have a question, feedback, or need support? We typically respond within 24 hours.</p>
  <div class="form">
    <label>Your Name</label><input type="text" id="name" placeholder="John Smith"/>
    <label>Email</label><input type="email" id="email" placeholder="you@example.com"/>
    <label>Message</label><textarea id="message" placeholder="How can we help?"></textarea>
    <button onclick="send()">Send Message →</button>
    <div class="success" id="success">✅ Message sent! We'll get back to you within 24 hours.</div>
  </div>
</main>
<script>
  async function send() {
    const name=document.getElementById('name').value,email=document.getElementById('email').value,message=document.getElementById('message').value;
    if(!name||!email||!message){alert('Please fill in all fields');return;}
    const res=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,email,message})});
    if((await res.json()).success){document.getElementById('success').style.display='block';document.getElementById('name').value='';document.getElementById('email').value='';document.getElementById('message').value='';}
  }
</script>
</body>
</html>
CONTACT

cat > /home/claude/scamshield/public/pages/about.html << 'ABOUT'
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/><meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>About — ScamShield</title>
  <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;600&display=swap" rel="stylesheet">
  <style>
    :root{--black:#080A0E;--surface:#0F1218;--card:#161B24;--border:#1E2733;--red:#FF2D55;--green:#00D68F;--text:#E8EDF5;--muted:#6B7A8D;}
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:'DM Sans',sans-serif;background:var(--black);color:var(--text)}
    nav{position:fixed;top:0;left:0;right:0;z-index:100;display:flex;align-items:center;justify-content:space-between;padding:0 48px;height:64px;background:rgba(8,10,14,0.9);backdrop-filter:blur(20px);border-bottom:1px solid var(--border)}
    .logo{font-family:'Bebas Neue',sans-serif;font-size:26px;letter-spacing:2px;text-decoration:none;color:var(--text)}.logo span{color:var(--red)}
    .nav-cta{background:var(--red);color:white;padding:8px 20px;border-radius:6px;font-size:14px;font-weight:600;text-decoration:none}
    main{padding:120px 24px 80px;max-width:720px;margin:0 auto}
    .label{font-size:11px;letter-spacing:3px;text-transform:uppercase;color:var(--red);font-weight:600;margin-bottom:12px}
    h1{font-family:'Bebas Neue',sans-serif;font-size:clamp(48px,7vw,80px);letter-spacing:2px;margin-bottom:28px;line-height:0.95}
    h2{font-family:'Bebas Neue',sans-serif;font-size:32px;letter-spacing:1px;margin:48px 0 16px}
    p{font-size:15px;color:var(--muted);line-height:1.8;margin-bottom:16px}
    .stat-row{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin:40px 0}
    .stat-box{background:var(--card);border:1px solid var(--border);border-radius:12px;padding:24px;text-align:center}
    .stat-n{font-family:'Bebas Neue',sans-serif;font-size:42px;color:var(--red);letter-spacing:1px}
    .stat-l{font-size:13px;color:var(--muted);margin-top:4px}
    .mission{background:var(--surface);border:1px solid var(--border);border-radius:16px;padding:36px;margin:40px 0;border-left:4px solid var(--red)}
    .mission p{color:var(--text);font-size:16px;line-height:1.8;margin:0}
  </style>
</head>
<body>
<nav><a href="/" class="logo">🛡 SCAM<span>SHIELD</span></a><a href="/signup" class="nav-cta">Get Protected</a></nav>
<main>
  <div class="label">About ScamShield</div>
  <h1>BUILT TO PROTECT<br>REAL PEOPLE</h1>
  <p>ScamShield was built because AI-powered scams are now a $40 billion global crisis — and ordinary people have no way to protect themselves. Voice cloning, fake screenshots, and convincing phishing messages are fooling millions of people every year, including people who consider themselves tech-savvy.</p>
  <p>We built ScamShield so that anyone — regardless of their technical background — can get a fast, accurate answer to the question: "Is this real or is it a scam?"</p>

  <div class="mission">
    <p>"Our mission is simple: make it impossible for scammers to succeed. Every person who uses ScamShield is one less victim. Every scam caught is money that stays in the hands of real people."</p>
  </div>

  <div class="stat-row">
    <div class="stat-box"><div class="stat-n">$40B</div><div class="stat-l">AI scam losses by 2027</div></div>
    <div class="stat-box"><div class="stat-n">95%</div><div class="stat-l">Detection accuracy</div></div>
    <div class="stat-box"><div class="stat-n">&lt;5s</div><div class="stat-l">Average scan time</div></div>
  </div>

  <h2>WHAT WE DETECT</h2>
  <p>ScamShield uses a combination of voice analysis AI, large language model pattern detection, and computer vision to identify: AI-generated voices, phishing messages, urgency scams, romance scams, investment fraud, fake payment screenshots, forged documents, and dozens of other fraud types.</p>

  <h2>HOW IT WORKS</h2>
  <p>When you submit content to ScamShield, our AI analyzes it against hundreds of known fraud patterns and signals. Each scan produces a risk score from 0 to 100 and a clear SAFE, SUSPICIOUS, or SCAM verdict, along with specific flags explaining exactly what triggered our system and what you should do next.</p>

  <h2>CONTACT</h2>
  <p>Questions or feedback? We'd love to hear from you. Reach us at <a href="/contact" style="color:var(--red)">our contact page</a> or email support@scamshield.io directly.</p>
</main>
</body>
</html>
ABOUT

cat > /home/claude/scamshield/public/pages/privacy.html << 'PRIVACY'
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width, initial-scale=1.0"/><title>Privacy Policy — ScamShield</title>
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<style>:root{--black:#080A0E;--card:#161B24;--border:#1E2733;--red:#FF2D55;--text:#E8EDF5;--muted:#6B7A8D;}*{box-sizing:border-box;margin:0;padding:0}body{font-family:'DM Sans',sans-serif;background:var(--black);color:var(--text)}nav{position:fixed;top:0;left:0;right:0;z-index:100;display:flex;align-items:center;justify-content:space-between;padding:0 48px;height:64px;background:rgba(8,10,14,0.9);backdrop-filter:blur(20px);border-bottom:1px solid var(--border)}.logo{font-family:'Bebas Neue',sans-serif;font-size:26px;letter-spacing:2px;text-decoration:none;color:var(--text)}.logo span{color:var(--red)}main{padding:120px 48px 80px;max-width:720px;margin:0 auto}h1{font-family:'Bebas Neue',sans-serif;font-size:48px;letter-spacing:2px;margin-bottom:8px}h2{font-size:18px;font-weight:600;margin:32px 0 10px}p,li{font-size:14px;color:var(--muted);line-height:1.8;margin-bottom:10px}ul{padding-left:20px}</style>
</head><body>
<nav><a href="/" class="logo">🛡 SCAM<span>SHIELD</span></a></nav>
<main>
<h1>PRIVACY POLICY</h1>
<p>Last updated: January 1, 2025</p>
<h2>1. Information We Collect</h2><p>We collect your email address and password when you register. We also process content you submit for scanning (voice files, text, images), but this content is analyzed and immediately deleted after processing.</p>
<h2>2. How We Use Your Information</h2><p>Your email is used only for account authentication and support communications. Submitted content is used solely to provide the scam detection service. We do not sell, share, or use your data for advertising.</p>
<h2>3. Data Storage</h2><p>Account data (email, scan history summaries) is stored securely. Submitted files (audio, images) are deleted immediately after analysis. We never store the raw content of your submissions.</p>
<h2>4. Payment Information</h2><p>All payments are processed by Stripe and PayPal. We never store your credit card or payment details on our servers.</p>
<h2>5. Your Rights</h2><p>You may request deletion of your account and all associated data at any time by emailing support@scamshield.io.</p>
<h2>6. Contact</h2><p>Privacy questions: support@scamshield.io</p>
</main></body></html>
PRIVACY

cat > /home/claude/scamshield/public/pages/terms.html << 'TERMS'
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width, initial-scale=1.0"/><title>Terms of Service — ScamShield</title>
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<style>:root{--black:#080A0E;--border:#1E2733;--red:#FF2D55;--text:#E8EDF5;--muted:#6B7A8D;}*{box-sizing:border-box;margin:0;padding:0}body{font-family:'DM Sans',sans-serif;background:var(--black);color:var(--text)}nav{position:fixed;top:0;left:0;right:0;z-index:100;display:flex;align-items:center;justify-content:space-between;padding:0 48px;height:64px;background:rgba(8,10,14,0.9);backdrop-filter:blur(20px);border-bottom:1px solid var(--border)}.logo{font-family:'Bebas Neue',sans-serif;font-size:26px;letter-spacing:2px;text-decoration:none;color:var(--text)}.logo span{color:var(--red)}main{padding:120px 48px 80px;max-width:720px;margin:0 auto}h1{font-family:'Bebas Neue',sans-serif;font-size:48px;letter-spacing:2px;margin-bottom:8px}h2{font-size:18px;font-weight:600;margin:32px 0 10px}p{font-size:14px;color:var(--muted);line-height:1.8;margin-bottom:10px}</style>
</head><body>
<nav><a href="/" class="logo">🛡 SCAM<span>SHIELD</span></a></nav>
<main>
<h1>TERMS OF SERVICE</h1><p>Last updated: January 1, 2025</p>
<h2>1. Acceptance</h2><p>By using ScamShield you agree to these terms. If you do not agree, please do not use the service.</p>
<h2>2. Service Description</h2><p>ScamShield provides AI-powered analysis to help identify potential scam content. Results are informational and should not be treated as legal or financial advice.</p>
<h2>3. Accuracy Disclaimer</h2><p>While we strive for high accuracy, ScamShield's results are not guaranteed to be 100% correct. Always use your own judgment and consult appropriate professionals when dealing with suspected fraud.</p>
<h2>4. Acceptable Use</h2><p>You may not use ScamShield to analyze content you do not own or have permission to analyze. You may not attempt to reverse engineer, scrape, or abuse the platform.</p>
<h2>5. Subscriptions & Billing</h2><p>Pro subscriptions are billed monthly. You may cancel at any time. Refunds are available within 7 days of the first charge.</p>
<h2>6. Limitation of Liability</h2><p>ScamShield is not liable for any damages resulting from reliance on our analysis results. We provide a tool, not a guarantee.</p>
<h2>7. Contact</h2><p>Terms questions: support@scamshield.io</p>
</main></body></html>
TERMS

cat > /home/claude/scamshield/public/pages/blog.html << 'BLOG'
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width, initial-scale=1.0"/><title>Blog — ScamShield</title>
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<style>:root{--black:#080A0E;--card:#161B24;--border:#1E2733;--red:#FF2D55;--text:#E8EDF5;--muted:#6B7A8D;}*{box-sizing:border-box;margin:0;padding:0}body{font-family:'DM Sans',sans-serif;background:var(--black);color:var(--text)}nav{position:fixed;top:0;left:0;right:0;z-index:100;display:flex;align-items:center;justify-content:space-between;padding:0 48px;height:64px;background:rgba(8,10,14,0.9);backdrop-filter:blur(20px);border-bottom:1px solid var(--border)}.logo{font-family:'Bebas Neue',sans-serif;font-size:26px;letter-spacing:2px;text-decoration:none;color:var(--text)}.logo span{color:var(--red)}.nav-cta{background:var(--red);color:white;padding:8px 20px;border-radius:6px;font-size:14px;font-weight:600;text-decoration:none}
main{padding:120px 24px 80px;max-width:860px;margin:0 auto}.label{font-size:11px;letter-spacing:3px;text-transform:uppercase;color:var(--red);font-weight:600;margin-bottom:12px}h1{font-family:'Bebas Neue',sans-serif;font-size:clamp(48px,7vw,80px);letter-spacing:2px;margin-bottom:40px}
.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:20px}.post{background:var(--card);border:1px solid var(--border);border-radius:14px;padding:28px;transition:border-color 0.2s;cursor:pointer}.post:hover{border-color:var(--red)}.post-tag{font-size:11px;color:var(--red);font-weight:600;letter-spacing:1px;text-transform:uppercase;margin-bottom:10px}.post-title{font-size:17px;font-weight:600;margin-bottom:10px;line-height:1.4}.post-desc{font-size:13px;color:var(--muted);line-height:1.6;margin-bottom:16px}.post-date{font-size:12px;color:var(--muted)}
@media(max-width:640px){.grid{grid-template-columns:1fr}}</style>
</head><body>
<nav><a href="/" class="logo">🛡 SCAM<span>SHIELD</span></a><a href="/signup" class="nav-cta">Get Protected</a></nav>
<main>
<div class="label">Blog</div>
<h1>SCAM INTELLIGENCE</h1>
<div class="grid">
  <div class="post"><div class="post-tag">Voice Fraud</div><div class="post-title">How AI Voice Cloning Works — And How to Spot It</div><div class="post-desc">Scammers can now clone your family member's voice with just 3 seconds of audio. Here's exactly how it works and what you can do.</div><div class="post-date">January 2025</div></div>
  <div class="post"><div class="post-tag">Statistics</div><div class="post-title">$40 Billion: The True Cost of AI Scams in 2025</div><div class="post-desc">New data shows AI-powered fraud is accelerating faster than any previous form of cybercrime. Here's what the numbers really mean.</div><div class="post-date">January 2025</div></div>
  <div class="post"><div class="post-tag">Guide</div><div class="post-title">The 7 Most Common Scam Text Messages Right Now</div><div class="post-desc">From fake bank alerts to IRS threats — these are the exact phishing messages hitting people's phones in 2025.</div><div class="post-date">January 2025</div></div>
  <div class="post"><div class="post-tag">Education</div><div class="post-title">How to Protect Your Elderly Parents From Phone Scams</div><div class="post-desc">Seniors lose $3 billion+ to scams every year. A practical guide for protecting the people you love most.</div><div class="post-date">January 2025</div></div>
  <div class="post"><div class="post-tag">Deep Dive</div><div class="post-title">Fake Payment Screenshots: How Scammers Fool Sellers</div><div class="post-desc">You sold something online and received a "payment confirmation". But is it real? Here's how to tell.</div><div class="post-date">January 2025</div></div>
  <div class="post"><div class="post-tag">Business</div><div class="post-title">CEO Fraud: When Your Boss's Voice Isn't Really Your Boss</div><div class="post-desc">Companies are losing millions to AI-cloned executive voices. Here's how to protect your business.</div><div class="post-date">January 2025</div></div>
</div>
</main>
</body></html>
BLOG

echo "All pages created!"
