import React from 'react';
import { X, Bell, CheckCircle, AlertTriangle, Info, Trash2 } from 'lucide-react';
import { AppNotification } from '../../shared/types';

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: AppNotification[];
  onMarkRead: (id: string) => void;
  onClearAll: () => void;
}

const NotificationDrawer: React.FC<NotificationDrawerProps> = ({ 
  isOpen, 
  onClose, 
  notifications, 
  onMarkRead, 
  onClearAll 
}) => {
  const getIcon = (type: string) => {
    switch (type) {
      case 'success': return <CheckCircle className="w-6 h-6 text-green-500" />;
      case 'warning': return <AlertTriangle className="w-6 h-6 text-amber-500" />;
      case 'error': return <AlertTriangle className="w-6 h-6 text-red-500" />;
      default: return <Info className="w-6 h-6 text-blue-500" />;
    }
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[60]" 
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <div className={`fixed inset-y-0 right-0 w-full max-w-md bg-white shadow-2xl z-[70] transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-6 border-b flex justify-between items-center bg-white">
            <div className="flex items-center gap-3">
              <Bell className="w-6 h-6 text-brand-600" />
              <h2 className="font-bold text-xl text-gray-900">Notifications</h2>
              <span className="bg-brand-100 text-brand-700 text-sm px-2.5 py-0.5 rounded-full font-bold">
                {notifications.filter(n => !n.read).length} New
              </span>
            </div>
            <div className="flex items-center gap-2">
                {notifications.length > 0 && (
                    <button 
                        onClick={onClearAll}
                        className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                        title="Clear All"
                    >
                        <Trash2 className="w-5 h-5"/>
                    </button>
                )}
                <button 
                    onClick={onClose}
                    className="p-2 hover:bg-white rounded-full transition-colors"
                >
                    <X className="w-6 h-6 text-gray-500" />
                </button>
            </div>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {notifications.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-400 opacity-60">
                <Bell className="w-16 h-16 mb-4" />
                <p className="text-lg font-medium">No new notifications</p>
              </div>
            ) : (
              notifications.map(notification => (
                <div 
                  key={notification.id}
                  onClick={() => onMarkRead(notification.id)}
                  className={`p-5 rounded-xl border transition-all cursor-pointer hover:shadow-md ${
                    notification.read ? 'bg-white border-gray-100 opacity-70' : 'bg-white border-blue-100 shadow-sm'
                  }`}
                >
                  <div className="flex gap-4">
                    <div className="mt-1 flex-shrink-0">
                      {getIcon(notification.type)}
                    </div>
                    <div className="flex-1">
                      <h4 className={`text-base font-bold ${notification.read ? 'text-gray-700' : 'text-gray-900'}`}>
                        {notification.title}
                      </h4>
                      <p className="text-base text-gray-600 mt-1 leading-snug">
                        {notification.message}
                      </p>
                      <p className="text-sm text-gray-400 mt-2">
                        {new Date(notification.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </p>
                    </div>
                    {!notification.read && (
                        <div className="w-2.5 h-2.5 bg-blue-500 rounded-full mt-2"></div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default NotificationDrawer;