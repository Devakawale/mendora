import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Leaf, ArrowRight } from "lucide-react";
import { signUp, confirmSignUp } from "../lib/auth";

export default function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [verificationMode, setVerificationMode] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function register(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }

    setLoading(true);
    try {
      const result = await signUp({
        username: email.trim(),
        password,
        options: {
          userAttributes: {
            email: email.trim()
          }
        }
      });

      if (result.isSignUpComplete) {
        navigate("/login");
      } else {
        setVerificationMode(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!code.trim()) {
      setError("Enter the verification code sent to your email.");
      return;
    }

    setLoading(true);
    try {
      await confirmSignUp({
        username: email.trim(),
        confirmationCode: code.trim()
      });
      navigate("/login");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-brand">
        <Link className="brand" to="/">
          <span className="brand-mark"><Leaf /></span>
          <span>Mendora<small>Repair smarter. Waste less.</small></span>
        </Link>
      </div>

      <form className="auth-card" onSubmit={verificationMode ? verify : register}>
        <div className="eyebrow">
          {verificationMode ? "EMAIL VERIFICATION" : "CREATE YOUR ACCOUNT"}
        </div>
        <h1>{verificationMode ? "Check your email." : "Join Mendora."}</h1>
        <p>
          {verificationMode
            ? `Enter the verification code sent to ${email}.`
            : "Create your customer account to manage your repairs."}
        </p>

        {!verificationMode ? (
          <>
            <label>
              Email address
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Create a strong password"
                autoComplete="new-password"
                required
              />
            </label>
            <small className="auth-foot">
              Password must be at least 12 characters and include uppercase, lowercase, number and symbol.
            </small>
          </>
        ) : (
          <label>
            Verification code
            <input
              type="text"
              value={code}
              onChange={e => setCode(e.target.value)}
              placeholder="Enter email code"
              autoComplete="one-time-code"
              required
            />
          </label>
        )}

        {error && <div className="inline-error">{error}</div>}

        <button className="btn btn-primary full-width" disabled={loading}>
          {loading
            ? "Please wait..."
            : verificationMode
              ? <>Verify email <ArrowRight size={16} /></>
              : <>Create account <ArrowRight size={16} /></>}
        </button>

        {verificationMode && (
          <button
            type="button"
            className="btn btn-outline full-width"
            onClick={() => {
              setVerificationMode(false);
              setCode("");
              setError("");
            }}
          >
            Back
          </button>
        )}

        <small className="auth-foot">
          Already have an account? <Link to="/login">Sign in</Link>
        </small>
      </form>
    </div>
  );
}
