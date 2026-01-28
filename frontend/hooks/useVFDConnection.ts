/**
 * VFD Connection Hook
 * Custom hook for managing customer display connection
 */

import { useState } from 'react';
import { vfdService } from '../../backend/services/vfdService';

export const useVFDConnection = () => {
  const [vfdConnected, setVfdConnected] = useState(vfdService.isConnected());

  // ==================== VFD OPERATIONS ====================

  /**
   * Toggle VFD display connection
   */
  const toggleDisplayConnection = async () => {
    if (vfdConnected) {
      await vfdService.disconnect();
      setVfdConnected(false);
    } else {
      const success = await vfdService.connect();
      if (success) {
        setVfdConnected(true);
      } else {
        alert(vfdService.lastError || "Failed to connect to Customer Display.");
        setVfdConnected(false);
      }
    }
  };

  /**
   * Connect to VFD display
   */
  const connect = async () => {
    const success = await vfdService.connect();
    setVfdConnected(success);
    return success;
  };

  /**
   * Disconnect from VFD display
   */
  const disconnect = async () => {
    await vfdService.disconnect();
    setVfdConnected(false);
  };

  return {
    vfdConnected,
    toggleDisplayConnection,
    connect,
    disconnect
  };
};
