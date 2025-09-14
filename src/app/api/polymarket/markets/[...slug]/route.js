import { NextResponse } from 'next/server';

export async function GET(request, { params }) {
  const { slug } = params;
  const eventId = request.nextUrl.searchParams.get('event');

  try {
    const response = await fetch(`https://api.polymarket.com/markets?event=${eventId}`);
    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    return new NextResponse('Error fetching data from Polymarket API', { status: 500 });
  }
}