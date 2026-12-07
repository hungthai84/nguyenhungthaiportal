import React, { useState } from 'react';
import { WebIcon } from '@/components/ui/WebIcon';
import { SoundEngine } from '@/components/ui/SoundEngine';

export interface NeumorphismUiKitPanelProps {
  isEn: boolean;
  neuSliders: number[];
  onChangeSliders: React.Dispatch<React.SetStateAction<number[]>>;
  onClose: () => void;
  onShowNotification?: (msg: string) => void;
}

export const NeumorphismUiKitPanel: React.FC<NeumorphismUiKitPanelProps> = React.memo(
  ({ isEn, neuSliders, onChangeSliders, onClose, onShowNotification }) => {
    const [sandboxQuery, setSandboxQuery] = useState('');
    const [neuKitPressed, setNeuKitPressed] = useState({
      mainBtn: false,
      heart: true,
      comment: false,
      bookmark: false,
      share: false,
    });

    const sliderBars = [
      { label: isEn ? 'Sky' : 'Xanh trời', color: 'linear-gradient(180deg, #64B6FF 0%, #4FA4FA 100%)' },
      { label: isEn ? 'Blue' : 'Xanh dương', color: 'linear-gradient(180deg, #4973FF 0%, #3760EE 100%)' },
      { label: isEn ? 'Indigo' : 'Chàm', color: 'linear-gradient(180deg, #445CE6 0%, #344AD4 100%)' },
      { label: isEn ? 'Pink' : 'Hồng', color: 'linear-gradient(180deg, #EE6AD2 0%, #DE54C2 100%)' },
      { label: isEn ? 'Cyan' : 'Lục lam', color: 'linear-gradient(180deg, #2AD8E6 0%, #18C2D2 100%)' },
      { label: isEn ? 'Mint' : 'Bạc hà', color: 'linear-gradient(180deg, #52E0A8 0%, #3ACF94 100%)' },
    ];

    return (
      <div
        id="interface-soft-ui-reference-widget"
        data-subcard="true"
        className="sub-card neu-kit-surface flex flex-col gap-[15px] p-[18px] rounded-[var(--radius-subcard,14px)] border-0"
        style={{
          background: 'var(--bg-subcard)',
        }}
      >
        <div className="flex items-center justify-between gap-3 pb-1 border-0">
          <div className="card-header-sync flex items-center gap-2 min-w-0" style={{ color: 'var(--color-primary)' }}>
            <WebIcon name="sparkles" className="w-4 h-4 shrink-0" />
            <h4
              className="typo-h5 font-bold tracking-tight truncate card-title-synced"
              data-card-title="true"
              style={{ color: 'var(--color-primary)' }}
            >
              {isEn ? 'Neumorphism UI Kit (Borderless Soft UI)' : 'Bộ Mẫu Nổi Khối (Không Viền)'}
            </h4>
          </div>
          <button
            type="button"
            onClick={() => {
              SoundEngine.playTap();
              onClose();
            }}
            aria-label={isEn ? 'Close UI Kit' : 'Đóng bộ mẫu'}
            className="neu-kit-btn w-8 h-8 rounded-full border-0 flex items-center justify-center cursor-pointer shrink-0"
            style={{
              background: 'var(--bg-card)',
              color: 'var(--text-primary)',
            }}
          >
            <WebIcon name="x" className="w-4 h-4" />
          </button>
        </div>
        <p className="typo-caption" style={{ color: 'var(--text-muted)' }}>
          {isEn
            ? 'Zero CSS borders across all interactive controls—depth is sculpted purely with dual outset and inset box-shadows.'
            : 'Loại bỏ hoàn toàn viền ở mọi thành phần tương tác — độ nổi khối và nhấn lõm được tạo thuần bằng cặp bóng đổ kép.'}
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-[15px] items-center pt-1">
          <div className="lg:col-span-5 flex flex-col gap-[15px]">
            <div
              className="neu-kit-well flex items-center gap-3 px-4 py-3 rounded-[999px] border-0 transition-all"
              style={{
                background: 'var(--bg-card)',
              }}
            >
              <WebIcon name="search" className="w-4 h-4 shrink-0 opacity-70" />
              <input
                type="text"
                value={sandboxQuery}
                onChange={(e) => setSandboxQuery(e.target.value)}
                placeholder={isEn ? 'Search for ...' : 'Nhập thử từ khóa...'}
                className="w-full bg-transparent border-0 outline-none typo-body text-[var(--text-input)] placeholder-[var(--text-placeholder)]"
                style={{ boxShadow: 'none' }}
              />
              {sandboxQuery && (
                <button
                  type="button"
                  onClick={() => setSandboxQuery('')}
                  aria-label={isEn ? 'Clear text' : 'Xóa chữ'}
                  className="neu-kit-btn w-6 h-6 rounded-full border-0 flex items-center justify-center opacity-80 hover:opacity-100 cursor-pointer shrink-0"
                  style={{ background: 'var(--bg-card)', color: 'var(--text-primary)' }}
                >
                  <WebIcon name="x" className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              aria-pressed={neuKitPressed.mainBtn}
              onClick={() => {
                SoundEngine.playGlassChime();
                setNeuKitPressed((prev) => ({ ...prev, mainBtn: !prev.mainBtn }));
                onShowNotification?.(isEn ? '✓ Soft UI button toggled!' : '✓ Đã chuyển trạng thái nút nổi khối!');
              }}
              className="neu-kit-btn w-full py-3 px-6 rounded-[999px] border-0 typo-button font-bold text-center cursor-pointer"
              style={{
                background: 'var(--bg-card)',
                color: neuKitPressed.mainBtn ? 'var(--color-primary)' : 'var(--text-primary)',
              }}
            >
              {neuKitPressed.mainBtn
                ? isEn
                  ? 'Pressed (Inset)'
                  : 'Đang nhấn (Lõm)'
                : isEn
                  ? 'Button'
                  : 'Nút bấm'}
            </button>

            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-pressed={neuKitPressed.heart}
                aria-label={isEn ? 'Like toggle' : 'Thích'}
                onClick={() => {
                  SoundEngine.playTap();
                  setNeuKitPressed((prev) => ({ ...prev, heart: !prev.heart }));
                  onShowNotification?.(isEn ? '♥ Liked' : '♥ Đã thích');
                }}
                className="neu-kit-btn w-12 h-12 rounded-[var(--radius-subcard,14px)] border-0 flex items-center justify-center cursor-pointer"
                style={{
                  background: 'var(--bg-card)',
                }}
              >
                <WebIcon name="heart" className="w-5 h-5" style={{ color: '#EE6AD2', fill: neuKitPressed.heart ? '#EE6AD2' : 'none' }} />
              </button>
              <button
                type="button"
                aria-pressed={neuKitPressed.comment}
                aria-label={isEn ? 'Comment toggle' : 'Bình luận'}
                onClick={() => {
                  SoundEngine.playTap();
                  setNeuKitPressed((prev) => ({ ...prev, comment: !prev.comment }));
                  onShowNotification?.(isEn ? '💬 Chat toggled' : '💬 Đã bật trò chuyện');
                }}
                className="neu-kit-btn w-12 h-12 rounded-[var(--radius-subcard,14px)] border-0 flex items-center justify-center cursor-pointer"
                style={{
                  background: 'var(--bg-card)',
                }}
              >
                <WebIcon name="message-square" className="w-5 h-5" style={{ color: '#64B6FF', fill: neuKitPressed.comment ? '#64B6FF' : 'none' }} />
              </button>
              <button
                type="button"
                aria-pressed={neuKitPressed.bookmark}
                aria-label={isEn ? 'Bookmark toggle' : 'Lưu dấu'}
                onClick={() => {
                  SoundEngine.playTap();
                  setNeuKitPressed((prev) => ({ ...prev, bookmark: !prev.bookmark }));
                  onShowNotification?.(isEn ? '📌 Saved' : '📌 Đã lưu');
                }}
                className="neu-kit-btn w-12 h-12 rounded-[var(--radius-subcard,14px)] border-0 flex items-center justify-center cursor-pointer"
                style={{
                  background: 'var(--bg-card)',
                }}
              >
                <WebIcon name="bookmark" className="w-5 h-5" style={{ color: '#4973FF', fill: neuKitPressed.bookmark ? '#4973FF' : 'none' }} />
              </button>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-pressed={neuKitPressed.share}
                onClick={() => {
                  SoundEngine.playTap();
                  setNeuKitPressed((prev) => ({ ...prev, share: !prev.share }));
                  onShowNotification?.(isEn ? '🔗 Shared' : '🔗 Đã chia sẻ');
                }}
                className="neu-kit-btn flex-1 py-2.5 px-5 rounded-[999px] border-0 flex items-center justify-center gap-2 typo-label font-bold cursor-pointer"
                style={{
                  background: 'var(--bg-card)',
                  color: neuKitPressed.share ? 'var(--color-primary)' : 'var(--text-primary)',
                }}
              >
                <WebIcon name="share-2" className="w-4 h-4" />
                <span>{isEn ? 'Share' : 'Chia sẻ'}</span>
              </button>
              <button
                type="button"
                aria-label={isEn ? 'Increment all sliders' : 'Tăng thanh trượt'}
                onClick={() => {
                  SoundEngine.playTap();
                  onChangeSliders((prev) => prev.map((v) => (v >= 90 ? 30 : Math.min(95, v + 10))));
                  onShowNotification?.(isEn ? '➕ Action added' : '➕ Đã tăng thanh trượt');
                }}
                className="neu-kit-btn w-11 h-11 rounded-full border-0 flex items-center justify-center cursor-pointer shrink-0"
                style={{
                  background: 'var(--bg-card)',
                  color: 'var(--text-primary)',
                }}
              >
                <WebIcon name="plus" className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div
            className="neu-kit-well lg:col-span-7 flex items-end justify-around gap-3 p-[15px] rounded-[var(--radius-subcard,14px)] border-0"
            style={{
              background: 'var(--bg-card)',
            }}
          >
            {sliderBars.map((bar, idx) => {
              const val = neuSliders[idx] || 60;
              return (
                <div key={bar.label} className="flex flex-col items-center gap-3">
                  <div
                    role="slider"
                    tabIndex={0}
                    aria-label={isEn ? `${bar.label} level` : `Mức ${bar.label}`}
                    aria-valuemin={10}
                    aria-valuemax={95}
                    aria-valuenow={val}
                    className="neu-kit-well relative w-3.5 h-[140px] rounded-[999px] border-0 cursor-pointer overflow-hidden"
                    style={{
                      background: 'var(--bg-card)',
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
                        e.preventDefault();
                        onChangeSliders((prev) => prev.map((n, i) => (i === idx ? Math.min(95, n + 5) : n)));
                      } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
                        e.preventDefault();
                        onChangeSliders((prev) => prev.map((n, i) => (i === idx ? Math.max(10, n - 5) : n)));
                      }
                    }}
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const clickY = e.clientY - rect.top;
                      const newPct = Math.round(Math.max(10, Math.min(95, 100 - (clickY / rect.height) * 100)));
                      onChangeSliders((prev) => prev.map((n, i) => (i === idx ? newPct : n)));
                      SoundEngine.playTap();
                    }}
                  >
                    <div
                      className="absolute bottom-0 left-0 right-0 rounded-[999px] transition-all duration-200"
                      style={{
                        height: `${val}%`,
                        background: bar.color,
                        boxShadow: 'none',
                      }}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      SoundEngine.playTap();
                      onChangeSliders((prev) => prev.map((n, i) => (i === idx ? (val >= 90 ? 30 : val + 15) : n)));
                    }}
                    className="neu-kit-btn w-9 h-9 rounded-full border-0 flex items-center justify-center cursor-pointer"
                    style={{
                      background: 'var(--bg-card)',
                      color: 'var(--text-primary)',
                    }}
                    title={`${bar.label}: ${val}%`}
                  >
                    <span className="w-3.5 h-3.5 rounded-full" style={{ background: bar.color }} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }
);
