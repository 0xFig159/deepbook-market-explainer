export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="site-footer mt-20 px-4 pb-14 pt-10 text-[var(--sea-ink-soft)]">
      <div className="page-wrap flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
        <p className="m-0 text-sm">
          &copy; {year} DeepBook Market Explainer &mdash; Sui Overflow 2026
        </p>
        <p className="island-kicker m-0">
          Powered by <a href="https://deepbook.xyz" target="_blank" rel="noreferrer" className="font-semibold">DeepBook</a> on Sui
        </p>
      </div>
    </footer>
  )
}
