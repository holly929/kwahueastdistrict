import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import SystemSettings from '@/../models/SystemSettings';
import { z } from 'zod';

const settingsSchema = z.object({
  smsApiKey: z.string().min(5, "API Key is too short"),
  smsProviderUrl: z.string().url("Invalid Provider URL"),
  arkeselSenderId: z.string().min(3, "Sender ID is too short").max(11, "Sender ID max 11 chars"),
});

export async function GET() {
  try {
    await dbConnect();
    const config = await SystemSettings.findOne({ key: 'sms_config' });
    if (!config) return NextResponse.json({});

    return NextResponse.json({
      smsProviderUrl: config.smsProviderUrl,
      arkeselSenderId: config.arkeselSenderId,
      // The model getter automatically decrypts this; we just mask it for the UI
      smsApiKey: config.smsApiKey ? '********' : '', 
    });
  } catch (error) {
    console.error("Settings GET error:", error);
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();
    const validation = settingsSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({ error: validation.error.format() }, { status: 400 });
    }

    // Update the config or create it if it doesn't exist.
    // Manual encryption is removed here because the SystemSettings model 
    // has a 'set' hook that encrypts the value automatically.
    await SystemSettings.findOneAndUpdate(
      { key: 'sms_config' },
      { ...validation.data, updatedAt: new Date() },
      { upsert: true, new: true }
    );

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Settings POST error:", error);
    return NextResponse.json({ error: "Failed to save settings" }, { status: 500 });
  }
}