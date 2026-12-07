import { useEffect, useState } from 'react';
import {
  readMuted, readVolume, readMusicVolume,
  setMuted, setVolume, setMusicVolume,
} from '../../hooks/useSfx.js';
import { GearIcon } from '../icons/Icons.js';
import { Sheet } from '../ui/Sheet.js';

export function SettingsCog() {
  const [open, setOpen] = useState(false);
  const [volume, setVol] = useState(() => readVolume());
  const [musicVol, setMusicVol] = useState(() => readMusicVolume());
  const [muted, setMute] = useState(() => readMuted());

  useEffect(() => { setVolume(volume); }, [volume]);
  useEffect(() => { setMusicVolume(musicVol); }, [musicVol]);
  useEffect(() => { setMuted(muted); }, [muted]);

  return (
    <>
      <button
        aria-label="Sound settings"
        className="btn btn-ghost btn-icon shrink-0"
        onClick={() => { setOpen(true); }}
        title="Sound settings"
      >
        <GearIcon size={18} />
      </button>
      <Sheet open={open} onClose={() => { setOpen(false); }} title="Sound">
        <div className="panel p-4 space-y-5 mb-3">
          <label className="flex items-center justify-between gap-4 min-h-[44px] cursor-pointer">
            <span className="t-tag text-[0.625rem]">Mute all</span>
            <input type="checkbox" checked={muted} onChange={(e) => { setMute(e.target.checked); }} className="w-5 h-5 accent-[#f2c14e]" />
          </label>
          <Slider label="Sound effects" value={volume} disabled={muted} onChange={setVol} />
          <Slider label="Music" value={musicVol} disabled={muted} onChange={setMusicVol} />
          <p className="t-crt text-[1.15rem] text-fg-3">Saved on this device.</p>
        </div>
      </Sheet>
    </>
  );
}

function Slider({ label, value, disabled, onChange }: { label: string; value: number; disabled: boolean; onChange: (v: number) => void }) {
  return (
    <label className={`block ${disabled ? 'opacity-50' : ''}`}>
      <div className="flex justify-between items-baseline">
        <span className="t-tag text-[0.625rem]">{label}</span>
        <span className="t-score text-[0.625rem] text-gold">{Math.round(value * 100)}</span>
      </div>
      <input
        type="range" min={0} max={1} step={0.05}
        value={value}
        disabled={disabled}
        onChange={(e) => { onChange(Number(e.target.value)); }}
        className="w-full mt-2 accent-[#f2c14e] h-6"
      />
    </label>
  );
}
