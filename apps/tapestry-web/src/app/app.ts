import { Component, inject, signal } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';

import { CryptoService } from './services/crypto.service';
import { TapestryIcons } from './components/icons';
import { FirebaseSyncService } from './services/firebase.service';

interface Memory {
  id: string;
  date: string;
  type: 'text' | 'audio' | 'video';
  content: string;
  encryptedContent: string;
  mood: string;
  isPast: boolean;
}

@Component({
  imports: [RouterModule, CommonModule, FormsModule],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private cryptoService = inject(CryptoService);
  private firebaseService = inject(FirebaseSyncService);
  private sanitizer = inject(DomSanitizer);

  // Auth signals
  user = this.firebaseService.currentUser;

  login() {
    this.firebaseService.loginGoogle();
  }

  logout() {
    this.firebaseService.logout();
  }

  // Trust our custom generic symbols to render in HTML
  icons = {
    mic: this.sanitizer.bypassSecurityTrustHtml(TapestryIcons.mic),
    camera: this.sanitizer.bypassSecurityTrustHtml(TapestryIcons.camera),
    lock: this.sanitizer.bypassSecurityTrustHtml(TapestryIcons.lock)
  };
  
  // State Signals
  newMomentInput = signal<string>('');
  memories = signal<Memory[]>([
    {
      id: 'mock-1',
      date: 'Today, Just Now',
      type: 'text',
      content: 'The rain today felt different. I sat by the window and watched the clouds roll over the city.',
      encryptedContent: 'ENCRYPTED_BLOB',
      mood: 'Reflective',
      isPast: false
    }
  ]);

  addMoment() {
    const input = this.newMomentInput().trim();
    if (!input) return;

    // Utilize C++ Engine to encrypt!
    const encrypted = this.cryptoService.encryptData(input);
    
    // Ambient UI Extraction simulation
    const colors = this.cryptoService.extractAmbientColors(new Uint8Array());
    document.documentElement.style.setProperty('--bg-color-primary', colors.primary);

    // Create the new first-class memory block
    const newMemory: Memory = {
      id: Math.random().toString(),
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'text',
      content: input,
      encryptedContent: encrypted,
      mood: 'Present',
      isPast: false
    };

    // Mark previous memories as 'past' for the Tapestry fading effect
    const updatedMemories = this.memories().map(m => ({ ...m, isPast: true }));
    
    // Update local feed
    this.memories.set([newMemory, ...updatedMemories]);
    
    // Asynchronously push to Firebase (via the service map)
    this.firebaseService.syncMemoryToCloud(newMemory);

    // Clear input
    this.newMomentInput.set('');
  }

  // Integrates the Frameless Window OS controls into the Tapestry app
  windowControl(action: 'minimize' | 'maximize' | 'close') {
    try {
      const globalWindow = window as unknown as { require?: (module: string) => { ipcRenderer: { send: (c: string, a: string) => void } } };
      if (globalWindow.require) {
        const ipc = globalWindow.require('electron').ipcRenderer;
        ipc.send('window-controls', action);
      }
    } catch (e) {
      console.warn('Window controls unavailable outside Electron.', e);
    }
  }
}
