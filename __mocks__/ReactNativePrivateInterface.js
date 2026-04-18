const viewConfigs = new Map();

const ReactNativeViewConfigRegistry = {
  customBubblingEventTypes: {},
  customDirectEventTypes: {},
  register(name, callback) {
    viewConfigs.set(name, callback);
    return name;
  },
  get(name) {
    const factory = viewConfigs.get(name);
    return factory ? factory() : null;
  },
};

module.exports = {
  ReactNativeViewConfigRegistry,
  getNodeFromPublicInstance: () => null,
  getPublicInstanceFromInternalInstanceHandle: () => null,
  getInternalInstanceHandleFromPublicInstance: () => null,
  getNativeTagFromPublicInstance: () => null,
};
