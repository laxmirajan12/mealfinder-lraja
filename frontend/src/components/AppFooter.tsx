export function AppFooter() {
  return (
    <footer className="app-footer">
      <p>
        © {new Date().getFullYear()} Zomato AI Recommender. Every restaurant
        shown comes from the filtered dataset — never from model invention.
      </p>
    </footer>
  );
}
