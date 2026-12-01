import "./globals.css";

export const metadata = {
  title: "Payments Advisors Christmas Trivia",
  description: "Payments Advisors’ Virtual Christmas Party trivia game",
};

export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <div className="snow" aria-hidden="true">
          {Array.from({ length: 22 }).map((_, i) => (
            <i key={i} style={{ left: `${(i * 37) % 100}%`, fontSize: `${12 + ((i * 7) % 16)}px`, animationDuration: `${8 + ((i * 5) % 10)}s`, animationDelay: `-${(i * 3) % 12}s` }}>❄</i>
          ))}
        </div>
        <div className="wrap">
          <h1>🎄 Christmas Trivia 🎄</h1>
          <p className="sub">Payments Advisors’ Virtual Christmas Party</p>
          {children}
        </div>
      </body>
    </html>
  );
}
