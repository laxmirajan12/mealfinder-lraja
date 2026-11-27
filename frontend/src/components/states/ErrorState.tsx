import { Button } from "../Button";
import { Icon } from "../Icon";

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="card state state--error">
      <div className="state__orb state__orb--error" aria-hidden="true">
        <span className="material-symbols-outlined filled">error</span>
      </div>
      <h2 className="state__title">We couldn't get recommendations</h2>
      <p className="state__copy">{message}</p>
      <div className="state__actions">
        <Button type="button" onClick={onRetry}>
          <Icon name="refresh" />
          Try again
        </Button>
      </div>
    </div>
  );
}
