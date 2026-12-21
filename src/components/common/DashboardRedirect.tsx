import { useAuth } from "../../context/AuthContext";

const DashboardRedirect = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background p-10">
      <h1 className="text-2xl font-bold text-primary">
        Welcome to Deskly, {user?.name}!
      </h1>

      <p className="mt-2 text-text-secondary">
        You are logged in as {user?.role}.
      </p>
    </div>
  );
};

export default DashboardRedirect;