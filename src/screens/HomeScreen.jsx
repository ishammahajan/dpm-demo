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
  },
  {
    id: "weight",
    label: "Weight",
    icon: Scale,
  },
  {
    id: "workout",
    label: "Workout",
    icon: Dumbbell,
  },
  {
    id: "steps",
    label: "Steps",
    icon: Footprints,
  },
  {
    id: "sleep",
    label: "Sleep",
    icon: MoonStar,
  },
  {
    id: "water",
    label: "Water",
    icon: Droplets,
  },
];

function formatCalorieTarget(calorieTarget) {
  const parsedTarget = Number.parseInt(String(calorieTarget), 10);

  if (!Number.isFinite(parsedTarget) || parsedTarget <= 0) {
    return "Target: -- kcal/day";
  }

  return `Target: ${parsedTarget.toLocaleString("en-IN")} kcal/day`;
}

export function HomeScreen({
  calorieTarget = 1800,
  membershipLabel = "Premium",
  onGenerateMealPlan = () => {},
}) {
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
