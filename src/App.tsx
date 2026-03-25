import ProfileForm from "./components/ProfileForm";

export default function App() {
  return (
    <main className="page">
      <h1>Профіль користувача</h1>
      <p className="subtitle">Форма з валідацією на клієнті: react-hook-form + zod.</p>

      <ProfileForm />
    </main>
  );
}

