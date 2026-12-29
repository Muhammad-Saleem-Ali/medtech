"use client";

export default function AdminError({ retry }: { retry: () => void }) {
  return <section className="shop-panel admin-load-error" role="alert">
    <h1>Admin page unavailable</h1>
    <p className="shop-note">We couldn’t load the admin data. Please try again in a moment.</p>
    <button className="button button--primary" type="button" onClick={retry}>Try again</button>
  </section>;
}
