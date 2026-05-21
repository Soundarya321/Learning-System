import { Link } from "react-router-dom";
import AcademyIcon from "./AcademyIcon";

const EmptyState = ({
  title,
  description,
  icon = "spark",
  actionLabel,
  actionTo,
  actionClassName = "solid",
}) => {
  return (
    <div className="empty-state-card">
      <AcademyIcon name={icon} className="empty-state-icon" />
      <div className="stack-sm">
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
      {actionLabel && actionTo && (
        <Link className={actionClassName} to={actionTo}>
          {actionLabel}
        </Link>
      )}
    </div>
  );
};

export default EmptyState;