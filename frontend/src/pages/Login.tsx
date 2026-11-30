import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Leaf, ArrowRight } from "lucide-react";
import { signIn, signOut, fetchAuthSession } from "../lib/auth";

export default function Login() {
  const [role, setRole] = useState("CUSTOMER");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      const result = await signIn({
        username: email.trim(),
        password
      });

      if (!result.isSignedIn) {
        throw new Error(
          `Additional sign-in step required: ${result.nextStep.signInStep}. Contact the administrator.`
        );
      }

      const session = await fetchAuthSession();
      const token = session.tokens?.idToken?.toString();

      if (!token) {
        throw new Error("Unable to retrieve your authentication token.");
      }

      const groups =
        (session.tokens?.idToken?.payload["cognito:groups"] as string[] | undefined) ?? [];

      const actualRole = groups.includes("ADMIN")
        ? "ADMIN"
        : groups.includes("REPAIRER")
          ? "REPAIRER"
          : "CUSTOMER";

      if (actualRole !== role) {
        await signOut();
        throw new Error(`This account is registered as ${actualRole}. Select the correct workspace role.`);
      }

      sessionStorage.setItem("mendora.idToken", token);
      navigate("/app");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed. Please try again.");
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

      <form className="auth-card" onSubmit={submit}>
        <div className="eyebrow">WELCOME BACK</div>
        <h1>Good to see you.</h1>
        <p>Sign in to continue your repair journey.</p>

        <label>
          Workspace role
          <select value={role} onChange={e => setRole(e.target.value)}>
            <option value="CUSTOMER">Customer</option>
            <option value="REPAIRER">Repair professional</option>
            <option value="ADMIN">Administrator (provisioned accounts only)</option>
          </select>
        </label>

        <label>
          Email address
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Your password"
            autoComplete="current-password"
          />
        </label>

        {error && <div className="inline-error">{error}</div>}

        <button className="btn btn-primary full-width" disabled={loading}>
          {loading ? "Signing in..." : <>Sign in <ArrowRight size={16} /></>}
        </button>

        <div className="auth-divider">or</div>

        <button
          type="button"
          className="btn btn-outline full-width"
          onClick={() => navigate("/app")}
        >
          Continue to local preview
        </button>

        <small className="auth-foot">
          New to Mendora? <Link to="/signup">Create an account</Link>
        </small>
      </form>
    </div>
  );
}


