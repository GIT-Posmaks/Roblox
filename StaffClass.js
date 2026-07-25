import { diamondProducts } from '../config/monetization.js';
import { skins } from '../config/skins.js';

export class ShopView {
  constructor(modalManager, platform, progression, eventBus, getOwnedSkins, getEquippedSkin, buySkin, equipSkin) {
    Object.assign(this, { modalManager, platform, progression, eventBus, getOwnedSkins, getEquippedSkin, buySkin, equipSkin });
    this.productRoot = document.getElementById('diamondProducts');
    this.skinRoot = document.getElementById('skinProducts');
    this.balance = document.getElementById('shopDiamonds');
    this.status = document.getElementById('paymentStatus');
    document.getElementById('shopButton').addEventListener('click', () => this.open());
    eventBus.on('diamondschange', () => this.render());
  }
  open() { this.render(); this.modalManager.open('shopModal'); }
  render() {
    this.balance.textContent = this.progression.diamonds;
    this.productRoot.innerHTML = '';
    diamondProducts.forEach(product => {
      const platformProduct = this.platform.getProduct(product.id);
      const card = document.createElement('article');
      card.className = 'productCard';
      const price = platformProduct?.price || 'Цена из Яндекс Игр';
      const currencyImage = platformProduct?.getPriceCurrencyImage?.('small');
      card.innerHTML = `<div class="productIcon">💎</div><h3>${product.amount} алмазов</h3><div class="productPrice">${currencyImage ? `<img src="${currencyImage}" alt=""> ` : ''}${price}</div><button ${this.platform.payments ? '' : 'disabled'}>Купить</button>`;
      card.querySelector('button').addEventListener('click', () => this.purchase(product.id));
      this.productRoot.append(card);
    });
    const owned = this.getOwnedSkins();
    const equipped = this.getEquippedSkin();
    this.skinRoot.innerHTML = '';
    skins.forEach(skin => {
      const isOwned = owned.includes(skin.id);
      const isEquipped = equipped === skin.id;
      const card = document.createElement('article');
      card.className = `skinCard ${isEquipped ? 'equipped' : ''}`;
      card.innerHTML = `<div class="skinPreview">${skin.icon}</div><h3>${skin.name}</h3><p>${skin.price ? `Стоимость: 💎 ${skin.price}` : 'Стартовый образ'}</p><button>${isEquipped ? 'Надет' : isOwned ? 'Надеть' : 'Купить'}</button>`;
      const button = card.querySelector('button');
      button.disabled = isEquipped;
      button.addEventListener('click', () => {
        if (isOwned) this.equipSkin(skin.id); else this.buySkin(skin.id);
        this.render();
      });
      this.skinRoot.append(card);
    });
  }
  async purchase(productId) {
    this.status.textContent = 'Открываем покупку…';
    try { await this.platform.purchase(productId); this.status.textContent = 'Покупка начислена'; this.render(); }
    catch (error) { console.warn(error); this.status.textContent = 'Покупка отменена или недоступна'; }
  }
}
