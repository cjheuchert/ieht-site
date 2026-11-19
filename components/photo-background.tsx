export function PhotoBackground({ images }: { images: string[] }) {
  const photos = [...new Set(images)].filter(Boolean);
  return (
    <>
      <div className="photo-background" aria-hidden="true">
        {photos.map((src, index) => (
          <img
            key={src}
            src={src}
            alt=""
            className="background-slide"
            style={{
              animationDelay: `${index * 6}s`,
              animationDuration: `${photos.length * 6}s`,
            }}
          />
        ))}
      </div>
    </>
  );
}
