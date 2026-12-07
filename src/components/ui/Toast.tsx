const showToast = (msg: string) => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('hungthai_toast', { detail: { message: msg } }));
  }
};

const TOAST_API = { showToast };

export function useToast() {
  return TOAST_API;
}
