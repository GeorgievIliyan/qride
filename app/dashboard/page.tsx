'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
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
} from 'lucide-react';

import { Car } from '@/types/car';
import { TIME_DURATIONS } from '@/lib/constants';
import CarFormModal from '../components/CarFormModal';
import EditCarModal from '../components/EditCarModal';
import InfoModal, {InfoData} from '../components/InfoModal';
import DeleteModal from '../components/DeleteModal';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardAction } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function DashboardPage() {
  const { data: session } = useSession();
  const userId = session?.user?.id ?? '';

  const [cars, setCars] = useState<Car[]>([]);
  const [infos, setInfos] = useState<Record<string, InfoData>>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [qrCodeShown, setQrCodeShown] = useState<Record<string, boolean>>({});

  // Modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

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
      console.error('Грешка при зареждане на автомобили:', error);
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
      console.error('Грешка при зареждане на информация:', error);
    }
  };

  // Car CRUD callbacks
  const handleCarAdded = (newCar: Car) => {
    setCars((prev) => [newCar, ...prev]);
    setIsAddModalOpen(false);
  };

  const handleCarEdited = (updatedCar: Car) => {
    setCars((prev) =>
      prev.map((c) => (String(c._id) === String(updatedCar._id) ? updatedCar : c))
    );
    setIsEditModalOpen(false);
    setCarToEdit(null);
  };

  const handleCarDeleted = (carId: string) => {
    setCars((prev) => prev.filter((c) => String(c._id) !== carId));
    setInfos((prev) => {
      const copy = { ...prev };
      delete copy[carId];
      return copy;
    });
    setIsDeleteModalOpen(false);
    setCarToDelete(null);
  };

  const handleInfoSaved = (carId: string, info: InfoData) => {
    setInfos((prev) => ({ ...prev, [carId]: info }));
    setIsInfoModalOpen(false);
    setSelectedCarId(null);
  };

  // Open helpers
  const openEditModal = (car: Car) => {
    setCarToEdit(car);
    setIsEditModalOpen(true);
  };

  const openInfoModal = (carId: string) => {
    setSelectedCarId(carId);
    setIsInfoModalOpen(true);
  };

  const openDeleteModal = (carId: string, carName: string) => {
    setCarToDelete({ id: carId, name: carName });
    setIsDeleteModalOpen(true);
  };

  const toggleQRCode = (carId: string) => {
    setQrCodeShown((prev) => ({ ...prev, [carId]: !prev[carId] }));
  };

  const generateQRCode = (uid: string, carId: ObjectId) => {
    const url = `${process.env.NEXT_PUBLIC_NODE_URL}/check?userId=${uid}&carId=${String(carId)}`;
    return (
      <div className="mt-4 p-4 bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl border border-slate-200/80 flex flex-col items-center animate-in fade-in zoom-in duration-300">
        <div className="bg-white p-4 rounded-xl shadow-lg ring-1 ring-slate-200/50">
          <QRCodeCanvas value={url} size={160} />
        </div>
        <div className="mt-4 w-full text-center">
          <p className="text-xs text-slate-500 mb-2 font-medium">Линк за проверка:</p>
          <p className="text-xs text-primary break-all font-mono bg-white/80 backdrop-blur-sm p-3 rounded-xl border border-slate-200/60 select-all shadow-sm">
            {url}
          </p>
        </div>
      </div>
    );
  };

  const getInfoSummary = (carId: string): InfoData | null => {
    const info = infos[carId];
    if (!info || (!info.phone && !info.duration && !info.message)) return null;
    return info;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Header */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 p-8 shadow-2xl">
          <div className="absolute inset-0 bg-grid-white/5 [mask-image:linear-gradient(0deg,transparent,black)]" />
          <div className="absolute top-0 right-0 -mt-20 -mr-20 w-80 h-80 bg-primary/20 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-60 h-60 bg-blue-500/10 rounded-full blur-3xl" />

          <div className="relative flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="p-4 bg-white/10 backdrop-blur-sm rounded-2xl ring-1 ring-white/20">
                <CarIcon className="w-10 h-10 text-white" />
              </div>
              <div>
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                  Моят Гараж
                </h1>
                <p className="text-sm text-slate-300 flex items-center gap-2 mt-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Управлявай своите автомобили сигурно
                </p>
              </div>
            </div>

            <CarFormModal
              userId={userId}
              currentCarCount={cars.length}
              open={isAddModalOpen}
              onOpenChange={setIsAddModalOpen}
              onSuccess={handleCarAdded}
            />
          </div>
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/60 flex items-center gap-3">
            <div className="p-2.5 bg-primary/10 rounded-xl">
              <CarIcon className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{cars.length}</p>
              <p className="text-xs text-slate-500">Автомобила</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/60 flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/10 rounded-xl">
              <Info className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{Object.keys(infos).length}</p>
              <p className="text-xs text-slate-500">С информация</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/60 flex items-center gap-3">
            <div className="p-2.5 bg-blue-500/10 rounded-xl">
              <QrCode className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">
                {Object.values(qrCodeShown).filter(Boolean).length}
              </p>
              <p className="text-xs text-slate-500">QR кодове</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/60 flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/10 rounded-xl">
              <ShieldCheck className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">100%</p>
              <p className="text-xs text-slate-500">Защитени</p>
            </div>
          </div>
        </div>

        {/* Cars Grid */}
        <div>
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="animate-pulse h-[380px] bg-slate-100 border-none shadow-none" />
              ))}
            </div>
          ) : cars.length === 0 ? (
            <Card className="border-dashed border-2 border-slate-300 bg-white/50 backdrop-blur-sm shadow-none flex flex-col items-center justify-center py-20 text-center max-w-2xl mx-auto rounded-3xl">
              <div className="p-5 bg-slate-100 rounded-full mb-5">
                <CarIcon className="w-14 h-14 text-slate-400" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900">Гаражът е празен</h3>
              <p className="text-slate-500 mt-3 max-w-sm">
                Все още нямате добавени автомобили. Кликнете бутона по-долу, за да започнете.
              </p>
              <Button
                size="lg"
                className="mt-8 gap-2"
                onClick={() => setIsAddModalOpen(true)}
                disabled={!userId}
              >
                <PlusCircle className="w-5 h-5" />
                Добави първия си автомобил
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {cars.map((car) => {
                const carId = String(car._id);
                const infoSummary = getInfoSummary(carId);
                return (
                  <Card
                    key={carId}
                    className="group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border-slate-200/80 flex flex-col overflow-hidden bg-white rounded-2xl"
                  >
                    <CardHeader className="pb-4 border-b border-slate-100 bg-gradient-to-br from-slate-50 to-white">
                      <div className="flex justify-between items-start">
                        <div className="space-y-2">
                          <CardTitle className="text-xl font-bold text-slate-900 line-clamp-1">
                            {car.brand} {car.model}
                          </CardTitle>
                          {car.license && (
                            <Badge
                              variant="secondary"
                              className="font-mono font-bold tracking-wider text-sm bg-slate-900 text-white hover:bg-slate-800"
                            >
                              {car.license}
                            </Badge>
                          )}
                        </div>
                        <CardAction className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-slate-400 hover:text-primary hover:bg-primary/10 transition-colors h-9 w-9"
                            onClick={() => openEditModal(car)}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-slate-400 hover:text-destructive hover:bg-destructive/10 transition-colors h-9 w-9"
                            onClick={() => openDeleteModal(carId, `${car.brand} ${car.model}`)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </CardAction>
                      </div>
                    </CardHeader>

                    <CardContent className="pt-5 flex-grow space-y-4">
                      {/* Car Details */}
                      <div className="flex items-center justify-between text-sm bg-gradient-to-r from-slate-50 to-slate-100/50 rounded-xl p-3.5 border border-slate-100">
                        {car.color && (
                          <div className="flex items-center gap-2 text-slate-700">
                            <Palette className="w-4 h-4 text-slate-400" />
                            <span className="font-medium">{car.color}</span>
                          </div>
                        )}
                        {car.fuel_type && (
                          <div className="flex items-center gap-2 text-slate-700">
                            <Fuel className="w-4 h-4 text-slate-400" />
                            <span className="font-medium">{car.fuel_type}</span>
                          </div>
                        )}
                      </div>

                      {/* Info Summary or Add Info Button */}
                      {infoSummary ? (
                        <div
                          className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-4 border border-emerald-200/60 cursor-pointer hover:shadow-md transition-all group/info"
                          onClick={() => openInfoModal(carId)}
                        >
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-semibold text-emerald-700 uppercase tracking-wide">
                              Информация за контакт
                            </span>
                            <Pencil className="w-3.5 h-3.5 text-emerald-500 opacity-0 group-hover/info:opacity-100 transition-opacity" />
                          </div>
                          <div className="space-y-2">
                            {infoSummary.phone && (
                              <div className="flex items-center gap-2 text-sm text-slate-700">
                                <Phone className="w-3.5 h-3.5 text-emerald-500" />
                                <span>{infoSummary.phone}</span>
                              </div>
                            )}
                            {infoSummary.duration && (
                              <div className="flex items-center gap-2 text-sm text-slate-700">
                                <Clock className="w-3.5 h-3.5 text-emerald-500" />
                                <span>
                                  {TIME_DURATIONS.find((t) => t.value === infoSummary.duration)?.label ||
                                    infoSummary.duration}
                                </span>
                              </div>
                            )}
                            {infoSummary.message && (
                              <div className="flex items-start gap-2 text-sm text-slate-700">
                                <MessageSquare className="w-3.5 h-3.5 text-emerald-500 mt-0.5" />
                                <span className="line-clamp-2">{infoSummary.message}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <Button
                          variant="outline"
                          className="w-full gap-2 border-dashed border-slate-300 text-slate-600 hover:text-primary hover:border-primary hover:bg-primary/5 transition-all py-6"
                          onClick={() => openInfoModal(carId)}
                        >
                          <Info className="w-4 h-4" />
                          Добави информация за контакт
                        </Button>
                      )}

                      {qrCodeShown[carId] && generateQRCode(userId, car._id as ObjectId)}
                    </CardContent>

                    <CardFooter className="p-4 border-t border-slate-100 bg-slate-50/50 mt-auto">
                      <Button
                        variant={qrCodeShown[carId] ? 'secondary' : 'default'}
                        className="w-full flex items-center justify-center gap-2 font-semibold"
                        onClick={() => toggleQRCode(carId)}
                      >
                        <QrCode className="w-4 h-4" />
                        {qrCodeShown[carId] ? 'Скрий QR кода' : 'Генерирай QR код'}
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <EditCarModal
        userId={userId}
        car={carToEdit}
        open={isEditModalOpen}
        onOpenChange={(val) => {
          setIsEditModalOpen(val);
          if (!val) setCarToEdit(null);
        }}
        onSuccess={handleCarEdited}
      />

      <InfoModal
        userId={userId}
        carId={selectedCarId}
        existingInfo={selectedCarId ? infos[selectedCarId] ?? null : null}
        open={isInfoModalOpen}
        onOpenChange={(val: any) => {
          setIsInfoModalOpen(val);
          if (!val) setSelectedCarId(null);
        }}
        onSuccess={handleInfoSaved}
      />

      <DeleteModal
        userId={userId}
        carId={carToDelete?.id ?? null}
        carName={carToDelete?.name ?? ''}
        open={isDeleteModalOpen}
        onOpenChange={(val) => {
          setIsDeleteModalOpen(val);
          if (!val) setCarToDelete(null);
        }}
        onSuccess={handleCarDeleted}
      />
    </div>
  );
}
