import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, Cloud } from "lucide-react";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

export default function Login() {
  // UI state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [pending, setPending] = useState(false);

  // Auth context
  const { signIn, signInWithGoogle, resetPassword, loading, error, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Use useEffect for navigation after login
  useEffect(() => {
    if (user) {
      const redirect = location.state?.from?.pathname || "/dashboard";
      navigate(redirect, { replace: true });
    }
  }, [user, location, navigate]);

  // Handle login submit
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setPending(true);
    const res = await signIn(email, password);
    setPending(false);
    if (res && !error) {
      toast.success("Logged in successfully");
      // No navigation here; handled by effect
    } else if (error) {
      toast.error(error);
    }
  };

  // Google sign-in
  const handleGoogle = async () => {
    setPending(true);
    await signInWithGoogle();
    setPending(false);
    if (!error) {
      toast.success("Logged in with Google!");
      // No navigation here; handled by effect
    } else if (error) {
      toast.error(error);
    }
  };

  // Password reset
  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setPending(true);
    await resetPassword(email);
    setResetSent(true);
    setPending(false);
    toast.success("Password reset email sent—please check your inbox.");
  };

  return (
    <div className="flex items-center justify-center min-h-screen px-3 sm:px-4 bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800">
      <Card className="w-full max-w-md shadow-2xl border-0">
        <CardHeader className="text-center space-y-2 sm:space-y-3 pb-2">
          <div className="flex justify-center">
            <div className="rounded-full bg-primary/10 p-2 sm:p-3"><Cloud className="h-6 w-6 sm:h-8 sm:w-8 text-primary" /></div>
          </div>
          <CardTitle className="text-xl sm:text-2xl font-bold">Login to SkyCast</CardTitle>
          <CardDescription className="text-sm sm:text-base">Sign in to access your dashboard</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 sm:space-y-6 pt-4">
          {showForgot ? (
            <form onSubmit={handleReset} className="space-y-4">
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="w-full h-11 rounded-lg px-4 border"
              />
              {error && <Alert variant="destructive"><AlertCircle className="h-4 w-4" /><AlertDescription>{error}</AlertDescription></Alert>}
              {resetSent && <div className="text-green-600 text-sm">Reset link sent!</div>}
              <Button type="submit" className="w-full" disabled={pending || loading}>{pending ? "Sending..." : "Send Reset Link"}</Button>
              <div className="text-center mt-2">
                <button type="button" className="text-sm underline" onClick={() => setShowForgot(false)}>
                  Back to login
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSignIn} className="space-y-3 sm:space-y-4 md:space-y-5">
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="w-full h-10 sm:h-11 rounded-lg px-3 sm:px-4 border text-sm sm:text-base"
              />
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  className="w-full h-10 sm:h-11 rounded-lg pr-10 px-3 sm:px-4 border text-sm sm:text-base"
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className={`absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer ${password ? 'text-gray-800 dark:text-gray-100' : 'text-gray-500 dark:text-gray-400'} hover:text-gray-900 dark:hover:text-gray-200`}
                  onClick={() => setShowPassword(v => !v)}
                >
                  {showPassword ? <Eye className="h-4 w-4"/> : <EyeOff className="h-4 w-4"/>}
                </button>
              </div>
              {error && <Alert variant="destructive"><AlertCircle className="h-4 w-4" /><AlertDescription>{error}</AlertDescription></Alert>}
              <Button type="submit" className="w-full" disabled={pending || loading}>{pending ? "Signing in..." : "Sign In"}</Button>
              <Button type="button" onClick={handleGoogle} className="w-full bg-white border text-gray-800 hover:bg-gray-100 flex items-center gap-2" disabled={pending || loading}>
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="h-5 w-5" alt="Google Logo" /> Sign in with Google
              </Button>
              <div className="flex flex-col gap-2 items-center mt-3">
                <button type="button" className="text-xs text-blue-600 underline" onClick={() => setShowForgot(true)}>
                  Forgot password?
                </button>
                <span className="text-xs">or</span>
                <button type="button" className="text-xs underline text-blue-600" onClick={() => navigate("/signup")}>New to SkyCast? Sign up</button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

