import {
  Block,
  DirectionsRun,
  DirectionsWalk,
  Hiking,
  PedalBike,
  Pool,
  Rowing,
  SportsScore,
  type SvgIconComponent,
} from "@mui/icons-material";

const icons: Record<string, SvgIconComponent> = {
  Hiking,
  "Mountain Biking": PedalBike,
  None: Block,
  "Rowing (e.g. Kayaking)": Rowing,
  Running: DirectionsRun,
  Swimming: Pool,
  Walking: DirectionsWalk,
};

/** The symbol of an activity from `activities.json`. */
export default function ActivityIcon(props: { name: string }) {
  const Icon = icons[props.name] ?? SportsScore;
  return <Icon />;
}
