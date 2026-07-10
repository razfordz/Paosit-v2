/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "var(--font-english)",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
        thai: [
          "var(--font-thai)",
          "var(--font-english)",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
        ],
      },
      fontSize: {
        "hero-mobile": ["40px", { lineHeight: "0.98", fontWeight: "800", letterSpacing: "0" }],
        "hero-tablet": ["56px", { lineHeight: "0.96", fontWeight: "800", letterSpacing: "0" }],
        "hero-desktop": ["68px", { lineHeight: "0.95", fontWeight: "800", letterSpacing: "0" }],
        "thai-hero-mobile": ["30px", { lineHeight: "1.2", fontWeight: "700" }],
        "thai-hero-tablet": ["36px", { lineHeight: "1.2", fontWeight: "700" }],
        "thai-hero-desktop": ["44px", { lineHeight: "1.2", fontWeight: "700" }],
        "body-copy": ["18px", { lineHeight: "1.7", fontWeight: "400" }],
        badge: ["14px", { lineHeight: "1.2", fontWeight: "600", letterSpacing: "0" }],
        button: ["16px", { lineHeight: "1.2", fontWeight: "600" }],
        "card-title": ["18px", { lineHeight: "1.25", fontWeight: "600" }],
        "card-description": ["14px", { lineHeight: "1.45", fontWeight: "400" }],
        "card-status": ["13px", { lineHeight: "1.45", fontWeight: "500" }],
      },
      boxShadow: {
        soft: "0 24px 70px rgba(15, 93, 145, 0.14)",
        glass: "0 18px 50px rgba(14, 116, 144, 0.16)",
      },
      animation: {
        "fade-up": "fadeUp 480ms ease-out both",
        "float-slow": "floatSlow 6s ease-in-out infinite",
        "float-slower": "floatSlow 7.5s ease-in-out infinite",
        "glow-shift": "glowShift 12s ease-in-out infinite alternate",
        "pulse-line": "pulseLine 4s ease-in-out infinite",
        "line-flow": "lineFlow 3.8s ease-in-out infinite",
        "line-flow-x": "lineFlowX 3.8s ease-in-out infinite",
        "particle-down": "particleDown 4.4s ease-in-out infinite",
        "workflow-particle": "workflowParticle 5.8s ease-in-out infinite",
        "particle-right": "particleRight 4.4s ease-in-out infinite",
        "workflow-particle-x": "workflowParticleX 5.8s ease-in-out infinite",
        "active-card": "activeCard 2s ease-in-out infinite",
        "active-float": "activeFloat 3.4s ease-in-out infinite",
        "status-dot": "statusDot 2s ease-in-out infinite",
        "status-pulse": "statusPulse 2.8s ease-in-out infinite",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(18px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        floatSlow: {
          "0%, 100%": { transform: "translate3d(0, 0, 0)" },
          "50%": { transform: "translate3d(0, -12px, 0)" },
        },
        glowShift: {
          "0%": { opacity: "0.65", transform: "scale(1)" },
          "100%": { opacity: "0.95", transform: "scale(1.05)" },
        },
        pulseLine: {
          "0%, 100%": { opacity: "0.22" },
          "50%": { opacity: "0.72" },
        },
        lineFlow: {
          "0%": { transform: "translateY(-100%)", opacity: "0" },
          "20%, 70%": { opacity: "1" },
          "100%": { transform: "translateY(100%)", opacity: "0" },
        },
        lineFlowX: {
          "0%": { transform: "translateX(-100%)", opacity: "0" },
          "20%, 70%": { opacity: "1" },
          "100%": { transform: "translateX(100%)", opacity: "0" },
        },
        particleDown: {
          "0%": { transform: "translateY(0)", opacity: "0" },
          "18%, 72%": { opacity: "1" },
          "100%": { transform: "translateY(460px)", opacity: "0" },
        },
        particleRight: {
          "0%": { transform: "translateX(0) translateY(-50%)", opacity: "0" },
          "18%, 72%": { opacity: "1" },
          "100%": { transform: "translateX(480px) translateY(-50%)", opacity: "0" },
        },
        statusPulse: {
          "0%, 100%": { opacity: "0.78" },
          "50%": { opacity: "1" },
        },
        workflowParticle: {
          "0%": { transform: "translateY(0)", opacity: "0" },
          "12%": { opacity: "1" },
          "38%, 52%": { transform: "translateY(210px)", opacity: "1" },
          "100%": { transform: "translateY(460px)", opacity: "0" },
        },
        workflowParticleX: {
          "0%": { transform: "translateX(0) translateY(-50%)", opacity: "0" },
          "12%": { opacity: "1" },
          "38%, 52%": { transform: "translateX(218px) translateY(-50%)", opacity: "1" },
          "100%": { transform: "translateX(480px) translateY(-50%)", opacity: "0" },
        },
        activeCard: {
          "0%, 100%": { boxShadow: "0 18px 46px rgba(37,99,235,0.14)" },
          "50%": { boxShadow: "0 22px 54px rgba(37,99,235,0.24)" },
        },
        activeFloat: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-4px)" },
        },
        statusDot: {
          "0%, 100%": { transform: "scale(1)", opacity: "0.85" },
          "50%": { transform: "scale(1.18)", opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};