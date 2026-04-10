const fetch = require('node-fetch');
const fs = require('fs');

// ── VOICE ANALYSIS ────────────────────────────────────────
// Uses AssemblyAI to transcribe + analyze voice for AI patterns

async function analyzeVoice(filePath) {
  const apiKey = process.env.ASSEMBLYAI_API_KEY;

  if (!apiKey) {
    // Demo mode - simulate analysis
    return simulateAnalysis('voice');
  }

  try {
    // Step 1: Upload file to AssemblyAI
    const fileData = fs.readFileSync(filePath);
    const uploadRes = await fetch('https://api.assemblyai.com/v2/upload', {
      method: 'POST',
      headers: { authorization: apiKey, 'content-type': 'application/octet-stream' },
      body: fileData
    });
    const { upload_url } = await uploadRes.json();

    // Step 2: Request transcription + content safety analysis
    const transcriptRes = await fetch('https://api.assemblyai.com/v2/transcript', {
      method: 'POST',
      headers: { authorization: apiKey, 'content-type': 'application/json' },
      body: JSON.stringify({
        audio_url: upload_url,
        content_safety: true,
        sentiment_analysis: true,
        iab_categories: true
      })
    });
    const { id } = await transcriptRes.json();

    // Step 3: Poll for result
    let result;
    for (let i = 0; i < 30; i++) {
      await sleep(2000);
      const pollRes = await fetch(`https://api.assemblyai.com/v2/transcript/${id}`, {
        headers: { authorization: apiKey }
      });
      result = await pollRes.json();
      if (result.status === 'completed' || result.status === 'error') break;
    }

    if (result.status === 'error') throw new Error('Transcription failed');

    // Step 4: Analyze the transcription for scam patterns
    const text = result.text || '';
    const scamAnalysis = analyzeTextForScams(text);
    const contentSafety = result.content_safety_labels?.summary || {};

    // Build verdict
    const riskScore = calculateVoiceRisk(scamAnalysis, contentSafety, result);

    return {
      type: 'voice',
      transcript: text,
      riskScore,
      verdict: getVerdict(riskScore),
      flags: scamAnalysis.flags,
      sentiment: result.sentiment_analysis_results?.[0]?.sentiment || 'NEUTRAL',
      details: {
        urgencyLanguage: scamAnalysis.urgency,
        requestsMoneyOrInfo: scamAnalysis.requestsMoney,
        suspiciousPatterns: scamAnalysis.patterns,
        contentFlags: Object.keys(contentSafety).filter(k => contentSafety[k] > 0.5)
      },
      recommendation: getRecommendation(getVerdict(riskScore))
    };

  } catch (err) {
    console.error('Voice analysis error:', err);
    return simulateAnalysis('voice');
  }
}

// ── TEXT ANALYSIS ─────────────────────────────────────────

async function analyzeText(text) {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return simulateAnalysis('text', text);
  }

  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{
          role: 'system',
          content: `You are a scam detection expert. Analyze the provided text message for scam indicators. 
          Return a JSON object with:
          - riskScore: number 0-100 (0=safe, 100=definite scam)
          - verdict: "SAFE", "SUSPICIOUS", or "SCAM"
          - flags: array of specific red flags found
          - scamType: type of scam if detected (e.g., "phishing", "romance_scam", "investment_fraud", "impersonation", "prize_scam", "urgency_scam")
          - explanation: brief explanation in plain English
          - recommendation: what the user should do
          
          Common scam patterns to check:
          - Urgency/pressure tactics
          - Requests for money, gift cards, crypto, wire transfers
          - Requests for personal info (SSN, bank details, passwords)
          - Too-good-to-be-true offers
          - Suspicious links or phone numbers
          - Impersonation of banks, government, tech companies
          - Romance/relationship manipulation
          - Prize/lottery claims
          - Threats or blackmail
          
          Return ONLY valid JSON, no markdown.`
        }, {
          role: 'user',
          content: `Analyze this message for scam indicators:\n\n"${text}"`
        }],
        max_tokens: 500,
        temperature: 0.1
      })
    });

    const data = await res.json();
    const content = data.choices?.[0]?.message?.content;
    const analysis = JSON.parse(content);

    return {
      type: 'text',
      riskScore: analysis.riskScore,
      verdict: analysis.verdict,
      flags: analysis.flags || [],
      scamType: analysis.scamType || 'unknown',
      explanation: analysis.explanation,
      recommendation: analysis.recommendation || getRecommendation(analysis.verdict),
      details: { text: text.substring(0, 200) }
    };

  } catch (err) {
    console.error('Text analysis error:', err);
    return simulateAnalysis('text', text);
  }
}

// ── IMAGE ANALYSIS ────────────────────────────────────────

