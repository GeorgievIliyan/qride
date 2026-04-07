import { isDev } from "@/lib/misc";
import clientPromise from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    if (!isDev) {
      const key = req.headers.get('x-api-token')
      if (key !== process.env.SECURE_KEY) {
        return NextResponse.json(
          { error: "Unathorized - missing x-api-token or invalid one." },
          { status: 401 }
        )
      }
    }

    const body = await req.json()
    const { userId, brand, model, license, color, fuel_type } = body;

    if (!userId || !brand || !model || !license || !color) {
      return NextResponse.json(
        { error: "Missing required fields!" },
        { status: 400 }
      )
    }

    const client = await clientPromise;
    const db = client.db('qride')
    const carCollections = db.collection('cars')

    const userCarCount = await carCollections.countDocuments({
      userId: new ObjectId(userId)
    })

    if (userCarCount >= 3) {
      return NextResponse.json(
        {
          error: 'Car limit reached',
          message: 'You can only add up to 3 cars to your profile',
          currentCount: userCarCount,
          maxAllowed: 3
        },
        { status: 403 }
      );
    }

    const carData = {
      userId: new ObjectId(userId),
      brand,
      model,
      license,
      color,
      fuel_type: fuel_type ? fuel_type : null,
    }

    const result = await carCollections.insertOne(carData)

    return NextResponse.json({
      success: true,
      carId: result.insertedId,
      car: { ...carData, _id: result.insertedId },
    });

  } catch (err) {
    console.error("An error occured: ", err)
    return NextResponse.json(
      { error: `Could not create car: ${err}` },
      { status: 500 }
    )
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const userId = searchParams.get("userId")

    if (!userId) {
      return NextResponse.json(
        { error: 'Missing userId parameter' },
        { status: 400 }
      )
    }

    const client = await clientPromise;
    const db = client.db('qride')
    const carsCollection = db.collection('cars')

    const cars = await carsCollection
      .find({ userId: new ObjectId(userId) })
      .sort({ createdAt: -1 })
      .toArray()

    // Serialize ObjectId and Date
    const serializedCars = cars.map(car => ({
      _id: car._id.toString(),
      userId: car.userId.toString(),
      brand: car.brand,
      model: car.model,
      license: car.license,
      color: car.color,
      fuel_type: car.fuel_type,
      createdAt: car.createdAt ? new Date(car.createdAt).toISOString() : null,
    }))

    return NextResponse.json({
      success: true,
      cars: serializedCars
    });

  } catch (err) {
    console.error("An error occured: ", err)
    return NextResponse.json(
      { error: `Could not fetch cars: ${err}` },
      { status: 500 }
    )
  }
}