import { Card, Chip, Divider } from "@bsommers/framekit/chakra";
import { ThemeRoot, ConfidentialityBanner } from "@bsommers/framekit/react";
import { theme } from "./theme";

const features = [
  { title: "Shapes", chips: ["pill", "chamfer"] },
  { title: "Variants", chips: ["solid", "glass"] },
  { title: "Themes", chips: ["default", "gis"] },
];

function Body() {
  return (
    <main style={{ maxWidth: 880, margin: "0 auto", padding: 24 }}>
      <h1>__APP_TITLE__</h1>
      <Chip tone="primary">Get started</Chip>
      <Divider variant="fade" label="What you get" />
      <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
        {features.map((f) => (
          <Card key={f.title} interactive>
            <h3>{f.title}</h3>
            {f.chips.map((c) => (
              <Chip key={c}>{c}</Chip>
            ))}
          </Card>
        ))}
      </div>
    </main>
  );
}

export default function App() {
  if (!theme) return <Body />;
  return (
    <ThemeRoot theme={theme}>
      <ConfidentialityBanner />
      <Body />
    </ThemeRoot>
  );
}
