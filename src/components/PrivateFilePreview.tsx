import { Eye, Lock, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api } from '../lib/api';

interface PrivateFilePreviewProps {
  token: string;
  filename: string;
  label: string;
}

export function PrivateFilePreview({ token, filename, label }: PrivateFilePreviewProps) {
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    let active = true;
    let createdUrl: string | null = null;

    api
      .fetchPrivateFileBlob(token, filename)
      .then((url) => {
        if (!active) {
          URL.revokeObjectURL(url);
          return;
        }
        createdUrl = url;
        setObjectUrl(url);
      })
      .catch(() => {
        if (active) setError(true);
      });

    return () => {
      active = false;
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [token, filename]);

  return (
    <>
      <div className="rounded-sm border border-[#C9A45C]/25 bg-[#100909] p-2.5">
        <div className="flex items-center justify-between gap-2 text-[11px] text-[#E5CC91]">
          <span className="inline-flex items-center gap-1">
            <Lock className="h-3 w-3 text-[#C9A45C]" />
            {label}
          </span>
          {objectUrl && (
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="inline-flex items-center gap-1 text-[#C9A45C] hover:text-[#E5CC91]"
            >
              <Eye className="h-3 w-3" />
              View
            </button>
          )}
        </div>
        {error ? (
          <p className="mt-2 text-xs text-red-300">Unable to load private file</p>
        ) : !objectUrl ? (
          <div className="mt-2 flex h-24 items-center justify-center text-xs text-[#B9A9A0]">
            Decrypting preview...
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="mt-2 block w-full overflow-hidden rounded-sm"
          >
            <img
              src={objectUrl}
              alt={label}
              className="h-28 w-full object-cover transition-transform hover:scale-105"
            />
          </button>
        )}
      </div>

      {expanded && objectUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={() => setExpanded(false)}
        >
          <div
            className="relative max-h-[90vh] max-w-3xl overflow-auto rounded-sm border border-[#C9A45C]/40 bg-[#16090C] p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between gap-4">
              <p className="text-sm font-medium text-[#E5CC91]">{label}</p>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Close preview"
                className="inline-flex h-9 w-9 items-center justify-center rounded-sm text-[#B9A9A0] hover:bg-[#4B1027]/50 hover:text-[#F5EBDD]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={objectUrl}
              alt={label}
              className="max-h-[75vh] w-auto rounded-sm object-contain"
            />
          </div>
        </div>
      )}
    </>
  );
}
