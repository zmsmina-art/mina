import { ImageResponse } from '@vercel/og';

export const runtime = 'edge';

/**
 * Profile OG card — v2.
 *
 * Lives at a NEW URL (/api/og/profile) on purpose: Google caches social
 * thumbnails by URL, so redesigning /api/og in place could never dislodge the
 * stale card. This route replaces the default/profile variant only; the
 * parameterised variants (?title=, ?type=newsletter|roast|diagnostic|
 * positioning) still live at /api/og.
 *
 * Layout constraint: Google crops the search-result thumbnail to roughly 1:1,
 * which on a 1200x630 card keeps only the centre 630x630 box (x 285-915).
 * Everything meaningful — headshot, name, role line — is therefore stacked
 * vertically inside a 600px-wide centred column so the centre-square crop
 * still reads as a portrait with a name under it.
 */

const cormorantRegular = fetch(
  new URL('https://fonts.gstatic.com/s/cormorantgaramond/v21/co3umX5slCNuHLi8bLeY9MK7whWMhyjypVO7abI26QOD_v86GnM.ttf')
).then((res) => res.arrayBuffer());

const cormorantSemiBold = fetch(
  new URL('https://fonts.gstatic.com/s/cormorantgaramond/v21/co3umX5slCNuHLi8bLeY9MK7whWMhyjypVO7abI26QOD_iE9GnM.ttf')
).then((res) => res.arrayBuffer());

export async function GET() {
  const [cormorantRegularData, cormorantSemiBoldData] = await Promise.all([
    cormorantRegular,
    cormorantSemiBold,
  ]);

  const fonts = [
    { name: 'Cormorant', data: cormorantSemiBoldData, weight: 600 as const },
    { name: 'Cormorant', data: cormorantRegularData, weight: 400 as const },
  ];

  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          overflow: 'hidden',
          background: '#111114',
        }}
      >
        {/* Background atmosphere — bloom centred so the square crop keeps it */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            background:
              'radial-gradient(ellipse 70% 90% at 50% 45%, rgba(176,137,255,0.16), transparent 65%), ' +
              'radial-gradient(ellipse 100% 80% at 50% 50%, rgba(255,255,255,0.05), transparent 70%)',
          }}
        />

        {/* Top accent line */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '3px',
            display: 'flex',
            background:
              'linear-gradient(90deg, transparent 0%, rgba(176,137,255,0.7) 20%, rgba(255,255,255,0.6) 50%, rgba(176,137,255,0.5) 80%, transparent 100%)',
          }}
        />

        {/* Centred column — 600px wide, fits inside the 630px centre crop */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            width: 600,
            position: 'relative',
          }}
        >
          {/* Headshot — circular, centred */}
          <div
            style={{
              display: 'flex',
              width: 190,
              height: 190,
              borderRadius: '50%',
              overflow: 'hidden',
              border: '3px solid rgba(176,137,255,0.4)',
              flexShrink: 0,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://minamankarious.com/headshot.jpg"
              alt=""
              width={190}
              height={190}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center top',
              }}
            />
          </div>

          {/* Name */}
          <div
            style={{
              fontSize: 66,
              fontFamily: 'Cormorant',
              fontWeight: 600,
              color: '#ffffff',
              lineHeight: 1.0,
              letterSpacing: '-0.01em',
              marginTop: 30,
              display: 'flex',
            }}
          >
            Mina Mankarious
          </div>

          {/* Separator */}
          <div
            style={{
              width: 56,
              height: '1px',
              display: 'flex',
              background: 'rgba(255,255,255,0.3)',
              marginTop: 20,
              marginBottom: 18,
            }}
          />

          {/* Role line — the canonical phrasing */}
          <div
            style={{
              fontSize: 24,
              fontFamily: 'Cormorant',
              fontWeight: 400,
              color: 'rgba(255,255,255,0.78)',
              lineHeight: 1.35,
              textAlign: 'center',
              display: 'flex',
            }}
          >
            PM &amp; GTM at Boardy · Founder &amp; CEO of Olunix
          </div>

          {/* Location + domain */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              marginTop: 22,
            }}
          >
            <div
              style={{
                fontSize: 16,
                fontFamily: 'Cormorant',
                fontWeight: 400,
                color: 'rgba(255,255,255,0.42)',
                display: 'flex',
                letterSpacing: '0.06em',
              }}
            >
              Toronto, Canada
            </div>
            <div
              style={{
                width: 4,
                height: 4,
                display: 'flex',
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.3)',
              }}
            />
            <div
              style={{
                fontSize: 16,
                fontFamily: 'Cormorant',
                fontWeight: 400,
                color: 'rgba(255,255,255,0.42)',
                display: 'flex',
                letterSpacing: '0.06em',
              }}
            >
              minamankarious.com
            </div>
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts }
  );
}
