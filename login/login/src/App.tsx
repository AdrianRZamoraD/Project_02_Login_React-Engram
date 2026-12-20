import { AuthProvider } from "./context";
import { LoginForm } from "./features/auth/components";
import "./index.css";

function LoginPage() {
  const handleLoginSuccess = () => {
    // In a real app, this would redirect to the dashboard
    alert("Acceso válido!");
    // window.location.href = '/dashboard';
  };

  return (
    <main className="login-page">
      <div className="login-card">
        <LoginForm onSuccess={handleLoginSuccess} />
      </div>
    </main>
  );
}

function App() {
  return (
    <AuthProvider>
      <LoginPage />
    </AuthProvider>
  );
}

export default App;
