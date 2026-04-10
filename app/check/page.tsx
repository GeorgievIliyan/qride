import { decrypt } from "@/lib/misc";
import { AlertCircle, Car, Info, Tag, Palette, Zap, Hash } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

type Props = {
  searchParams: Promise<{
    userId?: string;
    carId?: string;
  }>;
};

const URL = process.env.URL;
console.log(URL);

/* ─── field icon map ─────────────────────────────────────── */
const fieldIcons: Record<string, React.ElementType> = {
  brand: Car,
  model: Tag,
  license: Hash,
  color: Palette,
  fuel_type: Zap,
};

/* ─── sub-components ────────────────────────────────────── */

function ErrorState({ message }: { message: string }) {
  return (
    <main className="min-h-screen bg-background flex items-center justify-center p-6 font-sans">
      <Card className="w-full max-w-md border-destructive/40 bg-card">
        <CardHeader className="flex flex-row items-center gap-3 pb-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-destructive/15">
            <AlertCircle className="h-5 w-5 text-destructive-foreground" aria-hidden="true" />
          </span>
          <CardTitle className="text-base text-foreground">Request Failed</CardTitle>
        </CardHeader>
        <Separator className="mb-4" />
        <CardContent>
          <p className="text-sm text-muted-foreground leading-relaxed">{message}</p>
        </CardContent>
      </Card>
    </main>
  );
}

interface RowProps {
  label: string;
  value: string;
  Icon?: React.ElementType;
}

function InfoRow({ label, value, Icon }: RowProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <span className="flex items-center gap-2 text-sm text-muted-foreground capitalize">
        {Icon && <Icon className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />}
        {label.replace(/_/g, " ")}
      </span>
      <span className="text-sm font-medium text-foreground text-right">{value}</span>
    </div>
  );
}

/* ─── page ──────────────────────────────────────────────── */

const CheckPage = async ({ searchParams }: Props) => {
  const { userId, carId } = await searchParams;

  if (!userId || !carId) {
    return <ErrorState message="Missing userId or carId in URL parameters." />;
  }

  const res = await fetch(
    `${URL}/api/check?userId=${userId}&carId=${carId}`,
    { cache: "no-store" }
  );

  const data = await res.json();

  if (!data.success) {
    return <ErrorState message={data.error} />;
  }

  const { car, info } = data.data;

  return (
    <main className="min-h-screen bg-background font-sans">
      {/* top bar accent */}
      <div className="h-0.5 w-full bg-primary" aria-hidden="true" />

      <div className="mx-auto max-w-2xl px-4 py-10 space-y-6">

        {/* header */}
        <header className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10">
              <Car className="h-4 w-4 text-primary" aria-hidden="true" />
            </span>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground text-balance">
              Check Result
            </h1>
          </div>
          <p className="text-sm text-muted-foreground pl-10">
            Vehicle details retrieved successfully.
          </p>
        </header>

        {/* additional info — displayed first */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10">
                <Info className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              </span>
              <CardTitle className="text-sm font-semibold text-foreground uppercase tracking-widest">
                Additional Info
              </CardTitle>
            </div>
          </CardHeader>
          <Separator />
          <CardContent className="pt-2">
            {info ? (
              <div className="divide-y divide-border">
                {Object.entries(info).map(([key, value]) =>
                  key !== "_id" && key !== "userId" && key !== "carId" ? (
                    <InfoRow
                      key={key}
                      label={key}
                      value={
                        key === "email" || key === "telephone"
                          ? decrypt(String(value))
                          : String(value)
                      }
                    />
                  ) : null
                )}
              </div>
            ) : (
              <p className="py-4 text-sm text-muted-foreground italic text-center">
                No additional information available.
              </p>
            )}
          </CardContent>
        </Card>

        {/* car information — displayed second */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10">
                  <Car className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                </span>
                <CardTitle className="text-sm font-semibold text-foreground uppercase tracking-widest">
                  Car Information
                </CardTitle>
              </div>
              <Badge
                variant="outline"
                className="border-primary/40 text-primary bg-primary/10 text-xs"
              >
                {car.fuel_type}
              </Badge>
            </div>
          </CardHeader>
          <Separator />
          <CardContent className="pt-2 divide-y divide-border">
            {(
              [
                { key: "brand", label: "Brand", value: car.brand },
                { key: "model", label: "Model", value: car.model },
                { key: "license", label: "License", value: car.license },
                { key: "color", label: "Color", value: car.color },
                { key: "fuel_type", label: "Fuel Type", value: car.fuel_type },
              ] as const
            ).map(({ key, label, value }) => (
              <InfoRow
                key={key}
                label={label}
                value={String(value)}
                Icon={fieldIcons[key]}
              />
            ))}
          </CardContent>
        </Card>
      </div>
    </main>
  );
};

export default CheckPage;
