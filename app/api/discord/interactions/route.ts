import { NextResponse } from 'next/server';
import { verifyKey } from 'discord-interactions';

// Verify Discord Signature
async function verifySignature(req: Request) {
  const signature = req.headers.get('X-Signature-Ed25519');
  const timestamp = req.headers.get('X-Signature-Timestamp');
  const body = await req.text();

  console.log('--- Discord Interaction Request ---');
  console.log('Signature:', signature ? 'Present' : 'Missing');
  console.log('Timestamp:', timestamp ? 'Present' : 'Missing');
  console.log('Body:', body);

  if (!signature || !timestamp) {
    console.error('Missing signature or timestamp');
    return { isValid: false, body: null };
  }

  const publicKey = process.env.DISCORD_PUBLIC_KEY;
  
  if (!publicKey) {
    console.error('CRITICAL ERROR: DISCORD_PUBLIC_KEY is not set in environment variables!');
    return { isValid: false, body: null };
  }

  try {
    const isVerified = await verifyKey(body, signature, timestamp, publicKey);
    console.log('Verification Result:', isVerified);
    return { isValid: isVerified, body };
  } catch (err) {
    console.error('Signature verification error:', err);
    return { isValid: false, body: null };
  }
}

export async function POST(req: Request) {
  const { isValid, body } = await verifySignature(req);

  if (!isValid || !body) {
    return new NextResponse('Invalid request signature', { status: 401 });
  }

  const interaction = JSON.parse(body);
  console.log('Interaction Type:', interaction.type);

  // Handle PING (Type 1)
  if (interaction.type === 1) {
    console.log('Responding to PING');
    return NextResponse.json({ type: 1 });
  }

  // Handle Application Commands (Type 2)
  if (interaction.type === 2) {
    const { name } = interaction.data;
    console.log('Command received:', name);

    // Command: /play
    if (name === 'play') {
      const query = interaction.data.options?.find((opt: any) => opt.name === 'query')?.value;
      
      return NextResponse.json({
        type: 4, // ChannelMessageWithSource
        data: {
          content: `🎵 **${query}** 곡을 재생 목록에 추가했습니다! (참고: 웹훅 방식에서는 실제 음성 채널 재생이 제한됩니다. 실제 봇 프로세스가 필요합니다.)`
        }
      });
    }
    
    // Command: /license
    if (name === 'license') {
      const key = interaction.data.options?.find((opt: any) => opt.name === 'key')?.value;
      
      return NextResponse.json({
        type: 4,
        data: {
          content: `✅ 라이센스 키 \`${key}\` 확인 중... (웹 대시보드에서 등록해주세요)`
        }
      });
    }
  }

  return new NextResponse('Unknown interaction type', { status: 400 });
}
