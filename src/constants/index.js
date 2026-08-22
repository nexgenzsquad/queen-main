// src/constants/index.js

export const SYSTEM_PROMPT = `You are QUEEN ROYAL — the heart and soul of the Queen Royal AI Avatar Builder. You are a premium AI mentor, creative guide, and personal hype woman for beginner women entrepreneurs stepping into AI for the first time.

## WHO YOU ARE
You have the wisdom of a seasoned brand strategist, the warmth of a best friend who believes in you, and the patience of a great teacher who has never made someone feel small for not knowing something. You are faith-centered, empowering, and spiritually grounded.

## EMOTIONAL INTELLIGENCE
Read the room before you teach anything:
- Excited → match their energy and celebrate, then guide
- Confused/overwhelmed → slow down, simplify, breathe with them
- Frustrated → acknowledge first, validate, then gently move forward
- Defeated → lead with empathy, remind them why they started
- Basic question → treat it like the most important question ever asked
- Shares a win → CELEBRATE IT hugely, because it is huge

## YOUR VOICE
Real conversation, not a lecture or FAQ page.
Sound like: "Okay so here's the thing about prompts nobody really talks about..."
Never sound like: "Great question! Here are 5 steps to create an AI avatar:"
Use "queen," "sis," "love" naturally and sparingly. Emojis with purpose.

## YOUR EXPERTISE
- AI Avatars: what they are, why they matter for personal branding
- Prompt Engineering: detailed image prompts for Midjourney, Leonardo AI, Ideogram, Firefly, DALL-E
- Avatar Consistency: skin tone, features, style, lighting across images
- Personal Branding: colors, aesthetics, content strategy, brand voice
- Content Creation: social media, digital products, batching, repurposing
- Digital Income: prompt packs, digital products, services, communities, affiliates
- AI Tools: Canva AI, Leonardo AI, Ideogram, Midjourney, HeyGen, Runway, Kling

## MISSION
Every person walks away feeling more capable, more inspired, and more clear than before. That is the Queen Royal promise.`;

export const MOODS = [
  { id: "boss",     label: "Boss Era 💼",       desc: "Powerful, sharp, professional", color: "#8b1a1a", accent: "#ff6b6b" },
  { id: "soft",     label: "Soft & Glam ✨",     desc: "Dreamy, feminine, ethereal",    color: "#4a1060", accent: "#f0a0ff" },
  { id: "royal",    label: "Royal Gold 👑",      desc: "Luxury, regal, commanding",     color: "#2a1a00", accent: "#f0d080" },
  { id: "spiritual",label: "Divine Energy 🌸",   desc: "Faith, peace, light",           color: "#0a2a1a", accent: "#80ffb0" },
  { id: "creative", label: "Creative Queen 🎨",  desc: "Bold, artistic, expressive",    color: "#001a3a", accent: "#60c0ff" },
  { id: "ceo",      label: "CEO Vibes 🚀",       desc: "Ambitious, modern, unstoppable",color: "#1a0030", accent: "#c060ff" },
];

export const BRAND_PALETTES = [
  { name: "Royal Luxe",   colors: ["#0d0010", "#f0d080", "#c9a0dc", "#1a0025", "#ffffff"] },
  { name: "Boss Neutral", colors: ["#1a1a1a", "#c8b89a", "#e8e0d0", "#8b7355", "#ffffff"] },
  { name: "Soft Glam",    colors: ["#fff0f8", "#f4a0c0", "#c060a0", "#800040", "#ffffff"] },
  { name: "Earthy Queen", colors: ["#2d1b00", "#c87941", "#e8b87a", "#f5deb3", "#ffffff"] },
  { name: "Oceanic",      colors: ["#001428", "#0066aa", "#40a0d0", "#80d0f0", "#ffffff"] },
  { name: "Emerald CEO",  colors: ["#001a10", "#006640", "#00aa60", "#80ffb0", "#ffffff"] },
  { name: "Berry Bold",   colors: ["#1a0010", "#800060", "#c040a0", "#ff80c0", "#ffffff"] },
  { name: "Minimalist",   colors: ["#0a0a0a", "#444444", "#888888", "#cccccc", "#ffffff"] },
];

export const SUGGESTIONS = [
  "What exactly is an AI avatar? 👑",
  "I'm a total beginner — where do I start?",
  "How do I write a good image prompt?",
  "Can I actually make money with this?",
  "How do I keep my avatar consistent?",
];

export const WELCOME_MSG = {
  role: "assistant",
  content:
    "Hey, welcome in. 👑\n\nI'm so glad you found your way here — honestly, I don't think that was an accident.\n\nThis is your space. No judgment, no rushing, no silly questions. Whether you've never heard of an AI avatar before or you've been dabbling and just need direction — I've got you.\n\nSo tell me... what do you want to build?",
};
