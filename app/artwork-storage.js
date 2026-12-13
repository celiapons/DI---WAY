// ALMACENAMIENTO DE ARCHIVOS Y CARTELES EN EL NAVEGADOR
let connection;
function database() {
  if (!connection) connection = new Promise((resolve, reject) => {
    const request = indexedDB.open("di-way-artwork", 1);
    request.onupgradeneeded = () => {
      for (const name of ["media", "archive"]) {
        if (!request.result.objectStoreNames.contains(name)) request.result.createObjectStore(name);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  }).catch(error => { connection = null; throw error; });
  return connection;
}
async function transact(store, mode, action) {
  const db = await database();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(store, mode);
    const request = action(transaction.objectStore(store));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onabort = transaction.onerror = () => reject(transaction.error || request.error || new Error("Storage unavailable"));
  });
}
export const readRecord = (store, key) => transact(store, "readonly", object => object.get(key));
export const writeRecord = (store, key, value) => transact(store, "readwrite", object => object.put(value, key));
export const deleteRecord = (store, key) => transact(store, "readwrite", object => object.delete(key));
export const listRecords = store => transact(store, "readonly", object => object.getAll());