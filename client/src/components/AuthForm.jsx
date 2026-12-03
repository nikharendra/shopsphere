
import { useState } from "react";
import { loginUser, registerUser } from "../services/api";

function AuthForm({ onAuthenticated }) {
    const [isRegister, setIsRegister] = useState(false);
    const [form, setForm] = useState({
        name: "",
        email: "",
        password: ""
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const data = isRegister
                ? await registerUser(form)
                : await loginUser({
                    email: form.email,
                    password: form.password
                });

            onAuthenticated(data.user);
        } catch (err) {
            setError(err.message || "Authentication failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="auth-card">
            <h2>{isRegister ? "Create an account" : "Welcome back"}</h2>
            <p>
                {isRegister
                    ? "Register to start shopping."
                    : "Log in to access your cart and wishlist."}
            </p>

            <form onSubmit={handleSubmit}>
                {isRegister && (
                    <input
                        name="name"
                        placeholder="Full name"
                        value={form.name}
                        onChange={handleChange}
                        required
                    />
                )}

                <input
                    name="email"
                    type="email"
                    placeholder="Email address"
                    value={form.email}
                    onChange={handleChange}
                    required
                />

                <input
                    name="password"
                    type="password"
                    placeholder="Password"
                    value={form.password}
                    onChange={handleChange}
                    minLength={6}
                    required
                />

                {error && <p className="auth-error">{error}</p>}

                <button type="submit" disabled={loading}>
                    {loading
                        ? "Please wait..."
                        : isRegister
                            ? "Register"
                            : "Login"}
                </button>
            </form>

            <button
                type="button"
                className="auth-toggle"
                onClick={() => {
                    setIsRegister(!isRegister);
                    setError("");
                }}
            >
                {isRegister
                    ? "Already have an account? Login"
                    : "New here? Create an account"}
            </button>
        </section>
    );
}

export default AuthForm;
