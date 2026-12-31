
import { useEffect, useState } from "react";
import {
  Bell,
  MessageCircle,
  CheckCircle,
  TicketIcon,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";
import {
  getActivities,
  type Activity,
} from "../../services/activityService";

const AgentNotificationsPage = () => {
  const { accessToken } = useAuth();
  const navigate = useNavigate();

  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch agent notifications
  useEffect(() => {
    const fetchActivities = async () => {
      if (!accessToken) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const data = await getActivities(accessToken);
        setActivities(data);
      } catch (error) {
        console.error("Failed to fetch agent notifications:", error);
        setError("Unable to load notifications. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchActivities();
  }, [accessToken]);

  // Notification icons
  const getActivityIcon = (type: Activity["type"]) => {
    if (type === "message") return MessageCircle;
    if (type === "ticket_resolved") return CheckCircle;

    return TicketIcon;
  };

  // Notification colors
  const getActivityStyle = (type: Activity["type"]) => {
    if (type === "message") return "bg-blue-50 text-blue-600";
    if (type === "ticket_resolved") return "bg-green-50 text-green-600";

    return "bg-amber-50 text-amber-600";
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div>
        <h1 className="text-2xl font-bold text-primary">
          Notifications
        </h1>

        <p className="mt-1 text-sm text-text-secondary">
          Stay updated on your assigned tickets and customer conversations.
        </p>
      </div>

      {/* Notification list */}
      <div className="rounded-xl border border-border bg-white">
        <div className="border-b border-border px-5 py-4">
          <h2 className="font-semibold text-primary">
            Recent Updates
          </h2>

          <p className="mt-1 text-xs text-text-secondary">
            Your latest 10 activity updates
          </p>
        </div>

        {loading ? (
          <p className="p-6 text-sm text-text-secondary">
            Loading notifications...
          </p>
        ) : error ? (
          <p className="p-6 text-sm text-red-600">
            {error}
          </p>
        ) : activities.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <Bell
              size={30}
              className="mx-auto text-text-secondary"
            />

            <p className="mt-3 text-sm font-medium text-primary">
              No notifications yet
            </p>

            <p className="mt-1 text-xs text-text-secondary">
              Updates about your assigned tickets will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {activities.map((activity) => {
              const Icon = getActivityIcon(activity.type);

              return (
                <button
                  key={activity.id}
                  onClick={() =>
                    navigate(`/agent/tickets/${activity.ticket_id}`)
                  }
                  className="flex w-full gap-4 px-5 py-5 text-left transition-colors hover:bg-background"
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${getActivityStyle(activity.type)}`}
                  >
                    <Icon size={19} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-primary">
                      {activity.title}
                    </p>

                    <p className="mt-1 text-xs font-medium text-secondary">
                      #{activity.ticket_id} · {activity.ticket_subject}
                    </p>

                    <p className="mt-2 text-sm text-text-secondary">
                      {activity.description}
                    </p>

                    <p className="mt-2 text-xs text-text-secondary">
                      {new Date(activity.created_at).toLocaleString()}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AgentNotificationsPage;
