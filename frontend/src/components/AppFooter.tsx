export function AppFooter() {
  return (
    <footer className="app-footer">
      <div className="wrap app-footer__inner">
        <p>
          © {new Date().getFullYear()} Zomato AI Meal Finder — built by Laxmi Rajan for
          NextLeap AI Bootcamp.
        </p>
        <p>Every restaurant shown comes from the filtered Zomato dataset.</p>
      </div>
    </footer>
  );
}
