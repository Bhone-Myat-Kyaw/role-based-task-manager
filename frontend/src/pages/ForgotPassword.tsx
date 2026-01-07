import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email) return;

    try {
      setIsLoading(true);

      await api.post("/auth/password/forgot", {
        email,
      });

      // Always show success (security)
      setSubmitted(true);
    } catch {
      // Still show success message
      setSubmitted(true);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="w-full max-w-md bg-white p-6 rounded shadow">
        <h1 className="text-2xl font-semibold mb-4 text-center">
          Forgot Password
        </h1>

        {!submitted ? (
          <>
            <p className="text-sm text-gray-600 mb-4">
              Enter your email address and we’ll send you a password reset link.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full border rounded px-3 py-2"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50"
              >
                {isLoading ? "Sending..." : "Send reset link"}
              </button>
            </form>
          </>
        ) : (
          <>
            <p className="text-green-600 text-sm mb-4">
              If an account with that email exists, a password reset link has
              been sent.
            </p>

            <Link to="/login" className="text-blue-600 underline text-sm">
              Back to Login
            </Link>
          </>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
