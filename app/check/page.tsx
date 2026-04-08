import { decrypt } from "@/lib/misc";

type Props = {
  searchParams: Promise<{
    userId?: string;
    carId?: string;
  }>;
};

const CheckPage = async ({ searchParams }: Props) => {
  const { userId, carId } = await searchParams;

  if (!userId || !carId) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-2xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <h1 className="text-xl font-semibold text-red-800 mb-2">Error</h1>
            <p className="text-red-600">Missing userId or carId in URL parameters</p>
          </div>
        </div>
      </div>
    );
  }

  const res = await fetch(
    `http://localhost:3000/api/check?userId=${userId}&carId=${carId}`,
    { cache: "no-store" }
  );

  const data = await res.json();

  if (!data.success) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-2xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <h1 className="text-xl font-semibold text-red-800 mb-2">Error</h1>
            <p className="text-red-600">{data.error}</p>
          </div>
        </div>
      </div>
    );
  }

  const { car, info } = data.data;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Check Result</h1>

        {/* car info */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Car Information</h2>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Brand:</span>
              <span className="font-medium text-gray-900">{car.brand}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Model:</span>
              <span className="font-medium text-gray-900">{car.model}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">License:</span>
              <span className="font-medium text-gray-900">{car.license}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Color:</span>
              <span className="font-medium text-gray-900 capitalize">{car.color}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Fuel Type:</span>
              <span className="font-medium text-gray-900">{car.fuel_type}</span>
            </div>
          </div>
        </div>

        {/* info for owner */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Additional Info</h2>
          {info ? (
            <div className="space-y-3">
              {Object.entries(info).map(([key, value]) => (
                key !== '_id' && key !== 'userId' && key !== 'carId' && (
                  <div key={key} className="flex justify-between">
                    <span className="text-gray-600 capitalize">{key.replace(/_/g, ' ')}:</span>
                    <span className="font-medium text-gray-900">
                      {key === 'email' || key === 'telephone'
                        ? decrypt(String(value))
                        : String(value)}
                    </span>
                  </div>
                )
              ))}
            </div>
          ) : (
            <p className="text-gray-500 italic">No additional information available</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default CheckPage;