import { revalidateTag } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';
import { verifyRevalidate } from '@/lib/revalidate';

/**
 * The shop changed in the POS: clear the cached pages that read what changed
 * (POS-be utils/storefrontRevalidate.js signs every call).
 */
export async function POST(request: NextRequest) {
    const raw = await request.text();
    const check = verifyRevalidate(raw, request.headers.get('x-shghaf-signature'), process.env.REVALIDATE_SECRET, Date.now());
    if (!check.ok) return NextResponse.json({ revalidated: false }, { status: 401 });
    // Expired now, not stale-while-revalidate: the next shopper must see the
    // price the owner just set, not the old one once more (Next docs:
    // revalidateTag, "for webhooks … { expire: 0 }").
    for (const scope of check.scopes) revalidateTag(scope, { expire: 0 });
    return NextResponse.json({ revalidated: true, scopes: check.scopes });
}
