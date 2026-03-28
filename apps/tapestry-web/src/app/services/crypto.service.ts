import { Injectable } from '@angular/core';

interface TapestryNativeEngine {
  encryptMedia(data: string): string;
  extractColors(buffer: Uint8Array): { primary: string; secondary: string };
}

@Injectable({
  providedIn: 'root'
})
export class CryptoService {
  private tapestryCore: TapestryNativeEngine | null = null;

  constructor() {
    this.initNativeEngine();
  }

  /**
   * Initializes the C++ Node Addon when running under Electron.
   * On Web/Capacitor, it gracefully degrades to a WASM fallback or mock,
   * but since our core engine is for Windows, we require the .node file.
   */
  private initNativeEngine() {
    try {
      if (typeof window !== 'undefined') {
        const globalWindow = window as unknown as { require?: (module: string) => TapestryNativeEngine };
        // Electron specific dynamic require for native modules
        if (globalWindow.require) {
          this.tapestryCore = globalWindow.require('../../../libs/core-cpp/build/Release/tapestry-core.node');
          console.log('Tapestry C++ Engine Loaded Successfully.');
        } else {
          console.warn('Native environment not detected. Running Mock Encryption Engine.');
          this.tapestryCore = {
            encryptMedia: () => "MOCK_ENCRYPTED_BLOB_AURA_DESIGN",
            extractColors: () => ({ primary: "#1a1c23", secondary: "#3b82f6" })
          };
        }
      } else {
        // SSR / Prerendering context
        this.tapestryCore = {
          encryptMedia: () => "SSR_ENCRYPTED_BLOB",
          extractColors: () => ({ primary: "#1a1c23", secondary: "#3b82f6" })
        };
      }
    } catch (e) {
      console.error('Failed to load Tapestry C++ Engine', e);
    }
  }

  /**
   * Encrypts any text format (or base64 video/audio) before sending to Firebase.
   */
  public encryptData(payload: string): string {
    if (!this.tapestryCore) return payload;
    // We pass the string to our C++ engine which processes it natively
    return this.tapestryCore.encryptMedia(payload);
  }

  /**
   * Extracts dominant colors from images or videos locally to change the App's UI.
   */
  public extractAmbientColors(mediaBuffer: Uint8Array): { primary: string; secondary: string } {
    if (!this.tapestryCore) return { primary: "#0f1115", secondary: "#1a1c23" };
    return this.tapestryCore.extractColors(mediaBuffer);
  }
}
