export class InteractionSystem {
  constructor(eventBus) {
    this.eventBus = eventBus;
    this.interactables = [];
    this.current = null;
  }
  setInteractables(interactables) { this.interactables = interactables; }
  update(playerPosition) {
    let best = null;
    let bestDistance = Infinity;
    for (const item of this.interactables) {
      if (item.type === 'gate' && item.gate.open) continue;
      const distance = item.position.distanceTo(playerPosition);
      if (distance <= item.radius && distance < bestDistance) { best = item; bestDistance = distance; }
    }
    if (best !== this.current) {
      this.current = best;
      this.eventBus.emit('interactionchange', best);
    }
    return best;
  }
  use() { if (this.current) this.eventBus.emit('interactionuse', this.current); }
}
