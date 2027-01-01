
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: number;
  description: string;
  icon: LucideIcon;
  iconColor: string;
  iconBackground: string;
  className?: string;
  variant?: "default" | "admin";
}

const StatCard = ({
  title,
  value,
  description,
  icon: Icon,
  iconColor,
  iconBackground,
  className = "",
  variant = "default",
}: StatCardProps) => {
  return (
    <div
      className={
        variant === "admin"
          ? `min-h-23.5 rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-none ${className}`
          : `rounded-xl border border-border bg-white p-5 shadow-sm ${className}`
      }
    >
      {variant === "admin" ? (
        <>
          <p className="text-xs font-semibold text-gray-500">
            {title}
          </p>

          <h3 className="mt-2 text-2xl font-bold text-primary">
            {value}
          </h3>
          <p className="mt-2 text-xs text-text-secondary">
              {description}
            </p>
        </>
      ) : (
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-text-secondary">
              {title}
            </p>

            <h3 className="mt-3 text-3xl font-bold text-primary">
              {value}
            </h3>

            <p className="mt-2 text-xs text-text-secondary">
              {description}
            </p>
          </div>

          <div
            className={`flex h-11 w-11 items-center justify-center rounded-lg ${iconBackground}`}
          >
            <Icon size={21} className={iconColor} />
          </div>
        </div>
      )}
    </div>
  );
};

export default StatCard;
