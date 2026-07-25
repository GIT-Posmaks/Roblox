import { diamondProducts } from '../game/config/monetization.js';
import { advertisingConfig } from '../game/config/advertising.js';

export class PlatformBridge {
  constructor(eventBus, audio) {
    this.eventBus = eventBus;
    this.audio = audio;
    this.ysdk = null;
    this.player = null;
    this.payments = null;
    this.catalog = [];
    this.ready = false;
    this.gameplayActive = false;
    this.localMode = true;
    this.purchaseHandler = null;
    this.language = 'ru';
    this.adBusy = false;
    this.debugMode = this.detectDebugMode();
  }

  detectDebugMode() {
    const host = globalThis.location?.hostname || '';
    const params = new URLSearchParams(globalThis.location?.search || '');
    return ['localhost', '127.0.0.1', ''].includes(host) || params.get('debugAds') === '1';
  }

  async initialize() {
    if (!window.YaGames) {
      this.localMode = true;
      this.ready = true;
      this.language = navigator.language?.slice(0, 2) || 'ru';
      if (document.documentElement) document.documentElement.lang = this.language;
      return { localMode: true, language: this.language };
    }

    try {
      this.ysdk = await window.YaGames.init();
      this.localMode = false;
      this.language = this.ysdk.environment?.i18n?.lang || 'ru';
      if (document.documentElement) document.documentElement.lang = this.language;

      try {
        this.player = await this.ysdk.getPlayer();
      } catch (error) {
        console.warn('Player unavailable', error);
      }

      try {
        this.payments = await this.ysdk.getPayments();
        this.catalog = await this.payments.getCatalog();
      } catch (error) {
        console.warn('Payments unavailable', error);
      }

      this.bindPlatformEvents();
      this.ready = true;
      return {
        localMode: false,
        language: this.language,
        deviceType: this.ysdk.environment?.deviceInfo?.type || 'unknown',
      };
    } catch (error) {
      console.error('Yandex SDK initialization failed', error);
      this.localMode = true;
      this.ready = true;
      this.language = navigator.language?.slice(0, 2) || 'ru';
      if (document.documentElement) document.documentElement.lang = this.language;
      return { localMode: true, language: this.language, sdkError: true };
    }
  }

  bindPlatformEvents() {
    if (!this.ysdk?.on) return;
    this.ysdk.on('game_api_pause', () => {
      this.audio.setPaused(true);
      this.eventBus.emit('platformpause');
    });
    this.ysdk.on('game_api_resume', () => {
      this.eventBus.emit('platformresume');
    });
  }

  reportReady() {
    try {
      this.ysdk?.features?.LoadingAPI?.ready?.();
    } catch (error) {
      console.warn('LoadingAPI.ready failed', error);
    }
  }

  startGameplay() {
    if (this.gameplayActive) return;
    this.gameplayActive = true;
    try { this.ysdk?.features?.GameplayAPI?.start?.(); } catch (error) { console.warn(error); }
    this.audio.setPaused(false);
  }

  stopGameplay() {
    if (!this.gameplayActive) {
      this.audio.setPaused(true);
      return;
    }
    this.gameplayActive = false;
    try { this.ysdk?.features?.GameplayAPI?.stop?.(); } catch (error) { console.warn(error); }
    this.audio.setPaused(true);
  }

  async showRewardedAd(rewardCallback, placementId = 'rewarded') {
    if (this.adBusy) return false;
    this.adBusy = true;
    this.stopGameplay();
    this.eventBus.emit('adrequest', { type: 'rewarded', placementId });

    try {
      if (!this.ysdk?.adv?.showRewardedVideo) {
        if (!this.debugMode) {
          this.eventBus.emit('aderror', new Error('rewardedUnavailable'));
          return false;
        }
        await new Promise(resolve => setTimeout(resolve, advertisingConfig.localSimulationDelayMs));
        rewardCallback();
        this.eventBus.emit('adrewarded', { placementId, simulated: true });
        return true;
      }

      return await new Promise(resolve => {
        let rewarded = false;
        let settled = false;
        const finish = result => {
          if (settled) return;
          settled = true;
          resolve(result);
        };
        this.ysdk.adv.showRewardedVideo({
          callbacks: {
            onOpen: () => this.eventBus.emit('adopen', { type: 'rewarded', placementId }),
            onRewarded: () => {
              if (rewarded) return;
              rewarded = true;
              rewardCallback();
              this.eventBus.emit('adrewarded', { placementId, simulated: false });
            },
            onClose: () => finish(rewarded),
            onError: error => {
              console.warn('Rewarded ad error', error);
              this.eventBus.emit('aderror', error);
              finish(false);
            },
          },
        });
      });
    } finally {
      this.adBusy = false;
      this.eventBus.emit('adclosed', { type: 'rewarded', placementId });
    }
  }

