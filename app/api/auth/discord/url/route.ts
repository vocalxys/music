import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const clientId = process.env.DISCORD_CLIENT_ID;
  const appUrl = process.env.APP_URL;

  if (!clientId || !appUrl) {
    return NextResponse.json(
      { error: 'Discord OAuth configuration is missing in environment variables.' },
      { status: 500 }
    );
  }

  // Use the exact APP_URL for the redirect URI
  const redirectUri = `${appUrl}/api/auth/discord/callback`;

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'identify guilds',
    prompt: 'consent',
  });

  const url = `https://discord.com/api/oauth2/authorize?${params.toString()}`;

  return NextResponse.json({ url });
}
