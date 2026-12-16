import { Link, Route, Routes } from 'react-router';
import PublicLayout from '../layouts/PublicLayout.jsx';
import HealthPage from '../pages/HealthPage.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<HealthPage />} />
        <Route path="*" element={
          <>
            <h1 className="h2">Page not found</h1>
            <Link to="/">Back to LifeDrop</Link>
          </>
        } />
      </Route>
    </Routes>
  );
}
