import { Button } from "../Button";
import { Icon } from "../Icon";

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="card state-panel state-panel--centered">
      <div className="state-badge state-badge--error" aria-hidden="true">
        <Icon name="error" filled />
      </div>
      <h3 className="state__title">Could not load recommendations</h3>
      <p className="state__copy">{message}</p>
      <div className="state__actions">
        <Button type="button" onClick={onRetry}>
          Retry search
        </Button>
      </div>
    </div>
  );
}
