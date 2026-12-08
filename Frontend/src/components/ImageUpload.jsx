import { useRef, useState } from 'react';
import { ImagePlus, X, FileWarning } from 'lucide-react';
import { IMAGE_LIMITS } from '../utils/constants.js';

/**
 * Multi-image uploader with previews.
 * `value` = array of selected File objects (parent-owned so forms can submit them).
 */
export function ImageUpload({ value = [], onChange, max = IMAGE_LIMITS.MAX_FILES }) {
  const inputRef = useRef(null);
  const [previews, setPreviews] = useState([]);
  const [error, setError] = useState(null);

  function handleFiles(files) {
    const fileList = Array.from(files || []);
    const remaining = max - value.length;
    if (fileList.length > remaining) {
      setError(`You can upload up to ${max} images total (${remaining} remaining).`);
      fileList.length = remaining;
      if (!fileList.length) return;
    }
    const valid = fileList.filter((f) => {
      const okType = IMAGE_LIMITS.ACCEPT.includes(f.type);
      const okSize = f.size <= IMAGE_LIMITS.MAX_SIZE_MB * 1024 * 1024;
      if (!okType || !okSize) {
        setError(`"${f.name}" skipped — only ${IMAGE_LIMITS.ACCEPT.split(',').map((t) => t.split('/')[1]).join('/')} up to ${IMAGE_LIMITS.MAX_SIZE_MB}MB allowed.`);
        return false;
      }
      return true;
    });
    if (!valid.length) return;

    const newPreviews = valid.map((file) => ({ file, url: URL.createObjectURL(file) }));
    setPreviews((prev) => [...prev, ...newPreviews]);
    onChange([...value, ...valid]);
    setError(null);
  }

  function remove(indexInValue) {
    const preview = previews[indexInValue];
    if (preview?.url) URL.revokeObjectURL(preview.url);
    setPreviews((prev) => prev.filter((_, i) => i !== indexInValue));
    onChange(value.filter((_, i) => i !== indexInValue));
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_LIMITS.ACCEPT}
        multiple
        hidden
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
      />
      <div className="flex wrap gap-1">
        {previews.map((p, i) => (
          <div key={i} style={{ position: 'relative', width: 84, height: 84, borderRadius: 'var(--r-sm)', overflow: 'hidden', border: '1px solid var(--line)' }}>
            <img src={p.url} alt={`preview ${i + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <button
              type="button"
              onClick={() => remove(i)}
              aria-label="Remove image"
              style={{
                position: 'absolute', top: 4, right: 4, background: 'rgba(0,0,0,0.55)', color: '#fff',
                border: 'none', borderRadius: '50%', width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              <X size={12} />
            </button>
          </div>
        ))}
        {value.length < max ? (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => inputRef.current?.click()}
            style={{ width: 84, height: 84, border: '1.5px dashed var(--line-strong)', borderRadius: 'var(--r-sm)', display: 'flex', flexDirection: 'column', gap: 4 }}
          >
            <ImagePlus size={20} />
            <span className="text-small">Add</span>
          </button>
        ) : null}
      </div>
      <div className="field-hint">
        {value.length}/{max} images · jpg/png/webp · max {IMAGE_LIMITS.MAX_SIZE_MB}MB each
      </div>
      {error ? (
        <div className="field-error flex gap-1" style={{ alignItems: 'center' }}>
          <FileWarning size={14} /> {error}
        </div>
      ) : null}
    </div>
  );
}