  async showInterstitialAd(placementId = 'logicalBreak') {
    if (this.adBusy || !this.ysdk?.adv?.showFullscreenAdv) return false;
    this.adBusy = true;
    this.stopGameplay();
    this.eventBus.emit('adrequest', { type: 'interstitial', placementId });

    try {
      return await new Promise(resolve => {
        let settled = false;
        const finish = result => {
          if (settled) return;
          settled = true;
          resolve(Boolean(result));
        };
        this.ysdk.adv.showFullscreenAdv({
          callbacks: {
            onOpen: () => this.eventBus.emit('adopen', { type: 'interstitial', placementId }),
            onClose: wasShown => finish(wasShown),
            onError: error => {
              console.warn('Interstitial ad error', error);
              this.eventBus.emit('aderror', error);
              finish(false);
            },
          },
        });
      });
    } finally {
      this.adBusy = false;
      this.eventBus.emit('adclosed', { type: 'interstitial', placementId });
    }
  }

  async getStickyBannerStatus() {
    try {
      return await this.ysdk?.adv?.getBannerAdvStatus?.() || { stickyAdvIsShowing: false, reason: 'SDK_UNAVAILABLE' };
    } catch (error) {
      console.warn('Banner status failed', error);
      return { stickyAdvIsShowing: false, reason: 'UNKNOWN' };
    }
  }

  async showStickyBanner() {
    if (!this.ysdk?.adv?.showBannerAdv) return false;
    try {
      const result = await this.ysdk.adv.showBannerAdv();
      return Boolean(result?.stickyAdvIsShowing);
    } catch (error) {
      console.warn('Show banner failed', error);
      return false;
    }
  }

  async hideStickyBanner() {
    if (!this.ysdk?.adv?.hideBannerAdv) return false;
    try {
      const result = await this.ysdk.adv.hideBannerAdv();
      return !result?.stickyAdvIsShowing;
    } catch (error) {
      console.warn('Hide banner failed', error);
      return false;
    }
  }

  getServerTime() {
    try { return Number(this.ysdk?.serverTime?.()) || Date.now(); }
    catch { return Date.now(); }
  }

  async loadCloudProgress() {
    if (!this.player) return null;
    try {
      const data = await this.player.getData(['progress']);
      return data?.progress || null;
    } catch (error) {
      console.warn('Cloud load failed', error);
      return null;
    }
  }

  async saveCloudProgress(progress, flush = false) {
    if (!this.player) return false;
    try {
      await this.player.setData({ progress }, flush);
      return true;
    } catch (error) {
      console.warn('Cloud save failed', error);
      return false;
    }
  }

  getProduct(productId) {
    return this.catalog.find(product => product.id === productId) || null;
  }

  setPurchaseHandler(handler) {
    this.purchaseHandler = handler;
  }

  resolveProductId(purchase, fallback = '') {
    return purchase?.productID || purchase?.productId || purchase?.product?.id || fallback;
  }

  async purchase(productId) {
    if (!this.payments) throw new Error('paymentsUnavailable');
    this.stopGameplay();
    try {
      const purchase = await this.payments.purchase({ id: productId });
      const resolvedProductId = this.resolveProductId(purchase, productId);
      if (this.purchaseHandler) await this.purchaseHandler(resolvedProductId, purchase);
      if (purchase.purchaseToken) await this.payments.consumePurchase(purchase.purchaseToken);
      return purchase;
    } finally {
      this.eventBus.emit('purchaseclosed');
    }
  }

  async processPendingPurchases() {
    if (!this.payments || !this.purchaseHandler) return [];
    try {
      const purchases = await this.payments.getPurchases();
      const allowed = new Set(diamondProducts.map(product => product.id));
      for (const purchase of purchases) {
        const productId = this.resolveProductId(purchase);
        if (!allowed.has(productId)) continue;
        await this.purchaseHandler(productId, purchase);
        if (purchase.purchaseToken) await this.payments.consumePurchase(purchase.purchaseToken);
      }
      return purchases;
    } catch (error) {
      console.warn('Pending purchases failed', error);
      return [];
    }
  }

  async requestReview() {
    try {
      if (!this.ysdk?.feedback?.canReview || !this.ysdk?.feedback?.requestReview) return false;
      const availability = await this.ysdk.feedback.canReview();
      if (!availability?.value) return false;
      const result = await this.ysdk.feedback.requestReview();
      return Boolean(result?.feedbackSent);
    } catch (error) {
      console.warn('Review request failed', error);
      return false;
    }
  }

  async requestShortcut() {
    try {
      if (!this.ysdk?.shortcut?.canShowPrompt || !this.ysdk?.shortcut?.showPrompt) return false;
      const availability = await this.ysdk.shortcut.canShowPrompt();
      if (!availability?.canShow) return false;
      const result = await this.ysdk.shortcut.showPrompt();
      return result?.outcome === 'accepted';
    } catch (error) {
      console.warn('Shortcut request failed', error);
      return false;
    }
  }
}
