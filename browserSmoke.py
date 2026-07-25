export class Projectile {
  constructor(mesh, position, velocity, damage, radius, life, owner, options = {}) {
    this.mesh = mesh;
    this.position = position.clone();
    this.velocity = velocity.clone();
    this.damage = damage;
    this.radius = radius;
    this.life = life;
    this.owner = owner;
    this.pierce = options.pierce || 0;
    this.area = options.area || 0;
    this.hit = new Set();
    this.mesh.position.copy(position);
  }
  update(delta) {
    this.position.addScaledVector(this.velocity, delta);
    this.mesh.position.copy(this.position);
    this.mesh.rotation.x += delta * 5;
    this.mesh.rotation.y += delta * 7;
    this.life -= delta;
  }
}
