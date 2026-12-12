import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { inputClass } from './ui';

// A password box with an eye button to show or hide the password.
export default function PasswordInput({ value, onChange, minLength }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        type={visible ? 'text' : 'password'}
        required
        minLength={minLength}
        value={value}
        onChange={onChange}
        className={inputClass + ' pr-11'}
      />
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        title={visible ? 'Hide password' : 'Show password'}
        className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-white"
      >
        {visible ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}
