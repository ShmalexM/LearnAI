import "./globals.css";

export const metadata = {
  title: "LearnAI — A field guide to the 12 ideas shaping how we use AI.",
  description: "A plain-English index for total beginners. Twelve concepts that shape how we actually use AI.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
