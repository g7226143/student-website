import { Icon, featureIcons } from "../Icon";
import { Action, dock, items } from "../items";
import s from "./community.module.css";

export function Navigation({
  open,
  reset,
  saved,
  toggle,
}: {
  open: (id: number) => void;
  reset: () => void;
  saved: boolean;
  toggle: () => void;
}) {
  return (
    <div className={s.rail}>
      <div className={s.nav} role="navigation" aria-label="Study shortcuts">
        <a href="/">
          <Icon name="home" />
          <span>Study room</span>
        </a>
        {dock.map((id) => {
          if (id === Action.Planner || id === Action.Growth)
            return (
              <a key={id} href={id === Action.Planner ? "/planner" : "/growth"}>
                <Icon name={featureIcons[id]} />
                <span>{items[id]}</span>
              </a>
            );
          const here = id === Action.Community;
          return (
            <button
              key={id}
              aria-current={here ? "page" : undefined}
              onClick={() => (here ? reset() : open(id))}
            >
              <Icon name={featureIcons[id]} />
              <span>{items[id]}</span>
            </button>
          );
        })}
      </div>
      <div className={s.more}>
        <button aria-pressed={saved} onClick={toggle}>
          <Icon name="bookmark" />
          Saved posts
        </button>
        <button onClick={() => open(Action.Community)}>
          <Icon name="people" />
          Study circles
        </button>
        <span>
          <Icon name="comment" />
          Messages <small>Soon</small>
        </span>
        <span>
          <Icon name="question" />
          Doubts <small>Soon</small>
        </span>
      </div>
      <p className={s.demo}>
        <Icon name="moon" /> Local demo
      </p>
      <p className={s.disclaimer}>
        Fictional students. Your posts and reactions stay in this tab.
      </p>
    </div>
  );
}
