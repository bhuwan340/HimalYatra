import { useState } from 'react';
import { ChevronLeft, ChevronRight, ImageOff } from 'lucide-react';

/** Simple carousel for entity detail pages. */
export function ImageGallery({ images = [], name = '' }) {
  const [index, setIndex] = useState(0);
  const list = Array.isArray(images) ? images.filter((i) => i?.image_url) : [];

  if (!list.length) {
    return (
      <div
        style={{
          height: 340, borderRadius: 'var(--r-lg)', display: 'flex', flexDirection: 'column', gap: 8,
          alignItems: 'center', justifyContent: 'center', background: 'var(--green-100)', color: 'var(--green-700)',
        }}
      >
        <ImageOff size={40} strokeWidth={1.3} />
        <span className="text-small">No photos yet</span>
      </div>
    );
  }

  const go = (dir) => setIndex((i) => (i + dir + list.length) % list.length);

  return (
    <div style={{ position: 'relative', borderRadius: 'var(--r-lg)', overflow: 'hidden', background: 'var(--green-100)' }}>
      <img
        src={list[index].image_url}
        alt={`${name} photo ${index + 1}`}
        style={{ width: '100%', height: 340, objectFit: 'cover' }}
      />
      {list.length > 1 ? (
        <>
          <button
            className="btn btn-white btn-icon"
            onClick={() => go(-1)}
            aria-label="Previous image"
            style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            className="btn btn-white btn-icon"
            onClick={() => go(1)}
            aria-label="Next image"
            style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)' }}
          >
            <ChevronRight size={18} />
          </button>
          <div
            style={{
              position: 'absolute', bottom: 12, left: '50%', transform: 'translateX(-50%)',
              background: 'rgba(0,0,0,0.55)', color: '#fff', borderRadius: 'var(--r-full)',
              padding: '3px 12px', fontSize: 12.5,
            }}
          >
            {index + 1} / {list.length}
          </div>
        </>
      ) : null}
    </div>
  );
}
