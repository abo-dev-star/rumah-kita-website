import { useEffect } from 'react';
import { FiCheckCircle, FiXCircle, FiX } from 'react-icons/fi';

function Toast({ message, type = 'success', onClose, duration = 3000 }) {
  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(onClose, duration);
      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  const styles = {
    success: {
      bg: 'bg-green-50 border-green-200',
      icon: <FiCheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />,
      text: 'text-green-800',
    },
    error: {
      bg: 'bg-red-50 border-red-200',
      icon: <FiXCircle className="w-5 h-5 text-red-500 flex-shrink-0" />,
      text: 'text-red-800',
    },
  };

  const s = styles[type] || styles.success;

  return (
    <div className="fixed top-6 right-6 z-[100] animate-slide-in">
      <div className={`flex items-center gap-3 px-5 py-3.5 rounded-xl border shadow-lg ${s.bg} min-w-72 max-w-md`}>
        {s.icon}
        <p className={`text-sm font-medium flex-1 ${s.text}`}>{message}</p>
        <button onClick={onClose} className="p-1 hover:bg-black/5 rounded-lg transition-colors cursor-pointer">
          <FiX className="w-4 h-4 text-gray-400" />
        </button>
      </div>
    </div>
  );
}

export default Toast;
