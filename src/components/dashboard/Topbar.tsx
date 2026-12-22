import { useAuth } from "../../context/AuthContext";

interface TopbarProps {
  title: string;
}

const Topbar = ({ title }: TopbarProps) => {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-white px-6">
      <h1 className="text-lg font-semibold text-primary">
        {title}
      </h1>

      <div className="text-right">
        <p className="text-sm font-semibold text-primary">
          {user?.name}
        </p>

        <p className="text-xs capitalize text-text-secondary">
          {user?.role}
        </p>
      </div>
    </header>
  );
};

export default Topbar;