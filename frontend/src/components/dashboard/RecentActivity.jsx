import React from "react";

const RecentActivity = ({ activities = [] }) => {
  return (
    <div className="recent-activity">
      <div className="recent-activity-header">
        <h2>Recent Activity</h2>
        <span className="activity-live-indicator">
          <span className="live-dot" aria-hidden="true" />
          Live Feed
        </span>
      </div>

      {activities.length === 0 ? (
        <div className="activity-empty">
          No recent activity.
        </div>
      ) : (
        <div className="activity-list">
          {activities.map((activity, index) => {
            const type = activity.type;
            const typeBadge =
              type === "trial"
                ? "Trial"
                : type === "enrollment"
                ? "Enrollment"
                : type === "observation"
                ? "Observation"
                : type === "adverseEvent"
                ? "Safety"
                : "Activity";

            return (
              <div
                className={`activity-item activity-type-${type}`}
                key={activity.id || index}
              >
                <div className="activity-icon">
                  {type === "trial"
                    ? "T"
                    : type === "enrollment"
                    ? "E"
                    : type === "observation"
                    ? "O"
                    : type === "adverseEvent"
                    ? "A"
                    : "-"}
                </div>

                <div className="activity-content">
                  <div className="activity-title-row">
                    <div className="activity-title">
                      {activity.title ||
                        activity.description ||
                        "Activity"}
                    </div>
                    <span className={`activity-badge-pill pill-${type}`}>
                      {typeBadge}
                    </span>
                  </div>

                  <div className="activity-time">
                    {activity.date ||
                      activity.timestamp ||
                      "Recently"}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default RecentActivity;