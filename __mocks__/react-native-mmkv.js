const store = {};

class MMKV {
  getString(key) {
    return store[key];
  }
  set(key, value) {
    store[key] = value;
  }
  delete(key) {
    delete store[key];
  }
}

module.exports = {MMKV};
