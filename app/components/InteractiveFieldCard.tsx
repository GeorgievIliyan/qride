"use client";

import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Car, Tag, Palette, Zap, Hash, User, Mail, Phone, Calendar, MapPin, Clock, FileText, Map, Info } from "lucide-react";
import Link from "next/link";
import dynamic from "next/dynamic";

const MapComponent = dynamic(() => import("../components/MapComponent"), {
  ssr: false,
  loading: () => <div className="w-full h-full bg-muted animate-pulse flex items-center justify-center">Зареждане на карта...</div>
});

const iconMap: Record<string, React.ElementType> = {
  brand: Car, model: Tag, license: Hash, color: Palette, fuel_type: Zap,
  owner: User, email: Mail, telephone: Phone, registered: Calendar,
  location: MapPin, locationSimple: MapPin, time: Clock, notes: FileText,
};

interface Props {
  fieldKey: string;
  label: string;
  value: any;
  rawValue?: any;
}

export function InteractiveFieldCard({ fieldKey, label, value, rawValue }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const Icon = iconMap[fieldKey] || Info;
  const isLocation = fieldKey === "location" && Array.isArray(rawValue);

  const content = (
    <CardContent className="flex flex-col sm:flex-row items-center gap-4 py-6 sm:py-4 px-5 text-center sm:text-left">
      {/* Icon Container */}
      <span className="flex h-12 w-12 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
        <Icon className="h-6 w-6 sm:h-5 sm:w-5 text-primary" aria-hidden="true" />
      </span>

      {/* Text Container */}
      <div className="flex-1 min-w-0 w-full">
        <p className="text-xs sm:text-sm text-muted-foreground capitalize mb-0.5">
          {label.replace(/_/g, " ")}
        </p>
        <p className="text-base font-medium text-foreground break-words sm:truncate">
          {fieldKey === "notes" && (!value || value === "") ? (
            <span className="text-muted-foreground">Няма добавени бележки</span>
          ) : value}
        </p>
      </div>

      {/* Decorative/Action Icon */}
      {isLocation && (
        <Map className="h-5 w-5 text-muted-foreground opacity-50 sm:opacity-100" aria-hidden="true" />
      )}
    </CardContent>
  );

  if (isLocation) {
    return (
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Card className="shadow-sm hover:shadow-md transition-shadow cursor-pointer">
            {content}
          </Card>
        </DialogTrigger>
        <DialogContent className="max-w-[95vw] sm:max-w-3xl rounded-lg">
          <DialogHeader className="text-center sm:text-left">
            <DialogTitle className="flex items-center justify-center sm:justify-start gap-2">
              <MapPin className="h-5 w-5 text-primary" />
              Местоположение
            </DialogTitle>
            <DialogDescription>
              Преглед на точното местоположение на картата
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="w-full h-[300px] sm:h-[400px] rounded-lg overflow-hidden border">
              <MapComponent coordinates={rawValue} />
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <Button variant="outline" className="flex-1" asChild>
                <Link href={`https://www.google.com/maps/search/?api=1&query=${rawValue[0]},${rawValue[1]}`} target="_blank">
                  <MapPin className="mr-2 h-4 w-4" />
                  Google Maps
                </Link>
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Card className="shadow-sm hover:shadow-md transition-shadow">
      {content}
    </Card>
  );
}