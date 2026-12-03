# QRide

A simple, user-friendly web app that lets people scan a vehicle’s QR code to instantly access the owner's contact information. Whether a vehicle is blocking yours, an issue has occurred, or you simply need to reach the owner, Vehicle QR makes communication quick and hassle-free.

## ✨ Features

- **QR Code Access** – Scan a vehicle's QR code to view its associated information.
- **Owner Contact Information** – Quickly find ways to contact the vehicle owner.
- **Authentication** – Secure user authentication powered by Auth.js.
- **Simple UI** – Clean, responsive interface built with Tailwind CSS.
- **Easy to Use** – Designed for fast and effortless communication.

## 🛠️ Tech Stack

- **Framework:** [Next.js](https://nextjs.org/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **Authentication:** [Auth.js](https://authjs.dev/)

## 🚀 Getting Started

### Prerequisites

- Node.js
- npm, pnpm, yarn, or bun

### Installation

1. Clone the repository:

   ```bash
   git clone <your-repository-url>
   ```

2. Navigate to the project directory:

   ```bash
   cd vehicle-qr
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Configure your environment variables in `.env.local`.

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## ⚙️ Environment Variables

Configure the required environment variables in your `.env.local` file.

```env
AUTH_SECRET=
AUTH_URL=
```

Add any additional variables required by your authentication provider or database.

## 📁 Project Structure

```text
vehicle-qr/
├── app/
├── components/
├── lib/
├── public/
├── styles/
├── .env.local
├── next.config.ts
├── package.json
└── README.md
```

## 🔒 Privacy

Vehicle contact information should only be accessible for its intended purpose. Avoid sharing sensitive personal information and ensure owners have control over the contact details they make available. Owner information is stored in encrypted form by design, helping protect personal data and maintain privacy.

## 📄 License
Licensed under the GNU General Public License v3.0 (GPL-3.0). See LICENSE for more information.
Licensed under the GNU General Public License v3.0 (GPL-3.0).”
