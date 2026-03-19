import { useState, useEffect, useRef, useCallback } from "react";

// ─── DESIGN TOKENS ───────────────────────────────────────────────────────────
const COLORS = {
  bg: "#080C14",
  surface: "#0D1420",
  surfaceHigh: "#111927",
  border: "#1A2535",
  accent: "#00D4FF",
  accentGlow: "rgba(0,212,255,0.15)",
  accentDim: "rgba(0,212,255,0.6)",
  gold: "#FFB800",
  goldGlow: "rgba(255,184,0,0.15)",
  green: "#00FF94",
  greenDim: "rgba(0,255,148,0.6)",
  red: "#FF4466",
  text: "#E8EDF5",
  textMid: "#8A9BB5",
  textDim: "#4A5568",
};

const FONTS = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=Space+Mono:ital,wght@0,400;0,700;1,400&family=Inter:wght@300;400;500;600&display=swap');
`;

// ─── GLOBAL CSS ───────────────────────────────────────────────────────────────
const GlobalStyle = () => (
  <style>{`
    ${FONTS}
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html { scroll-behavior: smooth; }
    body {
      background: ${COLORS.bg};
      color: ${COLORS.text};
      font-family: 'Inter', sans-serif;
      min-height: 100vh;
      overflow-x: hidden;
    }
    ::-webkit-scrollbar { width: 4px; }
    ::-webkit-scrollbar-track { background: ${COLORS.bg}; }
    ::-webkit-scrollbar-thumb { background: ${COLORS.border}; border-radius: 2px; }

    @keyframes fadeIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.4; } }
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes glow {
      0%,100% { box-shadow: 0 0 20px ${COLORS.accentGlow}; }
      50% { box-shadow: 0 0 40px rgba(0,212,255,0.3), 0 0 80px rgba(0,212,255,0.1); }
    }
    @keyframes scanline {
      0% { transform: translateY(-100%); }
      100% { transform: translateY(100vh); }
    }
    @keyframes float {
      0%,100% { transform: translateY(0px); }
      50% { transform: translateY(-8px); }
    }
    @keyframes shimmer {
      0% { background-position: -200% center; }
      100% { background-position: 200% center; }
    }
    @keyframes typewriter {
      from { width: 0; }
      to { width: 100%; }
    }
    @keyframes blink { 0%,100% { opacity:1; } 50% { opacity:0; } }

    .fade-in { animation: fadeIn 0.4s ease forwards; }
    .float-anim { animation: float 4s ease-in-out infinite; }
    .glow-anim { animation: glow 3s ease-in-out infinite; }

    button { cursor: pointer; border: none; outline: none; font-family: inherit; }
    input, textarea, select { font-family: inherit; outline: none; }
    a { text-decoration: none; color: inherit; }

    .grid-bg {
      background-image:
        linear-gradient(rgba(0,212,255,0.03) 1px, transparent 1px),
        linear-gradient(90deg, rgba(0,212,255,0.03) 1px, transparent 1px);
      background-size: 40px 40px;
    }

    .shimmer-text {
      background: linear-gradient(90deg, ${COLORS.text} 0%, ${COLORS.accent} 50%, ${COLORS.text} 100%);
      background-size: 200% auto;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      animation: shimmer 3s linear infinite;
    }

    .card-hover {
      transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
    }
    .card-hover:hover {
      transform: translateY(-2px);
      border-color: ${COLORS.accent} !important;
      box-shadow: 0 8px 32px ${COLORS.accentGlow};
    }

    .btn-primary {
      background: linear-gradient(135deg, ${COLORS.accent}, #0095B3);
      color: #000;
      font-family: 'Syne', sans-serif;
      font-weight: 700;
      font-size: 14px;
      padding: 12px 28px;
      border-radius: 6px;
      transition: all 0.2s ease;
      letter-spacing: 0.5px;
      position: relative;
      overflow: hidden;
    }
    .btn-primary::after {
      content: '';
      position: absolute;
      inset: 0;
      background: rgba(255,255,255,0);
      transition: background 0.2s ease;
    }
    .btn-primary:hover::after { background: rgba(255,255,255,0.1); }
    .btn-primary:active { transform: scale(0.98); }

    .btn-outline {
      background: transparent;
      color: ${COLORS.accent};
      border: 1px solid ${COLORS.accent};
      font-family: 'Syne', sans-serif;
      font-weight: 600;
      font-size: 14px;
      padding: 11px 28px;
      border-radius: 6px;
      transition: all 0.2s ease;
    }
    .btn-outline:hover { background: ${COLORS.accentGlow}; }

    .tag {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-family: 'Space Mono', monospace;
      font-size: 11px;
      padding: 4px 10px;
      border-radius: 4px;
      border: 1px solid;
      font-weight: 700;
      letter-spacing: 0.5px;
    }

    .input-field {
      width: 100%;
      background: ${COLORS.bg};
      border: 1px solid ${COLORS.border};
      color: ${COLORS.text};
      padding: 12px 16px;
      border-radius: 8px;
      font-size: 14px;
      transition: border-color 0.2s ease;
    }
    .input-field:focus { border-color: ${COLORS.accent}; }
    .input-field::placeholder { color: ${COLORS.textDim}; }

    textarea.input-field { resize: vertical; min-height: 100px; }
  `}</style>
);

// ─── ICONS ────────────────────────────────────────────────────────────────────
const Icon = ({ name, size = 16, color = "currentColor" }) => {
  const icons = {
    briefcase: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/></svg>,
    shop: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>,
    video: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>,
    mail: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>,
    zap: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>,
    dashboard: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>,
    user: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
    dollar: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>,
    trending: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>,
    check: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>,
    star: <svg width={size} height={size} viewBox="0 0 24 24" fill={color} stroke={color} strokeWidth="1"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
    arrow: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>,
    copy: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>,
    download: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>,
    history: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 102.13-9.36L1 10"/></svg>,
    settings: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>,
    logout: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
    menu: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>,
    x: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    crown: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5"><path d="M2 17l2-10 5 6 3-8 3 8 5-6 2 10H2z"/></svg>,
    globe: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg>,
    users: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>,
    bell: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>,
    share: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>,
    robot: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5"><rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="3"/><line x1="12" y1="8" x2="12" y2="11"/><line x1="8" y1="15" x2="8" y2="17"/><line x1="16" y1="15" x2="16" y2="17"/><circle cx="9" cy="14" r="1" fill={color}/><circle cx="15" cy="14" r="1" fill={color}/></svg>,
  };
  return icons[name] || null;
};

// ─── AGENTS CONFIG ─────────────────────────────────────────────────────────────
const AGENTS = [
  {
    id: "freelance", icon: "briefcase", name: "Freelance Agent",
    color: COLORS.accent, glow: COLORS.accentGlow,
    badge: "FIVERR / UPWORK",
    desc: "Generate winning gig proposals, client messages & service descriptions that convert.",
    fields: [
      { key: "skill", label: "Your Skill/Service", placeholder: "e.g. React development, Logo design, SEO writing...", type: "text" },
      { key: "platform", label: "Platform", placeholder: "Fiverr or Upwork", type: "text" },
      { key: "experience", label: "Experience Level", placeholder: "e.g. 3 years building React apps", type: "text" },
      { key: "target", label: "Target Client", placeholder: "e.g. SaaS startups, E-commerce brands", type: "text" },
    ],
    systemPrompt: (data) => `You are an expert freelance consultant who writes high-converting Fiverr/Upwork gig descriptions. Create a complete freelance package for:
Skill: ${data.skill}
Platform: ${data.platform}
Experience: ${data.experience}
Target: ${data.target}

Generate:
1. **GIG TITLE** (catchy, keyword-rich, max 80 chars)
2. **GIG DESCRIPTION** (300 words, benefits-focused, include keywords)
3. **3 PRICING PACKAGES** (Basic/Standard/Premium with deliverables)
4. **PROPOSAL TEMPLATE** (for sending bids, 150 words, highly personalized opener)
5. **5 PROFILE TAGS/KEYWORDS**

Format with clear headers. Be specific, persuasive, and professional.`,
  },
  {
    id: "ecommerce", icon: "shop", name: "E-commerce Agent",
    color: COLORS.gold, glow: COLORS.goldGlow,
    badge: "DROPSHIP / AMAZON",
    desc: "Find trending products, generate descriptions, and write high-converting ad copy.",
    fields: [
      { key: "niche", label: "Product Niche", placeholder: "e.g. Home fitness, Pet accessories, Kitchen gadgets...", type: "text" },
      { key: "product", label: "Product Name/Type", placeholder: "e.g. Resistance bands set", type: "text" },
      { key: "audience", label: "Target Audience", placeholder: "e.g. Busy moms aged 25-40", type: "text" },
      { key: "platform", label: "Selling Platform", placeholder: "Amazon, Shopify, Etsy...", type: "text" },
    ],
    systemPrompt: (data) => `You are an e-commerce expert and conversion copywriter. Create a complete product launch package for:
Niche: ${data.niche}
Product: ${data.product}
Audience: ${data.audience}
Platform: ${data.platform}

Generate:
1. **PRODUCT TITLE** (SEO-optimized, platform-specific)
2. **PRODUCT DESCRIPTION** (400 words, storytelling + features + benefits)
3. **BULLET POINTS** (5 key selling points, benefit-first)
4. **FACEBOOK AD COPY** (hook + body + CTA, 3 variations)
5. **EMAIL SEQUENCE** (3-part: launch, follow-up, last chance)
6. **PRICING STRATEGY** (cost, markup, competitive positioning)

Be specific, persuasive, and conversion-focused.`,
  },
  {
    id: "content", icon: "video", name: "Content Creator Agent",
    color: COLORS.green, glow: "rgba(0,255,148,0.15)",
    badge: "TIKTOK / YOUTUBE",
    desc: "Viral content ideas, full scripts, and hashtag strategies for any platform.",
    fields: [
      { key: "niche", label: "Content Niche", placeholder: "e.g. Personal finance, Tech reviews, Fitness...", type: "text" },
      { key: "platform", label: "Platform", placeholder: "TikTok, YouTube, Instagram...", type: "text" },
      { key: "style", label: "Content Style", placeholder: "e.g. Educational, Entertainment, Motivational", type: "text" },
      { key: "goal", label: "Creator Goal", placeholder: "e.g. Brand deals, Course sales, Affiliate income", type: "text" },
    ],
    systemPrompt: (data) => `You are a viral content strategist with 10M+ views experience. Create a complete content package for:
Niche: ${data.niche}
Platform: ${data.platform}
Style: ${data.style}
Monetization Goal: ${data.goal}

Generate:
1. **CONTENT CALENDAR** (7 video ideas with titles for next week)
2. **FULL SCRIPT** (for the best idea — hook, body, CTA, 500 words)
3. **HOOK FORMULAS** (5 different opening lines that stop the scroll)
4. **HASHTAG STRATEGY** (30 hashtags, categorized: niche, broad, trending)
5. **MONETIZATION ROADMAP** (how to reach $1K/month in 90 days)
6. **THUMBNAIL CONCEPT** (describe visual elements, text overlay, emotions)

Be creative, specific, and platform-native.`,
  },
  {
    id: "marketing", icon: "mail", name: "Marketing Agent",
    color: "#FF6B6B", glow: "rgba(255,107,107,0.15)",
    badge: "EMAIL / COPY",
    desc: "Email campaigns, landing page copy, and lead generation scripts that sell.",
    fields: [
      { key: "business", label: "Business/Product", placeholder: "e.g. Online coaching program, SaaS tool", type: "text" },
      { key: "audience", label: "Target Audience", placeholder: "e.g. Entrepreneurs aged 30-50 earning $50K+", type: "text" },
      { key: "offer", label: "Core Offer/CTA", placeholder: "e.g. Free 30-min strategy call, $97 course", type: "text" },
      { key: "pain", label: "Main Pain Point", placeholder: "e.g. Not enough clients, low website traffic", type: "text" },
    ],
    systemPrompt: (data) => `You are a world-class direct response copywriter (think Gary Halbert meets Russell Brunson). Create a full marketing campaign for:
Business: ${data.business}
Audience: ${data.audience}
Offer: ${data.offer}
Pain Point: ${data.pain}

Generate:
1. **LANDING PAGE HEADLINE** (5 variations, A/B testable)
2. **HERO SECTION COPY** (headline, subheadline, bullet points, CTA)
3. **EMAIL SEQUENCE** (5-email nurture campaign: welcome, value, case study, offer, urgency)
4. **LEAD MAGNET IDEA** (irresistible freebie concept + title)
5. **COLD OUTREACH SCRIPT** (LinkedIn/email, 150 words, pattern-interrupt opener)
6. **OBJECTION HANDLERS** (top 5 objections + responses)

Use psychological triggers: scarcity, social proof, authority, reciprocity. Be specific and punchy.`,
  },
  {
    id: "automation", icon: "zap", name: "Automation Agent",
    color: "#A78BFA", glow: "rgba(167,139,250,0.15)",
    badge: "ZAPIER / MAKE",
    desc: "Build passive income systems using automation tools, APIs, and AI workflows.",
    fields: [
      { key: "business", label: "Business Type", placeholder: "e.g. Freelance agency, Online store, Coaching", type: "text" },
      { key: "bottleneck", label: "Biggest Bottleneck", placeholder: "e.g. Client onboarding, Lead follow-up, Content posting", type: "text" },
      { key: "tools", label: "Current Tools", placeholder: "e.g. Gmail, Notion, Stripe, Calendly", type: "text" },
      { key: "goal", label: "Automation Goal", placeholder: "e.g. Save 20hrs/week, Scale to 10 clients", type: "text" },
    ],
    systemPrompt: (data) => `You are an automation and systems expert who helps entrepreneurs build passive income machines. Create an automation blueprint for:
Business: ${data.business}
Bottleneck: ${data.bottleneck}
Current Tools: ${data.tools}
Goal: ${data.goal}

Generate:
1. **AUTOMATION AUDIT** (identify 5 biggest time-wasters to automate)
2. **ZAPIER WORKFLOWS** (3 specific Zap sequences with triggers/actions/filters)
3. **AI AGENT STACK** (which AI tools to combine for maximum leverage)
4. **PASSIVE INCOME SYSTEM** (step-by-step blueprint to earn while you sleep)
5. **TECH STACK RECOMMENDATION** (exact tools, costs, ROI calculation)
6. **30-DAY IMPLEMENTATION PLAN** (week-by-week automation roadmap)

Be specific with tool names, API connections, and dollar amounts.`,
  },
];

// ─── PLANS ────────────────────────────────────────────────────────────────────
const PLANS = [
  {
    name: "Free", price: 0, color: COLORS.textMid,
    features: ["5 AI generations/month", "3 Agent types", "Basic history (7 days)", "Community support"],
    limit: 5,
  },
  {
    name: "Pro", price: 29, color: COLORS.accent, popular: true,
    features: ["100 AI generations/month", "All 5 Agents", "Full history & export", "Priority support", "Affiliate program"],
    limit: 100,
  },
  {
    name: "Premium", price: 79, color: COLORS.gold,
    features: ["Unlimited generations", "All 5 Agents", "Custom agent builder", "API access", "White-label rights", "1-on-1 strategy call"],
    limit: Infinity,
  },
];

// ─── TESTIMONIALS ─────────────────────────────────────────────────────────────
const TESTIMONIALS = [
  { name: "Marcus T.", role: "Freelance Developer", avatar: "MT", income: "$8,400/mo", text: "The Freelance Agent wrote my Upwork profile and first 10 proposals. Within 3 weeks I had 6 long-term clients. This is insane ROI.", stars: 5, badge: "VERIFIED PRO" },
  { name: "Sarah K.", role: "E-commerce Founder", avatar: "SK", income: "$23K/mo", text: "Found 3 winning products using the E-commerce Agent. The ad copy it generates converts at 4.2% ROAS consistently. Paid for itself in day 1.", stars: 5, badge: "PREMIUM USER" },
  { name: "James R.", role: "Content Creator", avatar: "JR", income: "847K followers", text: "Went from 2K to 847K TikTok followers in 4 months using the Content Agent's viral frameworks. Brand deals are rolling in now.", stars: 5, badge: "CREATOR" },
  { name: "Priya M.", role: "Marketing Consultant", avatar: "PM", income: "$15K/month", text: "The Marketing Agent writes better email sequences than I do after 8 years in the industry. My clients' open rates jumped from 18% to 41%.", stars: 5, badge: "VERIFIED PRO" },
];

// ─── STATS ────────────────────────────────────────────────────────────────────
const PLATFORM_STATS = [
  { label: "Active Users", value: "12,847" },
  { label: "AI Generations", value: "2.4M+" },
  { label: "Avg Monthly Earnings", value: "$4,200" },
  { label: "Success Rate", value: "94%" },
];

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENTS
// ─────────────────────────────────────────────────────────────────────────────

// ─── LOADER ───────────────────────────────────────────────────────────────────
const Loader = ({ size = 20, color = COLORS.accent }) => (
  <div style={{
    width: size, height: size,
    border: `2px solid ${color}30`,
    borderTop: `2px solid ${color}`,
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
    display: "inline-block",
  }} />
);

// ─── BADGE ────────────────────────────────────────────────────────────────────
const Badge = ({ children, color = COLORS.accent }) => (
  <span className="tag" style={{ color, borderColor: `${color}40`, background: `${color}10` }}>
    {children}
  </span>
);

// ─── TOAST ────────────────────────────────────────────────────────────────────
const Toast = ({ msg, type = "success", onClose }) => (
  <div className="fade-in" style={{
    position: "fixed", bottom: 24, right: 24, zIndex: 9999,
    background: COLORS.surfaceHigh,
    border: `1px solid ${type === "success" ? COLORS.green : COLORS.red}40`,
    borderRadius: 8, padding: "12px 20px",
    display: "flex", alignItems: "center", gap: 10,
    boxShadow: `0 8px 32px rgba(0,0,0,0.4)`,
    maxWidth: 340,
  }}>
    <div style={{ width: 8, height: 8, borderRadius: "50%", background: type === "success" ? COLORS.green : COLORS.red, flexShrink: 0 }} />
    <span style={{ fontSize: 13, color: COLORS.text }}>{msg}</span>
    <button onClick={onClose} style={{ background: "none", color: COLORS.textDim, marginLeft: "auto", padding: 4 }}>
      <Icon name="x" size={14} />
    </button>
  </div>
);

// ─── LANDING PAGE ─────────────────────────────────────────────────────────────
const LandingPage = ({ onEnter }) => {
  const [typed, setTyped] = useState("");
  const phrases = ["Make Money Online.", "Build AI Income Streams.", "Automate Your Hustle.", "Scale to $10K/Month."];
  const phraseIdx = useRef(0);
  const charIdx = useRef(0);
  const deleting = useRef(false);

  useEffect(() => {
    const timer = setInterval(() => {
      const current = phrases[phraseIdx.current];
      if (!deleting.current) {
        setTyped(current.slice(0, charIdx.current + 1));
        charIdx.current++;
        if (charIdx.current === current.length) { deleting.current = true; }
      } else {
        setTyped(current.slice(0, charIdx.current - 1));
        charIdx.current--;
        if (charIdx.current === 0) {
          deleting.current = false;
          phraseIdx.current = (phraseIdx.current + 1) % phrases.length;
        }
      }
    }, 80);
    return () => clearInterval(timer);
  }, []);

  return (
    <div style={{ minHeight: "100vh", overflowX: "hidden" }}>
      {/* NAV */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 48px", height: 64,
        background: `${COLORS.bg}CC`, backdropFilter: "blur(12px)",
        borderBottom: `1px solid ${COLORS.border}`,
      }}>
        <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 20, color: COLORS.text }}>
          <span style={{ color: COLORS.accent }}>AI</span>HustleHub
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn-outline" onClick={() => onEnter("login")}>Login</button>
          <button className="btn-primary" onClick={() => onEnter("register")}>Get Started Free</button>
        </div>
      </nav>

      {/* HERO */}
      <section className="grid-bg" style={{
        minHeight: "100vh", display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", textAlign: "center",
        padding: "120px 24px 80px",
        position: "relative", overflow: "hidden",
      }}>
        {/* glow orbs */}
        <div style={{ position: "absolute", top: "20%", left: "10%", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, rgba(0,212,255,0.08) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: "20%", right: "10%", width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,184,0,0.06) 0%, transparent 70%)", pointerEvents: "none" }} />

        <Badge>🤖 5 AI AGENTS · LIVE NOW</Badge>
        <h1 style={{
          fontFamily: "'Syne', sans-serif", fontWeight: 800,
          fontSize: "clamp(40px, 7vw, 88px)",
          lineHeight: 1.05, marginTop: 24, marginBottom: 16,
          maxWidth: 900,
        }}>
          Use AI Agents to<br />
          <span style={{ color: COLORS.accent }}>{typed}</span>
          <span style={{ animation: "blink 1s infinite", color: COLORS.accent }}>|</span>
        </h1>
        <p style={{ fontSize: "clamp(16px, 2vw, 20px)", color: COLORS.textMid, maxWidth: 600, lineHeight: 1.7, marginBottom: 40 }}>
          Deploy specialized AI agents that generate freelance proposals, product listings, viral content, marketing campaigns, and automation blueprints—on demand.
        </p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center", marginBottom: 60 }}>
          <button className="btn-primary" style={{ fontSize: 16, padding: "16px 40px" }} onClick={() => onEnter("register")}>
            Start Free — No Credit Card
          </button>
          <button className="btn-outline" style={{ fontSize: 16, padding: "16px 40px" }} onClick={() => onEnter("login")}>
            See Demo
          </button>
        </div>

        {/* Stats Bar */}
        <div style={{
          display: "flex", gap: 48, flexWrap: "wrap", justifyContent: "center",
          padding: "24px 48px",
          background: COLORS.surface,
          border: `1px solid ${COLORS.border}`,
          borderRadius: 12,
        }}>
          {PLATFORM_STATS.map((s, i) => (
            <div key={i} style={{ textAlign: "center" }}>
              <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 28, color: COLORS.accent }}>{s.value}</div>
              <div style={{ fontSize: 12, color: COLORS.textMid, textTransform: "uppercase", letterSpacing: 1 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* AGENTS SECTION */}
      <section style={{ padding: "100px 48px", maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 64 }}>
          <Badge>THE AGENTS</Badge>
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: "clamp(32px, 5vw, 56px)", marginTop: 16 }}>
            5 Specialized AI Agents
          </h2>
          <p style={{ color: COLORS.textMid, fontSize: 18, marginTop: 12, maxWidth: 500, margin: "12px auto 0" }}>
            Each agent is trained for a specific income stream. Deploy them all.
          </p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 20 }}>
          {AGENTS.map((agent) => (
            <div key={agent.id} className="card-hover" style={{
              background: COLORS.surface, border: `1px solid ${COLORS.border}`,
              borderRadius: 12, padding: 28,
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
                <div style={{ width: 44, height: 44, borderRadius: 10, background: `${agent.color}15`, display: "flex", alignItems: "center", justifyContent: "center", border: `1px solid ${agent.color}30` }}>
                  <Icon name={agent.icon} size={20} color={agent.color} />
                </div>
                <div>
                  <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16 }}>{agent.name}</div>
                  <Badge color={agent.color}>{agent.badge}</Badge>
                </div>
              </div>
              <p style={{ color: COLORS.textMid, fontSize: 14, lineHeight: 1.6 }}>{agent.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section style={{ padding: "80px 48px", background: COLORS.surface, borderTop: `1px solid ${COLORS.border}`, borderBottom: `1px solid ${COLORS.border}` }}>
        <div style={{ maxWidth: 1000, margin: "0 auto", textAlign: "center" }}>
          <Badge>HOW IT WORKS</Badge>
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: "clamp(28px, 4vw, 48px)", margin: "16px 0 48px" }}>
            From Zero to Income in 3 Steps
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 32 }}>
            {[
              { step: "01", title: "Choose Your Agent", desc: "Pick the income stream that matches your skills or goals. Freelancing, e-commerce, content, marketing, or automation." },
              { step: "02", title: "Input Your Details", desc: "Tell the agent about your niche, audience, and goals. The more specific, the better the output." },
              { step: "03", title: "Deploy & Earn", desc: "Get fully written copy, proposals, scripts, and strategies. Deploy them immediately and start generating income." },
            ].map((s) => (
              <div key={s.step} style={{ textAlign: "left" }}>
                <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 48, fontWeight: 700, color: COLORS.accent, opacity: 0.3, lineHeight: 1 }}>{s.step}</div>
                <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 20, margin: "8px 0" }}>{s.title}</div>
                <p style={{ color: COLORS.textMid, fontSize: 14, lineHeight: 1.7 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section style={{ padding: "100px 48px", maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 56 }}>
          <Badge>SUCCESS STORIES</Badge>
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: "clamp(28px, 4vw, 48px)", marginTop: 16 }}>
            Real Results From Real Users
          </h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20 }}>
          {TESTIMONIALS.map((t, i) => (
            <div key={i} style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 24 }}>
              <div style={{ display: "flex", gap: 4, marginBottom: 16 }}>
                {[...Array(t.stars)].map((_, j) => <Icon key={j} name="star" size={14} color={COLORS.gold} />)}
              </div>
              <p style={{ color: COLORS.text, fontSize: 14, lineHeight: 1.7, marginBottom: 20, fontStyle: "italic" }}>"{t.text}"</p>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 40, height: 40, borderRadius: "50%", background: COLORS.accentGlow, border: `1px solid ${COLORS.accent}40`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 13, color: COLORS.accent }}>
                  {t.avatar}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{t.name}</div>
                  <div style={{ fontSize: 12, color: COLORS.textMid }}>{t.role}</div>
                </div>
                <div style={{ marginLeft: "auto", textAlign: "right" }}>
                  <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 14, color: COLORS.green }}>{t.income}</div>
                  <div style={{ fontSize: 10, color: COLORS.textDim }}>{t.badge}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* PRICING */}
      <section style={{ padding: "80px 48px", background: COLORS.surface, borderTop: `1px solid ${COLORS.border}` }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 56 }}>
            <Badge>PRICING</Badge>
            <h2 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: "clamp(28px, 4vw, 48px)", marginTop: 16 }}>
              Start Free. Scale When Ready.
            </h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 20 }}>
            {PLANS.map((plan) => (
              <div key={plan.name} style={{
                background: COLORS.bg,
                border: `1px solid ${plan.popular ? COLORS.accent : COLORS.border}`,
                borderRadius: 12, padding: 28,
                position: "relative",
                boxShadow: plan.popular ? `0 0 32px ${COLORS.accentGlow}` : "none",
              }}>
                {plan.popular && (
                  <div style={{ position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)", background: COLORS.accent, color: "#000", fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 11, padding: "4px 16px", borderRadius: 20, whiteSpace: "nowrap" }}>
                    MOST POPULAR
                  </div>
                )}
                <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 20, color: plan.color, marginBottom: 8 }}>{plan.name}</div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 4, marginBottom: 24 }}>
                  <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 40 }}>${plan.price}</span>
                  <span style={{ color: COLORS.textMid, fontSize: 14 }}>/month</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
                  {plan.features.map((f, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, color: COLORS.textMid }}>
                      <Icon name="check" size={14} color={plan.color} />
                      {f}
                    </div>
                  ))}
                </div>
                <button className={plan.popular ? "btn-primary" : "btn-outline"} style={{ width: "100%" }} onClick={() => onEnter("register")}>
                  Get Started
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: "100px 48px", textAlign: "center" }}>
        <div style={{ maxWidth: 700, margin: "0 auto" }}>
          <h2 className="shimmer-text" style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: "clamp(36px, 6vw, 72px)", lineHeight: 1.1, marginBottom: 24 }}>
            Your AI Income Machine Awaits
          </h2>
          <p style={{ color: COLORS.textMid, fontSize: 18, marginBottom: 40 }}>
            Join 12,847 entrepreneurs already using AI agents to generate real income online.
          </p>
          <button className="btn-primary" style={{ fontSize: 18, padding: "18px 56px" }} onClick={() => onEnter("register")}>
            Start Earning Today — Free
          </button>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ borderTop: `1px solid ${COLORS.border}`, padding: "32px 48px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
        <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, color: COLORS.textMid }}>
          <span style={{ color: COLORS.accent }}>AI</span>HustleHub © 2024
        </div>
        <div style={{ display: "flex", gap: 24, color: COLORS.textDim, fontSize: 13 }}>
          <a href="#" style={{ color: COLORS.textDim }}>Privacy</a>
          <a href="#" style={{ color: COLORS.textDim }}>Terms</a>
          <a href="#" style={{ color: COLORS.textDim }}>Affiliate</a>
        </div>
      </footer>
    </div>
  );
};

// ─── AUTH PAGES ───────────────────────────────────────────────────────────────
const AuthPage = ({ mode, onAuth, onSwitch }) => {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = () => {
    if (!form.email || !form.password) { setError("Please fill all fields"); return; }
    if (mode === "register" && !form.name) { setError("Name is required"); return; }
    setLoading(true); setError("");
    setTimeout(() => {
      const user = {
        id: "usr_" + Date.now(),
        name: form.name || form.email.split("@")[0],
        email: form.email,
        plan: "free",
        role: form.email === "admin@test.com" ? "admin" : "user",
        earnings: 2840,
        tasksCompleted: 47,
        activeAgents: 3,
        usage: 3,
        referrals: 2,
        joinDate: new Date().toLocaleDateString(),
      };
      setLoading(false);
      onAuth(user);
    }, 1200);
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      padding: 24, position: "relative",
    }} className="grid-bg">
      <div style={{ position: "absolute", top: "30%", left: "20%", width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle, rgba(0,212,255,0.05) 0%, transparent 70%)" }} />

      <div className="fade-in" style={{
        background: COLORS.surface, border: `1px solid ${COLORS.border}`,
        borderRadius: 16, padding: 48, width: "100%", maxWidth: 420,
        boxShadow: `0 32px 64px rgba(0,0,0,0.4)`,
      }}>
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 22, marginBottom: 8 }}>
            <span style={{ color: COLORS.accent }}>AI</span>HustleHub
          </div>
          <h1 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 26 }}>
            {mode === "login" ? "Welcome back" : "Start earning today"}
          </h1>
          <p style={{ color: COLORS.textMid, fontSize: 14, marginTop: 6 }}>
            {mode === "login" ? "Sign in to your account" : "Create your free account"}
          </p>
        </div>

        {mode === "register" && (
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", fontSize: 13, color: COLORS.textMid, marginBottom: 6 }}>Full Name</label>
            <input className="input-field" type="text" placeholder="John Smith" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          </div>
        )}
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", fontSize: 13, color: COLORS.textMid, marginBottom: 6 }}>Email</label>
          <input className="input-field" type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
        </div>
        <div style={{ marginBottom: 24 }}>
          <label style={{ display: "block", fontSize: 13, color: COLORS.textMid, marginBottom: 6 }}>Password</label>
          <input className="input-field" type="password" placeholder="••••••••" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
        </div>

        {error && <div style={{ color: COLORS.red, fontSize: 13, marginBottom: 16, padding: "10px 14px", background: `${COLORS.red}10`, borderRadius: 6, border: `1px solid ${COLORS.red}30` }}>{error}</div>}

        <button className="btn-primary" style={{ width: "100%", padding: 14, fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }} onClick={handleSubmit} disabled={loading}>
          {loading ? <Loader size={16} color="#000" /> : (mode === "login" ? "Sign In" : "Create Free Account")}
        </button>

        <div style={{ textAlign: "center", marginTop: 20, fontSize: 14, color: COLORS.textMid }}>
          {mode === "login" ? "Don't have an account? " : "Already have an account? "}
          <button onClick={onSwitch} style={{ background: "none", color: COLORS.accent, fontWeight: 600, fontSize: 14 }}>
            {mode === "login" ? "Sign up free" : "Sign in"}
          </button>
        </div>
        {mode === "login" && (
          <div style={{ marginTop: 16, padding: "12px", background: COLORS.bg, borderRadius: 8, border: `1px solid ${COLORS.border}`, fontSize: 12, color: COLORS.textMid, textAlign: "center" }}>
            💡 Try any email/password · Use <span style={{ color: COLORS.accent }}>admin@test.com</span> for admin access
          </div>
        )}
      </div>
    </div>
  );
};

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────
const Sidebar = ({ user, page, setPage, onLogout, collapsed, setCollapsed }) => {
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: "dashboard" },
    ...AGENTS.map(a => ({ id: a.id, label: a.name.replace(" Agent", ""), icon: a.icon, color: a.color })),
    { id: "history", label: "History", icon: "history" },
    { id: "pricing", label: "Upgrade", icon: "crown" },
    { id: "affiliate", label: "Affiliate", icon: "share" },
    ...(user.role === "admin" ? [{ id: "admin", label: "Admin Panel", icon: "settings", color: COLORS.gold }] : []),
  ];

  return (
    <aside style={{
      width: collapsed ? 64 : 240,
      background: COLORS.surface,
      borderRight: `1px solid ${COLORS.border}`,
      display: "flex", flexDirection: "column",
      transition: "width 0.25s ease",
      flexShrink: 0,
      position: "relative", zIndex: 10,
      height: "100vh",
      overflow: "hidden",
    }}>
      {/* Header */}
      <div style={{ padding: collapsed ? "16px 12px" : "16px 20px", borderBottom: `1px solid ${COLORS.border}`, display: "flex", alignItems: "center", justifyContent: "space-between", height: 64, flexShrink: 0 }}>
        {!collapsed && (
          <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 18 }}>
            <span style={{ color: COLORS.accent }}>AI</span>Hustle
          </span>
        )}
        <button onClick={() => setCollapsed(!collapsed)} style={{ background: "none", color: COLORS.textMid, padding: 4, display: "flex" }}>
          <Icon name={collapsed ? "menu" : "x"} size={18} />
        </button>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, overflowY: "auto", padding: "12px 8px" }}>
        {navItems.map((item) => {
          const active = page === item.id;
          return (
            <button key={item.id} onClick={() => setPage(item.id)} style={{
              width: "100%", display: "flex", alignItems: "center", gap: 12,
              padding: collapsed ? "10px 16px" : "10px 14px",
              borderRadius: 8, marginBottom: 2,
              background: active ? (item.color ? `${item.color}15` : COLORS.accentGlow) : "transparent",
              border: `1px solid ${active ? (item.color || COLORS.accent) + "40" : "transparent"}`,
              color: active ? (item.color || COLORS.accent) : COLORS.textMid,
              fontSize: 13, fontWeight: active ? 600 : 400,
              transition: "all 0.15s ease",
              whiteSpace: "nowrap",
              justifyContent: collapsed ? "center" : "flex-start",
            }}
              title={collapsed ? item.label : ""}
            >
              <Icon name={item.icon} size={16} color={active ? (item.color || COLORS.accent) : COLORS.textMid} />
              {!collapsed && item.label}
            </button>
          );
        })}
      </nav>

      {/* User */}
      <div style={{ borderTop: `1px solid ${COLORS.border}`, padding: collapsed ? "12px 8px" : "12px 16px", flexShrink: 0 }}>
        {!collapsed && (
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <div style={{ width: 34, height: 34, borderRadius: "50%", background: COLORS.accentGlow, border: `1px solid ${COLORS.accent}40`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: COLORS.accent, flexShrink: 0 }}>
              {user.name?.[0]?.toUpperCase()}
            </div>
            <div style={{ overflow: "hidden" }}>
              <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user.name}</div>
              <div style={{ fontSize: 11, color: COLORS.textDim, textTransform: "uppercase" }}>{user.plan} plan</div>
            </div>
          </div>
        )}
        <button onClick={onLogout} style={{
          width: "100%", display: "flex", alignItems: "center", gap: 8, justifyContent: collapsed ? "center" : "flex-start",
          padding: "8px 10px", borderRadius: 6, background: "none", color: COLORS.textMid, fontSize: 13,
          transition: "color 0.15s ease",
        }}
          onMouseOver={e => e.currentTarget.style.color = COLORS.red}
          onMouseOut={e => e.currentTarget.style.color = COLORS.textMid}
        >
          <Icon name="logout" size={16} />
          {!collapsed && "Log out"}
        </button>
      </div>
    </aside>
  );
};

// ─── TOP BAR ──────────────────────────────────────────────────────────────────
const TopBar = ({ user, pageTitle }) => {
  const planColors = { free: COLORS.textMid, pro: COLORS.accent, premium: COLORS.gold };
  return (
    <div style={{
      height: 64, borderBottom: `1px solid ${COLORS.border}`,
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "0 28px", flexShrink: 0, background: COLORS.surface,
    }}>
      <h2 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 18 }}>{pageTitle}</h2>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: COLORS.green, animation: "pulse 2s infinite" }} />
          <span style={{ fontSize: 12, color: COLORS.green, fontFamily: "'Space Mono', monospace" }}>LIVE</span>
        </div>
        <Badge color={planColors[user.plan] || COLORS.textMid}>{user.plan.toUpperCase()} PLAN</Badge>
        <div style={{ position: "relative" }}>
          <button style={{ background: "none", color: COLORS.textMid, padding: 4, display: "flex" }}>
            <Icon name="bell" size={18} />
          </button>
          <div style={{ position: "absolute", top: 2, right: 2, width: 6, height: 6, borderRadius: "50%", background: COLORS.red }} />
        </div>
      </div>
    </div>
  );
};

// ─── STAT CARD ────────────────────────────────────────────────────────────────
const StatCard = ({ label, value, icon, color, sub }) => (
  <div style={{
    background: COLORS.surface, border: `1px solid ${COLORS.border}`,
    borderRadius: 12, padding: 24,
  }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
      <div style={{ fontSize: 13, color: COLORS.textMid }}>{label}</div>
      <div style={{ width: 36, height: 36, borderRadius: 8, background: `${color}15`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon name={icon} size={16} color={color} />
      </div>
    </div>
    <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 32, color, lineHeight: 1 }}>{value}</div>
    {sub && <div style={{ fontSize: 12, color: COLORS.textDim, marginTop: 6 }}>{sub}</div>}
  </div>
);

// ─── DASHBOARD PAGE ───────────────────────────────────────────────────────────
const DashboardPage = ({ user, history, setPage }) => {
  const usagePercent = Math.round((user.usage / (user.plan === "free" ? 5 : user.plan === "pro" ? 100 : 999)) * 100);

  return (
    <div className="fade-in" style={{ padding: 28, maxWidth: 1100, margin: "0 auto" }}>
      {/* Welcome */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 28, marginBottom: 4 }}>
          Welcome back, {user.name.split(" ")[0]} 👋
        </h1>
        <p style={{ color: COLORS.textMid, fontSize: 14 }}>Your AI income machine is ready. Pick an agent to get started.</p>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 28 }}>
        <StatCard label="Total Earnings" value={`$${user.earnings.toLocaleString()}`} icon="dollar" color={COLORS.green} sub="+12% this month" />
        <StatCard label="Tasks Completed" value={user.tasksCompleted} icon="check" color={COLORS.accent} sub="All agents combined" />
        <StatCard label="Active Agents" value={user.activeAgents} icon="robot" color={COLORS.gold} sub={`of 5 available`} />
        <StatCard label="Referral Earnings" value={`$${user.referrals * 50}`} icon="share" color="#A78BFA" sub={`${user.referrals} referrals`} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20 }}>
        {/* Agents Grid */}
        <div>
          <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16, marginBottom: 16 }}>Quick Launch</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {AGENTS.map(agent => (
              <button key={agent.id} onClick={() => setPage(agent.id)} style={{
                background: COLORS.bg, border: `1px solid ${COLORS.border}`,
                borderRadius: 10, padding: "16px 18px", textAlign: "left", cursor: "pointer",
                transition: "all 0.2s ease", display: "flex", alignItems: "center", gap: 12,
              }}
                onMouseOver={e => { e.currentTarget.style.borderColor = agent.color; e.currentTarget.style.boxShadow = `0 4px 20px ${agent.glow}`; }}
                onMouseOut={e => { e.currentTarget.style.borderColor = COLORS.border; e.currentTarget.style.boxShadow = "none"; }}
              >
                <div style={{ width: 36, height: 36, borderRadius: 8, background: `${agent.color}15`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Icon name={agent.icon} size={16} color={agent.color} />
                </div>
                <div>
                  <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 600, fontSize: 13, color: COLORS.text }}>{agent.name}</div>
                  <div style={{ fontSize: 11, color: COLORS.textDim }}>{agent.badge}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right column */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Usage */}
          <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
              <span style={{ fontSize: 13, color: COLORS.textMid }}>Monthly Usage</span>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{user.usage}/{user.plan === "premium" ? "∞" : user.plan === "pro" ? 100 : 5}</span>
            </div>
            <div style={{ background: COLORS.border, borderRadius: 4, height: 6, marginBottom: 10 }}>
              <div style={{ width: `${Math.min(usagePercent, 100)}%`, height: "100%", borderRadius: 4, background: usagePercent > 80 ? COLORS.red : COLORS.accent, transition: "width 0.5s ease" }} />
            </div>
            {user.plan === "free" && (
              <button className="btn-primary" style={{ width: "100%", padding: 10, fontSize: 13 }} onClick={() => setPage("pricing")}>
                Upgrade for More
              </button>
            )}
          </div>

          {/* Recent Activity */}
          <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 20, flex: 1 }}>
            <h4 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 14, marginBottom: 14 }}>Recent Activity</h4>
            {history.length === 0 ? (
              <div style={{ color: COLORS.textDim, fontSize: 13, textAlign: "center", padding: "20px 0" }}>
                No activity yet. Run your first agent!
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {history.slice(0, 4).map((h, i) => {
                  const agent = AGENTS.find(a => a.id === h.agentId);
                  return (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 28, height: 28, borderRadius: 6, background: `${agent?.color || COLORS.accent}15`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <Icon name={agent?.icon || "robot"} size={12} color={agent?.color || COLORS.accent} />
                      </div>
                      <div style={{ flex: 1, overflow: "hidden" }}>
                        <div style={{ fontSize: 12, fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{agent?.name}</div>
                        <div style={{ fontSize: 11, color: COLORS.textDim }}>{h.date}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── AGENT PAGE ───────────────────────────────────────────────────────────────
const AgentPage = ({ agent, user, onGenerate }) => {
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const planLimit = user.plan === "free" ? 5 : user.plan === "pro" ? 100 : Infinity;
  const remaining = planLimit - user.usage;
  const canGenerate = remaining > 0;

  const generate = async () => {
    if (!canGenerate) { setError("Usage limit reached. Please upgrade your plan."); return; }
    const missing = agent.fields.find(f => !form[f.key]?.trim());
    if (missing) { setError(`Please fill in: ${missing.label}`); return; }
    setError(""); setLoading(true); setResult("");

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: agent.systemPrompt(form) }],
        }),
      });
      const data = await res.json();
      const text = data.content?.map(b => b.text || "").join("") || "No response generated.";
      setResult(text);
      onGenerate(agent.id, form, text);
    } catch (err) {
      setError("Generation failed. Please try again.");
    }
    setLoading(false);
  };

  const copyResult = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fade-in" style={{ padding: 28, maxWidth: 900, margin: "0 auto" }}>
      {/* Agent Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 28, padding: 24, background: COLORS.surface, border: `1px solid ${agent.color}30`, borderRadius: 12, boxShadow: `0 0 40px ${agent.glow}` }}>
        <div style={{ width: 56, height: 56, borderRadius: 14, background: `${agent.color}20`, display: "flex", alignItems: "center", justifyContent: "center", border: `1px solid ${agent.color}40` }} className="float-anim">
          <Icon name={agent.icon} size={26} color={agent.color} />
        </div>
        <div>
          <Badge color={agent.color}>{agent.badge}</Badge>
          <h1 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 24, marginTop: 4 }}>{agent.name}</h1>
          <p style={{ color: COLORS.textMid, fontSize: 14, marginTop: 2 }}>{agent.desc}</p>
        </div>
        <div style={{ marginLeft: "auto", textAlign: "right" }}>
          <div style={{ fontSize: 12, color: COLORS.textDim }}>Remaining</div>
          <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 22, color: remaining <= 1 ? COLORS.red : agent.color }}>
            {remaining === Infinity ? "∞" : remaining}
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: result ? "1fr 1fr" : "1fr", gap: 24 }}>
        {/* Input */}
        <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 24 }}>
          <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16, marginBottom: 20 }}>Configure Your Agent</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {agent.fields.map(field => (
              <div key={field.key}>
                <label style={{ display: "block", fontSize: 12, color: COLORS.textMid, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5, fontFamily: "'Space Mono', monospace" }}>{field.label}</label>
                <input
                  className="input-field"
                  type={field.type || "text"}
                  placeholder={field.placeholder}
                  value={form[field.key] || ""}
                  onChange={e => setForm(f => ({ ...f, [field.key]: e.target.value }))}
                />
              </div>
            ))}
          </div>

          {error && (
            <div style={{ marginTop: 16, color: COLORS.red, fontSize: 13, padding: "10px 14px", background: `${COLORS.red}10`, borderRadius: 6, border: `1px solid ${COLORS.red}30` }}>
              {error}
            </div>
          )}

          <button
            className="btn-primary"
            style={{ width: "100%", marginTop: 20, padding: 14, fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, background: `linear-gradient(135deg, ${agent.color}, ${agent.color}90)` }}
            onClick={generate}
            disabled={loading || !canGenerate}
          >
            {loading ? <><Loader size={16} color="#000" /> Generating...</> : `⚡ Generate with ${agent.name}`}
          </button>

          {!canGenerate && (
            <div style={{ marginTop: 12, fontSize: 12, color: COLORS.textMid, textAlign: "center" }}>
              Upgrade to continue generating →
            </div>
          )}
        </div>

        {/* Output */}
        {(loading || result) && (
          <div className="fade-in" style={{ background: COLORS.surface, border: `1px solid ${agent.color}40`, borderRadius: 12, padding: 24, display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16 }}>AI Output</h3>
              {result && (
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={copyResult} style={{ background: COLORS.bg, border: `1px solid ${COLORS.border}`, borderRadius: 6, padding: "6px 12px", color: copied ? COLORS.green : COLORS.textMid, fontSize: 12, display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
                    <Icon name="copy" size={12} /> {copied ? "Copied!" : "Copy"}
                  </button>
                  <button onClick={() => {
                    const blob = new Blob([result], { type: "text/plain" });
                    const a = document.createElement("a");
                    a.href = URL.createObjectURL(blob);
                    a.download = `${agent.id}-output.txt`;
                    a.click();
                  }} style={{ background: COLORS.bg, border: `1px solid ${COLORS.border}`, borderRadius: 6, padding: "6px 12px", color: COLORS.textMid, fontSize: 12, display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
                    <Icon name="download" size={12} /> Export
                  </button>
                </div>
              )}
            </div>

            {loading ? (
              <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, padding: "48px 0" }}>
                <Loader size={32} color={agent.color} />
                <p style={{ color: COLORS.textMid, fontSize: 14, animation: "pulse 1.5s infinite" }}>AI is crafting your content...</p>
              </div>
            ) : (
              <div style={{
                flex: 1, overflowY: "auto",
                background: COLORS.bg, borderRadius: 8, padding: 16,
                fontSize: 13, lineHeight: 1.8, color: COLORS.text,
                fontFamily: "'Inter', sans-serif",
                whiteSpace: "pre-wrap", wordBreak: "break-word",
                maxHeight: 500, border: `1px solid ${COLORS.border}`,
              }}>
                {result}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// ─── HISTORY PAGE ─────────────────────────────────────────────────────────────
const HistoryPage = ({ history }) => (
  <div className="fade-in" style={{ padding: 28, maxWidth: 900, margin: "0 auto" }}>
    <h2 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 24, marginBottom: 8 }}>Generation History</h2>
    <p style={{ color: COLORS.textMid, fontSize: 14, marginBottom: 28 }}>{history.length} generations saved</p>

    {history.length === 0 ? (
      <div style={{ textAlign: "center", padding: "80px 0", color: COLORS.textDim }}>
        <Icon name="history" size={48} color={COLORS.border} />
        <p style={{ marginTop: 16, fontSize: 16 }}>No history yet. Run your first agent!</p>
      </div>
    ) : (
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {history.map((h, i) => {
          const agent = AGENTS.find(a => a.id === h.agentId);
          return (
            <div key={i} style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, overflow: "hidden" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 20px", borderBottom: `1px solid ${COLORS.border}` }}>
                <div style={{ width: 36, height: 36, borderRadius: 8, background: `${agent?.color || COLORS.accent}15`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon name={agent?.icon || "robot"} size={16} color={agent?.color || COLORS.accent} />
                </div>
                <div>
                  <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 600, fontSize: 14 }}>{agent?.name}</div>
                  <div style={{ fontSize: 12, color: COLORS.textDim }}>{h.date}</div>
                </div>
                <Badge color={agent?.color || COLORS.accent}>{agent?.badge}</Badge>
              </div>
              <div style={{ padding: "12px 20px", fontSize: 13, color: COLORS.textMid, lineHeight: 1.6, whiteSpace: "pre-wrap", maxHeight: 120, overflow: "hidden", position: "relative" }}>
                {h.output.slice(0, 300)}...
              </div>
            </div>
          );
        })}
      </div>
    )}
  </div>
);

// ─── PRICING PAGE ─────────────────────────────────────────────────────────────
const PricingPage = ({ user, onUpgrade }) => (
  <div className="fade-in" style={{ padding: 28, maxWidth: 900, margin: "0 auto" }}>
    <div style={{ textAlign: "center", marginBottom: 40 }}>
      <h2 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 32, marginBottom: 8 }}>Upgrade Your Plan</h2>
      <p style={{ color: COLORS.textMid }}>Current plan: <span style={{ color: COLORS.accent, fontWeight: 600 }}>{user.plan.toUpperCase()}</span></p>
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 20 }}>
      {PLANS.map(plan => {
        const isCurrent = plan.name.toLowerCase() === user.plan;
        return (
          <div key={plan.name} style={{
            background: COLORS.surface,
            border: `1px solid ${plan.popular ? COLORS.accent : COLORS.border}`,
            borderRadius: 12, padding: 28, position: "relative",
            boxShadow: plan.popular ? `0 0 40px ${COLORS.accentGlow}` : "none",
          }}>
            {plan.popular && !isCurrent && (
              <div style={{ position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)", background: COLORS.accent, color: "#000", fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 11, padding: "4px 16px", borderRadius: 20, whiteSpace: "nowrap" }}>
                MOST POPULAR
              </div>
            )}
            {isCurrent && (
              <div style={{ position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)", background: COLORS.green, color: "#000", fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 11, padding: "4px 16px", borderRadius: 20, whiteSpace: "nowrap" }}>
                CURRENT PLAN
              </div>
            )}
            <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 20, color: plan.color, marginBottom: 8 }}>{plan.name}</div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 4, marginBottom: 24 }}>
              <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 40 }}>${plan.price}</span>
              <span style={{ color: COLORS.textMid, fontSize: 14 }}>/month</span>
            </div>
            {plan.features.map((f, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, color: COLORS.textMid, marginBottom: 10 }}>
                <Icon name="check" size={14} color={plan.color} /> {f}
              </div>
            ))}
            <button
              onClick={() => !isCurrent && onUpgrade(plan.name.toLowerCase())}
              style={{
                width: "100%", marginTop: 20, padding: 12, borderRadius: 8,
                background: isCurrent ? COLORS.border : (plan.popular ? `linear-gradient(135deg, ${COLORS.accent}, #0095B3)` : "transparent"),
                border: isCurrent ? "none" : `1px solid ${plan.color}`,
                color: isCurrent ? COLORS.textMid : (plan.popular ? "#000" : plan.color),
                fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 14,
                cursor: isCurrent ? "default" : "pointer",
                transition: "all 0.2s ease",
              }}
            >
              {isCurrent ? "Current Plan" : plan.price === 0 ? "Downgrade" : `Upgrade to ${plan.name}`}
            </button>
          </div>
        );
      })}
    </div>
    <div style={{ marginTop: 32, padding: 20, background: COLORS.surface, borderRadius: 12, border: `1px solid ${COLORS.border}`, textAlign: "center" }}>
      <Icon name="check" size={16} color={COLORS.green} />
      <span style={{ color: COLORS.textMid, fontSize: 13, marginLeft: 8 }}>
        Stripe-secured payments · Cancel anytime · 7-day money-back guarantee
      </span>
    </div>
  </div>
);

