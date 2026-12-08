import React from "react";

const CapacityBar = ({
  current = 0,
  capacity = 0,
  label = "Capacity",
}) => {
  const percentage =
    capacity > 0
      ? Math.min((current / capacity) * 100, 100)
      : 0;

  return (
    <div className="capacity-container">
      <div className="capacity-header">
        <span>{label}</span>
        <span>
          {current} / {capacity}
        </span>
      </div>

      <div className="capacity-track">
        <div
          className="capacity-fill"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="capacity-percentage">
        {Math.round(percentage)}%
      </div>
    </div>
  );
};

export default CapacityBar;