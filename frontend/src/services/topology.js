// Only store numeric device IDs. Names, addresses and health come from the signed-in inventory.
const key = (id) => `nims.parent.${id}`;

export function readParents(devices) {
  const ids = new Set(devices.map(({ id }) => id));
  const parents = new Map();
  for (const id of ids) {
    const parent = Number(localStorage.getItem(key(id)));
    if (ids.has(parent) && canConnect(parents, id, parent)) parents.set(id, parent);
  }
  return parents;
}

export function canConnect(parents, id, parent) {
  for (let current = parent; current != null; current = parents.get(current)) {
    if (current === id) return false;
  }
  return true;
}

export function saveParent(id, parent) {
  if (parent) localStorage.setItem(key(id), String(parent));
  else localStorage.removeItem(key(id));
}

export function clearLinks(devices, id) {
  saveParent(id, null);
  for (const device of devices) {
    if (Number(localStorage.getItem(key(device.id))) === id) saveParent(device.id, null);
  }
}
