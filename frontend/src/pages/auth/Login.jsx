import { useState, useEffect } from "react";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import api from "../../services/api";
import { useNavigate } from "react-router-dom";
import logo from "../../assets/images/ms_logo.png";

const Login = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [isFocused, setIsFocused] = useState({ email: false, password: false });
  const navigate = useNavigate();

  // useEffect(() => {
  //   const timer = setTimeout(() => {
  //     validate(formData, true);
  //   }, 300);
  //   return () => clearTimeout(timer);
  // }, [formData]);

  const validate = (fieldValues = formData, isRealTime = false) => {
    let temp = {};

    if ("email" in fieldValues) {
      if (!fieldValues.email) {
        temp.email = isRealTime ? "" : "Email is required";
      } else if (
        !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(fieldValues.email)
      ) {
        temp.email = "Invalid email format";
      } else temp.email = "";
    }

    if ("password" in fieldValues) {
      if (!fieldValues.password) {
        temp.password = isRealTime ? "" : "Password is required";
      } else if (fieldValues.password.length < 6) {
        temp.password = "Minimum 6 characters required";
      } else temp.password = "";
    }

    setErrors((prev) => ({ ...prev, ...temp }));
    return Object.values(temp).every((x) => x === "");
  };


const handleChange = (e) => {
  const { name, value } = e.target;

  setFormData((prev) => ({
    ...prev,
    [name]: value,
  }));

  // Remove real-time validation here
  // validate({ ...formData, [name]: value }, true);
};

const handleBlur = (e) => {
  const name = e.target.name;
  setIsFocused((prev) => ({ ...prev, [name]: false }));
  // Remove validation on blur
  // validate(formData);
};

const handleSubmit = async (e) => {
  e.preventDefault();
  setApiError("");
  
  // Mark all fields as touched so errors show after submit
  setTouched({ email: true, password: true });

  // Validate on submit only
  if (!validate(formData)) return;

  try {
    setLoading(true);
    const res = await api.post("/auth/login", formData);
    localStorage.setItem("token", res.data.token);
    navigate("/dashboard");
  } catch (err) {
    setApiError(
      err.response?.data?.message || "Login failed. Please try again."
    );
  } finally {
    setLoading(false);
  }
};
  const isValid =
    formData.email &&
    formData.password &&
    Object.values(errors).every((e) => e === "");

 return (
  <div className="min-h-screen flex items-center justify-center bg-gray-100 font-[Outfit] px-4">

    <div className="w-full max-w-md">

      {/* Card */}
      <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">

        {/* Logo + Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <img
              src={logo}
              alt="Sunrise Tailors Logo"
              className="h-12 w-auto object-contain"
            />
          </div>

          <h2 className="text-2xl font-semibold text-gray-900">
            Sign In
          </h2>

          <p className="text-sm text-gray-500 mt-1">
            Access your dashboard
          </p>
        </div>

        {/* API Error */}
        {apiError && (
          <div className="mb-5 text-sm text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded-lg">
            {apiError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Email */}
          <div>
            <label className="block text-xs text-gray-500 mb-1 uppercase">
              Email
            </label>

            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`w-full pl-9 pr-3 py-2.5 text-sm border rounded-lg focus:outline-none transition ${
                  errors.email && touched.email
                    ? "border-red-400"
                    : "border-gray-200 focus:border-gray-400"
                }`}
                placeholder="Enter your email"
              />
            </div>

            {errors.email && touched.email && (
              <p className="text-xs text-red-500 mt-1">
                {errors.email}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs text-gray-500 mb-1 uppercase">
              Password
            </label>

            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`w-full pl-9 pr-10 py-2.5 text-sm border rounded-lg focus:outline-none transition ${
                  errors.password && touched.password
                    ? "border-red-400"
                    : "border-gray-200 focus:border-gray-400"
                }`}
                placeholder="Enter your password"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2 top-2.5 text-gray-400 hover:text-gray-700"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>

            {errors.password && touched.password && (
              <p className="text-xs text-red-500 mt-1">
                {errors.password}
              </p>
            )}
          </div>

          {/* Button */}
          <button
            type="submit"
            disabled={!isValid || loading}
            className="w-full py-2.5 text-sm bg-black text-white rounded-lg hover:bg-gray-900 transition flex items-center justify-center disabled:opacity-50"
          >
            {loading ? (
              <div className="h-4 w-4 border-b-2 border-white rounded-full animate-spin"></div>
            ) : (
              "Login"
            )}
          </button>

          {/* Footer */}
          <p className="text-center text-xs text-gray-400 mt-6">
            © 2026 Sunrise Tailors And Clothes
          </p>

        </form>
      </div>
    </div>
  </div>
);
};

export default Login;
