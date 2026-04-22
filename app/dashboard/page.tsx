'use client';

import { useState, useEffect } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { ObjectId } from 'mongodb';
import { QRCodeCanvas } from 'qrcode.react';
import {
  QrCode,
  Trash2,
  Car as CarIcon,
  PlusCircle,
  ShieldCheck,
  Fuel,
  Palette,
  Info,
  Clock,
  Phone,
  MessageSquare,
  Pencil,
  LogOut,
  ExternalLink,
  Plus,
  Download,
} from 'lucide-react';

import { Car } from '@/types/car';
import { TIME_DURATIONS } from '@/lib/constants';
import CarFormModal from '../components/CarFormModal';
import EditCarModal from '../components/EditCarModal';
import InfoModal, { InfoData } from '../components/InfoModal';
import DeleteModal from '../components/DeleteModal';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

export default function DashboardPage() {
  const { data: session } = useSession();
  const userId = session?.user?.id ?? '';

  const [cars, setCars] = useState<Car[]>([]);
  const [infos, setInfos] = useState<Record<string, InfoData>>({});
  const [loading, setLoading] = useState<boolean>(true);

  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [qrModalCar, setQrModalCar] = useState<Car | null>(null);

  const [carToEdit, setCarToEdit] = useState<Car | null>(null);
  const [selectedCarId, setSelectedCarId] = useState<string | null>(null);
  const [carToDelete, setCarToDelete] = useState<{ id: string; name: string } | null>(null);

  useEffect(() => {
    if (userId) fetchCars();
  }, [userId]);

  const fetchCars = async () => {
    try {
      const response = await fetch(`/api/cars?userId=${userId}`);
      const data = await response.json();
      if (data.success) {
        setCars(data.cars);
        data.cars.forEach((car: Car) => fetchInfo(String(car._id)));
      }
    } catch (error) {
      console.error('Fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchInfo = async (carId: string) => {
    try {
      const response = await fetch(`/api/info?userId=${userId}&carId=${carId}`, {
        headers: { 'x-api-token': process.env.NEXT_PUBLIC_SECURE_KEY ?? '' },
      });
      if (!response.ok) return;
      const data = await response.json();
      if (data.success && data.info) {
        setInfos((prev) => ({ ...prev, [carId]: data.info }));
      }
    } catch (error) {
      console.error('Info fetch error:', error);
    }
  };

  const handleCarAdded = (newCar: Car) => {
    setCars((prev) => [newCar, ...prev]);
    setIsAddModalOpen(false);
  };

  const handleCarEdited = (updatedCar: Car) => {
    setCars((prev) => prev.map((c) => (String(c._id) === String(updatedCar._id) ? updatedCar : c)));
    setIsEditModalOpen(false);
  };

  const handleCarDeleted = (carId: string) => {
    setCars((prev) => prev.filter((c) => String(c._id) !== carId));
    setIsDeleteModalOpen(false);
  };

  const handleInfoSaved = (carId: string, info: InfoData) => {
    setInfos((prev) => ({ ...prev, [carId]: info }));
    setIsInfoModalOpen(false);
  };

  const handleDownloadQR = () => {
    const canvas = document.getElementById('qr-canvas') as HTMLCanvasElement;
    if (canvas) {
      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      const fileName = qrModalCar?.license
        ? `QR_${qrModalCar.license}.png`
        : `QR_Car.png`;
      link.download = fileName;
      link.href = url;
      link.click();
    }
  };

  const getCheckUrl = (uid: string, carId: any) =>
    `${process.env.NEXT_PUBLIC_NODE_URL}/check?userId=${uid}&carId=${String(carId)}`;

  const getInfoSummary = (carId: string): InfoData | null => {
    const info = infos[carId];
    if (!info || (!info.phone && !info.duration && !info.message)) return null;
    return info;
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-slate-100 via-slate-50 to-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Header */}
        <div className="relative overflow-hidden rounded-3xl bg-white border border-slate-200/60 p-6 sm:p-8 shadow-sm backdrop-blur-xl">
          <div className="relative flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4 w-full sm:w-auto">
              <div className="p-4 bg-primary/10 rounded-2xl shrink-0">
                <CarIcon className="w-8 h-8 sm:w-10 sm:h-10 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900">Моят Гараж</h1>
                <p className="text-sm text-slate-500 flex items-center gap-2 mt-1 font-medium">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  Управлявай своите автомобили сигурно
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <Button
                onClick={() => setIsAddModalOpen(true)}
                className="flex-1 sm:flex-none gap-2 shadow-md hover:shadow-lg transition-all bg-primary hover:bg-primary/90"
              >
                <Plus className="w-4 h-4" />
                <span>Нов Автомобил</span>
              </Button>
              <Button
                variant="outline"
                className="flex-none gap-2 text-slate-500 hover:text-red-600 hover:bg-red-50 hover:border-red-200 transition-all duration-200"
                onClick={() => signOut()}
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Изход</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Grid Area */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {loading ? (
            [1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse h-[400px] bg-slate-200/50 border-none rounded-2xl" />
            ))
          ) : (
            cars.map((car) => {
              const carId = String(car._id);
              const infoSummary = getInfoSummary(carId);
              return (
                <Card key={carId} className="group relative overflow-hidden hover:-translate-y-1 hover:shadow-xl transition-all duration-300 border-slate-200/60 flex flex-col bg-white/80 backdrop-blur-sm rounded-2xl">

                  <CardHeader className="pb-4 border-b border-slate-100/50 bg-slate-50/30 pt-6">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1.5">
                        <CardTitle className="text-xl font-bold text-slate-900 line-clamp-1">
                          {car.brand} {car.model}
                        </CardTitle>
                        <Badge variant="secondary" className="bg-white border border-slate-200 text-slate-700 shadow-sm">
                          {car.license || 'Няма номер'}
                        </Badge>
                      </div>
                      <div className="flex gap-1 bg-slate-100/50 rounded-lg p-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-slate-400 hover:text-primary hover:bg-white"
                          onClick={() => { setCarToEdit(car); setIsEditModalOpen(true); }}
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-slate-400 hover:text-destructive hover:bg-white"
                          onClick={() => { setCarToDelete({ id: carId, name: `${car.brand} ${car.model}` }); setIsDeleteModalOpen(true); }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="pt-5 flex-grow space-y-4">
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="flex items-center gap-2 p-2.5 bg-slate-50/80 rounded-xl border border-slate-100 text-slate-700">
                        <Palette className="w-4 h-4 text-slate-400" />
                        <span className="truncate font-medium">{car.color || '—'}</span>
                      </div>
                      <div className="flex items-center gap-2 p-2.5 bg-slate-50/80 rounded-xl border border-slate-100 text-slate-700">
                        <Fuel className="w-4 h-4 text-slate-400" />
                        <span className="truncate font-medium">{car.fuel_type || '—'}</span>
                      </div>
                    </div>

                    {infoSummary ? (
                      <div
                        className="bg-emerald-50/80 rounded-xl p-4 border border-emerald-100/50 cursor-pointer hover:bg-emerald-100/60 hover:border-emerald-200 transition-colors shadow-sm"
                        onClick={() => { setSelectedCarId(carId); setIsInfoModalOpen(true); }}
                      >
                        <div className="flex justify-between items-center mb-2.5">
                          <span className="text-[10px] font-bold text-emerald-600/80 uppercase tracking-wider">Контактна Информация</span>
                          <div className="p-1.5 bg-white rounded-md shadow-sm">
                            <Pencil className="w-3 h-3 text-emerald-500" />
                          </div>
                        </div>
                        <div className="space-y-2 text-sm text-slate-700">
                          {infoSummary.phone && (
                            <div className="flex items-center gap-2 font-medium">
                              <Phone className="w-4 h-4 text-emerald-500/70" />
                              {infoSummary.phone}
                            </div>
                          )}
                          {infoSummary.message && (
                            <div className="flex items-center gap-2">
                              <MessageSquare className="w-4 h-4 text-emerald-500/70 shrink-0" />
                              <span className="line-clamp-2 leading-snug">{infoSummary.message}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div
                        className="w-full border border-dashed border-2 border-slate-200 py-8 rounded-xl text-slate-400 hover:text-primary hover:border-primary hover:bg-primary/5 transition-all cursor-pointer flex items-center justify-center gap-2 text-sm font-medium"
                        onClick={() => { setSelectedCarId(carId); setIsInfoModalOpen(true); }}
                      >
                        <Info className="w-4 h-4" /> Добави контактна информация
                      </div>
                    )}
                  </CardContent>

                  <CardFooter className="p-4 bg-slate-50/50 border-t border-slate-100/60 gap-3">
                    <Button
                      className="flex-1 h-11 shadow-sm font-medium"
                      onClick={() => setQrModalCar(car)}
                    >
                      <QrCode className="w-4 h-4 mr-2" /> Генерирай QR
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-11 w-11 shrink-0 border-slate-200 text-slate-500 hover:text-primary hover:border-primary/30 hover:bg-primary/5"
                      onClick={() => window.open(getCheckUrl(userId, car._id), '_blank')}
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                  </CardFooter>
                </Card>
              );
            })
          )}
        </div>
      </div>

      {/* QR Code Modal */}
      <Dialog open={!!qrModalCar} onOpenChange={(open) => !open && setQrModalCar(null)}>
        <DialogContent className="sm:max-w-md bg-white rounded-3xl">
          <DialogHeader>
            <DialogTitle className="text-center text-2xl font-bold">QR Код</DialogTitle>
            <DialogDescription className="text-center text-slate-500">
              {qrModalCar?.brand} {qrModalCar?.model} <span className="font-semibold text-slate-700">({qrModalCar?.license})</span>
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center justify-center p-2 space-y-8">
            <div className="p-6 bg-white rounded-3xl shadow-xl ring-1 ring-slate-200/50">
              {qrModalCar && (
                <QRCodeCanvas
                  id="qr-canvas"
                  value={getCheckUrl(userId, qrModalCar._id)}
                  size={240}
                  level="H"
                  includeMargin
                  className="rounded-xl"
                />
              )}
            </div>
            <p className="text-sm text-slate-500 text-center px-4">
              Сканирайте този код, за да видите публичната информация за този автомобил.
            </p>

            <div className="flex gap-3 w-full px-2">
              <Button variant="outline" className="flex-1 h-11" onClick={() => setQrModalCar(null)}>
                Затвори
              </Button>
              <Button className="flex-1 h-11 gap-2 bg-primary hover:bg-primary/90" onClick={handleDownloadQR}>
                <Download className="w-4 h-4" /> Запази
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Existing Functional Modals */}
      <CarFormModal userId={userId} currentCarCount={cars.length} open={isAddModalOpen} onOpenChange={setIsAddModalOpen} onSuccess={handleCarAdded} />
      <EditCarModal userId={userId} car={carToEdit} open={isEditModalOpen} onOpenChange={setIsEditModalOpen} onSuccess={handleCarEdited} />
      <InfoModal userId={userId} carId={selectedCarId} existingInfo={selectedCarId ? infos[selectedCarId] : null} open={isInfoModalOpen} onOpenChange={setIsInfoModalOpen} onSuccess={handleInfoSaved} />
      <DeleteModal userId={userId} carId={carToDelete?.id ?? null} carName={carToDelete?.name ?? ''} open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen} onSuccess={handleCarDeleted} />
    </div>
  );
}