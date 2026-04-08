import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";

function isValidObjectId(id: string) {
  return ObjectId.isValid(id);
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);

    const userId = searchParams.get("userId")?.trim();
    const carId = searchParams.get("carId")?.trim();

    console.log('API received - userId:', userId, 'carId:', carId);
    console.log('Full URL:', req.url);

    if (!userId || !carId) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing required query parameters.",
        },
        { status: 400 }
      );
    }

    console.log('isValidObjectId(userId):', isValidObjectId(userId));
    console.log('isValidObjectId(carId):', isValidObjectId(carId));

    if (!isValidObjectId(userId) || !isValidObjectId(carId)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid identifier format.",
        },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("qride");

    const carCollection = db.collection("cars");
    const infoCollection = db.collection("infos");

    const userObjectId = new ObjectId(userId);
    const carObjectId = new ObjectId(carId);

    const [car, info] = await Promise.all([
      carCollection.findOne({
        _id: carObjectId,
        userId: userObjectId,
      }),
      infoCollection.findOne({
        carId: carObjectId,
        userId: userObjectId,
      }),
    ]);

    if (!car) {
      return NextResponse.json(
        {
          success: false,
          error: "Resource not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          car,
          info,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/check failed", {
      message: error instanceof Error ? error.message : "Unknown error",
    });

    return NextResponse.json(
      {
        success: false,
        error: "Internal server error.",
      },
      { status: 500 }
    );
  }
}