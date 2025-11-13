Next.js 16 app that implements the Dynamic.xyz headless embedded wallet experience along with the signing UI and persisted signature history.

## Requirements
- Node.js 18+
- Dynamic.xyz environment ID (headless embedded wallet enabled)

## Getting Started
1. Install dependencies
   ```bash
   npm install
   ```
2. Configure environment variables in `fe/.env.local`
   ```bash
   NEXT_PUBLIC_DYNAMIC_ENVIRONMENT_ID=your_dynamic_environment_id
   NEXT_PUBLIC_API_BASE_URL=http://localhost:4000
   ```
3. Run the development server
   ```bash
   npm run dev
   ```
   Visit [http://localhost:3000](http://localhost:3000).

## Available Scripts
- `npm run dev` — start Next.js in development mode
- `npm run build` — create production build
- `npm run start` — run production server
- `npm run lint` — run ESLint

## Architecture & Structure
```
src/
├─ app/
│  ├─ page.tsx         # Home page (renders features)
│  └─ layout.tsx       # Root layout & providers
├─ components/
│  ├─ ThemeToggle.tsx
│  └─ ui/              # Reusable UI primitives (Button, Card, Input, ...)
├─ features/
│  ├─ auth/            # Headless Dynamic auth views & hooks
│  ├─ signing/         # Message signer views & hooks
│  └─ wallet/          # Wallet summary component
├─ lib/                # API client helpers
└─ stores/             # Zustand signature history store
```

## Key Features
- Headless Dynamic embedded wallet sign-in (email OTP) via custom hook (`useHeadlessEmailAuth`).
- Message signing flow with backend verification (`useMessageSigner`).
- Signature history persisted in localStorage with Zustand.
- Dark/light theme toggle using `next-themes`.
- Cohesive styling via shared UI components and Tailwind tokens.

## Testing & Quality
- Lint
  ```bash
  npm run lint
  ```
- (Optional) Add `npm run test` once component tests are introduced.

## Deployment Tips
- Set `NEXT_PUBLIC_API_BASE_URL` to the deployed backend URL.
- Ensure the Dynamic environment ID is configured for the deployed domain.
- Consider enabling Vercel build optimizations or caching for faster builds.
