import { Icon, featureIcons } from "../Icon";
import { Action, dock, items } from "../items";

const paths: Record<number, string> = {
  [Action.Study]: "/study",
  [Action.Planner]: "/planner",
  [Action.Growth]: "/growth",
  [Action.Community]: "/community",
};

export function Shortcuts({
  active,
  className,
  reset,
}: {
  active: number;
  className: string;
  reset?: () => void;
}) {
  return (
    <div className={className} role="navigation" aria-label="Study shortcuts">
      <a href="/">
        <Icon name="home" />
        <span>Study room</span>
      </a>
      {dock.map((id) => {
        const content = (
          <>
            <Icon name={featureIcons[id]} />
            <span>{items[id]}</span>
          </>
        );
        if (id === active && reset)
          return (
            <button key={id} aria-current="page" onClick={reset}>
              {content}
            </button>
          );
        return (
          <a
            key={id}
            aria-current={id === active ? "page" : undefined}
            href={
              id === active && id === Action.Growth ? "#progress" : paths[id]
            }
          >
            {content}
          </a>
        );
      })}
    </div>
  );
}
