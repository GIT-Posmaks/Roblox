export class Scheduler {
  constructor() {
    this.tasks = [];
    this.nextId = 1;
  }
  schedule(delaySeconds, callback, tag = '') {
    const task = { id: this.nextId++, remaining: Math.max(0, delaySeconds), callback, tag, cancelled: false };
    this.tasks.push(task);
    return task.id;
  }
  cancel(id) {
    const task = this.tasks.find(entry => entry.id === id);
    if (task) task.cancelled = true;
  }
  cancelTag(tag) { this.tasks.forEach(task => { if (task.tag === tag) task.cancelled = true; }); }
  clear() { this.tasks.length = 0; }
  update(delta) {
    for (let index = this.tasks.length - 1; index >= 0; index--) {
      const task = this.tasks[index];
      if (task.cancelled) { this.tasks.splice(index, 1); continue; }
      task.remaining -= delta;
      if (task.remaining > 0) continue;
      this.tasks.splice(index, 1);
      try { task.callback(); } catch (error) { console.error('Scheduled task failed', error); }
    }
  }
}
