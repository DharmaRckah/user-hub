import { useEffect, useState } from "react";
export default function ImagePreviewInput({ register, name, initialUrl }) {
  const [preview, setPreview] = useState(initialUrl || "");
  useEffect(() => setPreview(initialUrl || ""), [initialUrl]);
  return (
    <div>
      <label htmlFor={name}>Profile image</label>
      <input
        id={name}
        type="file"
        accept="image/*"
        {...register(name, {
          onChange: (e) => {
            const f = e.target.files?.[0];
            if (f) setPreview(URL.createObjectURL(f));
          },
        })}
      />
      {preview && (
        <img className="avatar-preview" src={preview} alt="Preview" />
      )}
    </div>
  );
}
