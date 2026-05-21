import { Link } from "react-router-dom";
import EmptyState from "../components/EmptyState";

const NotFoundPage = () => (
  <section className="panel reveal-up">
    <EmptyState
      icon="compass"
      title="Page not found"
      description="The page you requested does not exist or has moved. Return to the academy home and continue the demo from there."
      actionLabel="Back to Home"
      actionTo="/"
    />
  </section>
);

export default NotFoundPage;
