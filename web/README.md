# Pankaj Study - Website Files

This is a **100% static website** (HTML, CSS, and vanilla JavaScript) with no API keys or backend server required.

---

## 📁 Project Structure

```
d:\web\
│
├── index.html                 # Main HTML layout + internal Study Prompts page
│
├── css\
│   └── style.css              # Design tokens, claymorphism, & Study Prompts styles
│
├── js\
│   ├── config.js              # Site text, images, and social links
│   ├── personalization.js     # Reusable student preference engine & UI component
│   ├── prompt-engine.js       # Master prompts kept separate & combined dynamically
│   ├── study-prompts.js       # Study Prompts page controller (PDF Explainer + placeholders)
│   └── main.js                # Home page initialization & hash routing
│
└── README.md                  # This guide
```

---

## 🚀 How to Preview
Simply open `index.html` in any web browser (Chrome, Edge, Firefox), or use VS Code Live Server, and click **Study Prompts** (`#prompts`) in the navigation bar.

---

## 🧩 Extending Study Prompts
`Notes Generator` and `Question Paper Generator` already have reserved tool cards and panels in `js/prompt-engine.js` and `index.html`, and can call `PersonalizationEngine.buildInstructions()` directly to reuse the exact same student preferences.
