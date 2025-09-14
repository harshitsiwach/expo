import { NextResponse } from 'next/server';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const limit = searchParams.get('limit') || '12';
  const order = searchParams.get('order') || 'volume24hr';
  const ascending = searchParams.get('ascending') || 'false';
  const active = searchParams.get('active') || 'true';
  const archived = searchParams.get('archived') || 'false';
  const tagSlug = searchParams.get('tag_slug');

  let url = `https://gamma-api.polymarket.com/events?limit=${limit}&order=${order}&ascending=${ascending}&active=${active}&archived=${archived}`;

  if (tagSlug) {
    url += `&tag_slug=${tagSlug}`;
  }

  try {
    const response = await fetch(url);
    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    return new NextResponse('Error fetching data from Polymarket API', { status: 500 });
  }
}