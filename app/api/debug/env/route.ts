import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    hasPublicKey: !!process.env.DISCORD_PUBLIC_KEY,
    publicKeyLength: process.env.DISCORD_PUBLIC_KEY?.length || 0,
    hasBotToken: !!process.env.DISCORD_BOT_TOKEN,
    hasClientId: !!process.env.NEXT_PUBLIC_DISCORD_CLIENT_ID,
  });
}
