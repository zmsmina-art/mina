export default function LandscapePrint({ scene }: { scene: "calling" | "city" }) {
  const print = `/folio/prints/${scene}`;
  return (
    <div className="mm-etching" data-illustration={scene}>
      <picture>
        <source
          type="image/avif"
          srcSet={`${print}-1152.avif 1152w, ${print}-1672.avif 1672w, ${print}-2560.avif 2560w, ${print}-3840.avif 3840w`}
          sizes="(max-width: 600px) 140vw, (max-width: 960px) 86vw, min(54vw, 820px)"
        />
        {/* This same decoded source supplies the animation textures. */}
        <img src={`/folio/${scene}.webp`} width="1672" height="941" alt="" decoding="async" loading="lazy" />
      </picture>
    </div>
  );
}