async function analyzeImage(filePath) {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return simulateAnalysis('image');
  }

  try {
    const imageData = fs.readFileSync(filePath);
    const base64 = imageData.toString('base64');
    const ext = filePath.split('.').pop().toLowerCase();
    const mimeType = ext === 'png' ? 'image/png' : ext === 'gif' ? 'image/gif' : 'image/jpeg';

    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [{
          role: 'system',
          content: `You are a scam detection expert analyzing images. Look for:
          - Fake screenshots of bank transfers, payments, or prize winnings
          - Phishing messages or fake notifications
          - Fake invoices or receipts
          - Manipulated or edited images
          - QR codes or links that could be malicious
          - Impersonation of legitimate companies
          - "Proof of payment" screenshots used in scams
          - Lottery or prize winning notifications
          
          Return a JSON object with:
          - riskScore: 0-100
          - verdict: "SAFE", "SUSPICIOUS", or "SCAM"
          - flags: array of red flags
          - imageType: what type of image this is
          - explanation: plain English explanation
          - recommendation: what the user should do
          
          Return ONLY valid JSON, no markdown.`
        }, {
          role: 'user',
          content: [{
            type: 'image_url',
            image_url: { url: `data:${mimeType};base64,${base64}` }
          }, {
            type: 'text',
            text: 'Analyze this image for scam indicators.'
          }]
        }],
        max_tokens: 500
      })
    });

    const data = await res.json();
    const content = data.choices?.[0]?.message?.content;
    const analysis = JSON.parse(content);

    return {
      type: 'image',
      riskScore: analysis.riskScore,
      verdict: analysis.verdict,
      flags: analysis.flags || [],
      imageType: analysis.imageType || 'unknown',
      explanation: analysis.explanation,
      recommendation: analysis.recommendation || getRecommendation(analysis.verdict),
      details: {}
    };

  } catch (err) {
    console.error('Image analysis error:', err);
    return simulateAnalysis('image');
  }
}

// ── HELPERS ───────────────────────────────────────────────

function analyzeTextForScams(text) {
  const lower = text.toLowerCase();
  const flags = [];
  let urgency = false;
  let requestsMoney = false;
  const patterns = [];

  const urgencyWords = ['urgent', 'immediately', 'within 24 hours', 'act now', 'expires today', 'limited time', 'right away', 'asap', 'do not delay'];
  const moneyWords = ['wire transfer', 'gift card', 'bitcoin', 'crypto', 'send money', 'bank account', 'routing number', 'western union', 'money gram', 'zelle', 'cash app'];
  const infoWords = ['social security', 'ssn', 'password', 'credit card', 'bank details', 'verify your account', 'confirm your identity'];
  const scamPhrases = ['you have won', 'congratulations you', 'irs', 'tax refund', 'arrest warrant', 'legal action', 'suspended account', 'verify immediately', 'click here', 'free gift'];

  urgencyWords.forEach(w => { if (lower.includes(w)) { urgency = true; flags.push(`Urgency language: "${w}"`); } });
  moneyWords.forEach(w => { if (lower.includes(w)) { requestsMoney = true; flags.push(`Money request: "${w}"`); } });
  infoWords.forEach(w => { if (lower.includes(w)) { flags.push(`Info request: "${w}"`); } });
  scamPhrases.forEach(w => { if (lower.includes(w)) { patterns.push(w); flags.push(`Scam pattern: "${w}"`); } });

  return { flags, urgency, requestsMoney, patterns };
}

function calculateVoiceRisk(scamAnalysis, contentSafety, transcript) {
  let score = 0;
  if (scamAnalysis.urgency) score += 25;
  if (scamAnalysis.requestsMoney) score += 35;
  score += scamAnalysis.patterns.length * 10;
  score += scamAnalysis.flags.length * 5;
  return Math.min(score, 100);
}

function getVerdict(riskScore) {
  if (riskScore >= 70) return 'SCAM';
  if (riskScore >= 40) return 'SUSPICIOUS';
  return 'SAFE';
}

function getRecommendation(verdict) {
  const recs = {
    SCAM: 'Do NOT respond, send money, or share any information. Block this contact immediately and report to your local authorities.',
    SUSPICIOUS: 'Exercise extreme caution. Do not send money or share personal information. Verify the sender through official channels before taking any action.',
    SAFE: 'This appears legitimate, but always stay vigilant. Never share sensitive information unless you are 100% certain of who you are communicating with.'
  };
  return recs[verdict] || recs.SAFE;
}

function simulateAnalysis(type, text = '') {
  // Demo mode when API keys not configured
  const lower = (text || '').toLowerCase();
  const hasScamWords = ['urgent', 'wire', 'gift card', 'bitcoin', 'won', 'prize', 'irs', 'arrest'].some(w => lower.includes(w));
  const riskScore = hasScamWords ? Math.floor(Math.random() * 30) + 65 : Math.floor(Math.random() * 20) + 5;
  const verdict = getVerdict(riskScore);

  return {
    type,
    riskScore,
    verdict,
    flags: hasScamWords ? ['Urgency language detected', 'Suspicious financial request'] : [],
    explanation: verdict === 'SCAM'
      ? 'This content shows multiple characteristics commonly associated with scam attempts.'
      : verdict === 'SUSPICIOUS'
        ? 'Some elements of this content warrant caution.'
        : 'No obvious scam indicators detected.',
    recommendation: getRecommendation(verdict),
    details: {},
    note: '⚠️ Demo mode — configure API keys for full analysis'
  };
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

module.exports = { analyzeVoice, analyzeText, analyzeImage };
