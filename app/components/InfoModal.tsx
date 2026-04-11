'use client';

import { useState, useEffect } from 'react';
import { Info, Phone, Clock, MessageSquare } from 'lucide-react';
import { TIME_DURATIONS } from '@/lib/constants';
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
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export interface InfoData {
  phone?: string;
  duration?: string;
  message?: string;
}

interface InfoModalProps {
  userId: string;
  carId: string | null;
  existingInfo: InfoData | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: (carId: string, info: InfoData) => void;
}

export default function InfoModal({
  userId,
  carId,
  existingInfo,
  open,
  onOpenChange,
  onSuccess,
}: InfoModalProps) {
  const [form, setForm] = useState<InfoData>({ phone: '', duration: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (existingInfo) {
      setForm({
        phone: existingInfo.phone || '',
        duration: existingInfo.duration || '',
        message: existingInfo.message || '',
      });
    } else {
      setForm({ phone: '', duration: '', message: '' });
    }
  }, [existingInfo, open]);

  const handleSubmit = async () => {
    if (!carId) return;
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/info', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-token': process.env.NEXT_PUBLIC_SECURE_KEY ?? '',
        },
        body: JSON.stringify({ userId, carId, ...form }),
      });

      const data = await response.json();

      if (data.success) {
        onSuccess(carId, form);
        onOpenChange(false);
      } else {
        setError(data.message || 'Възникна грешка при запазването.');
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
            <Info className="w-5 h-5 text-primary" />
            Информация за контакт
          </DialogTitle>
          <DialogDescription>
            Добави информация, която ще се показва при сканиране на QR кода.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-5 py-4">
          <div className="space-y-2">
            <Label htmlFor="info-phone" className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-slate-400" />
              Телефонен номер
            </Label>
            <Input
              id="info-phone"
              placeholder="напр. +359 888 123 456"
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-400" />
              Очаквано време на отсъствие
            </Label>
            <Select
              value={form.duration}
              onValueChange={(val) => setForm((p) => ({ ...p, duration: val }))}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Избери продължителност..." />
              </SelectTrigger>
              <SelectContent>
                {TIME_DURATIONS.map((time: any) => (
                  <SelectItem key={time.value} value={time.value}>
                    {time.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="info-message" className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-slate-400" />
              Съобщение
            </Label>
            <Textarea
              id="info-message"
              placeholder="напр. Моля, обадете се ако пречи..."
              value={form.message}
              onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
              rows={3}
            />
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
            {loading ? 'Запазване...' : 'Запази'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
