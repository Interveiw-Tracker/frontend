import { useState } from "react";
import { logIn, register } from "./api.js";
import { blanksToNull } from "./drafts.js";
import { sessionEnded, storeSession } from "./session.js";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DETAILS = { phone: "", current_role: "", current_company: "", experience_years: "", current_ctc: "", expected_ctc: "" };
const BLANK = { first_name: "", last_name: "", email: "", password: "", confirm: "", ...DETAILS };
// The largest values the server accepts.
const LIMITS = { experience_years: 100, current_ctc: 9999.99, expected_ctc: 9999.99 };

const check = ({ first_name, email, password, confirm, ...details }) => {
  const errors = {};
  for (const [name, limit] of Object.entries(LIMITS)) {
    const value = Number(details[name]);
    if (value < 0 || value > limit) errors[name] = `Enter a number from 0 to ${limit}`;
  }
  if (!first_name.trim()) errors.first_name = "Enter your first name";
  if (!EMAIL.test(email.trim())) errors.email = "Enter a valid email address";
  if (password.length < 8) errors.password = "The password needs at least 8 characters";
  else if (confirm !== password) errors.confirm = "Passwords don't match";
  return errors;
};

function Field({ label, name, form, errors, onChange, hint, ...input }) {
  return (
    <label>
      {label}
      <input name={name} value={form[name]} onChange={onChange} aria-invalid={Boolean(errors[name])} {...input} />
      {errors[name] ? <span className="err">{errors[name]}</span> : hint && <span className="hint">{hint}</span>}
    </label>
  );
}

// The page address is left alone, so that signing in shows the page that was asked for.
export default function AuthScreen() {
  const [signingUp, setSigningUp] = useState(false);
  const switchForm = () => setSigningUp((value) => !value);
  return (
    <div className="auth">
      {signingUp ? <SignUp onSwitch={switchForm} /> : <LogIn onSwitch={switchForm} />}
    </div>
  );
}

function Card({ title, notice, banner, busy, busyLabel, onSubmit, question, otherTitle, onSwitch, children }) {
  return (
    <form className="card pop" noValidate onSubmit={onSubmit}>
      <div className="brand">
        <i>✓</i>INTERVIEW<em>TRACK</em>
      </div>
      <h1>{title}</h1>
      {banner && <div className="msg bad" role="alert">{banner}</div>}
      {!banner && notice && <div className="msg" role="status">{notice}</div>}
      {children}
      <button className="btn primary" disabled={busy}>{busy ? busyLabel : title}</button>
      <p>
        {question} <button type="button" className="link switch" onClick={onSwitch}>{otherTitle}</button>
      </p>
    </form>
  );
}

function useForm(blank) {
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState("");
  const [busy, setBusy] = useState(false);
  const onChange = ({ target }) => setForm((current) => ({ ...current, [target.name]: target.value }));
  return { field: { form, errors, onChange }, setErrors, banner, setBanner, busy, setBusy };
}

function LogIn({ onSwitch }) {
  const { field, banner, setBanner, busy, setBusy } = useForm({ email: "", password: "" });

  const submit = async (event) => {
    event.preventDefault();
    setBanner("");
    setBusy(true);
    try {
      storeSession(await logIn(field.form));
    } catch (error) {
      setBusy(false);
      setBanner(error.status === 401 ? "Wrong email or password" : "Could not log in");
    }
  };

  return (
    <Card title="Log in" notice={sessionEnded() && "Your session has ended. Log in again"} busyLabel="Logging in…" question="New here?" otherTitle="Sign up" onSwitch={onSwitch} onSubmit={submit} banner={banner} busy={busy}>
      <Field label="Email" name="email" type="email" autoComplete="email" {...field} />
      <Field label="Password" name="password" type="password" autoComplete="current-password" {...field} />
    </Card>
  );
}

function SignUp({ onSwitch }) {
  const { field, setErrors, banner, setBanner, busy, setBusy } = useForm(BLANK);

  const submit = async (event) => {
    event.preventDefault();
    const found = check(field.form);
    setErrors(found);
    setBanner("");
    if (Object.keys(found).length) return;
    setBusy(true);
    const { confirm, ...details } = field.form;
    try {
      storeSession(await register(blanksToNull(details)));
    } catch (error) {
      setBusy(false);
      if (error.status === 409) setBanner("That email is already registered");
      // The server is stricter about addresses than the check above.
      else if (error.status === 422) setErrors({ email: "Enter a valid email address" });
      else setBanner("Could not sign up");
    }
  };

  return (
    <Card title="Sign up" busyLabel="Signing up…" question="Already registered?" otherTitle="Log in" onSwitch={onSwitch} onSubmit={submit} banner={banner} busy={busy}>
      <div className="two-up">
        <Field label="First name" name="first_name" autoComplete="given-name" {...field} />
        <Field label="Last name (optional)" name="last_name" autoComplete="family-name" {...field} />
      </div>
      <Field label="Email" name="email" type="email" autoComplete="email" {...field} />
      <Field label="Password" name="password" type="password" autoComplete="new-password" hint="At least 8 characters" {...field} />
      <Field label="Confirm password" name="confirm" type="password" autoComplete="new-password" {...field} />
      {/* Opened by a rejected number, so that its message shows. */}
      <details open={Object.keys(LIMITS).some((name) => field.errors[name]) || undefined}>
        <summary>More details (optional)</summary>
        <div className="two-up">
          <Field label="Phone number" name="phone" type="tel" autoComplete="tel" {...field} />
          <Field label="Current role" name="current_role" {...field} />
          <Field label="Current company" name="current_company" {...field} />
          <Field label="Years of experience" name="experience_years" type="number" min="0" step="any" {...field} />
          <Field label="Current CTC (LPA)" name="current_ctc" type="number" min="0" step="any" {...field} />
          <Field label="Expected CTC (LPA)" name="expected_ctc" type="number" min="0" step="any" {...field} />
        </div>
      </details>
    </Card>
  );
}
