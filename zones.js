export class ModalManager {
  constructor(eventBus) {
    this.eventBus = eventBus;
    this.modals = new Map();
    document.querySelectorAll('.modal').forEach(modal => this.modals.set(modal.id, modal));
    document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => this.close(button.dataset.close)));
    window.addEventListener('keydown', event => {
      if (event.key === 'Escape' && this.anyOpen()) this.closeAll();
    });
  }
  open(id) {
    const modal = this.modals.get(id);
    if (!modal) return;
    modal.classList.remove('hidden');
    this.eventBus.emit('modalchange', { open: true, id });
    if (document.pointerLockElement) document.exitPointerLock();
  }
  close(id, force = false) {
    const modal = this.modals.get(id);
    if (!modal || (modal.dataset.locked === 'true' && !force)) return false;
    modal.classList.add('hidden');
    this.eventBus.emit('modalchange', { open: this.anyOpen(), id });
    return true;
  }
  closeAll(force = false) {
    this.modals.forEach(modal => {
      if (force || modal.dataset.locked !== 'true') modal.classList.add('hidden');
    });
    this.eventBus.emit('modalchange', { open: this.anyOpen(), id: null });
  }
  isOpen(id) { const modal = this.modals.get(id); return !!modal && !modal.classList.contains('hidden'); }
  anyOpen() { return [...this.modals.values()].some(modal => !modal.classList.contains('hidden')); }
}
