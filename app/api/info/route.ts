import { isDev } from "@/lib/misc";
import clientPromise from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { encrypt, decrypt } from "@/lib/misc";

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

    const result = await infoCollection.findOneAndUpdate(
      {
        userId: new ObjectId(userId),
        carId: new ObjectId(carId),
      },
      {
        $set: infoData,
      },
      {
        upsert: true,
        returnDocument: "after",
      }
    )

    if (!result) {
      return NextResponse.json(
        { error: "Failed to create or update info" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      carId: result.value?._id,
      car: result.value,
    });

  } catch (err) {
    console.error("An error occured: ", err)
    return NextResponse.json(
      { error: `Could not fetch cars: ${err}` },
      { status: 500 }
    )
  }
}

export async function GET(req: NextRequest) {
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

    const { searchParams } = new URL(req.url)

    const userId = searchParams.get('userId')
    const carId = searchParams.get('carId')

    if (!userId || !carId) {
      return NextResponse.json(
        { error: "Missing required query params!" },
        { status: 400 }
      )
    }

    const client = await clientPromise;
    const db = client.db('qride')
    const infoCollection = db.collection('infos')

    const result = await infoCollection.findOne({
      userId: new ObjectId(userId),
      carId: new ObjectId(carId),
    })

    if (!result) {
      return NextResponse.json(
        { success: true, info: null },
        { status: 200 }
      )
    }
    const decryptedInfo = {
      ...result,
      telephone: result.telephone ? decrypt(result.telephone) : '',
      email: result.email ? decrypt(result.email) : '',
    }

    return NextResponse.json({
      success: true,
      info: decryptedInfo,
    })

  } catch (err) {
    console.error("An error occured: ", err)
    return NextResponse.json(
      { error: `Could not fetch info: ${err}` },
      { status: 500 }
    )
  }
}