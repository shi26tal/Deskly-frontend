
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: number;
  description: string;
  icon: LucideIcon;
  iconColor: string;
  iconBackground: string;
}

const StatCard = ({
  title,
  value,
  description,
  icon: Icon,
  iconColor,
  iconBackground,
}: StatCardProps) => {
  return (
    <div className="rounded-xl border border-border bg-white p-5 shadow-sm">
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

        <div className={`flex h-11 w-11 items-center justify-center rounded-lg ${iconBackground}`}>
          <Icon size={21} className={iconColor} />
        </div>
      </div>
    </div>
  );
};

export default StatCard;
