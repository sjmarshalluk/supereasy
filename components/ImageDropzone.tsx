"use client";

import { useRef, useState } from "react";

export interface DroppedImage {
  file: File;
  previewUrl: string;
}

interface Props {
  files: DroppedImage[];
  onChange: (files: DroppedImage[]) => void;
  maxFiles?: number;
}

const ACCEPTED = "image/jpeg,image/png,image/webp,image/svg+xml,image/gif,image/avif";
const MAX_SIZE_MB = 10;

export function ImageDropzone({ files, onChange, maxFiles = 12 }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function addFiles(incoming: FileList | File[]) {
    setError(null);
    const list = Array.from(incoming);
    const accepted: DroppedImage[] = [];
    for (const file of list) {
      if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        setError(`${file.name} is too large (max ${MAX_SIZE_MB} MB).`);
        continue;
      }
      if (!ACCEPTED.split(",").includes(file.type)) {
        setError(`${file.name}: unsupported file type.`);
        continue;
      }
      accepted.push({ file, previewUrl: URL.createObjectURL(file) });
    }
    const next = [...files, ...accepted].slice(0, maxFiles);
    onChange(next);
  }

  function remove(index: number) {
    const next = files.slice();
    URL.revokeObjectURL(next[index].previewUrl);
    next.splice(index, 1);
    onChange(next);
  }

  return (
    <div>
      <div
        className={`dropzone ${isDragging ? "is-dragging" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED}
          multiple
          hidden
          onChange={(e) => {
            if (e.target.files?.length) addFiles(e.target.files);
            if (inputRef.current) inputRef.current.value = "";
          }}
        />
        <strong>Drop logos and photos here</strong>
        <small>or click to browse · JPG, PNG, SVG, WebP · up to {MAX_SIZE_MB} MB each</small>
      </div>
      {error ? <p className="dropzone-error">{error}</p> : null}
      {files.length > 0 ? (
        <ul className="dropzone-thumbs">
          {files.map((f, i) => (
            <li key={i}>
              {f.file.type === "image/svg+xml" ? (
                <span className="thumb-svg">{f.file.name}</span>
              ) : (
                <img src={f.previewUrl} alt={f.file.name} />
              )}
              <button type="button" onClick={() => remove(i)} aria-label={`Remove ${f.file.name}`}>
                ×
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
