import { NextResponse } from 'next/server';

const commands = [
  {
    name: 'play',
    description: '음악을 재생합니다.',
    options: [
      {
        name: 'query',
        description: '노래 제목이나 URL을 입력하세요.',
        type: 3, // STRING
        required: true,
      },
    ],
  },
  {
    name: 'license',
    description: '라이센스를 등록합니다.',
    options: [
      {
        name: 'key',
        description: '발급받은 라이센스 키를 입력하세요.',
        type: 3, // STRING
        required: true,
      },
    ],
  },
];

export async function GET() {
  const token = process.env.DISCORD_BOT_TOKEN;
  const clientId = process.env.NEXT_PUBLIC_DISCORD_CLIENT_ID;

  if (!token || !clientId) {
    return NextResponse.json({ error: 'Missing DISCORD_BOT_TOKEN or NEXT_PUBLIC_DISCORD_CLIENT_ID' }, { status: 500 });
  }

  try {
    const response = await fetch(`https://discord.com/api/v10/applications/${clientId}/commands`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bot ${token}`,
      },
      body: JSON.stringify(commands),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to register commands: ${errorText}`);
    }

    const data = await response.json();
    return NextResponse.json({ success: true, commands: data });
  } catch (error) {
    console.error('Error registering commands:', error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
