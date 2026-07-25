import { gameConfig } from '../game/config/gameConfig.js';

export class SaveStore {
  constructor(platform, eventBus) {
    this.platform = platform;
    this.eventBus = eventBus;
    this.lastCloudSave = 0;
    this.pendingCloudSave = false;
  }
  readLocal() {
    try { return JSON.parse(localStorage.getItem(gameConfig.saveKey) || 'null'); }
    catch { return null; }
  }
  writeLocal(data) {
    try {
      localStorage.setItem(gameConfig.saveKey, JSON.stringify(data));
      this.eventBus.emit('localsaved');
      return true;
    } catch (error) {
      console.warn('Local save failed', error);
      this.eventBus.emit('saveerror', error);
      return false;
    }
  }
  clearLocal() { try { localStorage.removeItem(gameConfig.saveKey); } catch (error) { console.warn('Local clear failed', error); } }
  async load() {
    const local = this.readLocal();
    const cloud = await this.platform.loadCloudProgress();
    if (!cloud) return local;
    if (!local) return cloud;
    const localTime = Number(local.savedAt) || 0;
    const cloudTime = Number(cloud.savedAt) || 0;
    return cloudTime > localTime ? cloud : local;
  }
  async save(data, flush = false) {
    const payload = { ...data, savedAt: Date.now() };
    const localSaved = this.writeLocal(payload);
    const now = Date.now();
    if (!flush && now - this.lastCloudSave < gameConfig.cloudSaveSeconds * 1000) {
      this.pendingCloudSave = true;
      return payload;
    }
    this.lastCloudSave = now;
    this.pendingCloudSave = false;
    const cloudSaved = await this.platform.saveCloudProgress(payload, flush);
    if (flush && !localSaved && !cloudSaved) throw new Error('progressPersistenceFailed');
    return payload;
  }
}
