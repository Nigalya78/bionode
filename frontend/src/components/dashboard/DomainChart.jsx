import React from "react";
import { isParticipant } from "../../utils/rbac";

const DomainChart = ({
  trials = 0,
  enrollments = 0,
  observations = 0,
  adverseEvents = 0,
  role = "",
}) => {
  const userIsParticipant = isParticipant(role);

  const data = userIsParticipant
    ? [
        { label: "Available Trials", value: trials, color: "#2FD18A" },
        { label: "My Enrollments", value: enrollments, color: "#38BDF8" },
        { label: "Reported Events", value: adverseEvents, color: "#F5B942" },
      ]
    : [
        { label: "Trials", value: trials, color: "#2FD18A" },
        { label: "Enrollments", value: enrollments, color: "#38BDF8" },
        { label: "Observations", value: observations, color: "#39E69A" },
        { label: "Adverse Events", value: adverseEvents, color: "#F5B942" },
      ];

  const maxValue = Math.max(...data.map((item) => item.value), 1);
  const totalItems = userIsParticipant
    ? trials + enrollments + adverseEvents
    : trials + enrollments + observations + adverseEvents;

  return (
    <div className="domain-chart">
      <div className="chart-header-row">
        <h2>System Overview</h2>
        <span className="chart-metric-total">
          {totalItems} total entities
        </span>
      </div>

      <div className="chart-area">
        {data.map((item, index) => {
          const height = Math.max((item.value / maxValue) * 100, item.value > 0 ? 6 : 2);

          return (
            <div className="chart-column" key={item.label}>
              <div className="chart-value">
                {item.value}
              </div>

              <div className="chart-bar-wrapper">
                <div
                  className="chart-bar"
                  style={{
                    height: `${height}%`,
                    background: `linear-gradient(180deg, ${item.color} 0%, #10251D 100%)`,
                    boxShadow: `0 0 14px ${item.color}40`,
                    animationDelay: `${index * 120 + 80}ms`,
                  }}
                  title={`${item.label}: ${item.value}`}
                />
              </div>

              <div className="chart-label">
                {item.label}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DomainChart;