'use client';

import { useState } from 'react';
import { PlusCircle, Sparkles } from 'lucide-react';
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
  DialogTrigger,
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

interface CarFormModalProps {
  userId: string;
  currentCarCount: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: (car: Car) => void;
}

const MAX_CARS = 5;

export default function CarFormModal({
  userId,
  currentCarCount,
  open,
  onOpenChange,
  onSuccess,
}: CarFormModalProps) {
  const [form, setForm] = useState({
    brand: '',
    model: '',
    license: '',
    color: '',
    fuel_type: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isValid = form.brand.trim() && form.model.trim() && form.license.trim();

  const handleSubmit = async () => {
    if (!isValid) return;
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/cars', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, userId }),
      });

      const data = await response.json();

      if (data.success) {
        onSuccess(data.car);
        setForm({ brand: '', model: '', license: '', color: '', fuel_type: '' });
      } else {
        setError(data.message || 'Възникна грешка при добавянето.');
      }
    } catch {
      setError('Неуспешна връзка със сървъра.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenChange = (val: boolean) => {
    if (!val) {
      setForm({ brand: '', model: '', license: '', color: '', fuel_type: '' });
      setError(null);
    }
    onOpenChange(val);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button
          size="lg"
          className="w-full sm:w-auto gap-2 shadow-lg bg-white text-slate-900 hover:bg-slate-100 font-semibold px-6"
          disabled={currentCarCount >= MAX_CARS}
        >
          <PlusCircle className="w-5 h-5" />
          Добави автомобил
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Sparkles className="w-5 h-5 text-primary" />
            Добави ново превозно средство
          </DialogTitle>
          <DialogDescription>
            Въведи данните за твоя автомобил. Полетата с * са задължителни.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-5 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="brand">Марка *</Label>
              <Input
                id="brand"
                placeholder="напр. BMW"
                value={form.brand}
                onChange={(e) => setForm((p) => ({ ...p, brand: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="model">Модел *</Label>
              <Input
                id="model"
                placeholder="напр. X5"
                value={form.model}
                onChange={(e) => setForm((p) => ({ ...p, model: e.target.value }))}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="license">Регистрационен номер *</Label>
            <Input
              id="license"
              placeholder="напр. СА 1234 КМ"
              value={form.license}
              onChange={(e) => setForm((p) => ({ ...p, license: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="color">Цвят</Label>
              <Input
                id="color"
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
          <Button onClick={handleSubmit} disabled={!isValid || loading}>
            {loading ? (
              'Добавяне...'
            ) : (
              <>
                <PlusCircle className="w-4 h-4 mr-2" />
                Добави
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
