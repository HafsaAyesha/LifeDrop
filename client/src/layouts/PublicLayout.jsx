import { Link, Outlet } from 'react-router';

export default function PublicLayout() {
  return (
    <>
      <header className="border-bottom bg-white">
        <div className="container py-3">
          <Link className="brand fw-bold text-decoration-none fs-4" to="/">LifeDrop</Link>
        </div>
      </header>
      <main className="container py-5">
        <Outlet />
      </main>
    </>
  );
}
