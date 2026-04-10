import { decrypt } from "@/lib/misc";
import { AlertCircle, Car, Info, Tag, Palette, Zap, Hash, User, Mail, Phone, Calendar, MapPin, Clock, FileText, Map } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import React from "react";

type Props = {
  searchParams: Promise<{
    userId?: string;
    carId?: string;
  }>;
};

const URL = process.env.URL;

/* ─── field icon map ─────────────────────────────────────── */
const carFieldIcons: Record<string, React.ElementType> = {
  brand: Car,
  model: Tag,
  license: Hash,
  color: Palette,
  fuel_type: Zap,
};

const infoFieldIcons: Record<string, React.ElementType> = {
  owner: User,
  email: Mail,
  telephone: Phone,
  registered: Calendar,
  location: MapPin,
  locationSimple: MapPin,
  time: Clock,
  notes: FileText,
};

/* ─── sub-components ────────────────────────────────────── */

function ErrorState({ message }: { message: string }) {
  return (
    <main className="min-h-screen bg-background flex items-center justify-center p-6">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="flex flex-row items-center gap-3 pb-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive/10">
            <AlertCircle className="h-5 w-5 text-destructive" aria-hidden="true" />
          </span>
          <div>
            <CardTitle className="text-lg text-foreground">Something went wrong</CardTitle>
            <p className="text-sm text-muted-foreground">We couldn&apos;t complete your request</p>
          </div>
        </CardHeader>
        <CardContent className="pt-2">
          <p className="text-sm text-muted-foreground leading-relaxed bg-muted/50 rounded-lg p-3">
            {message}
          </p>
        </CardContent>
      </Card>
    </main>
  );
}

interface FieldCardProps {
  label: string;
  value: string | number[] | React.ReactNode;
  Icon?: React.ElementType;
  isLocation?: boolean;
  coordinates?: number[];
}

function FieldCard({ label, value, Icon, isLocation, coordinates }: FieldCardProps) {
  const displayValue = typeof value === 'string' || typeof value === 'number' ? value : null;

  const content = (
    <Card className="shadow-sm hover:shadow-md transition-shadow">
      <CardContent className="flex items-center gap-4 py-4 px-5">
        {Icon && (
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
            <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
          </span>
        )}
        <div className="flex-1 min-w-0">
          <p className="text-sm text-muted-foreground capitalize">{label.replace(/_/g, " ")}</p>
          {typeof value === 'object' && !React.isValidElement(value) ? (
            <p className="text-base font-medium text-foreground">
              {Array.isArray(value) ? value.join(", ") : JSON.stringify(value)}
            </p>
          ) : (
            <p className="text-base font-medium text-foreground truncate">{value}</p>
          )}
        </div>
        {isLocation && coordinates && (
          <Map className="h-5 w-5 text-muted-foreground shrink-0" aria-hidden="true" />
        )}
      </CardContent>
    </Card>
  );

  if (isLocation && coordinates && coordinates.length === 2) {
    return (
      <Dialog>
        <DialogTrigger asChild>
          <button type="button" className="cursor-pointer w-full text-left">
            {content}
          </button>
        </DialogTrigger>
        <DialogContent className="max-w-3xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" />
              Location Details
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="rounded-lg bg-muted/50 p-4">
              <p className="text-sm text-muted-foreground mb-1">Coordinates</p>
              <p className="text-base font-medium text-foreground">
                {coordinates[0]}, {coordinates[1]}
              </p>
            </div>
            <div className="w-full h-[400px] rounded-lg overflow-hidden border">
              <iframe
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
                src={`https://www.google.com/maps/embed/v1/place?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&q=${coordinates[0]},${coordinates[1]}`}
              />
            </div>
            <div className="flex gap-2">
              <Button asChild variant="outline" className="flex-1">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${coordinates[0]},${coordinates[1]}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MapPin className="h-4 w-4 mr-2" />
                  Open in Google Maps
                </a>
              </Button>
              <Button asChild variant="outline" className="flex-1">
                <a
                  href={`https://www.openstreetmap.org/?mlat=${coordinates[0]}&mlon=${coordinates[1]}&zoom=15`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Map className="h-4 w-4 mr-2" />
                  Open in OpenStreetMap
                </a>
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return content;
}

/* ─── helper functions ────────────────────────────────────── */

function formatFieldLabel(key: string): string {
  const labelMap: Record<string, string> = {
    locationSimple: "Location",
    time: "Owner Returns In",
    notes: "Additional Notes",
    fuel_type: "Fuel Type",
    telephone: "Phone Number",
  };

  return labelMap[key] || key.replace(/_/g, " ");
}

function formatFieldValue(key: string, value: any): string | React.ReactNode {
  // Handle encrypted fields
  if (key === "email" || key === "telephone") {
    return decrypt(String(value));
  }

  // Handle time field
  if (key === "time") {
    return `The owner will return after ${value}`;
  }

  // Handle location coordinates (display simplified version)
  if (key === "location" && Array.isArray(value)) {
    return `${value[0]}, ${value[1]}`;
  }

  // Default: stringify
  return String(value);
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

  // Filter out internal fields
  const displayableInfoFields = info
    ? Object.entries(info).filter(([key]) => !["_id", "userId", "carId"].includes(key))
    : [];

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-2xl px-4 py-10 space-y-8">

        {/* header card */}
        <Card className="shadow-sm overflow-hidden">
          <CardContent className="flex items-center gap-4 py-5 px-5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10">
              <Car className="h-6 w-6 text-primary" aria-hidden="true" />
            </span>
            <div className="flex-1">
              <h1 className="text-xl font-semibold tracking-tight text-foreground">
                Vehicle Check Complete
              </h1>
              <p className="text-sm text-muted-foreground">
                All details retrieved successfully
              </p>
            </div>
            <Badge className="bg-primary/10 text-primary border-0 text-xs font-medium">
              Verified
            </Badge>
          </CardContent>
        </Card>

        {/* additional info section */}
        {displayableInfoFields.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-4">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                <Info className="h-4 w-4 text-primary" aria-hidden="true" />
              </span>
              <h2 className="text-base font-semibold text-foreground">Owner Details</h2>
            </div>
            <div className="grid gap-3">
              {displayableInfoFields.map(([key, value]) => {
                const isLocationCoords = key === "location" && Array.isArray(value);

                return (
                  <FieldCard
                    key={key}
                    label={formatFieldLabel(key)}
                    value={formatFieldValue(key, value)}
                    Icon={infoFieldIcons[key] || Info}
                    isLocation={isLocationCoords}
                    coordinates={isLocationCoords ? (value as number[]) : undefined}
                  />
                );
              })}
            </div>
          </section>
        )}

        {/* car info section */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                <Car className="h-4 w-4 text-primary" aria-hidden="true" />
              </span>
              <h2 className="text-base font-semibold text-foreground">Vehicle Details</h2>
            </div>
            <Badge variant="outline" className="border-primary/30 text-primary bg-primary/5 text-xs">
              {car.fuel_type}
            </Badge>
          </div>
          <div className="grid gap-3">
            {(
              [
                { key: "brand", label: "Brand", value: car.brand },
                { key: "model", label: "Model", value: car.model },
                { key: "license", label: "License Plate", value: car.license },
                { key: "color", label: "Color", value: car.color },
                { key: "fuel_type", label: "Fuel Type", value: car.fuel_type },
              ] as const
            ).map(({ key, label, value }) => (
              <FieldCard
                key={key}
                label={label}
                value={String(value)}
                Icon={carFieldIcons[key]}
              />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
};

export default CheckPage;