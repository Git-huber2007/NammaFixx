import toast from 'react-hot-toast';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE = 5 * 1024 * 1024;

export default function ImageUploader({ files, onChange, maxFiles = 3, label = 'Photos (optional)' }) {
  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files || []);
    const valid = [];

    for (const file of selected) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        toast.error(`${file.name}: Only JPG, PNG, or WebP images are allowed.`);
        continue;
      }
      if (file.size > MAX_SIZE) {
        toast.error(`${file.name}: Must be 5 MB or smaller.`);
        continue;
      }
      valid.push(file);
    }

    const combined = [...files, ...valid].slice(0, maxFiles);
    if (files.length + valid.length > maxFiles) {
      toast.error(`Maximum ${maxFiles} images allowed.`);
    }
    onChange(combined);
    e.target.value = '';
  };

  const removeFile = (index) => {
    onChange(files.filter((_, idx) => idx !== index));
  };

  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">
        {label} (max {maxFiles}, JPG/PNG/WebP, 5 MB each)
      </label>
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        onChange={handleFileChange}
        className="block w-full text-sm text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100"
      />

      {files.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-3">
          {files.map((file, idx) => (
            <div key={`${file.name}-${idx}`} className="relative group">
              <img
                src={URL.createObjectURL(file)}
                alt={file.name}
                className="h-20 w-20 object-cover rounded-lg border border-slate-200"
              />
              <button
                type="button"
                onClick={() => removeFile(idx)}
                className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-red-600 text-white text-xs flex items-center justify-center shadow"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
