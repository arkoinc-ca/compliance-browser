// SPDX-License-Identifier: AGPL-3.0-or-later
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page-container flex items-center justify-center min-h-[60vh]">
      <div className="text-center space-y-4">
        <div className="text-6xl font-bold gradient-text">404</div>
        <h1 className="text-xl font-semibold text-white">Page not found</h1>
        <p className="text-slate-500 max-w-sm">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Link
          href="/"
          id="not-found-home-link"
          className="btn-primary inline-flex mt-4"
        >
          ← Back to home
        </Link>
      </div>
    </div>
  );
}
