import {
  Droplets,
  Dumbbell,
  Footprints,
  MoonStar,
  Scale,
  UtensilsCrossed,
} from "lucide-react";

const STATIC_TRACKERS = [
  {
    id: "track-food",
    label: "Track Food",
    icon: UtensilsCrossed,
    supportsCounter: true,
  },
  {
    id: "weight",
    label: "Weight",
    icon: Scale,
    supportsCounter: false,
  },
  {
    id: "workout",
    label: "Workout",
    icon: Dumbbell,
    supportsCounter: true,
  },
  {
    id: "steps",
    label: "Steps",
    icon: Footprints,
    supportsCounter: true,
  },
  {
    id: "sleep",
    label: "Sleep",
    icon: MoonStar,
    supportsCounter: true,
  },
  {
    id: "water",
    label: "Water",
    icon: Droplets,
    supportsCounter: true,
  },
];

function formatCalorieTarget(calorieTarget) {
  const parsedTarget = Number.parseInt(String(calorieTarget), 10);

  if (!Number.isFinite(parsedTarget) || parsedTarget <= 0) {
    return "Target: -- kcal/day";
  }

  return `Target: ${parsedTarget.toLocaleString("en-IN")} kcal/day`;
}

function formatTrackerCount(trackerId, trackerCount) {
  if (trackerId === "steps") {
    return trackerCount.toLocaleString("en-IN");
  }

  return String(trackerCount);
}

export function HomeScreen({
  calorieTarget = 1800,
  membershipLabel = "Premium",
  onGenerateMealPlan = () => {},
  trackerCounts = {},
  onIncrementTracker = () => {},
  onDecrementTracker = () => {},
}) {
  function getTrackerCount(trackerId) {
    const parsedCount = Number.parseInt(String(trackerCounts?.[trackerId]), 10);

    if (!Number.isFinite(parsedCount) || parsedCount < 0) {
      return 0;
    }

    return parsedCount;
  }

  return (
    <section className="home-screen" aria-label="Home screen">
      <header className="home-promo-header">
        <div className="home-identity-row">
          <div className="home-avatar-circle" aria-hidden="true">
            A
          </div>

          <div className="home-identity-copy">
            <p className="home-identity-greeting">Welcome back</p>
            <h1 className="home-identity-name">Ananya</h1>
          </div>

          <span className="home-membership-pill">{membershipLabel}</span>
        </div>

        <article className="home-brand-card" aria-label="HealthifyMe promotion">
          <p className="home-brand-kicker">HealthifyMe Smart</p>
          <h2 className="home-brand-title">Coach your nutrition with AI precision</h2>
          <p className="home-brand-note">
            Smarter recommendations, cleaner groceries, and less meal stress in one flow.
          </p>
        </article>
      </header>

      <div className="home-content-wrap">
        <section className="home-trackers-card" aria-label="Your Trackers">
          <div className="home-section-heading-row">
            <h2 className="home-section-heading">Your Trackers</h2>
          </div>

          <ul className="home-tracker-list">
            {STATIC_TRACKERS.map((tracker) => {
              const Icon = tracker.icon;
              const trackerCount = getTrackerCount(tracker.id);
              const helperText =
                tracker.id === "track-food"
                  ? formatCalorieTarget(calorieTarget)
                  : "Daily tracker";

              return (
                <li className="home-tracker-row" key={tracker.id}>
                  <span className="home-tracker-icon" aria-hidden="true">
                    <Icon size={15} />
                  </span>

                  <span className="home-tracker-copy-wrap">
                    <span className="home-tracker-title">{tracker.label}</span>
                    <span className="home-tracker-meta">{helperText}</span>
                  </span>

                  {tracker.supportsCounter ? (
                    <span className="home-tracker-controls">
                      <button
                        type="button"
                        className="home-tracker-adjust-button"
                        onClick={() => onDecrementTracker(tracker.id)}
                        disabled={trackerCount <= 0}
                        aria-label={`Decrease ${tracker.label}`}
                      >
                        -
                      </button>
                      <span className="home-tracker-count" aria-live="polite">
                        {formatTrackerCount(tracker.id, trackerCount)}
                      </span>
                      <button
                        type="button"
                        className="home-tracker-adjust-button"
                        onClick={() => onIncrementTracker(tracker.id)}
                        aria-label={`Increase ${tracker.label}`}
                      >
                        +
                      </button>
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </section>

        <section className="home-meal-cta-card" aria-label="Plan meals and order groceries">
          <p className="home-meal-cta-kicker">Ria Assistant</p>
          <h2 className="home-meal-cta-title">Plan &amp; Order Your Meals</h2>
          <p className="home-meal-cta-note">
            Let Ria plan your week and order groceries in one tap
          </p>

          <button
            type="button"
            className="home-meal-cta-button"
            onClick={onGenerateMealPlan}
          >
            Generate Meal Plan -&gt;
          </button>
        </section>
      </div>
    </section>
  );
}