// ─── AFFILIATE PAGE ───────────────────────────────────────────────────────────
const AffiliatePage = ({ user }) => {
  const [copied, setCopied] = useState(false);
  const refLink = `https://aihustlehub.com/ref/${user.id.slice(-8)}`;
  return (
    <div className="fade-in" style={{ padding: 28, maxWidth: 800, margin: "0 auto" }}>
      <h2 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 28, marginBottom: 8 }}>Affiliate Program</h2>
      <p style={{ color: COLORS.textMid, marginBottom: 32 }}>Earn 30% recurring commission on every referral — forever.</p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 28 }}>
        <StatCard label="Total Referrals" value={user.referrals} icon="users" color={COLORS.accent} />
        <StatCard label="Commission Earned" value={`$${user.referrals * 50}`} icon="dollar" color={COLORS.green} />
        <StatCard label="Commission Rate" value="30%" icon="trending" color={COLORS.gold} />
      </div>

      <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 24, marginBottom: 20 }}>
        <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, marginBottom: 16 }}>Your Referral Link</h3>
        <div style={{ display: "flex", gap: 10 }}>
          <input className="input-field" readOnly value={refLink} style={{ flex: 1, color: COLORS.accent }} />
          <button className="btn-primary" onClick={() => { navigator.clipboard.writeText(refLink); setCopied(true); setTimeout(() => setCopied(false), 2000); }}>
            {copied ? "Copied!" : "Copy Link"}
          </button>
        </div>
      </div>

      <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 24 }}>
        <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, marginBottom: 16 }}>How It Works</h3>
        {[
          { step: "1", text: "Share your unique referral link with your audience" },
          { step: "2", text: "They sign up and subscribe to any paid plan" },
          { step: "3", text: "You earn 30% recurring commission every month, forever" },
        ].map(s => (
          <div key={s.step} style={{ display: "flex", gap: 14, marginBottom: 14 }}>
            <div style={{ width: 28, height: 28, borderRadius: "50%", background: COLORS.accentGlow, border: `1px solid ${COLORS.accent}40`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Space Mono', monospace", fontSize: 12, fontWeight: 700, color: COLORS.accent, flexShrink: 0 }}>{s.step}</div>
            <p style={{ fontSize: 14, color: COLORS.textMid, lineHeight: 1.6 }}>{s.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── ADMIN PAGE ───────────────────────────────────────────────────────────────
const AdminPage = () => {
  const mockUsers = [
    { name: "Sarah K.", email: "sarah@example.com", plan: "premium", usage: 234, earnings: 23000 },
    { name: "Marcus T.", email: "marcus@example.com", plan: "pro", usage: 89, earnings: 8400 },
    { name: "James R.", email: "james@example.com", plan: "pro", usage: 67, earnings: 5200 },
    { name: "Priya M.", email: "priya@example.com", plan: "free", usage: 4, earnings: 0 },
    { name: "Tom W.", email: "tom@example.com", plan: "premium", usage: 456, earnings: 15000 },
  ];

  return (
    <div className="fade-in" style={{ padding: 28, maxWidth: 1100, margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
        <h2 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 28 }}>Admin Panel</h2>
        <Badge color={COLORS.gold}>ADMIN ACCESS</Badge>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 28 }}>
        <StatCard label="Total Users" value="12,847" icon="users" color={COLORS.accent} />
        <StatCard label="MRR" value="$38,429" icon="dollar" color={COLORS.green} />
        <StatCard label="Total Generations" value="2.4M" icon="robot" color={COLORS.gold} />
        <StatCard label="Churn Rate" value="2.1%" icon="trending" color="#A78BFA" />
      </div>

      <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, overflow: "hidden" }}>
        <div style={{ padding: "16px 24px", borderBottom: `1px solid ${COLORS.border}` }}>
          <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16 }}>User Management</h3>
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: COLORS.bg }}>
              {["User", "Email", "Plan", "Usage", "Earnings", "Actions"].map(h => (
                <th key={h} style={{ padding: "12px 20px", fontSize: 11, color: COLORS.textDim, textAlign: "left", textTransform: "uppercase", letterSpacing: 0.5, fontFamily: "'Space Mono', monospace" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {mockUsers.map((u, i) => {
              const planColors = { free: COLORS.textMid, pro: COLORS.accent, premium: COLORS.gold };
              return (
                <tr key={i} style={{ borderTop: `1px solid ${COLORS.border}` }}>
                  <td style={{ padding: "14px 20px", fontSize: 14, fontWeight: 500 }}>{u.name}</td>
                  <td style={{ padding: "14px 20px", fontSize: 13, color: COLORS.textMid }}>{u.email}</td>
                  <td style={{ padding: "14px 20px" }}><Badge color={planColors[u.plan]}>{u.plan.toUpperCase()}</Badge></td>
                  <td style={{ padding: "14px 20px", fontSize: 13, fontFamily: "'Space Mono', monospace", color: COLORS.textMid }}>{u.usage}</td>
                  <td style={{ padding: "14px 20px", fontSize: 13, color: COLORS.green, fontWeight: 600 }}>${u.earnings.toLocaleString()}</td>
                  <td style={{ padding: "14px 20px" }}>
                    <button style={{ background: COLORS.bg, border: `1px solid ${COLORS.border}`, borderRadius: 6, padding: "4px 12px", fontSize: 12, color: COLORS.textMid, cursor: "pointer" }}>Manage</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [route, setRoute] = useState("landing"); // landing | login | register | app
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("dashboard");
  const [history, setHistory] = useState([]);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleAuth = (userData) => {
    setUser(userData);
    setRoute("app");
    setPage("dashboard");
    showToast(`Welcome, ${userData.name}! 🎉`);
  };

  const handleLogout = () => {
    setUser(null);
    setRoute("landing");
    setPage("dashboard");
    setHistory([]);
  };

  const handleGenerate = (agentId, inputs, output) => {
    const newEntry = {
      agentId,
      inputs,
      output,
      date: new Date().toLocaleString(),
    };
    setHistory(h => [newEntry, ...h]);
    setUser(u => ({ ...u, usage: u.usage + 1, tasksCompleted: u.tasksCompleted + 1 }));
    showToast("Content generated successfully!");
  };

  const handleUpgrade = (plan) => {
    setUser(u => ({ ...u, plan }));
    showToast(`Upgraded to ${plan.toUpperCase()} plan! 🎉`);
    setPage("dashboard");
  };

  const PAGE_TITLES = {
    dashboard: "Dashboard",
    history: "History",
    pricing: "Pricing & Plans",
    affiliate: "Affiliate Program",
    admin: "Admin Panel",
    ...Object.fromEntries(AGENTS.map(a => [a.id, a.name])),
  };

  const renderContent = () => {
    if (page === "dashboard") return <DashboardPage user={user} history={history} setPage={setPage} />;
    if (page === "history") return <HistoryPage history={history} />;
    if (page === "pricing") return <PricingPage user={user} onUpgrade={handleUpgrade} />;
    if (page === "affiliate") return <AffiliatePage user={user} />;
    if (page === "admin") return <AdminPage />;
    const agent = AGENTS.find(a => a.id === page);
    if (agent) return <AgentPage agent={agent} user={user} onGenerate={handleGenerate} />;
    return <DashboardPage user={user} history={history} setPage={setPage} />;
  };

  return (
    <>
      <GlobalStyle />
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      {route === "landing" && (
        <LandingPage onEnter={(mode) => setRoute(mode)} />
      )}

      {(route === "login" || route === "register") && (
        <AuthPage
          mode={route}
          onAuth={handleAuth}
          onSwitch={() => setRoute(route === "login" ? "register" : "login")}
        />
      )}

      {route === "app" && user && (
        <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
          <Sidebar
            user={user}
            page={page}
            setPage={setPage}
            onLogout={handleLogout}
            collapsed={sidebarCollapsed}
            setCollapsed={setSidebarCollapsed}
          />
          <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
            <TopBar user={user} pageTitle={PAGE_TITLES[page] || "Dashboard"} />
            <div style={{ flex: 1, overflowY: "auto", background: COLORS.bg }}>
              {renderContent()}
            </div>
          </div>
        </div>
      )}
    </>
  );
}