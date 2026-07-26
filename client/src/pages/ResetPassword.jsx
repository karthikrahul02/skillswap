import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { useResetPasswordMutation } from "../features/auth/authApi";

export default function ResetPassword() {

  const navigate = useNavigate();
  const location = useLocation();

  const [resetPassword, { isLoading }] =
    useResetPasswordMutation();

  const [form, setForm] = useState({
    email: location.state?.email || "",
    otp: "",
    password: "",
    confirmPassword: "",
  });

  const set=(k)=>(e)=>{

    setForm(f=>({

      ...f,

      [k]:e.target.value

    }));

  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    const result = await resetPassword(form).unwrap();

    toast.success(result.message);

    navigate("/login");

  } catch (err) {
    toast.error(
      err?.data?.error || "Failed to reset password."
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

          <h1 className="text-2xl font-bold mt-4">

            Reset Password

          </h1>

          <p className="text-gray-500 mt-1">

            Enter the OTP and choose a new password.

          </p>

        </div>

        <div className="card">

          <form
          onSubmit={handleSubmit}
          className="space-y-4"
          >

            <input
              className="input"
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={set("email")}
            />

            <input
              className="input"
              type="text"
              placeholder="OTP"
              value={form.otp}
              onChange={set("otp")}
            />

            <input
              className="input"
              type="password"
              placeholder="New Password"
              value={form.password}
              onChange={set("password")}
            />

            <input
              className="input"
              type="password"
              placeholder="Confirm Password"
              value={form.confirmPassword}
              onChange={set("confirmPassword")}
            />

            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full py-3"
            >
              {isLoading ? "Resetting..." : "Reset Password"}
            </button>

          </form>

          <p className="text-center mt-4 text-sm">

            <Link
            to="/login"
            className="text-blue-600 hover:underline"
            >

              Back to Login

            </Link>

          </p>

        </div>

      </div>

    </div>

  );

}