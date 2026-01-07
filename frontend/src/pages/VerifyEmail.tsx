import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/axios";

const VerifyEmail = () => {
  const { code } = useParams<{ code: string }>();

  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading"
  );

  const [message, setMessage] = useState<string>("");

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        await api.get(`/auth/email/verify/${code}`);
        setStatus("success");
        setMessage("Your email has been verified successfully 🎉");
      } catch (err: any) {
        setStatus("error");
        setMessage(err?.response?.data?.message || "Email verification failed");
      }
    };

    if (code) {
      verifyEmail();
    } else {
      setStatus("error");
      setMessage("Invalid verification link");
    }
  }, [code]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-6 rounded shadow max-w-md w-full text-center">
        {status === "loading" && (
          <p className="text-gray-600">Verifying your email...</p>
        )}

        {status === "success" && (
          <>
            <h1 className="text-2xl font-semibold text-green-600 mb-2">
              Email Verified
            </h1>
            <p className="mb-4">{message}</p>
            <Link to="/login" className="text-blue-600 underline">
              Go to Login
            </Link>
          </>
        )}

        {status === "error" && (
          <>
            <h1 className="text-2xl font-semibold text-red-600 mb-2">
              Verification Failed
            </h1>
            <p className="mb-4">{message}</p>
            <Link to="/login" className="text-blue-600 underline">
              Go to Login
            </Link>
          </>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;
