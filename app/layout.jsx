import "@/styles/globals.css";
import Provider from "@/components/Provider";
import { ThemeProvider } from "@/components/ThemeProvider";
// eslint-disable-next-line camelcase
import {
  Plus_Jakarta_Sans as jakarta,
  Space_Grotesk as grotesk,
} from "next/font/google";

const sans = jakarta({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

// Display face for headings and the big numbers (weights, reps, timers)
const display = grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata = {
  title: "Fitness Pro",
  description: "Log a workout in seconds and watch your progress add up.",
  applicationName: "Fitness Pro",
  appleWebApp: {
    capable: true,
    title: "Fitness Pro",
    statusBarStyle: "default",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f9f9fb" },
    { media: "(prefers-color-scheme: dark)", color: "#0d0d12" },
  ],
};

const RootLayout = ({ children }) => {
  return (
    <html
      lang='en'
      suppressHydrationWarning
      className={`${sans.variable} ${display.variable}`}
    >
      <body className='min-h-dvh font-sans'>
        <Provider>
          <ThemeProvider
            attribute='class'
            defaultTheme='system'
            enableSystem
            disableTransitionOnChange
          >
            {children}
          </ThemeProvider>
        </Provider>
      </body>
    </html>
  );
};

export default RootLayout;
