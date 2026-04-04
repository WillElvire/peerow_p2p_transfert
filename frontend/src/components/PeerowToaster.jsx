import { Toaster } from 'react-hot-toast'

/** Toasts alignés sur la charte Peerow (indigo / DM Sans). */
export function PeerowToaster() {
  return (
    <Toaster
      position="top-center"
      containerStyle={{ top: 16 }}
      gutter={10}
      toastOptions={{
        duration: 4500,
        style: {
          fontFamily:
            "'DM Sans', system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
          fontSize: '0.9rem',
          maxWidth: 'min(420px, 92vw)',
          padding: '12px 16px',
          borderRadius: 12,
          boxShadow: '0 12px 40px -12px rgba(15, 23, 42, 0.25)',
          color: '#0f172a',
          background: '#ffffff',
        },
        success: {
          duration: 5000,
          iconTheme: { primary: '#16a34a', secondary: '#ffffff' },
          style: {
            border: '1px solid #86efac',
          },
        },
        error: {
          duration: 6000,
          iconTheme: { primary: '#dc2626', secondary: '#ffffff' },
          style: {
            border: '1px solid #fecaca',
          },
        },
      }}
    />
  )
}
