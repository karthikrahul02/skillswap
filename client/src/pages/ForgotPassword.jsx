import { useState } from "react";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useForgotPasswordMutation } from "../features/auth/authApi";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    const result = await forgotPassword({ email }).unwrap();

    toast.success(result.message);

    navigate("/reset-password", {
      state: { email },
    });

  } catch (err) {
    toast.error(
      err?.data?.error || "Failed to send OTP."
    );
  }
};

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">

        <div className="text-center mb-8">
          <Link
            to="/"
            className="text-2xl font-bold text-blue-600"
          >
            SkillSwap
          </Link>

          <h1 className="text-2xl font-bold text-gray-900 mt-4">
            Forgot Password
          </h1>

          <p className="text-gray-500 mt-1">
            Enter your registered email to receive an OTP.
          </p>
        </div>

        <div className="card">

          <form
            onSubmit={handleSubmit}
            className="space-y-4"
          >

            <div>

              <label className="label">
                Email
              </label>

              <input
                type="email"
                className="input"
                placeholder="you@dsu.edu.in"
                value={email}
                onChange={(e)=>setEmail(e.target.value)}
              />

            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full py-3"
            >
              {isLoading ? "Sending OTP..." : "Send OTP"}
            </button>

          </form>

          <p className="text-center text-sm text-gray-500 mt-4">

            Remembered your password?

            <Link
              to="/login"
              className="ml-1 text-blue-600 hover:underline"
            >
              Login
            </Link>

          </p>

        </div>

      </div>
    </div>
  );
}