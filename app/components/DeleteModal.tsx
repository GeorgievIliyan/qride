'use client';

import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface DeleteModalProps {
  userId: string;
  carId: string | null;
  carName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: (carId: string) => void;
}

export default function DeleteModal({
  userId,
  carId,
  carName,
  open,
  onOpenChange,
  onSuccess,
}: DeleteModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    if (!carId) return;
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/cars/${carId}?userId=${userId}`, {
        method: 'DELETE',
        headers: {
          'x-api-token': process.env.NEXT_PUBLIC_SECURE_KEY ?? '',
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        onSuccess(carId);
        onOpenChange(false);
      } else {
        const data = await response.json().catch(() => ({}));
        setError(data.message || 'Неуспешно изтриване на автомобила.');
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
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl text-destructive">
            <Trash2 className="w-5 h-5" />
            Изтрий автомобил
          </DialogTitle>
          <DialogDescription>
            Сигурни ли сте, че искате да изтриете{' '}
            <strong>{carName}</strong>? Това действие не може да бъде отменено.
          </DialogDescription>
        </DialogHeader>
        {error && (
          <p className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-lg">
            {error}
          </p>
        )}
        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={loading}>
            Отказ
          </Button>
          <Button variant="destructive" onClick={handleConfirm} disabled={loading}>
            <Trash2 className="w-4 h-4 mr-2" />
            {loading ? 'Изтриване...' : 'Изтрий'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
