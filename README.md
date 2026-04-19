# RiskGuard — MT5 Risk Management UI

A clean, production-ready React frontend for the RiskGuard MT5 Risk Management SaaS.

## 📁 Project Structure

```
riskguard/
├── public/
│   └── index.html
├── src/
│   ├── api/
│   │   └── index.js          ← All Axios API calls
│   ├── components/
│   │   ├── Navbar.jsx         ← Top navigation
│   │   ├── ProgressBar.jsx    ← Rule health bars
│   │   ├── RuleCard.jsx       ← Risk rule input card
│   │   ├── Spinner.jsx        ← Loading spinner
│   │   ├── StatCard.jsx       ← Dashboard stat tile
│   │   └── Toast.jsx          ← Success/error toasts
│   ├── context/
│   │   └── AppContext.js      ← Global state (auth, plans, toasts)
│   ├── pages/
│   │   ├── LoginPage.jsx      ← Email + account login
│   │   ├── PlansPage.jsx      ← Plan selection (Basic/Pro/Advanced)
│   │   ├── PaymentPage.jsx    ← Payment (PhonePe/GPay/NetBanking/Card)
│   │   ├── SuccessPage.jsx    ← Payment success screen
│   │   ├── DashboardPage.jsx  ← Live trading status + stats
│   │   └── SettingsPage.jsx   ← Risk rules editor
│   ├── App.js                 ← Root router
│   ├── index.js               ← React entry point
│   └── index.css              ← All styles + design tokens
├── .env                       ← API URL config
├── package.json
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ installed
- Your Spring Boot backend running on port 8080

### Step 1 — Install
```bash
cd riskguard
npm install
```

### Step 2 — Configure Backend URL
Edit `.env`:
```
REACT_APP_API_URL=http://localhost:8080
```
For production:
```
REACT_APP_API_URL=https://your-backend-domain.com
```

### Step 3 — Start
```bash
npm start
```
Opens at **http://localhost:3000**

### Step 4 — Build for Production
```bash
npm run build
```
Output goes to `build/` folder — deploy to Vercel, Netlify, or any static host.

---

## 🔌 API Integration

All API calls are in `src/api/index.js`:

| Call | Endpoint | Purpose |
|------|----------|---------|
| `validateUser(email, account)` | `GET /api/validate` | Check subscription status |
| `fetchRules(email, account)` | `GET /api/rules` | Load risk rules |
| `saveRules(email, account, rules)` | `POST /api/rules` | Save risk rules |
| `fetchStatus(email, account)` | `GET /api/status` | Get live EA status |

---

## 💳 User Flow

```
Login
  ├── Active subscription → Dashboard
  └── No subscription    → Plans → Payment → Success → Dashboard
```

### Plans
| Plan     | Price | Duration    |
|----------|-------|-------------|
| Basic 🔰 | $12   | 1 month     |
| Pro ⚡   | $19   | 2 months    |
| Advanced 🏆 | $59 | 6 months   |

### Payment Methods
- PhonePe (UPI)
- Google Pay (UPI)
- Net Banking (12 major Indian banks)
- Credit / Debit Card (Visa, Mastercard, RuPay)

> **For production**: Integrate Razorpay SDK in `PaymentPage.jsx`.
> Razorpay supports all 4 payment methods above natively.

---

## 🎛 Connecting Real Razorpay Payment

Replace the simulated payment in `PaymentPage.jsx` with:

```javascript
// 1. Add Razorpay script to public/index.html:
// <script src="https://checkout.razorpay.com/v1/checkout.js"></script>

// 2. Replace the setTimeout in handlePay():
const options = {
  key: 'YOUR_RAZORPAY_KEY_ID',
  amount: plan.price * 100, // in paise (multiply by 100)
  currency: 'USD',
  name: 'RiskGuard',
  description: `${plan.name} Plan - ${plan.duration}`,
  handler: function(response) {
    // Payment successful
    activateSubscription(selectedPlan);
    onSuccess();
  },
  prefill: {
    email: user.email,
  },
  theme: { color: '#a3e635' },
};
const rzp = new window.Razorpay(options);
rzp.open();
```

---

## 🔧 Customization

### Change Backend URL
`.env` → `REACT_APP_API_URL=http://your-server.com`

### Change Colors
`src/index.css` → edit `:root` CSS variables:
```css
:root {
  --lime: #a3e635;   /* Primary accent */
  --rose: #fb7185;   /* Danger/blocked */
  --gold: #fbbf24;   /* Warning/advanced */
  --sky:  #38bdf8;   /* Info */
  --bg:   #0d0f14;   /* Background */
}
```

### Change Plans
`src/context/AppContext.js` → edit the `PLANS` object.

---

## 🐛 Common Issues

| Issue | Fix |
|-------|-----|
| `ERR_NETWORK` in console | Backend not running — start Spring Boot first |
| Rules not saving | Check `.env` API URL matches your backend port |
| Blank page after build | Set `"homepage": "."` in package.json |
| MT5 EA not syncing | Whitelist URL in MT5 → Tools → Options → Expert Advisors |
