import AcademyIcon from "./AcademyIcon";

const LoadingState = ({ label = "Loading workspace..." }) => {
  return (
    <div className="empty-state-card loading-state-card" aria-live="polite">
      <AcademyIcon name="spark" className="empty-state-icon loading-spin" />
      <div className="stack-sm">
        <h3>{label}</h3>
        <p>Please wait while the latest content is prepared.</p>
      </div>
    </div>
  );
};

export default LoadingState;