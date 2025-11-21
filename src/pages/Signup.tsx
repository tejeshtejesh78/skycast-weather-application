// src/pages/Signup.tsx
import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

export default function Signup() {
  const { signUp, sendEmailVerificationLink, signInWithGoogle, loading, error, user } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Navigate after successful signup/login
  useEffect(() => {
    if (user) {
      const redirect = location.state?.from?.pathname || "/dashboard";
      navigate(redirect, { replace: true });
    }
  }, [user, location, navigate]);

  // Handle registration
  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setSuccessMsg(null);
    setPending(true);
    if (!email || !password) {
      setPending(false);
      toast.error("Please fill in all fields.");
      return;
    }
    const result = await signUp(email, password);
    setPending(false);
    if (result) {
      await sendEmailVerificationLink();
      setSuccessMsg("Check your inbox for a verification email before logging in.");
      toast.success("Account created! Please verify your email.");
    } else if (error) {
      toast.error(error);
    }
  }

  // Google sign-up
  const handleGoogle = async () => {
    setPending(true);
    await signInWithGoogle();
    setPending(false);
    if (!error) {
      toast.success("Signed up with Google!");
      // Navigation handled by useEffect
    } else if (error) {
      toast.error(error);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-sky-100 to-emerald-50 dark:from-slate-900 dark:to-slate-800 px-3 sm:px-4">
      <Card className="w-full max-w-md mx-auto shadow-xl border-0">
        <CardHeader className="text-center">
          <CardTitle className="text-xl sm:text-2xl font-bold">Create your account</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 sm:space-y-4 md:space-y-5">
          <form onSubmit={handleSignup} className="space-y-4 sm:space-y-5 md:space-y-6">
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
                className={`absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer ${password ? 'text-gray-800 dark:text-black-100' : 'text-gray-500 dark:text-black-400'} hover:text-blue-900 dark:hover:text-yellow-500`}
                onClick={() => setShowPassword(v => !v)}
              >
                {showPassword ? <Eye className="h-4 w-4"/> : <EyeOff className="h-4 w-4"/>}
              </button>
            </div>
            {error && <div className="text-red-600 text-sm">{error}</div>}
            {successMsg && <div className="text-green-600 text-sm">{successMsg}</div>}
            <Button type="submit" className="w-full" disabled={pending || loading}>
              {pending ? "Creating..." : "Sign Up"}
            </Button>
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white dark:bg-slate-900 px-2 text-muted-foreground">Or continue with</span>
              </div>
            </div>
            <Button type="button" onClick={handleGoogle} className="w-full bg-white border text-gray-800 hover:bg-gray-100 dark:bg-slate-800 dark:text-gray-100 dark:hover:bg-slate-700 flex items-center gap-2" disabled={pending || loading}>
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="h-5 w-5" alt="Google Logo" /> Sign up with Google
            </Button>
            <div className="text-center mt-2">
              Already have an account?{' '}
              <button type="button" className="text-blue-600 underline hover:text-blue-900 dark:hover:text-yellow-500" onClick={() => navigate('/login')}>
                Login
              </button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

