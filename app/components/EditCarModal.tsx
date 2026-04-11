'use client';

import { useState, useEffect } from 'react';
import { Pencil } from 'lucide-react';
import { Car } from '@/types/car';
import { FUEL_TYPES } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface EditCarModalProps {
  userId: string;
  car: Car | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: (updatedCar: Car) => void;
}

export default function EditCarModal({
  userId,
  car,
  open,
  onOpenChange,
  onSuccess,
}: EditCarModalProps) {
  const [form, setForm] = useState({
    brand: '',
    model: '',
    license: '',
    color: '',
    fuel_type: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (car) {
      setForm({
        brand: car.brand,
        model: car.model,
        license: car.license || '',
        color: car.color || '',
        fuel_type: car.fuel_type || '',
      });
    }
  }, [car]);

  const handleSubmit = async () => {
    if (!car) return;
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/cars/${String(car._id)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-api-token': process.env.NEXT_PUBLIC_SECURE_KEY ?? '',
        },
        body: JSON.stringify({ ...form, userId }),
      });

      const data = await response.json();

      if (data.success) {
        onSuccess({ ...car, ...form });
        onOpenChange(false);
      } else {
        setError(data.message || 'Възникна грешка при редактирането.');
      }
    } catch {
      setError('Неуспешна връзка със сървъра.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenChange = (val: boolean) => {
    if (!val) setError(null);
    onOpenChange(val);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Pencil className="w-5 h-5 text-primary" />
            Редактирай автомобил
          </DialogTitle>
          <DialogDescription>
            Промени данните за твоя автомобил.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-5 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-brand">Марка</Label>
              <Input
                id="edit-brand"
                placeholder="напр. BMW"
                value={form.brand}
                onChange={(e) => setForm((p) => ({ ...p, brand: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-model">Модел</Label>
              <Input
                id="edit-model"
                placeholder="напр. X5"
                value={form.model}
                onChange={(e) => setForm((p) => ({ ...p, model: e.target.value }))}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-license">Регистрационен номер</Label>
            <Input
              id="edit-license"
              placeholder="напр. СА 1234 КМ"
              value={form.license}
              onChange={(e) => setForm((p) => ({ ...p, license: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-color">Цвят</Label>
              <Input
                id="edit-color"
                placeholder="напр. Черен"
                value={form.color}
                onChange={(e) => setForm((p) => ({ ...p, color: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Вид гориво</Label>
              <Select
                value={form.fuel_type}
                onValueChange={(val) => setForm((p) => ({ ...p, fuel_type: val }))}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Избери..." />
                </SelectTrigger>
                <SelectContent>
                  {FUEL_TYPES.map((fuel) => (
                    <SelectItem key={fuel.value} value={fuel.value}>
                      {fuel.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          {error && (
            <p className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-lg">
              {error}
            </p>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={loading}>
            Отказ
          </Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? 'Запазване...' : 'Запази промените'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
