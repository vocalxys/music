import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const error = searchParams.get('error');

  if (error) {
    return new NextResponse(`
      <html><body><script>
        if (window.opener) {
          window.opener.postMessage({ type: 'DISCORD_AUTH_ERROR', error: '${error}' }, '*');
          window.close();
        }
      </script></body></html>
    `, { headers: { 'Content-Type': 'text/html' } });
  }

  if (!code) {
    return new NextResponse('No code provided', { status: 400 });
  }

  const clientId = process.env.DISCORD_CLIENT_ID;
  const clientSecret = process.env.DISCORD_CLIENT_SECRET;
  const appUrl = process.env.APP_URL;

  if (!clientId || !clientSecret || !appUrl) {
    return new NextResponse('Server configuration error', { status: 500 });
  }

  const redirectUri = `${appUrl}/api/auth/discord/callback`;

  try {
    // Exchange code for token
    const tokenResponse = await fetch('https://discord.com/api/oauth2/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: 'authorization_code',
        code,
        redirect_uri: redirectUri,
      }),
    });

    const tokenData = await tokenResponse.json();

    if (tokenData.error) {
      throw new Error(tokenData.error_description || tokenData.error);
    }

    // Fetch user info
    const userResponse = await fetch('https://discord.com/api/users/@me', {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
      },
    });

    const userData = await userResponse.json();

    // Send success message back to opener
    return new NextResponse(`
      <html><body>
        <p>인증 성공! 창이 곧 닫힙니다...</p>
        <script>
          if (window.opener) {
            window.opener.postMessage({ 
              type: 'DISCORD_AUTH_SUCCESS', 
              user: ${JSON.stringify(userData)},
              accessToken: '${tokenData.access_token}'
            }, '*');
            window.close();
          } else {
            window.location.href = '/dashboard';
          }
        </script>
      </body></html>
    `, { headers: { 'Content-Type': 'text/html' } });

  } catch (err: any) {
    console.error('Discord OAuth Error:', err);
    return new NextResponse(`
      <html><body><script>
        if (window.opener) {
          window.opener.postMessage({ type: 'DISCORD_AUTH_ERROR', error: '${err.message}' }, '*');
          window.close();
        }
      </script></body></html>
    `, { headers: { 'Content-Type': 'text/html' } });
  }
}
