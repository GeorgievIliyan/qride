import { isDev } from "@/lib/misc";
import clientPromise from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { encrypt } from "@/lib/misc";

export async function POST(req: NextRequest) {
  try {
    // authenticate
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
    const { userId, carId, telephone, email, location, locationSimple, time, notes } = body;

    if (!userId || !telephone || !carId) {
      return NextResponse.json(
        { error: "Missing required fields!" },
        { status: 400 }
      )
    }

    const client = await clientPromise
    const db = client.db('qride')
    const infoCollection = db.collection('infos')

    const infoData = {
      userId: new ObjectId(userId),
      carId: new ObjectId(carId),
      telephone: encrypt(telephone),
      email: encrypt(email),
      location,
      locationSimple,
      time,
      notes
    }

    const result = await infoCollection.insertOne(infoData)

    return NextResponse.json({
      success: true,
      carId: result.insertedId,
      car: { ...infoData, _id: result.insertedId },
    });

  } catch (err) {
    console.error("An error occured: ", err)
    return NextResponse.json(
      { error: `Could not fetch cars: ${err}` },
      { status: 500 }
    )
  }
}

export function GET(req: NextRequest) {
  try {
    // TODO
  } catch (err) {
    console.error("An error occured: ", err)
    return NextResponse.json(
      { error: `Could not fetch cars: ${err}` },
      { status: 500 }
    )
  }
}