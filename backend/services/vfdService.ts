export class VfdService {
    private port: any = null;
    private isConnectedVar = false;
    private readonly DISPLAY_WIDTH = 20;
    public lastError: string = '';
  
    // Standard VFD Command Set (Epson/Star/Partner Tech compatible)
    private readonly CMD_CLEAR = new Uint8Array([0x0C]);
    private readonly CMD_RESET = new Uint8Array([0x1B, 0x40]); // ESC @
    private readonly CMD_NEW_LINE = new Uint8Array([0x0D, 0x0A]); // CR LF
  
    async connect(): Promise<boolean> {
      this.lastError = '';
      if (this.isConnectedVar) return true;

      // Feature detection
      if (!('serial' in navigator)) {
        this.lastError = 'Web Serial API not supported in this browser. Please use Chrome or Edge.';
        console.warn(this.lastError);
        return false;
      }
  
      try {
        // Request port from user
        this.port = await (navigator as any).serial.requestPort();
        // Open port - 9600 baud, 8 data bits, 1 stop bit, no parity is standard
        await this.port.open({ baudRate: 9600 });
        
        this.isConnectedVar = true;
        
        // Initialize display
        await this.initializeDisplay();
        return true;
      } catch (e: any) {
        console.error('Failed to connect to VFD:', e);
        this.isConnectedVar = false;
        
        if (e.name === 'NotFoundError') {
            this.lastError = 'No device selected.';
        } else if (e.name === 'SecurityError') {
            this.lastError = 'Permission denied.';
        } else if (e.name === 'NetworkError') {
            this.lastError = 'Failed to open serial port. It may be in use by another tab or app.';
        } else {
            this.lastError = e.message || 'Connection failed.';
        }
        
        return false;
      }
    }
  
    async disconnect() {
      if (this.port) {
        try {
          if (this.isConnectedVar) {
             // Attempt to clear screen before closing, ignore errors
             try { await this.clearScreen(); } catch (_) {}
          }
          await this.port.close();
        } catch (e) {
          console.error('Error closing port', e);
        }
        this.port = null;
      }
      this.isConnectedVar = false;
    }
  
    isConnected() {
      return this.isConnectedVar;
    }

    private async initializeDisplay() {
        if (!this.isConnectedVar) return;
        // Send Reset then Clear
        await this.writeRaw(this.CMD_RESET);
        await new Promise(r => setTimeout(r, 200)); 
        await this.writeRaw(this.CMD_CLEAR);
        await new Promise(r => setTimeout(r, 50));
        await this.showWelcomeMessage();
    }
  
    // Helper to write raw bytes
    private async writeRaw(data: Uint8Array) {
      if (!this.isConnectedVar || !this.port || !this.port.writable) {
        return;
      }
      
      if (this.port.writable.locked) {
          return;
      }

      const writer = this.port.writable.getWriter();
      try {
        await writer.write(data);
      } catch (e) {
        console.error('VFD Write Error', e);
        // If write fails, connection might be lost
        this.isConnectedVar = false;
      } finally {
        writer.releaseLock();
      }
    }
  
    // Helper to write text
    private async writeText(text: string) {
      const encoder = new TextEncoder();
      await this.writeRaw(encoder.encode(text));
    }
  
    async clearScreen() {
      await this.writeRaw(this.CMD_CLEAR);
      await new Promise(r => setTimeout(r, 20)); // VFDs are slow
    }
  
    async showWelcomeMessage() {
      if (!this.isConnectedVar) return;
      await this.clearScreen();
      
      // Center "Welcome to"
      const l1 = "Welcome to";
      const pad1 = Math.floor((this.DISPLAY_WIDTH - l1.length) / 2);
      await this.writeText(" ".repeat(Math.max(0, pad1)) + l1);
      
      await this.writeRaw(this.CMD_NEW_LINE);
      
      // Center "BIGSTOP POS"
      const l2 = "BIGSTOP POS";
      const pad2 = Math.floor((this.DISPLAY_WIDTH - l2.length) / 2);
      await this.writeText(" ".repeat(Math.max(0, pad2)) + l2);
    }
  
    async updateCart(itemName: string, price: number) {
      if (!this.isConnectedVar) return;
  
      try {
        await this.clearScreen();
  
        // Line 1: Item Name (Truncate to 20 chars)
        const line1 = itemName.substring(0, this.DISPLAY_WIDTH);
        await this.writeText(line1);
        await this.writeRaw(this.CMD_NEW_LINE);
  
        // Line 2: Price (Right Aligned)
        const priceStr = `₱${price.toFixed(2)}`;
        const paddingNeeded = Math.max(0, this.DISPLAY_WIDTH - priceStr.length);
        const line2 = " ".repeat(paddingNeeded) + priceStr;
        await this.writeText(line2);
      } catch (e) {
        console.error('Error updating VFD', e);
      }
    }
  
    async showTotal(total: number) {
      if (!this.isConnectedVar) return;
  
      try {
        await this.clearScreen();
        await this.writeText("Total Amount:");
        await this.writeRaw(this.CMD_NEW_LINE);
  
        const totalStr = `₱${total.toFixed(2)}`;
        const paddingNeeded = Math.max(0, this.DISPLAY_WIDTH - totalStr.length);
        const line2 = " ".repeat(paddingNeeded) + totalStr;
        await this.writeText(line2);
      } catch (e) {
        console.error('Error showing total on VFD', e);
      }
    }

    async showChange(change: number) {
        if (!this.isConnectedVar) return;
        try {
            await this.clearScreen();
            await this.writeText("Change Due:");
            await this.writeRaw(this.CMD_NEW_LINE);
            const changeStr = `₱${change.toFixed(2)}`;
            const paddingNeeded = Math.max(0, this.DISPLAY_WIDTH - changeStr.length);
            const line2 = " ".repeat(paddingNeeded) + changeStr;
            await this.writeText(line2);
        } catch (e) { console.error(e) }
    }
}
  
export const vfdService = new VfdService();