"use client"

export default function AccessDenied() {
  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="alert alert-danger text-center">
            <h2 className="mb-3">🚫 Access Denied</h2>
            <p className="mb-3">
              You don't have permission to access this page. 
              This area is restricted to mother only.
            </p>
            <a href="/" className="btn btn-primary me-2">
              Go Home
            </a>
            <a href="/auth/signin" className="btn btn-outline-secondary">
              Sign In as Mother
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}