import { decrypt } from "@/lib/misc";
import { AlertCircle, Car, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { InteractiveFieldCard } from "../components/InteractiveFieldCard";

type Props = {
  searchParams: Promise<{
    userId?: string;
    carId?: string;
  }>;
};

const URL = process.env.NEXT_PUBLIC_URL || "http://localhost:3000";

// Formatting helpers
function formatFieldLabel(key: string): string {
  const labelMap: Record<string, string> = {
    locationSimple: "Местоположение",
    time: "Собственикът се връща след",
    notes: "Допълнителни бележки",
    fuel_type: "Тип гориво",
    telephone: "Телефонен номер",
    owner: "Собственик",
    email: "Имейл",
    registered: "Регистриран",
    location: "Местоположение",
    brand: "Марка",
    model: "Модел",
    license: "Регистрационен номер",
    color: "Цвят",
  };
  return labelMap[key] || key.replace(/_/g, " ");
}

function formatFieldValue(key: string, value: any): string {
  if (key === "email" || key === "telephone") return decrypt(String(value));
  if (key === "time") return `Собственикът ще се върне след ${value}`;
  if (key === "location" && Array.isArray(value)) return `${value[0]}, ${value[1]}`;
  return String(value);
}

export default async function CheckPage({ searchParams }: Props) {
  const { userId, carId } = await searchParams;

  if (!userId || !carId) {
    return <ErrorState message="Липсва userId или carId в URL параметрите." />;
  }

  let data;
  try {
    const res = await fetch(
      `${URL}/api/check?userId=${userId}&carId=${carId}`,
      { cache: "no-store" }
    );
    const result = await res.json();
    
    if (!result.success) return <ErrorState message={result.error} />;
    data = result.data;
  } catch (err) {
    return <ErrorState message="Възникна грешка при зареждането на данните." />;
  }

  const { car, info } = data;
  const displayableInfoFields = info
    ? Object.entries(info).filter(([key]) => !["_id", "userId", "carId"].includes(key))
    : [];

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-2xl px-4 py-10 space-y-8">

        {/* Owner Info Section */}
        {displayableInfoFields.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-4">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                <Info className="h-4 w-4 text-primary" />
              </span>
              <h2 className="text-base font-semibold text-foreground">Данни за собственика</h2>
            </div>
            <div className="grid gap-3">
              {displayableInfoFields.map(([key, value]) => (
                <InteractiveFieldCard
                  key={key}
                  fieldKey={key}
                  label={formatFieldLabel(key)}
                  value={key === "notes" ? value : formatFieldValue(key, value)}
                  rawValue={value}
                />
              ))}
            </div>
          </section>
        )}

        {/* Car Info Section */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                <Car className="h-4 w-4 text-primary" />
              </span>
              <h2 className="text-base font-semibold text-foreground">Данни за превозното средство</h2>
            </div>
          </div>
          <div className="grid gap-3">
            {["brand", "model", "license", "color", "fuel_type"].map((key) => (
              <InteractiveFieldCard
                key={key}
                fieldKey={key}
                label={formatFieldLabel(key)}
                value={String(car[key])}
              />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <main className="min-h-screen bg-background flex items-center justify-center p-6">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="flex flex-row items-center gap-3">
          <AlertCircle className="h-5 w-5 text-destructive" />
          <CardTitle className="text-lg">Нещо се обърка</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground bg-muted/50 rounded-lg p-3">{message}</p>
        </CardContent>
      </Card>
    </main>
  );
}